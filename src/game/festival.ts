import { mulberry32 } from './difficulty'
import type { SlotSpec } from './types'

export const BARRIER_FREE_ORDERS = 3
export const BLESSING_EVERY = 3
export const MAX_LIVES = 5
export const SLOW_TIME_BONUS = 1.5
export const IMPATIENT_TIME_MULT = 0.72
export const NAZAR_GAIN = 0.34
export const NAZAR_FORGIVEN_GAIN = 0.17
export const NAZAR_PERFECT_DRAIN = 0.12
export const NAZAR_STRIKE_TIME_MULT = 0.85
export const NAZAR_PROOF_MALAS = 1
export const WIND_WARNING_SECONDS = 0.85
export const WIND_DURATION_SECONDS = 3.6
export const WIND_WINDOW_SHIFT = 0.35
export const KNOT_HOLD_SECONDS = 0.45
export const KNOT_DOUBLE_TAP_SECONDS = 0.4
export const SWEET_TONGUE_DROP = 2
export const STEADY_HANDS_MAX_CHARGES = 2
export const HINT_STORAGE_KEY = 'mala-seen-hints'

export const CHARM_IDS = ['slowTime', 'luckyMarigold', 'steadyHands', 'sweetTongue', 'extraDiya'] as const
export type CharmId = (typeof CHARM_IDS)[number]

export const BARRIER_IDS = ['bees', 'wind', 'knot', 'impatient'] as const
export type BarrierKind = (typeof BARRIER_IDS)[number] | null

export const HINT_IDS = ['bees', 'wind', 'knot', 'impatient', 'nazar'] as const
export type HintId = (typeof HINT_IDS)[number]

export const CHARM_INFO: Record<CharmId, { name: string; line: string }> = {
  slowTime: { name: 'Slow Time', line: '+1.5s on every customer’s timer' },
  luckyMarigold: { name: 'Lucky Marigold', line: 'More golden blooms on the thread' },
  steadyHands: { name: 'Steady Hands', line: 'One wrong pick is forgiven' },
  sweetTongue: { name: 'Sweet Tongue', line: 'A miss only nicks the combo, not the whole streak' },
  extraDiya: { name: 'Extra Diya', line: 'One extra life, up to five' },
}

export const HINT_COPY: Record<HintId, { title: string; body: string }> = {
  bees: {
    title: 'A bee on the bloom',
    body: 'Tap Shoo (or the bee) before you string. If you ignore it, that stitch will miss.',
  },
  wind: {
    title: 'A gust is coming',
    body: 'The thread will sway and the perfect-timing window will shift for a few seconds. Wait for the swing.',
  },
  knot: {
    title: 'A tangled thread',
    body: 'Hold or double-tap Untie before you string. The knot will not cost a life, but it will block the stitch.',
  },
  impatient: {
    title: 'A hurried customer',
    body: 'This order’s timer is shorter than usual. String a little faster.',
  },
  nazar: {
    title: 'Nazar strikes',
    body: 'The stall darkens and the Next label hides — trust the glowing basket. A clean mala can make you Nazar-proof.',
  },
}

export const BARRIER_UNLOCK: Record<Exclude<BarrierKind, null>, number> = {
  bees: 3,
  wind: 5,
  knot: 7,
  impatient: 9,
}

export function hasCharm(blessings: readonly CharmId[], id: CharmId): boolean {
  return blessings.includes(id)
}

export function shouldOfferBlessing(roundsCompleted: number, tutorialActive = false): boolean {
  if (tutorialActive) return false
  return roundsCompleted > 0 && roundsCompleted % BLESSING_EVERY === 0
}

export function usefulCharms(blessings: readonly CharmId[], lives: number, charges: number): CharmId[] {
  return CHARM_IDS.filter((id) => {
    if (id === 'extraDiya') return lives < MAX_LIVES
    if (id === 'steadyHands') return charges < STEADY_HANDS_MAX_CHARGES
    return !hasCharm(blessings, id)
  })
}

export function rollBlessingChoices(
  seed: number,
  roundsCompleted: number,
  blessings: readonly CharmId[],
  lives: number,
  charges: number,
): CharmId[] {
  const useful = usefulCharms(blessings, lives, charges)
  const pool = useful.length > 0 ? useful.slice() : CHARM_IDS.slice()
  const rng = mulberry32((seed >>> 0) + Math.imul(roundsCompleted + 3, 0x51ed) + 17)
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1))
    const current = pool[i]
    pool[i] = pool[j] ?? current
    pool[j] = current
  }
  const picked: CharmId[] = []
  for (const id of pool) {
    if (!picked.includes(id)) picked.push(id)
    if (picked.length === 3) break
  }
  return picked
}

export function applyCharmEffects(
  blessings: CharmId[],
  id: CharmId,
  lives: number,
  charges: number,
): { blessings: CharmId[]; lives: number; charges: number } {
  const nextBlessings = hasCharm(blessings, id) ? blessings.slice() : [...blessings, id]
  let nextLives = lives
  let nextCharges = charges
  if (id === 'extraDiya') nextLives = Math.min(MAX_LIVES, lives + 1)
  if (id === 'steadyHands') nextCharges = Math.min(STEADY_HANDS_MAX_CHARGES, charges + 1)
  return { blessings: nextBlessings, lives: nextLives, charges: nextCharges }
}

export function unlockedBarriers(orderIndex: number): Array<Exclude<BarrierKind, null>> {
  const index = Math.max(0, Math.floor(orderIndex))
  return BARRIER_IDS.filter((id) => index >= BARRIER_UNLOCK[id])
}

