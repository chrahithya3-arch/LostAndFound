import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from './supabase'
import type { Profile } from './types'

interface AuthContextValue {
  session: Session | null
  user: User | null
  profile: Profile | null
  loading: boolean
  signUp: (
    email: string,
    password: string,
    fullName: string,
    phone: string
  ) => Promise<{ error: string | null }>
  signIn: (email: string, password: string) => Promise<{ error: string | null }>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })

    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    let cancelled = false
    async function load() {
      if (!session?.user) {
        if (!cancelled) setProfile(null)
        return
      }
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .maybeSingle()
      if (!cancelled) setProfile(data as Profile | null)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [session?.user?.id, session?.user])

  async function signUp(
    email: string,
    password: string,
    fullName: string,
    phone: string
  ) {
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) return { error: friendly(error.message) }
    const user = data.user
    if (user) {
      await supabase
        .from('profiles')
        .upsert({ id: user.id, full_name: fullName, phone })
      setProfile({ id: user.id, full_name: fullName, phone, created_at: '' })
    }
    return { error: null }
  }

  async function signIn(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return { error: friendly(error.message) }
    return { error: null }
  }

  async function signOut() {
    await supabase.auth.signOut()
    setProfile(null)
  }

  async function refreshProfile() {
    if (!session?.user) return
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .maybeSingle()
    setProfile(data as Profile | null)
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        profile,
        loading,
        signUp,
        signIn,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

function friendly(message: string): string {
  if (message.includes('already registered') || message.includes('already exists'))
    return 'An account with this email already exists. Try signing in instead.'
  if (message.includes('Invalid login'))
    return 'Incorrect email or password. Please try again.'
  if (message.includes('Password') && message.includes('least'))
    return 'Password must be at least 6 characters.'
  if (message.includes('rate limit'))
    return 'Too many attempts. Please wait a moment and try again.'
  return message
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
