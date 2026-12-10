import { describe, it, expect } from 'vitest'
import {
  descriptionSimilarity,
  simulateImageSimilarity,
  locationCompatibility,
  dateCompatibility,
  categoryCompatibility,
  scorePair,
  computeMatches,
  matchesForUser,
} from '../lib/matching'
import { MATCH_WEIGHTS } from '../lib/types'
import { makeItem } from './fixtures'

describe('descriptionSimilarity', () => {
  it('scores identical text as 100', () => {
    const a = makeItem()
    const b = makeItem({ id: 'b' })
    expect(descriptionSimilarity(a, b)).toBe(100)
  })

  it('scores completely different items low', () => {
    const a = makeItem({ item_name: 'Blue Umbrella', description: 'A large golf umbrella' })
    const b = makeItem({ id: 'b', item_name: 'Silver Necklace', description: 'Gold chain pendant' })
    expect(descriptionSimilarity(a, b)).toBeLessThan(40)
  })

  it('understands synonyms like phone vs smartphone', () => {
    const a = makeItem({ item_name: 'Black Phone', description: 'Left it in the cafeteria' })
    const b = makeItem({
      id: 'b',
      type: 'found',
      item_name: 'Black Smartphone',
      description: 'Found in cafeteria area',
    })
    const withSynonym = descriptionSimilarity(a, b)
    const different = descriptionSimilarity(
      a,
      makeItem({ id: 'c', type: 'found', item_name: 'Wool Scarf', description: 'Red striped scarf' })
    )
    expect(withSynonym).toBeGreaterThan(different)
  })

  it('rewards matching colours', () => {
    const a = makeItem({ description: 'black phone with silver edge' })
    const b = makeItem({ id: 'b', type: 'found', description: 'black phone, silver edge' })
    const c = makeItem({ id: 'c', type: 'found', description: 'pink phone, gold edge' })
    expect(descriptionSimilarity(a, b)).toBeGreaterThan(descriptionSimilarity(a, c))
  })
})

describe('simulateImageSimilarity', () => {
  it('returns 0 when either image is missing', () => {
    const a = makeItem()
    const b = makeItem({ id: 'b', type: 'found', image_url: 'https://x.test/b.jpg' })
    expect(simulateImageSimilarity(a, b)).toBe(0)
  })

  it('is deterministic: same inputs give the same score', () => {
    const a = makeItem({ image_url: 'https://x.test/a.jpg' })
    const b = makeItem({ id: 'b', type: 'found', image_url: 'https://x.test/b.jpg' })
    expect(simulateImageSimilarity(a, b)).toBe(simulateImageSimilarity(a, b))
  })

  it('gives identical image URLs a perfect score', () => {
    const a = makeItem({ image_url: 'https://x.test/same.jpg' })
    const b = makeItem({ id: 'b', type: 'found', image_url: 'https://x.test/same.jpg' })
    expect(simulateImageSimilarity(a, b)).toBe(100)
  })
})

describe('locationCompatibility', () => {
  it('is 100 for the same location', () => {
    const a = makeItem({ location: 'Central Library' })
    const b = makeItem({ id: 'b', type: 'found', location: 'Central Library' })
    expect(locationCompatibility(a, b)).toBe(100)
  })

  it('gives partial overlap a mid-range score', () => {
    const a = makeItem({ location: 'Central Library, 2nd floor' })
    const b = makeItem({ id: 'b', type: 'found', location: 'Central Library, main entrance' })
    expect(locationCompatibility(a, b)).toBe(75)
  })

  it('gives unrelated locations a low score', () => {
    const a = makeItem({ location: 'Central Library' })
    const b = makeItem({ id: 'b', type: 'found', location: 'Swimming Pool' })
    expect(locationCompatibility(a, b)).toBe(20)
  })

  it('never rejects pairs where a location is missing', () => {
    const a = makeItem({ location: '' })
    const b = makeItem({ id: 'b', type: 'found', location: 'Somewhere' })
    expect(locationCompatibility(a, b)).toBe(40)
  })
})

describe('dateCompatibility', () => {
  it('is 100 for the same date', () => {
    const a = makeItem({ date_event: '2026-12-01' })
    const b = makeItem({ id: 'b', type: 'found', date_event: '2026-12-01' })
    expect(dateCompatibility(a, b)).toBe(100)
  })

  it('decays with distance: 1 day beats 7 days beats 30 days', () => {
    const a = makeItem({ date_event: '2026-12-01' })
    const d1 = makeItem({ id: 'b', type: 'found', date_event: '2026-12-02' })
    const d7 = makeItem({ id: 'c', type: 'found', date_event: '2026-12-08' })
    const d30 = makeItem({ id: 'd', type: 'found', date_event: '2026-12-31' })
    const near = dateCompatibility(a, d1)
    const week = dateCompatibility(a, d7)
    const month = dateCompatibility(a, d30)
    expect(near).toBeGreaterThan(week)
    expect(week).toBeGreaterThan(month)
    expect(near).toBe(90)
    expect(week).toBe(55)
    expect(month).toBe(10)
  })

  it('falls back to 50 on unparsable dates', () => {
    const a = makeItem({ date_event: 'not-a-date' })
    const b = makeItem({ id: 'b', type: 'found', date_event: '2026-12-01' })
    expect(dateCompatibility(a, b)).toBe(50)
  })
})

