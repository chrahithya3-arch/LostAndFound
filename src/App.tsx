import { HashRouter, Routes, Route, useParams } from 'react-router-dom'
import { AuthProvider } from './lib/auth'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { LandingPage } from './pages/LandingPage'
import { LoginPage, SignupPage } from './pages/AuthPages'
import { ReportPage } from './pages/ReportPage'
import { BrowsePage, ItemDetailPage } from './pages/BrowsePage'
import { MatchesPage } from './pages/MatchesPage'
import { DashboardLayout } from './pages/DashboardLayout'
import { DashboardHome } from './pages/DashboardHome'
import { MyReportsPage, NotificationsPage, ProfilePage } from './pages/ManagePages'
import { HowItWorksPage, AboutPage, PrivacyPage } from './pages/StaticPages'
import type { ItemType } from './lib/types'

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  )
}

function ItemDetailWrapper() {
  const { id } = useParams<{ id: string }>()
  return <ItemDetailPage id={id ?? ''} />
}

function ReportWrapper() {
  const { type } = useParams<{ type: string }>()
  const safeType: ItemType = type === 'found' ? 'found' : 'lost'
  return <ReportPage key={safeType} type={safeType} />
}

function NotFound() {
  return (
    <div className="grid place-items-center px-4 py-32 text-center">
      <span className="text-6xl">🔎</span>
      <h1 className="mt-4 text-3xl font-bold">Page not found</h1>
      <p className="mt-2 text-ink-soft">This trail went cold.</p>
      <a href="#/" className="btn-primary mt-6">Back home</a>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<Shell><LandingPage /></Shell>} />
          <Route path="/login" element={<Shell><LoginPage /></Shell>} />
          <Route path="/signup" element={<Shell><SignupPage /></Shell>} />
          <Route path="/browse" element={<Shell><BrowsePage /></Shell>} />
          <Route path="/item/:id" element={<Shell><ItemDetailWrapper /></Shell>} />
          <Route path="/matches" element={<Shell><MatchesPage /></Shell>} />
          <Route path="/how-it-works" element={<Shell><HowItWorksPage /></Shell>} />
          <Route path="/about" element={<Shell><AboutPage /></Shell>} />
          <Route path="/privacy" element={<Shell><PrivacyPage /></Shell>} />
          <Route path="/report/:type" element={<Shell><ReportWrapper /></Shell>} />
          <Route path="/dashboard" element={<DashboardLayout><DashboardHome /></DashboardLayout>} />
          <Route path="/my-reports" element={<DashboardLayout><MyReportsPage /></DashboardLayout>} />
          <Route path="/notifications" element={<DashboardLayout><NotificationsPage /></DashboardLayout>} />
          <Route path="/profile" element={<DashboardLayout><ProfilePage /></DashboardLayout>} />
          <Route path="*" element={<Shell><NotFound /></Shell>} />
        </Routes>
      </HashRouter>
    </AuthProvider>
  )
}
