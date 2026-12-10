import { Link } from 'react-router-dom'
import { ScanSearch, Brain, MapPinned, ShieldCheck, Sparkles } from 'lucide-react'

export function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <div className="text-center">
        <span className="badge bg-peach-100 text-peach-600">How It Works</span>
        <h1 className="mt-3 text-4xl font-bold">From lost to found in four steps</h1>
      </div>

      <div className="mt-12 space-y-6">
        {[
          {
            icon: <ScanSearch size={24} />,
            title: '1. Report your lost or found item',
            text: 'Fill in the item name, category, description, photo, date, time and location. Reporting takes about two minutes.',
          },
          {
            icon: <Brain size={24} />,
            title: '2. AI analyzes the image and description',
            text: 'Our engine studies the details you provide — key words, colours, brands, categories and timing — to build a profile of the item.',
          },
          {
            icon: <Sparkles size={24} />,
            title: '3. Smart matching finds possible matches',
            text: 'Every lost report is compared with every found report and scored 0–100 on image similarity, description, location, date and category.',
          },
          {
            icon: <ShieldCheck size={24} />,
            title: '4. Verify ownership and recover your item',
            text: 'When a match looks right, contact the reporter and verify ownership privately before the item changes hands.',
          },
        ].map((s) => (
          <div key={s.title} className="card flex gap-5 p-7">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-peach-100 text-peach-500">
              {s.icon}
            </div>
            <div>
              <h2 className="font-semibold">{s.title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">{s.text}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 rounded-3xl bg-blush p-8 text-center">
        <h2 className="text-xl font-bold">Ready to try it?</h2>
        <div className="mt-4 flex flex-wrap justify-center gap-4">
          <Link to="/report/lost" className="btn-primary">Report Lost Item</Link>
          <Link to="/report/found" className="btn-secondary">Report Found Item</Link>
        </div>
      </div>
    </div>
  )
}

export function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <div className="text-center">
        <span className="badge bg-peach-100 text-peach-600">About</span>
        <h1 className="mt-3 text-4xl font-bold">The Lost &amp; Found Detective</h1>
      </div>
      <div className="card mt-10 space-y-5 p-9 leading-relaxed">
        <p>
          Every year, millions of belongings go missing — phones on park benches,
          wallets in lecture halls, jackets in cafés. Most are never reunited with
          their owners, not because nobody found them, but because{' '}
          <strong>the two sides never meet</strong>.
        </p>
        <p>
          The Lost &amp; Found Detective closes that gap. It is a community
          platform where anyone can report a lost or found item, and an
          AI-powered matching engine works behind the scenes comparing every new
          report against all others — looking at images, descriptions, categories,
          dates and locations.
        </p>
        <h2 className="pt-2 text-xl font-semibold">Our matching engine</h2>
        <p className="flex items-start gap-2 text-sm text-ink-soft">
          <MapPinned size={16} className="mt-0.5 shrink-0 text-peach-500" />
          Reports are scored on five dimensions and weighted into a single
          0–100 match score: image similarity (35%), description (30%),
          location (15%), date (10%) and category (10%).
        </p>
        <h2 className="pt-2 text-xl font-semibold">Privacy first</h2>
        <p className="flex items-start gap-2 text-sm text-ink-soft">
          <ShieldCheck size={16} className="mt-0.5 shrink-0 text-peach-500" />
          Found-item verification details are never shown publicly. Only the
          reporter sees them, so the person claiming an item must prove
          ownership to the reporter directly.
        </p>
        <p className="rounded-2xl bg-peach-50 p-4 text-sm text-ink-soft">
          Matches are leads, not verdicts. The engine never claims an item
          belongs to someone — a human always verifies.
        </p>
      </div>
    </div>
  )
}

export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-bold">Privacy Policy</h1>
      <div className="card mt-8 space-y-4 p-9 text-sm leading-relaxed text-ink-soft">
        <p>
          <strong className="text-ink">What we collect.</strong> Your name, email,
          phone number and the content of the reports you create, including
          photos you upload.
        </p>
        <p>
          <strong className="text-ink">What is public.</strong> Lost reports and
          the general details of found reports (name, category, rough location
          and date) are visible to other users so matching can work.
        </p>
        <p>
          <strong className="text-ink">What stays private.</strong> Found-item
          verification details and your contact information are only shown to
          signed-in users viewing their own reports. Other users contact you
          through the details you choose to publish in a report.
        </p>
        <p>
          <strong className="text-ink">AI disclosures.</strong> Image similarity
          is currently simulated for demonstration purposes and clearly labelled
          as such. Match scores are heuristic suggestions, never proof of
          ownership.
        </p>
        <p>
          <strong className="text-ink">Deleting your data.</strong> You can
          delete any report from &quot;My Reports&quot; at any time. Deleting your
          account removes your profile.
        </p>
      </div>
    </div>
  )
}
