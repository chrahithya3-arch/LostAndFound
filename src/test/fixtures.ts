import type { Item, Profile } from '../lib/types'

export const TEST_USER_ID = 'user-1'
export const OTHER_USER_ID = 'user-2'

export function makeItem(overrides: Partial<Item> = {}): Item {
  return {
    id: overrides.id ?? crypto.randomUUID(),
    user_id: TEST_USER_ID,
    type: 'lost',
    status: 'open',
    item_name: 'Black Samsung Phone',
    category: 'Electronics',
    description: 'A black smartphone with a cracked screen protector',
    identifying_features: 'Sticker of a cat on the case',
    image_url: null,
    date_event: '2026-12-01',
    time_event: '14:30',
    location: 'Central Library, 2nd floor',
    contact_info: 'ada@example.com',
    created_at: '2026-12-01T10:00:00Z',
    updated_at: '2026-12-01T10:00:00Z',
    ...overrides,
  }
}

export function makeProfile(overrides: Partial<Profile> = {}): Profile {
  return {
    id: TEST_USER_ID,
    full_name: 'Ada Lovelace',
    phone: '+1 555 010 2030',
    created_at: '2026-12-01T09:00:00Z',
    ...overrides,
  }
}

export const testUser = {
  id: TEST_USER_ID,
  email: 'ada@example.com',
  aud: 'authenticated',
  role: 'authenticated',
  app_metadata: {},
  user_metadata: {},
  created_at: '2026-12-01T09:00:00Z',
} as never
