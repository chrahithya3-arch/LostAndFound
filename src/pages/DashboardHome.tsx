import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search, PackageCheck, Sparkles, PackageOpen, Clock, ArrowRight,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import type { Item, Notification } from '../lib/types'
import { computeMatches, matchesForUser } from '../lib/matching'
import { StatCard, Spinner } from '../components/ui'
import { MatchCard } from './MatchesPage'

export function DashboardHome() {
  const { user, profile } = useAuth()
  const [items, setItems] = useState<Item[] | null>(null)
  const [notifications, setNotifications] = useState<Notification[]>([])

  useEffect(() => {
    if (!user) return
    supabase
      .from('items')
      .select('*')
      .limit(1000)
      .then(({ data }) => setItems((data as Item[]) ?? []))
    supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10)
      .then(({ data }) => setNotifications((data as Notification[]) ?? []))
  }, [user])

  const mine = useMemo(
    () => (items ?? []).filter((i) => i.user_id === user?.id),
    [items, user]
  )
  const matches = useMemo(
    () => (items ? matchesForUser(computeMatches(items), user?.id ?? '') : []),
    [items, user]
  )
  const topMatches = matches.slice(0, 2)

  if (items === null) {
    return (
      <div className="grid place-items-center py-24">
        <Spinner />
      </div>
    )
  }

  const firstName = profile?.full_name?.split(' ')[0] || 'Detective'

  const timeline = [...mine]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 6)

  return (
    <div>
      <div className="animate-fade-up">
        <h1 className="text-3xl font-bold">Welcome back, {firstName} 👋</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Here&apos;s the latest on your cases.
        </p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={<Search size={20} />}
          value={mine.filter((i) => i.type === 'lost').length}
          label="Total Lost Reports"
        />
        <StatCard
          icon={<PackageCheck size={20} />}
          value={mine.filter((i) => i.type === 'found').length}
          label="Total Found Reports"
        />
        <StatCard
          icon={<Sparkles size={20} />}
          value={matches.length}
          label="Potential Matches"
        />
        <StatCard
          icon={<PackageOpen size={20} />}
          value={mine.filter((i) => i.status === 'recovered').length}
          label="Successfully Recovered"
        />
      </div>

      {/* AI matches */}
      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Sparkles size={18} className="text-peach-500" /> AI match suggestions
          </h2>
          <Link to="/matches" className="flex items-center gap-1 text-sm font-semibold text-peach-600 hover:underline">
            View all <ArrowRight size={14} />
          </Link>
        </div>
        {topMatches.length === 0 ? (
          <div className="card mt-4 p-6 text-sm text-ink-soft">
            No matches for your reports yet. The engine re-checks every new
            report automatically.
          </div>
        ) : (
          <div className="mt-4 space-y-5">
            {topMatches.map((m) => (
              <MatchCard key={m.lost.id + m.found.id} match={m} />
            ))}
          </div>
        )}
      </section>

      {/* Activity timeline */}
      <section className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-lg font-semibold">Recent activity</h2>
          {timeline.length === 0 ? (
            <p className="mt-3 text-sm text-ink-soft">
              Nothing yet — <Link to="/report/lost" className="font-semibold text-peach-600">report an item</Link> to get started.
            </p>
          ) : (
            <ol className="mt-5 space-y-0">
              {timeline.map((it, idx) => (
                <li key={it.id} className="relative flex gap-4 pb-6 last:pb-0">
                  {idx < timeline.length - 1 && (
                    <span className="absolute left-[11px] top-6 h-full w-px bg-peach-200" />
                  )}
                  <span
                    className={`z-10 grid h-6 w-6 shrink-0 place-items-center rounded-full text-white ${
                      it.type === 'lost' ? 'bg-red-400' : 'bg-emerald-500'
                    }`}
                  >
                    {it.type === 'lost' ? <Search size={12} /> : <PackageCheck size={12} />}
                  </span>
                  <div className="min-w-0">
                    <Link to={`/item/${it.id}`} className="text-sm font-semibold hover:text-peach-600">
                      {it.type === 'lost' ? 'Lost' : 'Found'}: {it.item_name}
                    </Link>
                    <p className="flex items-center gap-1 text-xs text-ink-soft">
                      <Clock size={11} />
                      {new Date(it.created_at).toLocaleDateString(undefined, {
                        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
                      })} · {it.location}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold">Notifications</h2>
          {notifications.length === 0 ? (
            <p className="mt-3 text-sm text-ink-soft">You're all caught up.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {notifications.slice(0, 5).map((n) => (
                <li key={n.id} className="rounded-xl bg-peach-50 p-3">
                  <p className="text-sm font-semibold">{n.title}</p>
                  <p className="text-xs text-ink-soft">{n.body}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  )
}
