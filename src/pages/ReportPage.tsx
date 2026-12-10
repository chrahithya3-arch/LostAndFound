import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle, CheckCircle2, Sparkles, Search, PackageCheck, Info,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { CATEGORIES, type Item, type ItemType } from '../lib/types'
import { ImageUpload } from '../components/ImageUpload'
import { computeMatches } from '../lib/matching'
import { MatchCard } from './MatchesPage'

interface FormState {
  item_name: string
  category: string
  description: string
  identifying_features: string
  date_event: string
  time_event: string
  location: string
  contact_info: string
}

const EMPTY: FormState = {
  item_name: '',
  category: '',
  description: '',
  identifying_features: '',
  date_event: '',
  time_event: '',
  location: '',
  contact_info: '',
}

export function ReportPage({ type }: { type: ItemType }) {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState<FormState>(EMPTY)
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [savedItem, setSavedItem] = useState<Item | null>(null)
  const [allItems, setAllItems] = useState<Item[]>([])
  const isLost = type === 'lost'

  function set<K extends keyof FormState>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (!user) {
      navigate('/login', { state: { from: isLost ? '/report/lost' : '/report/found' } })
      return
    }
    if (!form.item_name || !form.category || !form.date_event || !form.location) {
      setError('Please fill in the item name, category, date and location.')
      return
    }
    setBusy(true)
    const payload = {
      ...form,
      type,
      status: 'open' as const,
      image_url: imageUrl,
      contact_info:
        form.contact_info ||
        [profile?.full_name, profile?.phone].filter(Boolean).join(' · '),
    }
    const { data, error: dbErr } = await supabase
      .from('items')
      .insert(payload)
      .select()
      .single()
    setBusy(false)
    if (dbErr) {
      setError('Could not save your report. Please try again. ' + dbErr.message)
      return
    }
    const saved = data as Item
    const { data: others } = await supabase
      .from('items')
      .select('*')
      .neq('type', type)
      .limit(500)
    setAllItems((others as Item[]) ?? [])
    setSavedItem(saved)
  }

  // After-save: run matching and show results inline.
  if (savedItem) {
    const counterpartType: ItemType = isLost ? 'found' : 'lost'
    const matches = computeMatches([savedItem, ...allItems])
      .filter((m) =>
        isLost ? m.lost.id === savedItem.id : m.found.id === savedItem.id
      )
      .slice(0, 4)
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="card p-8 text-center">
          <CheckCircle2 size={48} className="mx-auto text-emerald-500" />
          <h1 className="mt-4 text-2xl font-bold">
            Your {counterpartType === 'lost' ? 'found' : 'lost'}… actually, your{' '}
            {isLost ? 'lost item' : 'found item'} report is in!
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-soft">
            {savedItem.item_name} has been reported. Our AI matching engine has
            analysed {counterpartType} reports — here is what it found.
          </p>
        </div>

        <div className="mt-8">
          <div className="mb-4 flex items-center gap-2">
            <Sparkles size={18} className="text-peach-500" />
            <h2 className="text-lg font-semibold">Potential matches</h2>
          </div>
          {matches.length === 0 ? (
            <div className="card flex items-start gap-3 p-6 text-sm text-ink-soft">
              <Info size={18} className="mt-0.5 shrink-0 text-peach-500" />
              No {counterpartType} reports match yet. We&apos;ll keep watching —
              new reports are matched automatically.
            </div>
          ) : (
            <div className="space-y-5">
              {matches.map((m) => (
                <MatchCard key={m.found.id + m.lost.id} match={m} />
              ))}
            </div>
          )}
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <button onClick={() => navigate('/dashboard')} className="btn-primary">
            Go to Dashboard
          </button>
          <button onClick={() => navigate('/browse')} className="btn-secondary">
            Browse Items
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="text-center">
        <span
          className={`badge ${isLost ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-700'}`}
        >
          {isLost ? <Search size={14} /> : <PackageCheck size={14} />}
          {isLost ? 'Lost Report' : 'Found Report'}
        </span>
        <h1 className="mt-3 text-3xl font-bold">
          {isLost ? 'Report a Lost Item' : 'Report a Found Item'}
        </h1>
        <p className="mt-2 text-sm text-ink-soft">
          {isLost
            ? 'Give us the details and our AI will hunt for matches.'
            : 'Thank you for your honesty! Help reunite this item with its owner.'}
        </p>
      </div>

      <form onSubmit={submit} className="card mt-8 space-y-5 p-8">
        {error && (
          <div className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
            <AlertCircle size={16} /> {error}
          </div>
        )}
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="item_name">Item Name *</label>
            <input id="item_name" required className="input" placeholder="e.g. Black Samsung Phone"
              value={form.item_name} onChange={(e) => set('item_name', e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="category">Category *</label>
            <select id="category" required className="input"
              value={form.category} onChange={(e) => set('category', e.target.value)}>
              <option value="" disabled>Select a category</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="label" htmlFor="description">
            {isLost ? 'Item Description' : 'Description'} *
          </label>
          <textarea id="description" required rows={4} className="input resize-none"
            placeholder={isLost ? 'What does it look like? Brand, colour, size…' : 'Describe the item without revealing unique details publicly.'}
            value={form.description} onChange={(e) => set('description', e.target.value)} />
          {!isLost && (
            <p className="mt-1.5 flex items-start gap-1.5 text-xs text-ink-soft">
              <Info size={13} className="mt-0.5 shrink-0" />
              Please do NOT share secret identifying details here — use them only
              to verify a real owner.
            </p>
          )}
        </div>

        <ImageUpload value={imageUrl} onChange={setImageUrl} label="Upload Item Image" />

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="date_event">Date {isLost ? 'Lost' : 'Found'} *</label>
            <input id="date_event" type="date" required className="input"
              value={form.date_event} onChange={(e) => set('date_event', e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="time_event">Approximate Time</label>
            <input id="time_event" type="time" className="input"
              value={form.time_event} onChange={(e) => set('time_event', e.target.value)} />
          </div>
        </div>

        <div>
          <label className="label" htmlFor="location">Location {isLost ? 'Lost' : 'Found'} *</label>
          <input id="location" required className="input"
            placeholder={isLost ? 'e.g. Central Library, 2nd floor' : 'e.g. City Park, near the fountain'}
            value={form.location} onChange={(e) => set('location', e.target.value)} />
        </div>

        <div>
          <label className="label" htmlFor="features">
            Additional {isLost ? 'Identifying Features' : 'Details'}
          </label>
          <textarea id="features" rows={3} className="input resize-none"
            placeholder={isLost ? 'Scratches, stickers, engraved name, contents…' : 'Anything that helps verify the true owner (kept private).'}
            value={form.identifying_features} onChange={(e) => set('identifying_features', e.target.value)} />
        </div>

        <div>
          <label className="label" htmlFor="contact">Contact Information</label>
          <input id="contact" className="input"
            placeholder={profile?.full_name ? `${profile.full_name} · ${profile.phone}` : 'Your name, phone or email'}
            value={form.contact_info} onChange={(e) => set('contact_info', e.target.value)} />
        </div>

        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? 'Submitting…' : isLost ? 'Submit Lost Report' : 'Submit Found Report'}
        </button>
        {!user && (
          <p className="text-center text-xs text-ink-soft">
            You&apos;ll be asked to sign in before submitting.
          </p>
        )}
      </form>
    </div>
  )
}
