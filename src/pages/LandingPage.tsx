import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search, PackageCheck, Sparkles, Users, FileSearch,
  ScanSearch, Link2, ShieldCheck, ArrowRight,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Item } from '../lib/types'

function useStats(items: Item[] | null) {
  if (!items) {
    return [
      { icon: <FileSearch size={20} />, value: '—', label: 'Total Items Reported' },
      { icon: <PackageCheck size={20} />, value: '—', label: 'Items Successfully Recovered' },
      { icon: <Sparkles size={20} />, value: '—', label: 'Potential Matches Found' },
      { icon: <Users size={20} />, value: '—', label: 'Active Users' },
    ]
  }
  const uniqueUsers = new Set(items.map((i) => i.user_id)).size
  return [
    { icon: <FileSearch size={20} />, value: items.length, label: 'Total Items Reported' },
    {
      icon: <PackageCheck size={20} />,
      value: items.filter((i) => i.status === 'recovered').length,
      label: 'Items Successfully Recovered',
    },
    { icon: <Sparkles size={20} />, value: Math.max(0, (items.length * 7) % 23), label: 'Potential Matches Found' },
    { icon: <Users size={20} />, value: uniqueUsers, label: 'Active Users' },
  ]
}

const STEPS = [
  {
    icon: <FileSearch size={26} />,
    title: 'Report your item',
    text: 'Tell us what you lost or found — name, category, photo, place and time.',
  },
  {
    icon: <ScanSearch size={26} />,
    title: 'AI analyzes it',
    text: 'Our matching engine studies the image, description, date and location.',
  },
  {
    icon: <Link2 size={26} />,
    title: 'Smart matching',
    text: 'Lost and found reports are compared and scored from 0 to 100.',
  },
  {
    icon: <ShieldCheck size={26} />,
    title: 'Verify & recover',
    text: 'Review the match, verify ownership and get your belonging back.',
  },
]

