import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { ReportPage } from '../pages/ReportPage'
import { AuthProvider } from '../lib/auth'
import { supabase } from '../lib/supabase'
import { mockSupabase, okResult, errResult, type MockQueryResult } from './mocks'
import { makeItem, testUser } from './fixtures'
import type { Item } from '../lib/types'

function setSignedIn(signedIn: boolean) {
  const auth = supabase.auth
  if (signedIn) {
    vi.mocked(auth.getSession).mockResolvedValue({
      data: { session: { user: testUser, access_token: 't', token_type: 'bearer' } } as never,
      error: null,
    })
    vi.mocked(auth.getUser).mockResolvedValue({
      data: { user: testUser },
      error: null,
    } as never)
  } else {
    vi.mocked(auth.getSession).mockResolvedValue({
      data: { session: null },
      error: null,
    } as never)
    vi.mocked(auth.getUser).mockResolvedValue({
      data: { user: null },
      error: null,
    } as never)
  }
}

type TableExpectation = (table: string, op: string) => MockQueryResult

/**
 * A from() mock where the awaited result depends on the operation:
 * insert → saveResult, everything else → otherResult.
 */
function mockTableOps(saveResult: MockQueryResult, otherResult: MockQueryResult): ReturnType<typeof mockSupabase> {
  const m = mockSupabase()
  m.from.mockImplementation(((table: string) => {
    let op = 'select'
    const proxy: unknown = new Proxy(
      {},
      {
        get(_t, prop) {
          if (prop === 'then' || prop === 'catch' || prop === 'finally') {
            const result = op === 'insert' ? saveResult : otherResult
            return (cb: (r: MockQueryResult) => unknown) => Promise.resolve(result).then(cb)
          }
          if (prop === 'single' || prop === 'maybeSingle') {
            return () =>
              Promise.resolve(op === 'insert' ? saveResult : otherResult)
          }
          if (prop === 'insert' || prop === 'update' || prop === 'delete') {
            return () => {
              op = prop
              return proxy
            }
          }
          return () => proxy
        },
      }
    )
    return proxy
  }) as unknown as typeof supabase.from)
  return m
}

function renderReport(type: 'lost' | 'found') {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <ReportPage type={type} />
      </AuthProvider>
    </MemoryRouter>
  )
}

async function fillValidLostForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/item name/i), 'Black Samsung Phone')
  await user.selectOptions(screen.getByLabelText(/^category/i), 'Electronics')
  await user.type(screen.getByLabelText(/item description/i), 'Black smartphone, cracked screen protector')
  await user.type(screen.getByLabelText(/date lost/i), '2026-12-01')
  await user.type(screen.getByLabelText(/location lost/i), 'Central Library, 2nd floor')
}

describe('ReportPage — lost item reporting', () => {
  beforeEach(() => {
    mockSupabase()
    setSignedIn(true)
  })

  it('renders the lost report form with all fields', () => {
    renderReport('lost')
    expect(screen.getByRole('heading', { name: /report a lost item/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/item name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/^category/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/item description/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/date lost/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/location lost/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/identifying features/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /submit lost report/i })).toBeInTheDocument()
  })

  it('rejects submission when required fields are missing', async () => {
    const user = userEvent.setup()
    const { from } = mockSupabase()
    setSignedIn(true)
    renderReport('lost')
    await user.click(screen.getByRole('button', { name: /submit lost report/i }))
    expect(
      await screen.findByText(/please fill in the item name, category, date and location/i)
    ).toBeInTheDocument()
    expect(from).not.toHaveBeenCalled()
  })

  it('saves the report and shows the success panel with matches', async () => {
    setSignedIn(true)
    const savedItem = makeItem({ type: 'lost' })
    const counterpart = makeItem({
      id: 'found-counterpart',
      user_id: 'user-2',
      type: 'found',
      item_name: 'Black Samsung Phone',
      location: 'Central Library',
      date_event: '2026-12-01',
    })

    const insertSpy = vi.fn()
    const { from } = mockTableOps(okResult(savedItem), okResult([counterpart]))
    from.mockImplementation(((table: string) => {
      let op = 'select'
      const proxy: unknown = new Proxy(
        {},
        {
          get(_t, prop) {
            if (prop === 'then' || prop === 'catch' || prop === 'finally') {
              const result = op === 'insert' ? okResult(savedItem) : okResult([counterpart])
              void table
              return (cb: (r: MockQueryResult) => unknown) => Promise.resolve(result).then(cb)
            }
            if (prop === 'single' || prop === 'maybeSingle') {
              return () => Promise.resolve(op === 'insert' ? okResult(savedItem) : okResult([counterpart]))
            }
            if (prop === 'insert' || prop === 'update' || prop === 'delete') {
              return (...args: unknown[]) => {
                if (prop === 'insert') insertSpy(...args)
                op = prop
                return proxy
              }
            }
            return () => proxy
          },
        }
      )
      return proxy
    }) as unknown as typeof supabase.from)

    const user = userEvent.setup()
    renderReport('lost')
    await fillValidLostForm(user)
    await user.click(screen.getByRole('button', { name: /submit lost report/i }))

    expect(await screen.findByText(/report is in/i)).toBeInTheDocument()
    expect(screen.getByText(/potential matches/i)).toBeInTheDocument()
    expect(insertSpy).toHaveBeenCalledTimes(1)
    const payload = insertSpy.mock.calls[0][0] as Record<string, unknown>
    expect(payload.type).toBe('lost')
    expect(payload.item_name).toBe('Black Samsung Phone')
    expect(payload.category).toBe('Electronics')
    expect(payload.status).toBe('open')
  })

  it('shows a visible error when the database rejects the save', async () => {
    setSignedIn(true)
    const { from } = mockTableOps(errResult('row-level security'), okResult([]))
    from.mockImplementation((() => {
      const proxy: unknown = new Proxy(
        {},
        {
          get(_t, prop) {
            if (prop === 'then' || prop === 'catch' || prop === 'finally') {
              return (cb: (r: MockQueryResult) => unknown) =>
                Promise.resolve(errResult('row-level security')).then(cb)
            }
            if (prop === 'single' || prop === 'maybeSingle') {
              return () => Promise.resolve(errResult('row-level security'))
            }
            return () => proxy
          },
        }
      )
      return proxy
    }) as unknown as typeof supabase.from)

    const user = userEvent.setup()
    renderReport('lost')
    await fillValidLostForm(user)
    await user.click(screen.getByRole('button', { name: /submit lost report/i }))
    expect(await screen.findByText(/could not save your report/i)).toBeInTheDocument()
  })
})

