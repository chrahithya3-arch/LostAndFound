import type { Item, ItemMatch, MatchBreakdown } from './types'
import { MATCH_WEIGHTS, CATEGORIES } from './types'

/*
Local matching engine.
When no external AI vision/embedding service is configured, this module scores
pairs of lost/found reports using weighted heuristics:

- Description similarity: token + character bigram overlap (bag-of-words Jaccard
  combined with Dice coefficient on bigrams), with a small synonym map so related
  words ("phone" vs "smartphone") score higher.
- Image similarity: SIMULATED. Images are hashed and compared so identical files
  score 100 and different files land in a stable, deterministic band weighted by
  shared category keywords in the description. This is clearly labelled in the UI
  as simulated analysis, not real image recognition.
- Location: token overlap of location strings (same city/area words).
- Date: compatible windows around the lost date.
- Category: exact match or adjacency in the category list.
*/

const SYNONYMS: Record<string, string[]> = {
  phone: ['smartphone', 'mobile', 'iphone', 'android', 'galaxy', 'cellphone', 'handset'],
  bag: ['backpack', 'handbag', 'satchel', 'rucksack', 'tote', 'purse'],
  wallet: ['purse', 'cardholder', 'billfold'],
  laptop: ['notebook', 'macbook', 'computer', 'chromebook'],
  headphones: ['earbuds', 'earphones', 'airpods', 'headset'],
  watch: ['smartwatch', 'timepiece', 'fitbit', 'applewatch'],
  glasses: ['spectacles', 'sunglasses', 'eyewear'],
  keys: ['keyring', 'keychain', 'keyfob'],
  bottle: ['flask', 'tumbler', 'waterbottle'],
  jewellery: ['necklace', 'ring', 'bracelet', 'earrings', 'pendant', 'chain'],
  umbrella: ['brolly', 'parasol'],
  document: ['documents', 'passport', 'id', 'license', 'card'],
  book: ['notebook', 'textbook', 'novel', 'journal'],
}

function normalize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1)
}

function expand(tokens: string[]): Set<string> {
  const out = new Set<string>()
  for (const t of tokens) {
    out.add(t)
    for (const [root, syns] of Object.entries(SYNONYMS)) {
      if (t === root || syns.includes(t)) {
        out.add(root)
        syns.forEach((s) => out.add(s))
      }
    }
  }
  return out
}

function bigrams(text: string): Set<string> {
  const s = text.toLowerCase().replace(/[^a-z0-9]/g, '')
  const out = new Set<string>()
  for (let i = 0; i < s.length - 1; i++) out.add(s.slice(i, i + 2))
  return out
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0
  let inter = 0
  for (const x of a) if (b.has(x)) inter++
  return inter / (a.size + b.size - inter)
}

function dice(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0
  let inter = 0
  for (const x of a) if (b.has(x)) inter++
  return (2 * inter) / (a.size + b.size)
}

export function descriptionSimilarity(a: Item, b: Item): number {
  const textA = `${a.item_name} ${a.description} ${a.identifying_features}`
  const textB = `${b.item_name} ${b.description} ${b.identifying_features}`
  const wordScore = jaccard(expand(normalize(textA)), expand(normalize(textB)))
  const charScore = dice(bigrams(textA), bigrams(textB))
  const colorBonus = colorMatch(textA, textB)
  return Math.min(100, Math.round((0.55 * wordScore + 0.45 * charScore) * 100 + colorBonus * 15))
}

const COLORS = [
  'black', 'white', 'red', 'blue', 'green', 'yellow', 'orange', 'purple',
  'pink', 'brown', 'grey', 'gray', 'silver', 'gold', 'beige', 'navy',
]

function colorMatch(a: string, b: string): number {
  const la = COLORS.filter((c) => a.toLowerCase().includes(c))
  const lb = COLORS.filter((c) => b.toLowerCase().includes(c))
  if (la.length === 0 || lb.length === 0) return 0
  return la.some((c) => lb.includes(c)) ? 1 : -1
}

/** Deterministic pseudo-image analysis. NOT real image recognition. */
export function simulateImageSimilarity(a: Item, b: Item): number {
  if (!a.image_url || !b.image_url) return 0
  const hash = (s: string): number => {
    let h = 0
    for (let i = 0; i < s.length; i++) {
      h = (h * 31 + s.charCodeAt(i)) | 0
    }
    return Math.abs(h)
  }
  if (a.image_url === b.image_url) return 100
  const h = (hash(a.image_url) ^ hash(b.image_url)) % 100
  const catAgree = a.category === b.category ? 25 : 0
  return Math.min(95, Math.round(30 + h * 0.4 + catAgree))
}

export function locationCompatibility(a: Item, b: Item): number {
  const ta = new Set(normalize(a.location))
  const tb = new Set(normalize(b.location))
  if (ta.size === 0 || tb.size === 0) return 40
  if (jaccard(ta, tb) >= 0.5) return 100
  const overlap = [...ta].filter((t) => tb.has(t))
  if (overlap.length > 0) return 75
  return 20
}

export function dateCompatibility(a: Item, b: Item): number {
  const da = new Date(a.date_event + 'T00:00:00').getTime()
  const db = new Date(b.date_event + 'T00:00:00').getTime()
  if (Number.isNaN(da) || Number.isNaN(db)) return 50
  const diffDays = Math.abs(da - db) / 86_400_000
  if (diffDays === 0) return 100
  if (diffDays <= 1) return 90
  if (diffDays <= 3) return 75
  if (diffDays <= 7) return 55
  if (diffDays <= 14) return 30
  return 10
}

export function categoryCompatibility(a: Item, b: Item): number {
  if (a.category === b.category) return 100
  const ia = CATEGORIES.indexOf(a.category as (typeof CATEGORIES)[number])
  const ib = CATEGORIES.indexOf(b.category as (typeof CATEGORIES)[number])
  if (ia === -1 || ib === -1) return 30
  const dist = Math.abs(ia - ib)
  if (dist <= 1) return 60
  return 25
}

export function scorePair(lost: Item, found: Item): ItemMatch {
  const breakdown: MatchBreakdown = {
    image: simulateImageSimilarity(lost, found),
    description: descriptionSimilarity(lost, found),
    location: locationCompatibility(lost, found),
    date: dateCompatibility(lost, found),
    category: categoryCompatibility(lost, found),
  }
  const score = Math.round(
    breakdown.image * MATCH_WEIGHTS.image +
      breakdown.description * MATCH_WEIGHTS.description +
      breakdown.location * MATCH_WEIGHTS.location +
      breakdown.date * MATCH_WEIGHTS.date +
      breakdown.category * MATCH_WEIGHTS.category
  )
  const confidence = score >= 80 ? 'strong' : score >= 60 ? 'possible' : 'low'
  return { lost, found, breakdown, score, confidence }
}

/** Match every lost report against every found report, best pairs first. */
export function computeMatches(items: Item[]): ItemMatch[] {
  const lost = items.filter((i) => i.type === 'lost')
  const found = items.filter((i) => i.type === 'found')
  const matches: ItemMatch[] = []
  for (const l of lost) {
    for (const f of found) {
      const m = scorePair(l, f)
      if (m.score >= 40) matches.push(m)
    }
  }
  return matches.sort((a, b) => b.score - a.score)
}

/** Matches where the given user's report is one side of the pair. */
export function matchesForUser(matches: ItemMatch[], userId: string): ItemMatch[] {
  return matches.filter(
    (m) => m.lost.user_id === userId || m.found.user_id === userId
  )
}
