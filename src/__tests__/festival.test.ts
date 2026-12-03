import { describe, expect, it } from 'vitest'
import {
  applyCharmEffects,
  BARRIER_FREE_ORDERS,
  BARRIER_UNLOCK,
  hasCharm,
  nazarAfterMiss,
  nazarAfterPerfect,
  rollBlessingChoices,
  scheduledBarrier,
  shouldNazarStrike,
  shouldOfferBlessing,
  usefulCharms,
} from '../game/festival'
import {
  dismissHint,
  pickBlessing,
  placeAction,
  shooBee,
  skipToPlaying,
  startGame,
  tapKnot,
  tick,
} from '../game/logic'

describe('barrier scheduling', () => {
  it('keeps the first three malas clear and introduces one new barrier every few malas', () => {
    for (const seed of [1, 9, 42, 99]) {
      expect(scheduledBarrier(0, seed, 'endless')).toBeNull()
      expect(scheduledBarrier(1, seed, 'endless')).toBeNull()
      expect(scheduledBarrier(2, seed, 'endless')).toBeNull()
      expect(scheduledBarrier(BARRIER_UNLOCK.bees, seed, 'endless')).toBe('bees')
      expect(scheduledBarrier(BARRIER_UNLOCK.wind, seed, 'endless')).toBe('wind')
      expect(scheduledBarrier(BARRIER_UNLOCK.knot, seed, 'endless')).toBe('knot')
      expect(scheduledBarrier(BARRIER_UNLOCK.impatient, seed, 'endless')).toBe('impatient')
    }
    expect(BARRIER_FREE_ORDERS).toBe(3)
    const later = new Set(
      Array.from({ length: 40 }, (_, i) => scheduledBarrier(10 + (i % 8), 100 + i, 'endless')),
    )
    expect(later.has('bees') || later.has('wind') || later.has('knot') || later.has('impatient')).toBe(true)
    expect(later.has(null)).toBe(true)
  })
})

describe('blessing selection', () => {
  it('offers three unique useful charms and applies Extra Diya and Steady Hands', () => {
    expect(shouldOfferBlessing(3)).toBe(true)
    expect(shouldOfferBlessing(1)).toBe(false)
    expect(shouldOfferBlessing(6, true)).toBe(false)
    const choices = rollBlessingChoices(11, 3, [], 3, 0)
    expect(choices).toHaveLength(3)
    expect(new Set(choices).size).toBe(3)
    const noDiya = usefulCharms(['slowTime', 'luckyMarigold', 'sweetTongue', 'steadyHands'], 5, 2)
    expect(noDiya.includes('extraDiya')).toBe(false)
    expect(noDiya.includes('steadyHands')).toBe(false)
    const diya = applyCharmEffects([], 'extraDiya', 3, 0)
    expect(diya.lives).toBe(4)
    expect(hasCharm(diya.blessings, 'extraDiya')).toBe(true)
    const hands = applyCharmEffects([], 'steadyHands', 3, 0)
    expect(hands.charges).toBe(1)
    const cap = applyCharmEffects(['extraDiya'], 'extraDiya', 5, 0)
    expect(cap.lives).toBe(5)
  })

  it('starts the next mala after a blessing is picked', () => {
    let state = startGame('endless', { seed: 5 })
    for (let i = 0; i < 3; i += 1) {
      while (state.overlay === 'none' && state.phase === 'playing') {
        const action = state.round.pattern[state.filled.findIndex((s) => s === null)]
        if (!action) break
        const needed = action.special === 'wilted' ? 'snip' : action.flower
        state = tick(state, 0.2)
        state = placeAction(state, needed).state
        if (state.overlay !== 'none') break
      }
      state = skipToPlaying(state)
    }
    // After three malas we should have been offered a blessing and auto-picked in skip, or still on the picker if the last tick landed on it.
    if (state.overlay !== 'blessing') {
      // skipToPlaying already applied a charm and moved on
      expect(state.roundsCompleted).toBeGreaterThanOrEqual(3)
      expect(state.blessings.length).toBeGreaterThan(0)
    } else {
      const id = state.blessingChoices?.[0]
      expect(id).toBeTruthy()
      const next = pickBlessing(state, id!)
      expect(next.overlay).toBe('none')
      expect(next.blessings).toContain(id)
      expect(next.roundIndex).toBe(3)
    }
  })
})

