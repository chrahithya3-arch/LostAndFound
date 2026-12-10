import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, PackageCheck, FileText, Sparkles, Trash2, PackageOpen } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import type { Item, Notification, ItemType } from '../lib/types'
import { EmptyState, Spinner } from '../components/ui'

export function MyReportsPage() {
  const { user } = useAuth()
  const [items, setItems] = useState<Item[] | null>(null)
  const [filter, setFilter] = useState<'all' | ItemType>('all')

  async function load() {
    const { data } = await supabase
      .from('items')
      .select('*')
      .eq('user_id', user!.id)
      .order('created_at', { ascending: false })
    setItems((data as Item[]) ?? [])
  }

  useEffect(() => {
    if (user) load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  async function remove(id: string) {
    if (!confirm('Delete this report permanently?')) return
    await supabase.from('items').delete().eq('id', id)
    setItems((prev) => prev?.filter((i) => i.id !== id) ?? null)
  }

  async function markRecovered(item: Item) {
    const status = item.status === 'recovered' ? 'open' : 'recovered'
    await supabase.from('items').update({ status }).eq('id', item.id)
    load()
  }

  if (!items) {
    return (
      <div className="grid place-items-center py-24"><Spinner /></div>
    )
  }

  const shown = filter === 'all' ? items : items.filter((i) => i.type === filter)

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">My Reports</h1>
        <div className="flex gap-2">
          {(['all', 'lost', 'found'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`badge cursor-pointer border capitalize transition-colors ${
                filter === t
                  ? 'border-peach-500 bg-peach-500 text-white'
                  : 'border-peach-200 bg-white text-ink-soft hover:bg-peach-100'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={<FileText size={24} />}
            title="No reports yet"
            message="Report a lost or found item and it will appear here."
          />
          <div className="mt-6 text-center">
            <Link to="/report/lost" className="btn-primary">Report Lost Item</Link>
            <Link to="/report/found" className="btn-secondary ml-3">Report Found Item</Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {shown.map((it) => (
            <div key={it.id} className="card flex items-center gap-4 p-4">
              {it.image_url ? (
                <img src={it.image_url} alt="" className="h-16 w-16 rounded-xl object-cover" />
              ) : (
                <div className="grid h-16 w-16 place-items-center rounded-xl bg-peach-100 text-peach-300">
                  {it.type === 'lost' ? <Search size={20} /> : <PackageCheck size={20} />}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link to={`/item/${it.id}`} className="font-semibold hover:text-peach-600">
                    {it.item_name}
                  </Link>
                  <span className={`badge ${it.type === 'lost' ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-700'}`}>
                    {it.type}
                  </span>
                  {it.status === 'recovered' && (
                    <span className="badge bg-emerald-100 text-emerald-700">Recovered</span>
                  )}
                </div>
                <p className="truncate text-sm text-ink-soft">
                  {it.category} · {it.location} · {it.date_event}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button
                  onClick={() => markRecovered(it)}
                  className="grid h-9 w-9 place-items-center rounded-xl border border-peach-200 text-emerald-600 hover:bg-emerald-50"
                  title={it.status === 'recovered' ? 'Reopen report' : 'Mark as recovered'}
                >
                  <PackageOpen size={16} />
                </button>
                <button
                  onClick={() => remove(it.id)}
                  className="grid h-9 w-9 place-items-center rounded-xl border border-peach-200 text-red-500 hover:bg-red-50"
                  title="Delete report"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function NotificationsPage() {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState<Notification[] | null>(null)

  useEffect(() => {
    if (!user) return
    supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => setNotifications((data as Notification[]) ?? []))
  }, [user?.id, user])

  async function markAllRead() {
    if (!notifications) return
    const unread = notifications.filter((n) => !n.read)
    if (unread.length === 0) return
    await Promise.all(
      unread.map((n) =>
        supabase.from('notifications').update({ read: true }).eq('id', n.id)
      )
    )
    setNotifications(notifications.map((n) => ({ ...n, read: true })))
  }

  if (!notifications) {
    return <div className="grid place-items-center py-24"><Spinner /></div>
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Notifications</h1>
        {notifications.some((n) => !n.read) && (
          <button onClick={markAllRead} className="btn-secondary !px-4 !py-2 text-xs">
            Mark all read
          </button>
        )}
      </div>
      {notifications.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={<Sparkles size={24} />}
            title="No notifications"
            message="Match alerts and updates will land here."
          />
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`card flex items-start gap-3 p-5 ${!n.read ? 'border-peach-400 bg-peach-50/60' : ''}`}
            >
              <Sparkles size={18} className="mt-0.5 shrink-0 text-peach-500" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{n.title}</p>
                <p className="text-sm text-ink-soft">{n.body}</p>
                <p className="mt-1 text-xs text-ink-soft/70">
                  {new Date(n.created_at).toLocaleString()}
                </p>
              </div>
              {!n.read && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-peach-500" />}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function ProfilePage() {
  const { user, profile, refreshProfile } = useAuth()
  const [fullName, setFullName] = useState(profile?.full_name ?? '')
  const [phone, setPhone] = useState(profile?.phone ?? '')
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)

  useMemo(() => {
    setFullName(profile?.full_name ?? '')
    setPhone(profile?.phone ?? '')
  }, [profile?.full_name, profile?.phone])

  async function save() {
    setBusy(true)
    await supabase
      .from('profiles')
      .update({ full_name: fullName, phone })
      .eq('id', user!.id)
    await refreshProfile()
    setBusy(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold">Profile</h1>
      <div className="card mt-6 space-y-5 p-8">
        <div className="flex items-center gap-4">
          <div className="grid h-16 w-16 place-items-center rounded-full bg-peach-500 text-2xl font-bold text-white">
            {(fullName || user?.email || '?')[0].toUpperCase()}
          </div>
          <div>
            <p className="font-semibold">{fullName || 'Detective'}</p>
            <p className="text-sm text-ink-soft">{user?.email}</p>
          </div>
        </div>
        <div>
          <label className="label" htmlFor="p-name">Full Name</label>
          <input id="p-name" className="input" value={fullName}
            onChange={(e) => setFullName(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="p-phone">Phone Number</label>
          <input id="p-phone" className="input" value={phone} type="tel"
            onChange={(e) => setPhone(e.target.value)} />
        </div>
        <button onClick={save} disabled={busy} className="btn-primary">
          {busy ? 'Saving…' : 'Save changes'}
        </button>
        {saved && (
          <p className="text-sm font-medium text-emerald-600">Profile updated.</p>
        )}
      </div>
    </div>
  )
}
