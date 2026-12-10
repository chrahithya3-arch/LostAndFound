# Project memory

## Product intent & audience

- App: "The Lost & Found Detective" — AI-powered Lost & Found web app that matches lost and found item reports via images, descriptions, dates, times, and locations.
- Audience: general public recovering lost belongings; demo target is a college hackathon — must look like a professional startup product.
- Core flows: report lost item, report found item, AI matching with scores, ownership verification, recovery tracking.

## Brand personality & voice

- Trustworthy, helpful, intelligent-detective theme; 🔎 detective motif in logo/illustration.
- Honest about AI limitations (e.g., clearly labels simulated image analysis; never claims a match proves ownership).

## Visual design & UX direction

- Peach aesthetic theme; palette: bg #FFF5F0 / #FFE8DD, peach #F4A98B / #F8C7B5, coral accent #E88E75, white cards, text #493832 / #927C73, borders #F3D8CD.
- Premium SaaS look: rounded cards/buttons, soft shadows, subtle gradients, minimal animations, Poppins or Inter typography, simple line icons, limited color range.
- Landing page: hero ("Lost Something? Let's Find It Together."), dual CTAs (Report Lost / Report Found), detective illustration, live stat cards from DB, 4-step How It Works, footer.
- App shell: dashboard with 9-item sidebar (Dashboard, Report Lost, Report Found, Browse, AI Matches, My Reports, Notifications, Profile, Logout); stats, activity timeline, match cards with score rings + per-dimension bars + confidence labels (80–100% Strong, 60–79% Possible, <60% Low).
- Fully responsive (desktop/tablet/mobile).

## Decisions, constraints & rationale

- Supabase is the backend: auth (email/password with validation, visibility toggle, logout, protected routes), Postgres tables (users, item reports, matches, notifications), and a storage bucket for item photos with per-user folder upload paths.
- Matching engine: weighted score 0–100 — image 35%, description 30%, location 15%, date 10%, category 10% (weights configurable). Local algorithm handles text/category/date/location matching; no vision API configured, so image analysis is simulated and disclosed as such.
- Description matching supports synonyms (e.g., phone ↔ smartphone) and color awareness.
- Found-item identifying details are hidden from public view; report forms warn reporters not to reveal secret details.
- Matches pair only lost ↔ found reports; engine runs immediately after each submission and surfaces results plus notifications.
- My Reports supports delete and "mark as recovered"; Explore page has search and category filters.

## Open questions & assumptions

- Real vision AI / semantic embedding service is not integrated — image similarity is simulated; may need an external API later.
- No geolocation/distance service yet — location matching is text-based.
- User's request text appeared truncated at the match-card spec; some match-result UI details were inferred.
- Verification/ownership-confirmation workflow beyond "mark as recovered" is minimal; contact exchange happens via provided contact info.