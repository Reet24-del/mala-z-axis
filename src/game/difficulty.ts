import {
  DECOY_FROM_ORDER,
  DIFFICULTY_DECAY,
  FESTIVAL_EVERY,
  FLOWER_IDS,
  FLOOR_SECONDS_PER_FLOWER,
  GOLDEN_FROM_ORDER,
  MAX_PATTERN_LENGTH,
  MID_SHUFFLE_FROM_ORDER,
  PERFECT_WINDOW_MAX,
  PERFECT_WINDOW_MIN,
  SHUFFLE_FROM_ORDER,
  START_SECONDS_PER_FLOWER,
  TIME_BUFFER,
  WILTED_FROM_ORDER,
  type FlowerId,
  type ModeId,
  type RoundConfig,
  type SlotSpec,
  type SpecialKind,
} from './types'

export function hashSeed(input: string): number {
  let hash = 2166136261
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

export function todayDate(now = new Date()): string {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function dailySeed(date: string): number {
  return hashSeed(`mala-daily-${date}`)
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function patternLength(orderIndex: number): number {
  const index = Math.max(0, Math.floor(orderIndex))
  return Math.min(MAX_PATTERN_LENGTH, 4 + Math.floor(index / 2))
}

export function typesForOrder(orderIndex: number): FlowerId[] {
  const index = Math.max(0, Math.floor(orderIndex))
  if (index <= 1) return ['marigold']
  if (index <= 3) return ['marigold', 'jasmine']
  if (index <= 5) return ['marigold', 'jasmine', 'leaf']
  return [...FLOWER_IDS]
}

export function secondsPerFlower(orderIndex: number): number {
  const index = Math.max(0, Math.floor(orderIndex))
  return (
    FLOOR_SECONDS_PER_FLOWER +
    (START_SECONDS_PER_FLOWER - FLOOR_SECONDS_PER_FLOWER) * Math.exp(-index * DIFFICULTY_DECAY)
  )
}

export function timeForOrder(orderIndex: number): number {
  return patternLength(orderIndex) * secondsPerFlower(orderIndex) + TIME_BUFFER
}

export function perfectWindow(orderIndex: number): number {
  const raw = 0.35 + secondsPerFlower(orderIndex) * 0.28
  return Math.max(PERFECT_WINDOW_MIN, Math.min(PERFECT_WINDOW_MAX, raw))
}

/** Higher is harder. Designed to be non-decreasing as orders advance. */
export function difficultyOf(orderIndex: number): number {
  const index = Math.max(0, Math.floor(orderIndex))
  const types = typesForOrder(index).length
  const specials = index >= 4 ? 1.12 : index >= 2 ? 1.05 : 1
  return (patternLength(index) * types * specials) / secondsPerFlower(index)
}

export function isFestivalRush(mode: ModeId, orderIndex: number): boolean {
  if (mode === 'story') return false
  const index = Math.max(0, Math.floor(orderIndex))
  return index > 0 && (index + 1) % FESTIVAL_EVERY === 0
}

export function estimateStarTarget(pattern: SlotSpec[]): number {
  const extras = pattern.reduce((sum, slot) => {
    if (slot.special === 'golden') return sum + 250
    if (slot.special === 'wilted') return sum + 120
    return sum
  }, 0)
  return Math.max(200, Math.round((100 * pattern.length * 1.2 + extras + 600) * 0.72))
}

export function basketsShuffleAt(orderIndex: number): boolean {
  return Math.max(0, Math.floor(orderIndex)) >= SHUFFLE_FROM_ORDER
}

export function midShuffleAt(orderIndex: number): boolean {
  return Math.max(0, Math.floor(orderIndex)) >= MID_SHUFFLE_FROM_ORDER
}

export function decoysAt(orderIndex: number): boolean {
  return Math.max(0, Math.floor(orderIndex)) >= DECOY_FROM_ORDER
}

/** Jasmine and rose are the look-alike pair once decoys are in play. */
export function lookalikeOf(id: FlowerId): FlowerId | null {
  if (id === 'jasmine') return 'rose'
  if (id === 'rose') return 'jasmine'
  return null
}

export function defaultBasketOrder(): FlowerId[] {
  return [...FLOWER_IDS]
}

export function shuffledBasketOrder(seed: number, orderIndex: number, salt = 0): FlowerId[] {
  const rng = mulberry32((seed >>> 0) + Math.imul(orderIndex + 11, 0x9e3779b9) + Math.imul(salt + 1, 17))
  const order = defaultBasketOrder()
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1))
    const current = order[i]
    order[i] = order[j] ?? current
    order[j] = current
  }
  return order
}

export function basketOrderFor(orderIndex: number, seed: number, salt = 0): FlowerId[] {
  if (!basketsShuffleAt(orderIndex)) return defaultBasketOrder()
  return shuffledBasketOrder(seed, orderIndex, salt)
}