describe('categoryCompatibility', () => {
  it('is 100 for the same category', () => {
    const a = makeItem({ category: 'Electronics' })
    const b = makeItem({ id: 'b', type: 'found', category: 'Electronics' })
    expect(categoryCompatibility(a, b)).toBe(100)
  })

  it('is lower for unrelated categories', () => {
    const a = makeItem({ category: 'Electronics' })
    const b = makeItem({ id: 'b', type: 'found', category: 'Clothing' })
    expect(categoryCompatibility(a, b)).toBeLessThan(50)
  })
})

describe('scorePair (weighted overall score)', () => {
  it('combines dimensions with the configured weights', () => {
    const lost = makeItem({
      item_name: 'Black Samsung Phone',
      description: 'black smartphone left in cafeteria',
      location: 'Central Library',
      date_event: '2026-12-01',
      category: 'Electronics',
    })
    const found = makeItem({
      id: 'f1',
      type: 'found',
      item_name: 'Black Android Smartphone',
      description: 'black phone found in the cafeteria',
      location: 'Central Library',
      date_event: '2026-12-01',
      category: 'Electronics',
    })
    const m = scorePair(lost, found)
    const expected = Math.round(
      m.breakdown.image * MATCH_WEIGHTS.image +
        m.breakdown.description * MATCH_WEIGHTS.description +
        m.breakdown.location * MATCH_WEIGHTS.location +
        m.breakdown.date * MATCH_WEIGHTS.date +
        m.breakdown.category * MATCH_WEIGHTS.category
    )
    expect(m.score).toBe(expected)
    expect(m.score).toBeGreaterThan(60)
  })

  it('labels 80+ as strong, 60-79 as possible, below 60 as low', () => {
    const verySimilar = scorePair(
      makeItem({ image_url: 'https://x.test/same.jpg' }),
      makeItem({
        id: 'f1',
        type: 'found',
        item_name: 'Black Samsung Phone',
        image_url: 'https://x.test/same.jpg',
      })
    )
    expect(verySimilar.confidence).toBe('strong')
    expect(verySimilar.score).toBeGreaterThanOrEqual(80)

    const low = scorePair(
      makeItem({ item_name: 'Blue Umbrella', description: 'golf umbrella' }),
      makeItem({ id: 'f2', type: 'found', item_name: 'Gold Ring', description: 'wedding band', category: 'Jewellery' })
    )
    expect(low.confidence).toBe('low')
    expect(low.score).toBeLessThan(60)
  })

  it('keeps the score within 0-100', () => {
    const m = scorePair(makeItem(), makeItem({ id: 'f1', type: 'found' }))
    expect(m.score).toBeGreaterThanOrEqual(0)
    expect(m.score).toBeLessThanOrEqual(100)
  })
})

describe('computeMatches', () => {
  it('only pairs lost with found reports', () => {
    const a = makeItem()
    const b = makeItem({ id: 'b', type: 'lost' })
    const matches = computeMatches([a, b])
    expect(matches).toHaveLength(0)
  })

  it('finds a match when a counterpart exists and sorts best first', () => {
    const lost = makeItem({ item_name: 'Black Samsung Phone', location: 'Central Library' })
    const found1 = makeItem({
      id: 'f1',
      type: 'found',
      item_name: 'Black Samsung Phone',
      location: 'Central Library',
    })
    const found2 = makeItem({
      id: 'f2',
      type: 'found',
      item_name: 'Gold Ring',
      category: 'Jewellery',
      location: 'Swimming Pool',
    })
    const matches = computeMatches([lost, found1, found2])
    expect(matches.length).toBe(2)
    expect(matches[0].score).toBeGreaterThanOrEqual(matches[1].score)
    expect(matches[0].found.id).toBe('f1')
  })

  it('drops pairs below the 40-point relevance floor', () => {
    const lost = makeItem({ item_name: 'Blue Umbrella', description: 'golf umbrella' })
    const found = makeItem({
      id: 'f1',
      type: 'found',
      item_name: 'Gold Ring',
      description: 'wedding band engraved',
      category: 'Jewellery',
      location: 'Swimming Pool',
      date_event: '2026-11-01',
    })
    expect(computeMatches([lost, found])).toHaveLength(0)
  })

  it('returns only matches involving the given user', () => {
    const mine = makeItem()
    const theirs = makeItem({ id: 'b', user_id: 'user-2' })
    const found = makeItem({ id: 'f1', type: 'found', user_id: 'user-3' })
    const found2 = makeItem({ id: 'f2', type: 'found', user_id: 'user-1' })
    const userMatches = matchesForUser(computeMatches([mine, theirs, found, found2]), 'user-1')
    expect(userMatches.length).toBeGreaterThan(0)
    userMatches.forEach((m) => {
      expect(m.lost.user_id === 'user-1' || m.found.user_id === 'user-1').toBe(true)
    })
  })
})
