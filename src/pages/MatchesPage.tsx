import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Sparkles, Search, PackageCheck, CalendarDays, MapPin, ShieldCheck, Info,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { computeMatches, matchesForUser } from '../lib/matching'
import { MATCH_WEIGHTS, confidenceLabel, type Item, type ItemMatch } from '../lib/types'
import { EmptyState, ScoreRing, Spinner } from '../components/ui'

function Bar({ label, value }: { label: string; value: number }) {
  const color =
    value >= 80 ? '#10b981' : value >= 60 ? '#f59e0b' : '#E88E75'
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs font-medium">
        <span className="text-ink-soft">{label}</span>
        <span style={{ color }}>{value}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-peach-100">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${value}%`, background: color }}
        />
      </div>
    </div>
  )
}

export function MatchCard({ match }: { match: ItemMatch }) {
  const conf = confidenceLabel(match.score)
  return (
    <div className="card overflow-hidden">
      <div className="flex flex-col gap-6 p-6 sm:flex-row">
        {/* Lost side */}
        <div className="flex-1">
          <span className="badge bg-red-100 text-red-600">
            <Search size={12} /> Lost
          </span>
          <div className="mt-3 flex items-center gap-3">
            {match.lost.image_url ? (
              <img src={match.lost.image_url} alt="" className="h-16 w-16 rounded-xl object-cover border border-peach-200" />
            ) : (
              <div className="grid h-16 w-16 place-items-center rounded-xl bg-peach-100 text-peach-300">
                <Search size={22} />
              </div>
            )}
            <div>
              <h3 className="font-semibold leading-tight">{match.lost.item_name}</h3>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-soft">
                <MapPin size={11} /> {match.lost.location}
              </p>
              <p className="flex items-center gap-1 text-xs text-ink-soft">
                <CalendarDays size={11} /> {match.lost.date_event}
              </p>
            </div>
          </div>
        </div>

        {/* Score */}
        <div className="flex flex-col items-center justify-center gap-2 sm:w-40">
          <ScoreRing score={match.score} />
          <span className={`badge ${conf.tone}`}>{conf.label}</span>
        </div>

        {/* Found side */}
        <div className="flex-1 sm:text-right">
          <span className="badge bg-emerald-100 text-emerald-700">
            <PackageCheck size={12} /> Found
          </span>
          <div className="mt-3 flex items-center gap-3 sm:flex-row-reverse">
            {match.found.image_url ? (
              <img src={match.found.image_url} alt="" className="h-16 w-16 rounded-xl object-cover border border-peach-200" />
            ) : (
              <div className="grid h-16 w-16 place-items-center rounded-xl bg-peach-100 text-peach-300">
                <PackageCheck size={22} />
              </div>
            )}
            <div className="sm:text-right">
              <h3 className="font-semibold leading-tight">
                {match.found.item_name}
                <span className="ml-2 text-xs font-normal text-ink-soft">
                  (details hidden)
                </span>
              </h3>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-soft sm:justify-end">
                <MapPin size={11} /> {match.found.location}
              </p>
              <p className="flex items-center gap-1 text-xs text-ink-soft sm:justify-end">
                <CalendarDays size={11} /> {match.found.date_event}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-peach-200/60 bg-peach-50/50 p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Bar label={`Image Similarity* (${Math.round(MATCH_WEIGHTS.image * 100)}%)`} value={match.breakdown.image} />
          <Bar label={`Description (${Math.round(MATCH_WEIGHTS.description * 100)}%)`} value={match.breakdown.description} />
          <Bar label={`Location (${Math.round(MATCH_WEIGHTS.location * 100)}%)`} value={match.breakdown.location} />
          <Bar label={`Date (${Math.round(MATCH_WEIGHTS.date * 100)}%)`} value={match.breakdown.date} />
          <Bar label={`Category (${Math.round(MATCH_WEIGHTS.category * 100)}%)`} value={match.breakdown.category} />
        </div>
        <p className="mt-4 flex items-start gap-1.5 text-xs text-ink-soft">
          <ShieldCheck size={13} className="mt-0.5 shrink-0" />
          A match is a lead, not proof of ownership. Always verify with private
          questions before handing anything over.
          <Info size={13} className="hidden" />
        </p>
        <p className="mt-1 text-xs text-ink-soft/70">
          *Image similarity is simulated in this demo — no real image recognition
          is running.
        </p>
        <div className="mt-4">
          <Link
            to={`/item/${match.lost.id}`}
            className="text-sm font-semibold text-peach-600 hover:underline"
          >
            View lost report →
          </Link>
        </div>
      </div>
    </div>
  )
}

function FilterTabs({
  value,
  onChange,
}: {
  value: 'all' | 'strong' | 'possible' | 'low'
  onChange: (v: 'all' | 'strong' | 'possible' | 'low') => void
}) {
  const tabs = [
    { key: 'all', label: 'All' },
    { key: 'strong', label: 'Strong (80%+)' },
    { key: 'possible', label: 'Possible (60–79%)' },
    { key: 'low', label: 'Low (<60%)' },
  ] as const
  return (
    <div className="flex flex-wrap gap-2">
      {tabs.map((t) => (
        <button
          key={t.key}
          onClick={() => onChange(t.key)}
          className={`badge cursor-pointer border transition-colors ${
            value === t.key
              ? 'border-peach-500 bg-peach-500 text-white'
              : 'border-peach-200 bg-white text-ink-soft hover:bg-peach-100'
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}

export function MatchesPage() {
  const { user } = useAuth()
  const [items, setItems] = useState<Item[] | null>(null)
  const [filter, setFilter] = useState<'all' | 'strong' | 'possible' | 'low'>('all')
  const [mineOnly, setMineOnly] = useState(false)

  useEffect(() => {
    supabase
      .from('items')
      .select('*')
      .limit(1000)
      .then(({ data }) => setItems((data as Item[]) ?? []))
  }, [])

  const matches = useMemo(
    () => (items ? computeMatches(items) : []),
    [items]
  )
  const userMatches = useMemo(
    () => (user ? matchesForUser(matches, user.id) : []),
    [matches, user]
  )

  if (items === null) {
    return (
      <div className="grid place-items-center py-24">
        <Spinner />
      </div>
    )
  }

  let shown = mineOnly ? userMatches : matches
  if (filter !== 'all') shown = shown.filter((m) => m.confidence === filter)

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="text-center">
        <span className="badge bg-peach-100 text-peach-600">
          <Sparkles size={14} /> AI Matching Engine
        </span>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">AI Match Results</h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-ink-soft">
          Lost and found reports are compared on image, description, location,
          date and category — scored 0 to 100.
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <FilterTabs value={filter} onChange={setFilter} />
        {user && (
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-ink-soft">
            <input
              type="checkbox"
              checked={mineOnly}
              onChange={(e) => setMineOnly(e.target.checked)}
              className="h-4 w-4 accent-peach-500"
            />
            Show only my matches ({userMatches.length})
          </label>
        )}
      </div>

      <div className="mt-6 space-y-5">
        {shown.length === 0 ? (
          <EmptyState
            icon={<Sparkles size={24} />}
            title="No matches here yet"
            message="As more lost and found reports come in, the engine will surface new matches automatically."
          />
        ) : (
          shown.slice(0, 25).map((m) => (
            <MatchCard key={m.lost.id + m.found.id} match={m} />
          ))
        )}
      </div>
    </div>
  )
}