const ENDLESS_TITLES: Array<[string, string]> = [
  ['The first thread', 'Four marigolds. Tap the glowing basket.'],
  ['Morning pile', 'Keep the spacing even. Gold heads, one after another.'],
  ['Jasmine in between', 'Gold, then white. Watch for a golden bloom.'],
  ['The neighbour’s order', 'A longer thread, still one flower at a time.'],
  ['Don’t waste a bloom', 'A wilted flower will try to sneak on. Snip it.'],
  ['Wedding colours', 'Rose, leaf, gold, white — keep the combo.'],
  ['The street fills up', 'Customers don’t wait. Stay on the next flower.'],
  ['Thread in the heat', 'Faster hands, same stall.'],
]

export function orderCopy(orderIndex: number, rush: boolean): { title: string; subtitle: string } {
  if (rush) {
    return {
      title: 'Festival rush',
      subtitle: 'The street is packed. Every flower scores double.',
    }
  }
  if (orderIndex === 0) return { title: ENDLESS_TITLES[0][0], subtitle: ENDLESS_TITLES[0][1] }
  const pair = ENDLESS_TITLES[Math.min(ENDLESS_TITLES.length - 1, orderIndex)] ?? ENDLESS_TITLES[1]
  if (orderIndex >= ENDLESS_TITLES.length) {
    return {
      title: `Mala ${orderIndex + 1}`,
      subtitle: 'Keep the thread going. Don’t drop the combo.',
    }
  }
  return { title: pair[0], subtitle: pair[1] }
}

export function generateArcadeRound(orderIndex: number, seed: number, mode: ModeId): RoundConfig {
  const index = Math.max(0, Math.floor(orderIndex))
  const rng = mulberry32((seed >>> 0) + Math.imul(index + 1, 0x9e3779b9))
  const length = patternLength(index)
  const types = typesForOrder(index)
  const rush = isFestivalRush(mode, index)
  const pattern: SlotSpec[] = []

  if (index === 0) {
    for (let i = 0; i < length; i += 1) {
      pattern.push({ flower: 'marigold', special: 'none' })
    }
  } else {
    const motifLen = Math.min(length, 2 + Math.floor(rng() * Math.min(3, types.length)))
    const motif: FlowerId[] = []
    for (let i = 0; i < motifLen; i += 1) {
      motif.push(types[Math.floor(rng() * types.length)])
    }
    if (types.length > 1 && new Set(motif).size === 1 && motifLen > 1) {
      motif[1] = types[1] ?? types[0]
    }
    for (let i = 0; i < length; i += 1) {
      pattern.push({ flower: motif[i % motif.length], special: 'none' })
    }
    if (length >= types.length) {
      const present = new Set(pattern.map((slot) => slot.flower))
      types.forEach((type, typeIndex) => {
        if (!present.has(type)) {
          const at = 1 + (typeIndex % Math.max(1, length - 1))
          pattern[at] = { flower: type, special: 'none' }
        }
      })
    }
  }

  if (index >= GOLDEN_FROM_ORDER && length >= 4) {
    const goldChance = Math.min(0.9, 0.45 + index * 0.03)
    if (index === GOLDEN_FROM_ORDER || rng() < goldChance) {
      applySpecial(pattern, 'golden', rng)
    }
    if (index >= 8 && rng() < 0.4) {
      applySpecial(pattern, 'golden', rng)
    }
  }

  if (index >= WILTED_FROM_ORDER && length >= 4) {
    const wiltChance = Math.min(0.85, 0.5 + index * 0.02)
    if (index === WILTED_FROM_ORDER || rng() < wiltChance) {
      applySpecial(pattern, 'wilted', rng)
    }
  }

  if (decoysAt(index) && types.includes('jasmine') && types.includes('rose') && length >= 4) {
    // Plant at least one jasmine/rose neighbour so look-alikes actually show up.
    const at = 1 + Math.floor(rng() * Math.max(1, length - 2))
    if (pattern[at] && pattern[at + 1]) {
      const first: FlowerId = rng() < 0.5 ? 'jasmine' : 'rose'
      const second = lookalikeOf(first) ?? 'rose'
      if (pattern[at].special === 'none') pattern[at] = { flower: first, special: 'none' }
      if (pattern[at + 1].special === 'none') pattern[at + 1] = { flower: second, special: 'none' }
    }
  }

  const copy = orderCopy(index, rush)
  return {
    id: index + 1,
    title: copy.title,
    subtitle: copy.subtitle,
    pattern,
    timeSeconds: timeForOrder(index),
    festivalRush: rush,
    starTarget: estimateStarTarget(pattern),
    shuffleBaskets: mode !== 'story' && basketsShuffleAt(index),
    decoys: mode !== 'story' && decoysAt(index),
  }
}

function applySpecial(pattern: SlotSpec[], special: SpecialKind, rng: () => number): void {
  const candidates = pattern
    .map((slot, index) => ({ slot, index }))
    .filter(({ slot, index }) => index > 0 && slot.special === 'none')
  if (candidates.length === 0) return
  const pick = candidates[Math.floor(rng() * candidates.length)]
  pattern[pick.index] = { ...pick.slot, special }
}
