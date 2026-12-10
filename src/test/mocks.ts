import { vi, type Mock } from 'vitest'
import type { Item } from '../lib/types'
import { supabase } from '../lib/supabase'
import { testUser } from './fixtures'

/**
 * Mock the shared Supabase client. Chains are built lazily so tests can
 * inspect the final call:
 *   supabase.from('items').select()...
 *   supabase.auth.getUser()
 * Provide queryResult to control what every .from() chain resolves with,
 * or override specific auth methods.
 */
export interface MockQueryResult {
  data: unknown
  error: { message: string } | null
}

export function mockSupabase(options: {
  queryResult?: MockQueryResult | ((table: string, op: string) => MockQueryResult)
  auth?: Partial<Record<'getUser' | 'signInWithPassword' | 'signUp' | 'signOut' | 'getSession', Mock>>
} = {}) {
  const defaultResult: MockQueryResult = { data: [], error: null }

  function resolve(table: string, op: string): MockQueryResult {
    if (typeof options.queryResult === 'function') return options.queryResult(table, op)
    return options.queryResult ?? defaultResult
  }

  function chain(table: string, op: string, result: MockQueryResult): Record<string, unknown> {
    const handler = {
      get(_target: unknown, prop: string) {
        if (prop === 'then' || prop === 'catch' || prop === 'finally') {
          if (op === 'insert' || op === 'update' || op === 'delete') {
            return () => Promise.resolve(result)
          }
          return () => Promise.resolve(result)
        }
        if (prop === 'single' || prop === 'maybeSingle') {
          return () => Promise.resolve(result)
        }
        return (..._args: unknown[]) => chain(table, op, result)
      },
    }
    return new Proxy({}, handler)
  }

  vi.spyOn(supabase, 'from').mockImplementation(((table: string) => {
    // op is discovered lazily by which terminal builder the test awaits;
    // we infer the op from the first chained method after from().
    let op = 'select'
    const handler = {
      get(_target: unknown, prop: string) {
        if (prop === 'then' || prop === 'catch' || prop === 'finally') {
          return () => Promise.resolve(resolve(table, op))
        }
        if (prop === 'select' || prop === 'insert' || prop === 'update' || prop === 'upsert') {
          if (prop !== 'select') op = prop
          return (..._args: unknown[]) => chain(table, op, resolve(table, op))
        }
        if (prop === 'delete' || prop === 'eq' || prop === 'neq' || prop === 'order' || prop === 'limit') {
          if (prop === 'delete') op = 'delete'
          return (..._args: unknown[]) => chain(table, op, resolve(table, op))
        }
        if (prop === 'single' || prop === 'maybeSingle') {
          return () => Promise.resolve(resolve(table, op))
        }
        return (..._args: unknown[]) => chain(table, op, resolve(table, op))
      },
    }
    return new Proxy({}, handler)
  }) as unknown as typeof supabase.from)

  const authDefaults: Record<string, Mock> = {
    getUser: vi.fn().mockResolvedValue({ data: { user: testUser }, error: null }),
    getSession: vi.fn().mockResolvedValue({
      data: { session: null },
      error: null,
    }),
    signInWithPassword: vi.fn().mockResolvedValue({
      data: { user: testUser, session: {} },
      error: null,
    }),
    signUp: vi.fn().mockResolvedValue({ data: { user: testUser }, error: null }),
    signOut: vi.fn().mockResolvedValue({ error: null }),
    onAuthStateChange: vi.fn().mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } },
    }),
  }
  Object.entries(authDefaults).forEach(([k, fn]) => {
    const target = supabase.auth as unknown as Record<string, Mock>
    vi.spyOn(target, k).mockImplementation(options.auth?.[k] ?? fn)
  })
  if (options.auth) {
    Object.entries(options.auth).forEach(([k, impl]) => {
      const target = supabase.auth as unknown as Record<string, Mock>
      target[k].mockImplementation(impl)
    })
  }

  return { from: supabase.from as unknown as Mock, auth: supabase.auth }
}

export function okResult(data: unknown): MockQueryResult {
  return { data, error: null }
}

export function errResult(message: string): MockQueryResult {
  return { data: null, error: { message } }
}

export function itemsResult(items: Item[]): MockQueryResult {
  return okResult(items)
}
