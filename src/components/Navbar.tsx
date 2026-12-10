import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Search, LogOut, LayoutDashboard, UserRound } from 'lucide-react'
import { useAuth } from '../lib/auth'

export function Navbar() {
  const { user, profile, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  const links = [
    { to: '/', label: 'Home' },
    { to: '/browse', label: 'Explore Items' },
    { to: '/how-it-works', label: 'How It Works' },
    { to: '/about', label: 'About' },
  ]

  async function handleLogout() {
    await signOut()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-peach-200/60 bg-cream/90 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-bold">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-peach-500 text-white shadow-card">
            <Search size={18} />
          </span>
          <span className="text-base sm:text-lg">
            The Lost &amp; Found <span className="text-peach-500">Detective</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-peach-100 text-peach-600'
                    : 'text-ink-soft hover:bg-peach-100/60 hover:text-ink'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <>
              <Link
                to="/dashboard"
                className="btn-ghost"
                title="Dashboard"
              >
                <LayoutDashboard size={18} />
                <span>{profile?.full_name?.split(' ')[0] || 'Dashboard'}</span>
              </Link>
              <button onClick={handleLogout} className="btn-ghost" title="Log out">
                <LogOut size={18} />
              </button>
              <Link to="/report/lost" className="btn-primary !px-5 !py-2.5">
                Report an Item
              </Link>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">
                <UserRound size={18} />
                Login / Sign Up
              </Link>
              <Link to="/report/lost" className="btn-primary !px-5 !py-2.5">
                Report an Item
              </Link>
            </>
          )}
        </div>

        <button
          className="grid h-10 w-10 place-items-center rounded-xl lg:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          <div className="space-y-1.5">
            <span
              className={`block h-0.5 w-6 bg-ink transition-transform ${open ? 'translate-y-2 rotate-45' : ''}`}
            />
            <span className={`block h-0.5 w-6 bg-ink transition-opacity ${open ? 'opacity-0' : ''}`} />
            <span
              className={`block h-0.5 w-6 bg-ink transition-transform ${open ? '-translate-y-2 -rotate-45' : ''}`}
            />
          </div>
        </button>
      </nav>

      {open && (
        <div className="border-t border-peach-200/60 bg-cream px-4 py-3 lg:hidden animate-fade-in">
          <div className="flex flex-col gap-1">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-2.5 text-sm font-medium ${
                    isActive ? 'bg-peach-100 text-peach-600' : 'text-ink-soft'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
            <div className="my-2 h-px bg-peach-200/60" />
            {user ? (
              <>
                <Link to="/dashboard" onClick={() => setOpen(false)} className="rounded-xl px-4 py-2.5 text-sm font-medium text-ink-soft">
                  Dashboard
                </Link>
                <button onClick={handleLogout} className="rounded-xl px-4 py-2.5 text-left text-sm font-medium text-ink-soft">
                  Log out
                </button>
              </>
            ) : (
              <Link to="/login" onClick={() => setOpen(false)} className="rounded-xl px-4 py-2.5 text-sm font-medium text-ink-soft">
                Login / Sign Up
              </Link>
            )}
            <Link to="/report/lost" onClick={() => setOpen(false)} className="btn-primary mt-2">
              Report an Item
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
