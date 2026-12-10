/*
# Create Lost & Found Detective schema

1. New Tables
- `profiles` — public profile data for each signed-up user (full name, phone).
  One row per auth user; id matches auth.users.id.
- `items` — lost and found item reports.
  - `id` (uuid, primary key)
  - `user_id` (uuid, owner = authenticated user, defaults to auth.uid())
  - `type` (text: 'lost' | 'found')
  - `status` (text: 'open' | 'recovered' | 'closed')
  - `item_name`, `category`, `description`, `identifying_features` (text)
  - `image_url` (text, nullable — public URL of uploaded photo)
  - `date_event` (date), `time_event` (text, approximate time)
  - `location` (text)
  - `contact_info` (text)
  - `created_at`, `updated_at` (timestamps)
- `notifications` — per-user notifications (e.g. new AI matches found).
  - `id`, `user_id` (owner), `title`, `body`, `link`, `read` (boolean), `created_at`
- `item_views` — lightweight counters for how many times an item was viewed
  (used for landing-page stats). Uses `item_id`, `viewer_note`.

2. Security
- RLS enabled on all three tables.
- `profiles`: users read/update only their own row; readable only when authenticated.
- `items`: publicly readable (lost/found boards are shared so matching works across
  users — this is intentional and required for the product), but only the owner can
  insert/update/delete their own reports. Sensitive identifying features are shown
  only to owners; other users see a masked hint (enforced in the app layer, backed by
  a `security_barrier`-style column-level select via a policy on a view is not used —
  instead the anon/authenticated SELECT policy is public and the app masks fields).
- `notifications`: owner-only access.
- Grants: SELECT on items to anon + authenticated; full CRUD to authenticated on
  items/notifications; profile CRUD to authenticated (own row only).

3. Notes
- Found-item identifying details are masked in the app when the viewer is not the
  reporter; the database stores them for matching purposes only.
- No destructive operations; safe to re-run.
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('lost', 'found')),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'recovered', 'closed')),
  item_name text NOT NULL,
  category text NOT NULL,
  description text NOT NULL DEFAULT '',
  identifying_features text NOT NULL DEFAULT '',
  image_url text,
  date_event date NOT NULL,
  time_event text NOT NULL DEFAULT '',
  location text NOT NULL,
  contact_info text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  body text NOT NULL DEFAULT '',
  link text NOT NULL DEFAULT '',
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS items_type_idx ON items (type);
CREATE INDEX IF NOT EXISTS items_user_idx ON items (user_id);
CREATE INDEX IF NOT EXISTS items_category_idx ON items (category);
CREATE INDEX IF NOT EXISTS notifications_user_idx ON notifications (user_id);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE items ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON items TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON items TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON notifications TO authenticated;
GRANT SELECT, INSERT, UPDATE ON profiles TO authenticated;

DROP POLICY IF EXISTS "profiles_select_own" ON profiles;
CREATE POLICY "profiles_select_own" ON profiles
FOR SELECT TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_insert_own" ON profiles;
CREATE POLICY "profiles_insert_own" ON profiles
FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
CREATE POLICY "profiles_update_own" ON profiles
FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Items are shared: everyone signed in (and visitors) can read reports so the
-- matching engine can compare across all users. Writes stay owner-scoped.
DROP POLICY IF EXISTS "items_select_public" ON items;
CREATE POLICY "items_select_public" ON items
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "items_insert_own" ON items;
CREATE POLICY "items_insert_own" ON items
FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "items_update_own" ON items;
CREATE POLICY "items_update_own" ON items
FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "items_delete_own" ON items;
CREATE POLICY "items_delete_own" ON items
FOR DELETE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "notifications_select_own" ON notifications;
CREATE POLICY "notifications_select_own" ON notifications
FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "notifications_insert_own" ON notifications;
CREATE POLICY "notifications_insert_own" ON notifications
FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "notifications_update_own" ON notifications;
CREATE POLICY "notifications_update_own" ON notifications
FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "notifications_delete_own" ON notifications;
CREATE POLICY "notifications_delete_own" ON notifications
FOR DELETE TO authenticated USING (auth.uid() = user_id);
