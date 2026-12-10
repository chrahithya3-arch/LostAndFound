import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, PackageCheck, CalendarDays, MapPin, ShieldCheck } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { CATEGORIES, type Item } from '../lib/types'
import { Spinner, EmptyState } from '../components/ui'
import { ItemTile } from './LandingPage'

export function BrowsePage() {
  const { user } = useAuth()
  const [items, setItems] = useState<Item[] | null>(null)
  const [type, setType] = useState<'all' | 'lost' | 'found'>('all')
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')

  useEffect(() => {
    supabase
      .from('items')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1000)
      .then(({ data }) => setItems((data as Item[]) ?? []))
  }, [])

  const filtered = useMemo(() => {
    if (!items) return []
    return items.filter((i) => {
      if (type !== 'all' && i.type !== type) return false
      if (category !== 'all' && i.category !== category) return false
      if (query) {
        const q = query.toLowerCase()
        return (
          i.item_name.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q) ||
          i.location.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [items, type, category, query])

  if (items === null) {
    return (
      <div className="grid place-items-center py-24">
        <Spinner />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold sm:text-4xl">Explore Items</h1>
        <p className="mt-2 text-sm text-ink-soft">
          Browse everything reported lost or found by the community.
        </p>
      </div>

      <div className="card mt-8 flex flex-col gap-4 p-5 md:flex-row md:items-center">
        <input
          className="input md:flex-1"
          placeholder="Search by name, description or location…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="flex gap-2">
          {(['all', 'lost', 'found'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`badge cursor-pointer border capitalize transition-colors ${
                type === t
                  ? 'border-peach-500 bg-peach-500 text-white'
                  : 'border-peach-200 bg-white text-ink-soft hover:bg-peach-100'
              }`}
            >
              {t === 'all' ? 'All' : t}
            </button>
          ))}
        </div>
        <select
          className="input md:w-52"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="all">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <p className="mt-6 text-sm text-ink-soft">
        {filtered.length} item{filtered.length === 1 ? '' : 's'} found
      </p>

      {filtered.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={<Search size={24} />}
            title="Nothing matches your filters"
            message="Try a different search term, category or type."
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((it) => (
            <ItemTile key={it.id} item={it} />
          ))}
        </div>
      )}

      {user && (
        <div className="mt-12 text-center">
          <Link to="/report/lost" className="btn-primary">
            <Search size={16} /> Report Lost
          </Link>
          <Link to="/report/found" className="btn-secondary ml-3">
            <PackageCheck size={16} /> Report Found
          </Link>
        </div>
      )}
    </div>
  )
}

/** Public detail view for a single report. Found items hide sensitive fields. */
export function ItemDetailPage({ id }: { id: string }) {
  const [item, setItem] = useState<Item | null>(null)
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    supabase
      .from('items')
      .select('*')
      .eq('id', id)
      .maybeSingle()
      .then(({ data }) => {
        setItem((data as Item) ?? null)
        setLoading(false)
      })
  }, [id])

  if (loading) {
    return (
      <div className="grid place-items-center py-24">
        <Spinner />
      </div>
    )
  }
  if (!item) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold">Report not found</h1>
        <p className="mt-2 text-ink-soft">It may have been removed.</p>
        <Link to="/browse" className="btn-primary mt-6">Browse Items</Link>
      </div>
    )
  }

  const isOwner = user?.id === item.user_id
  const isLost = item.type === 'lost'

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link to="/browse" className="text-sm font-semibold text-peach-600 hover:underline">
        ← Back to Explore
      </Link>
      <div className="card mt-4 overflow-hidden">
        <div className="grid h-64 place-items-center bg-peach-100">
          {item.image_url ? (
            <img src={item.image_url} alt={item.item_name} className="h-full w-full object-cover" />
          ) : isLost ? (
            <Search size={48} className="text-peach-300" />
          ) : (
            <PackageCheck size={48} className="text-peach-300" />
          )}
        </div>
        <div className="p-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className={`badge ${isLost ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-700'}`}>
              {isLost ? 'Lost' : 'Found'}
            </span>
            <span className="badge bg-peach-100 text-peach-600">{item.category}</span>
            {item.status === 'recovered' && (
              <span className="badge bg-emerald-100 text-emerald-700">Recovered</span>
            )}
          </div>
          <h1 className="mt-4 text-3xl font-bold">{item.item_name}</h1>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-ink-soft">
            <span className="flex items-center gap-1.5">
              <CalendarDays size={14} /> {item.date_event} {item.time_event && `at ${item.time_event}`}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin size={14} /> {item.location}
            </span>
          </div>
          <p className="mt-5 leading-relaxed">{item.description}</p>

          {isOwner ? (
            <div className="mt-6 rounded-2xl bg-peach-50 p-5">
              <h3 className="text-sm font-semibold">
                {isLost ? 'Identifying features' : 'Verification details (only you see these)'}
              </h3>
              <p className="mt-1 text-sm text-ink-soft">
                {item.identifying_features || 'None provided.'}
              </p>
              <h3 className="mt-4 text-sm font-semibold">Contact</h3>
              <p className="mt-1 text-sm text-ink-soft">{item.contact_info || '—'}</p>
            </div>
          ) : (
            !isLost && (
              <div className="mt-6 flex items-start gap-2 rounded-2xl bg-peach-50 p-5 text-sm text-ink-soft">
                <ShieldCheck size={16} className="mt-0.5 shrink-0 text-peach-500" />
                Think this is yours? The reporter keeps verification details
                private — use the contact information to arrange proof of
                ownership.
              </div>
            )
          )}
        </div>
      </div>
    </div>
  )
}
