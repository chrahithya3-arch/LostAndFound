import { Link } from 'react-router-dom'
import { Search, Mail, MapPin, Phone } from 'lucide-react'

export function Footer() {
  return (
    <footer className="mt-20 border-t border-peach-200/60 bg-blush">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2 font-bold">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-peach-500 text-white">
              <Search size={18} />
            </span>
            <span>
              The Lost &amp; Found <span className="text-peach-500">Detective</span>
            </span>
          </div>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-soft">
            Connecting lost belongings with their rightful owners through
            intelligent matching.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">
            Quick Links
          </h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/browse" className="hover:text-peach-600">Explore Items</Link></li>
            <li><Link to="/how-it-works" className="hover:text-peach-600">How It Works</Link></li>
            <li><Link to="/report/lost" className="hover:text-peach-600">Report a Lost Item</Link></li>
            <li><Link to="/report/found" className="hover:text-peach-600">Report a Found Item</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">
            Contact
          </h4>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft">
            <li className="flex items-center gap-2">
              <Mail size={15} className="text-peach-500" /> hello@lostandfound.detective
            </li>
            <li className="flex items-center gap-2">
              <Phone size={15} className="text-peach-500" /> +1 (555) 010-2030
            </li>
            <li className="flex items-center gap-2">
              <MapPin size={15} className="text-peach-500" /> 42 detective Lane, Springfield
            </li>
          </ul>
          <div className="mt-4 flex gap-3 text-sm">
            <a href="#" className="rounded-full border border-peach-300 bg-white px-3 py-1 hover:bg-peach-100 transition-colors">Twitter</a>
            <a href="#" className="rounded-full border border-peach-300 bg-white px-3 py-1 hover:bg-peach-100 transition-colors">Instagram</a>
            <a href="#" className="rounded-full border border-peach-300 bg-white px-3 py-1 hover:bg-peach-100 transition-colors">LinkedIn</a>
          </div>
        </div>
      </div>

      <div className="border-t border-peach-200/60 py-4 text-center text-xs text-ink-soft">
        © {new Date().getFullYear()} The Lost &amp; Found Detective ·{' '}
        <Link to="/privacy" className="hover:text-peach-600">Privacy Policy</Link> ·{' '}
        AI matches are suggestions only and never prove ownership.
      </div>
    </footer>
  )
}