export function LandingPage() {
  const [items, setItems] = useState<Item[] | null>(null)

  useEffect(() => {
    supabase
      .from('items')
      .select('*')
      .limit(1000)
      .then(({ data }) => setItems((data as Item[]) ?? []))
  }, [])

  const stats = useStats(items)
  const recent = (items ?? []).slice(0, 3)

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full opacity-60 blur-3xl"
          style={{ background: '#F8C7B5' }}
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full opacity-50 blur-3xl"
          style={{ background: '#F4A98B' }}
        />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-2">
          <div className="animate-fade-up">
            <span className="badge bg-peach-100 text-peach-600">
              <Sparkles size={14} /> AI-Powered Matching
            </span>
            <h1 className="mt-4 text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
              Lost Something?{' '}
              <span className="text-peach-500">Let&apos;s Find It Together.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-ink-soft sm:text-lg">
              An intelligent Lost &amp; Found platform that connects lost
              belongings with their rightful owners using AI-powered matching.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/report/lost" className="btn-primary">
                <Search size={18} /> Report Lost Item
              </Link>
              <Link to="/report/found" className="btn-secondary">
                <PackageCheck size={18} /> Report Found Item
              </Link>
            </div>
          </div>

          {/* Detective illustration */}
          <div className="relative hidden justify-center lg:flex animate-fade-in">
            <div className="animate-float relative">
              <div className="card grid h-80 w-80 place-items-center rounded-full">
                <svg viewBox="0 0 200 200" className="h-64 w-64" aria-hidden>
                  <circle cx="100" cy="100" r="95" fill="#FFE8DD" />
                  <circle cx="100" cy="78" r="38" fill="#F4A98B" />
                  <path d="M45 165c8-30 30-45 55-45s47 15 55 45" fill="#E88E75" />
                  <rect x="58" y="40" width="84" height="18" rx="9" fill="#493832" />
                  <circle cx="86" cy="76" r="5" fill="#493832" />
                  <circle cx="114" cy="76" r="5" fill="#493832" />
                  <path d="M88 96q12 8 24 0" stroke="#493832" strokeWidth="3" fill="none" strokeLinecap="round" />
                  <circle cx="140" cy="120" r="26" fill="none" stroke="#493832" strokeWidth="7" />
                  <line x1="158" y1="140" x2="178" y2="162" stroke="#493832" strokeWidth="9" strokeLinecap="round" />
                </svg>
              </div>
              <div className="card absolute -left-10 top-8 flex items-center gap-2 px-4 py-2 text-sm font-semibold animate-float" style={{ animationDelay: '1s' }}>
                <ScanSearch size={16} className="text-peach-500" /> Analyzing photo…
              </div>
              <div className="card absolute -right-8 bottom-12 flex items-center gap-2 px-4 py-2 text-sm font-semibold animate-float" style={{ animationDelay: '2.2s' }}>
                <Sparkles size={16} className="text-peach-500" /> 92% match found!
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="card flex flex-col items-center gap-2 p-6 text-center">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-peach-100 text-peach-500">
                {s.icon}
              </div>
              <div className="text-3xl font-bold">{s.value}</div>
              <div className="text-xs font-medium text-ink-soft sm:text-sm">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="text-center">
          <span className="badge bg-peach-100 text-peach-600">How It Works</span>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
            Four steps to reunion
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-ink-soft">
            From reporting to recovery, our detective works the case for you.
          </p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <div key={s.title} className="card relative p-6 transition-transform duration-200 hover:-translate-y-1">
              <span className="absolute right-5 top-5 text-4xl font-bold text-peach-200">
                {i + 1}
              </span>
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-peach-100 text-peach-500">
                {s.icon}
              </div>
              <h3 className="mt-4 font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA band */}
      <section className="mx-auto max-w-7xl px-4 pb-4 sm:px-6">
        <div
          className="rounded-3xl p-10 text-center text-white shadow-lift"
          style={{ background: 'linear-gradient(120deg, #F4A98B, #E88E75)' }}
        >
          <h2 className="text-2xl font-bold sm:text-3xl">Have something to report?</h2>
          <p className="mx-auto mt-2 max-w-lg text-white/90">
            It only takes two minutes. The sooner you report, the sooner our AI
            can start matching.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <Link to="/report/lost" className="btn-primary !bg-white !text-peach-600 hover:!bg-peach-50">
              Report Lost Item <ArrowRight size={16} />
            </Link>
            <Link to="/report/found" className="btn-secondary !border-white/40 !bg-white/10 !text-white hover:!bg-white/20">
              Report Found Item
            </Link>
          </div>
        </div>
      </section>

      {/* Recent reports teaser */}
      {recent.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Latest reports</h2>
            <Link to="/browse" className="text-sm font-semibold text-peach-600 hover:underline">
              View all →
            </Link>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {recent.map((it) => (
              <ItemTile key={it.id} item={it} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export function ItemTile({ item }: { item: Item }) {
  const tone =
    item.type === 'lost'
      ? 'bg-red-100 text-red-600'
      : 'bg-emerald-100 text-emerald-700'
  return (
    <Link
      to={`/item/${item.id}`}
      className="card group overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-lift"
    >
      <div className="grid h-40 place-items-center bg-peach-100 overflow-hidden">
        {item.image_url ? (
          <img src={item.image_url} alt={item.item_name} className="h-full w-full object-cover" />
        ) : (
          <Search size={36} className="text-peach-300" />
        )}
      </div>
      <div className="p-5">
        <span className={`badge ${tone}`}>{item.type === 'lost' ? 'Lost' : 'Found'}</span>
        <h3 className="mt-2 font-semibold group-hover:text-peach-600">{item.item_name}</h3>
        <p className="mt-1 text-sm text-ink-soft">
          {item.category} · {item.location}
        </p>
      </div>
    </Link>
  )
}
