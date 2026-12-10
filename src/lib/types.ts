export const CATEGORIES = [
  'Electronics',
  'Bags',
  'Wallets',
  'Documents',
  'Jewellery',
  'Clothing',
  'Books',
  'Keys',
  'Accessories',
  'Others',
] as const

export type Category = (typeof CATEGORIES)[number]

export type ItemType = 'lost' | 'found'
export type ItemStatus = 'open' | 'recovered' | 'closed'

export interface Item {
  id: string
  user_id: string
  type: ItemType
  status: ItemStatus
  item_name: string
  category: string
  description: string
  identifying_features: string
  image_url: string | null
  date_event: string
  time_event: string
  location: string
  contact_info: string
  created_at: string
  updated_at: string
}

export interface Profile {
  id: string
  full_name: string
  phone: string
  created_at: string
}

export interface Notification {
  id: string
  user_id: string
  title: string
  body: string
  link: string
  read: boolean
  created_at: string
}

/** Similarity scores for one lost-vs-found pair, each 0-100. */
export interface MatchBreakdown {
  image: number
  description: number
  location: number
  date: number
  category: number
}

export interface ItemMatch {
  lost: Item
  found: Item
  breakdown: MatchBreakdown
  score: number
  confidence: 'strong' | 'possible' | 'low'
}

/** Weights for the matching engine, must sum to 1. */
export const MATCH_WEIGHTS = {
  image: 0.35,
  description: 0.3,
  location: 0.15,
  date: 0.1,
  category: 0.1,
}

export function confidenceLabel(score: number): {
  label: string
  tone: string
} {
  if (score >= 80)
    return { label: 'Strong Match', tone: 'bg-emerald-100 text-emerald-700' }
  if (score >= 60)
    return { label: 'Possible Match', tone: 'bg-amber-100 text-amber-700' }
  return { label: 'Low Confidence', tone: 'bg-peach-100 text-ink-soft' }
}