describe('nazar meter', () => {
  it('fills on misses, drains on perfects, strikes at full, and respects proof and the easy opening', () => {
    expect(nazarAfterMiss(0, { early: true })).toBe(0)
    expect(nazarAfterMiss(0, { proof: 1 })).toBe(0)
    expect(nazarAfterMiss(0)).toBeCloseTo(0.34)
    expect(nazarAfterMiss(0.9)).toBe(1)
    expect(nazarAfterPerfect(0.34)).toBeCloseTo(0.22)
    expect(shouldNazarStrike(1, 0, 4, false)).toBe(true)
    expect(shouldNazarStrike(1, 1, 4, false)).toBe(false)
    expect(shouldNazarStrike(1, 0, 1, false)).toBe(false)
    expect(shouldNazarStrike(0.5, 0, 5, false)).toBe(false)

    const state = startGame('endless', { seed: 3 })
    expect(state.roundIndex).toBe(0)
    const miss = placeAction(tick(state, 0.2), 'jasmine')
    expect(miss.state.nazar).toBe(0)
    expect(miss.state.lives).toBe(2)
  })
})

describe('forgiveness charm', () => {
  it('spares a life on a wrong pick and then expires', () => {
    let state = startGame('endless', { seed: 8 })
    state = { ...state, blessings: ['steadyHands'], steadyHandsCharges: 1, roundIndex: 4 }
    const first = placeAction(state, 'jasmine')
    expect(first.ok).toBe(false)
    expect(first.state.lives).toBe(state.lives)
    expect(first.state.steadyHandsCharges).toBe(0)
    expect(first.state.lastPopup?.toLowerCase()).toMatch(/steady hands|forgiven/)
    const second = placeAction(first.state, 'jasmine')
    expect(second.state.lives).toBe(state.lives - 1)
  })
})

describe('bee and knot interactions', () => {
  it('turns the next stitch into a miss until the bee is shooed, and unties on a double-tap', () => {
    let state = startGame('endless', { seed: 2 })
    state = { ...state, barrier: 'bees', beePresent: true, roundIndex: 3 }
    const spoiled = placeAction(tick(state, 0.2), 'marigold')
    expect(spoiled.ok).toBe(false)
    expect(spoiled.state.beePresent).toBe(false)
    expect(spoiled.state.lives).toBe(state.lives - 1)

    let knotted = startGame('endless', { seed: 2 })
    knotted = { ...knotted, barrier: 'knot', knotPresent: true, lastKnotTapAge: 99, roundIndex: 7 }
    const blocked = placeAction(knotted, 'marigold')
    expect(blocked.ok).toBe(false)
    expect(blocked.state.lives).toBe(knotted.lives)
    expect(blocked.state.knotPresent).toBe(true)
    const once = tapKnot(knotted)
    expect(once.knotPresent).toBe(true)
    const twice = tapKnot(once)
    expect(twice.knotPresent).toBe(false)
  })

  it('dismisses a hint once and remembers it', () => {
    let state = startGame('endless', { seed: 1 })
    state = { ...state, pendingHint: 'bees', seenHints: [] }
    state = dismissHint(state)
    expect(state.pendingHint).toBeNull()
    expect(state.seenHints).toContain('bees')
  })
})

describe('shoo', () => {
  it('clears a bee without costing a life', () => {
    let state = startGame('endless', { seed: 2 })
    state = { ...state, beePresent: true, barrier: 'bees' }
    state = shooBee(state)
    expect(state.beePresent).toBe(false)
    expect(state.lives).toBe(3)
    const placed = placeAction(tick(state, 0.2), 'marigold')
    expect(placed.ok).toBe(true)
  })
})
