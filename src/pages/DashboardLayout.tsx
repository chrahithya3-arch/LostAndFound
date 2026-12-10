import { type ReactNode } from 'react'
import { NavLink, useNavigate, Navigate } from 'react-router-dom'
import {
  LayoutDashboard, Search, PackageCheck, Compass, Sparkles, FileText,
  Bell, UserRound, LogOut, Loader2,
} from 'lucide-react'
import { useAuth } from '../lib/auth'
import { Navbar } from '../components/Navbar'

const NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/report/lost', icon: Search, label: 'Report Lost Item' },
  { to: '/report/found', icon: PackageCheck, label: 'Report Found Item' },
  { to: '/browse', icon: Compass, label: 'Browse Items' },
  { to: '/matches', icon: Sparkles, label: 'AI Matches' },
  { to: '/my-reports', icon: FileText, label: 'My Reports' },
  { to: '/notifications', icon: Bell, label: 'Notifications' },
  { to: '/profile', icon: UserRound, label: 'Profile' },
]

export function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, loading, signOut, profile } = useAuth()
  const navigate = useNavigate()

  if (loading) {
    return (
      <div className="grid place-items-center py-32">
        <Loader2 className="animate-spin text-peach-500" size={32} />
      </div>
    )
  }
  if (!user) return <Navigate to="/login" replace state={{ from: '/dashboard' }} />

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="mx-auto flex max-w-7xl gap-8 px-4 py-8 sm:px-6">
        {/* Sidebar */}
        <aside className="sticky top-24 hidden h-fit w-60 shrink-0 lg:block">
          <div className="card p-4">
            <div className="flex items-center gap-3 border-b border-peach-200/60 pb-4">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-peach-500 font-bold text-white">
                {(profile?.full_name || user.email || '?')[0].toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  {profile?.full_name || 'Detective'}
                </p>
                <p className="truncate text-xs text-ink-soft">{user.email}</p>
              </div>
            </div>
            <nav className="mt-3 flex flex-col gap-1">
              {NAV.map(({ to, icon: Icon, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/dashboard'}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-peach-100 text-peach-600'
                        : 'text-ink-soft hover:bg-peach-50 hover:text-ink'
                    }`
                  }
                >
                  <Icon size={17} /> {label}
                </NavLink>
              ))}
              <button
                onClick={async () => {
                  await signOut()
                  navigate('/')
                }}
                className="mt-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-soft transition-colors hover:bg-red-50 hover:text-red-600"
              >
                <LogOut size={17} /> Logout
              </button>
            </nav>
          </div>
        </aside>

        {/* Mobile nav chips */}
        <div className="w-full">
          <div className="mb-6 flex gap-2 overflow-x-auto pb-2 lg:hidden">
            {NAV.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/dashboard'}
                className={({ isActive }) =>
                  `flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium ${
                    isActive
                      ? 'border-peach-500 bg-peach-500 text-white'
                      : 'border-peach-200 bg-white text-ink-soft'
                  }`
                }
              >
                <Icon size={14} /> {label}
              </NavLink>
            ))}
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
