import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Eye, EyeOff, Search, AlertCircle } from 'lucide-react'
import { useAuth } from '../lib/auth'

export function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard'

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    const { error: err } = await signIn(email.trim(), password)
    setBusy(false)
    if (err) setError(err)
    else navigate(from, { replace: true })
  }

  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-14">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-peach-500 text-white shadow-card">
        <Search size={26} />
      </span>
      <h1 className="mt-5 text-3xl font-bold">Welcome back</h1>
      <p className="mt-2 text-sm text-ink-soft">Sign in to your detective account</p>

      <form onSubmit={submit} className="card mt-8 w-full space-y-4 p-8">
        {error && (
          <div className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
            <AlertCircle size={16} /> {error}
          </div>
        )}
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            required
            className="input"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <div className="relative">
            <input
              id="password"
              type={show ? 'text' : 'password'}
              required
              className="input pr-12"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShow(!show)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-soft hover:text-ink"
              aria-label={show ? 'Hide password' : 'Show password'}
            >
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? 'Signing in…' : 'Sign In'}
        </button>
        <p className="text-center text-sm text-ink-soft">
          New here?{' '}
          <Link to="/signup" className="font-semibold text-peach-600 hover:underline">
            Create an account
          </Link>
        </p>
      </form>
    </div>
  )
}

export function SignupPage() {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirm: '',
    phone: '',
  })
  const [show, setShow] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  function set(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Please enter a valid email address.')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (form.password !== form.confirm) {
      setError('Passwords do not match.')
      return
    }
    setBusy(true)
    const { error: err } = await signUp(
      form.email.trim(),
      form.password,
      form.fullName.trim(),
      form.phone.trim()
    )
    setBusy(false)
    if (err) setError(err)
    else navigate('/dashboard', { replace: true })
  }

  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-14">
      <h1 className="text-3xl font-bold">Create your account</h1>
      <p className="mt-2 text-sm text-ink-soft">Join the investigation team</p>

      <form onSubmit={submit} className="card mt-8 w-full space-y-4 p-8">
        {error && (
          <div className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
            <AlertCircle size={16} /> {error}
          </div>
        )}
        <div>
          <label className="label" htmlFor="fullName">Full Name</label>
          <input id="fullName" required className="input" placeholder="Ada Lovelace"
            value={form.fullName} onChange={(e) => set('fullName', e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" required className="input" placeholder="you@example.com"
            value={form.email} onChange={(e) => set('email', e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <div className="relative">
            <input id="password" type={show ? 'text' : 'password'} required className="input pr-12"
              placeholder="At least 6 characters"
              value={form.password} onChange={(e) => set('password', e.target.value)} />
            <button type="button" onClick={() => setShow(!show)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-soft hover:text-ink"
              aria-label={show ? 'Hide password' : 'Show password'}>
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>
        <div>
          <label className="label" htmlFor="confirm">Confirm Password</label>
          <input id="confirm" type={show ? 'text' : 'password'} required className="input"
            placeholder="Repeat your password"
            value={form.confirm} onChange={(e) => set('confirm', e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="phone">Phone Number</label>
          <input id="phone" type="tel" required className="input" placeholder="+1 555 010 2030"
            value={form.phone} onChange={(e) => set('phone', e.target.value)} />
        </div>
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? 'Creating account…' : 'Sign Up'}
        </button>
        <p className="text-center text-sm text-ink-soft">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-peach-600 hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  )
}