/** The barrier for this order, or null. First three malas are always clear. */
export function scheduledBarrier(
  orderIndex: number,
  seed: number,
  mode: 'endless' | 'daily' | 'story',
  lastBarrier: BarrierKind = null,
): BarrierKind {
  if (mode === 'story' && orderIndex < BARRIER_FREE_ORDERS) return null
  const index = Math.max(0, Math.floor(orderIndex))
  if (index < BARRIER_FREE_ORDERS) return null
  for (const id of BARRIER_IDS) {
    if (BARRIER_UNLOCK[id] === index) return id
  }
  const unlocked = unlockedBarriers(index)
  if (unlocked.length === 0) return null
  const rng = mulberry32((seed >>> 0) + Math.imul(index + 5, 0x9e37) + 23)
  // About three in five later malas carry a hazard, never two at once.
  if (rng() > 0.6) return null
  const pool = unlocked.filter((id) => id !== lastBarrier)
  const choices = pool.length > 0 ? pool : unlocked
  return choices[Math.floor(rng() * choices.length)] ?? null
}

export function timerWithModifiers(
  baseSeconds: number,
  opts: { blessings?: readonly CharmId[]; impatient?: boolean; nazarStrike?: boolean },
): number {
  let time = baseSeconds
  if (opts.blessings && hasCharm(opts.blessings, 'slowTime')) time += SLOW_TIME_BONUS
  if (opts.impatient) time *= IMPATIENT_TIME_MULT
  else if (opts.nazarStrike) time *= NAZAR_STRIKE_TIME_MULT
  return Math.max(2.5, time)
}

export function nazarAfterMiss(nazar: number, opts: { granted?: boolean; proof?: number; early?: boolean } = {}): number {
  if (opts.early || (opts.proof ?? 0) > 0) return nazar
  const gain = opts.granted ? NAZAR_FORGIVEN_GAIN : NAZAR_GAIN
  return Math.min(1, nazar + gain)
}

export function nazarAfterPerfect(nazar: number, proof = 0): number {
  if (proof > 0) return Math.max(0, nazar - NAZAR_PERFECT_DRAIN * 0.5)
  return Math.max(0, nazar - NAZAR_PERFECT_DRAIN)
}

export function shouldNazarStrike(nazar: number, proof: number, orderIndex: number, tutorialActive: boolean): boolean {
  if (tutorialActive || orderIndex < BARRIER_FREE_ORDERS) return false
  if (proof > 0) return false
  return nazar >= 1 - 1e-9
}

export function nextComboOnMiss(combo: number, blessings: readonly CharmId[]): number {
  if (hasCharm(blessings, 'sweetTongue')) return Math.max(0, combo - SWEET_TONGUE_DROP)
  return 0
}

export function inPerfectWindow(lastPlaceAge: number, windowSeconds: number, windLeft: number): boolean {
  if (windLeft > 0) {
    return lastPlaceAge >= WIND_WINDOW_SHIFT && lastPlaceAge <= WIND_WINDOW_SHIFT + windowSeconds
  }
  return lastPlaceAge <= windowSeconds
}

export function luckyGoldChance(base: number, blessings: readonly CharmId[]): number {
  if (hasCharm(blessings, 'luckyMarigold')) return Math.min(0.98, base + 0.45)
  return base
}

export function readSeenHints(storage: Pick<Storage, 'getItem'> | null | undefined): HintId[] {
  if (!storage) return []
  const raw = storage.getItem(HINT_STORAGE_KEY)
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter((id): id is HintId => HINT_IDS.includes(id as HintId))
  } catch {
    return []
  }
}

export function writeSeenHints(
  storage: Pick<Storage, 'setItem'> | null | undefined,
  seen: readonly HintId[],
): void {
  storage?.setItem(HINT_STORAGE_KEY, JSON.stringify([...new Set(seen)]))
}

export function hintForArrival(barrier: BarrierKind, nazarStrike: boolean, seen: readonly HintId[]): HintId | null {
  if (barrier && !seen.includes(barrier)) return barrier
  if (nazarStrike && !seen.includes('nazar')) return 'nazar'
  return null
}

export const emptyFestival = {
  barrier: null as BarrierKind,
  beePresent: false,
  windWarning: 0,
  windLeft: 0,
  knotPresent: false,
  knotHold: 0,
  knotHolding: false,
  lastKnotTapAge: 99,
  impatient: false,
  blessings: [] as CharmId[],
  blessingChoices: null as CharmId[] | null,
  nazar: 0,
  nazarStrike: false,
  nazarProof: 0,
  nazarProofGlow: false,
  pendingHint: null as HintId | null,
  seenHints: [] as HintId[],
  steadyHandsCharges: 0,
  lastBarrier: null as BarrierKind,
}

export type FestivalFields = typeof emptyFestival

/** Default festival fields for a fresh run or title screen. */
export function defaultFestival(seenHints: HintId[] = []): FestivalFields {
  return { ...emptyFestival, seenHints: seenHints.slice() }
}


export function bumpLuckyGold(pattern: SlotSpec[], seed: number, orderIndex: number): SlotSpec[] {
  const next = pattern.map((slot) => ({ ...slot }))
  if (next.some((slot) => slot.special === 'golden')) return next
  const rng = mulberry32((seed >>> 0) + Math.imul(orderIndex + 9, 13) + 41)
  const candidates = next
    .map((slot, index) => ({ slot, index }))
    .filter(({ slot, index }) => index > 0 && slot.special === 'none')
  if (candidates.length === 0) return next
  const pick = candidates[Math.floor(rng() * candidates.length)]
  if (!pick) return next
  next[pick.index] = { ...pick.slot, special: 'golden' }
  return next
}