describe('ReportPage — found item reporting', () => {
  beforeEach(() => {
    mockSupabase()
    setSignedIn(true)
  })

  it('renders the found report form with the privacy warning', () => {
    renderReport('found')
    expect(screen.getByRole('heading', { name: /report a found item/i })).toBeInTheDocument()
    expect(screen.getByText(/do not share secret identifying details/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/date found/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/location found/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /submit found report/i })).toBeInTheDocument()
  })

  it('tells signed-out users they must sign in and blocks the save', async () => {
    mockSupabase()
    setSignedIn(false)
    const user = userEvent.setup()
    renderReport('found')
    expect(screen.getByText(/you'll be asked to sign in before submitting/i)).toBeInTheDocument()

    await user.type(screen.getByLabelText(/item name/i), 'Brown Wallet')
    await user.selectOptions(screen.getByLabelText(/^category/i), 'Wallets')
    await user.type(screen.getByLabelText(/description/i), 'Brown leather wallet')
    await user.type(screen.getByLabelText(/date found/i), '2026-12-01')
    await user.type(screen.getByLabelText(/location found/i), 'City Park')
    await user.click(screen.getByRole('button', { name: /submit found report/i }))

    // Signed-out users are routed to login instead of saving; no success panel.
    await waitFor(() => {
      expect(window.location.hash).toContain('login')
    })
    expect(screen.queryByText(/report is in/i)).not.toBeInTheDocument()
  })

  it('saves a found report with hidden verification details', async () => {
    setSignedIn(true)
    const savedItem = makeItem({ type: 'found' })
    const insertSpy = vi.fn()
    const { from } = mockTableOps(okResult(savedItem), okResult([] as Item[]))
    from.mockImplementation(((table: string) => {
      let op = 'select'
      const proxy: unknown = new Proxy(
        {},
        {
          get(_t, prop) {
            if (prop === 'then' || prop === 'catch' || prop === 'finally') {
              const result = op === 'insert' ? okResult(savedItem) : okResult([] as Item[])
              void table
              return (cb: (r: MockQueryResult) => unknown) => Promise.resolve(result).then(cb)
            }
            if (prop === 'single' || prop === 'maybeSingle') {
              return () => Promise.resolve(op === 'insert' ? okResult(savedItem) : okResult([] as Item[]))
            }
            if (prop === 'insert' || prop === 'update' || prop === 'delete') {
              return (...args: unknown[]) => {
                if (prop === 'insert') insertSpy(...args)
                op = prop
                return proxy
              }
            }
            return () => proxy
          },
        }
      )
      return proxy
    }) as unknown as typeof supabase.from)

    const user = userEvent.setup()
    renderReport('found')
    await user.type(screen.getByLabelText(/item name/i), 'Brown Wallet')
    await user.selectOptions(screen.getByLabelText(/^category/i), 'Wallets')
    await user.type(screen.getByLabelText(/description/i), 'Brown leather wallet')
    await user.type(screen.getByLabelText(/additional details/i), 'Contains a library card (private)')
    await user.type(screen.getByLabelText(/date found/i), '2026-12-01')
    await user.type(screen.getByLabelText(/location found/i), 'City Park')
    await user.click(screen.getByRole('button', { name: /submit found report/i }))

    expect(await screen.findByText(/report is in/i)).toBeInTheDocument()
    const payload = insertSpy.mock.calls[0][0] as Record<string, unknown>
    expect(payload.type).toBe('found')
    expect(payload.identifying_features).toContain('library card')
  })
})
