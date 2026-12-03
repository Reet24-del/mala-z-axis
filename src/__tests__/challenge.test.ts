import { describe, expect, it } from 'vitest'
import {
  acknowledgeTutorialStep,
  afterTutorialPlacement,
  clearTutorialDone,
  readTutorialDone,
  startTutorial,
  tutorialPattern,
  writeTutorialDone,
} from '../game/tutorial'
import {
  basketOrderFor,
  decoyFlower,
  decoysAt,
  difficultyOf,
  endHint,
  generateArcadeRound,
  lookalikeOf,
  midShuffleAt,
  neededAction,
  patternLength,
  placeAction,
  secondsPerFlower,
  shuffledBasketOrder,
  startGame,
  starTargetFor,
  tick,
  timeForOrder,
  typesForOrder,
  skipToPlaying,
  shooBee,
  tapKnot,
} from '../game/logic'
import { DECOY_FROM_ORDER, FLOOR_SECONDS_PER_FLOWER, MIN_BEATABLE_REACTION, MID_SHUFFLE_FROM_ORDER, SHUFFLE_FROM_ORDER, TIME_BUFFER } from '../game/types'

describe('tightened difficulty curve', () => {
  it('keeps the first 2–3 orders easy and is tight by mala 6', () => {
    expect(patternLength(0)).toBe(4)
    expect(patternLength(1)).toBe(4)
    expect(patternLength(2)).toBe(5)
    expect(typesForOrder(0)).toEqual(['marigold'])
    expect(typesForOrder(1)).toEqual(['marigold'])
    expect(typesForOrder(2)).toEqual(['marigold', 'jasmine'])
    expect(typesForOrder(5)).toContain('leaf')
    expect(typesForOrder(6).length).toBe(4)

    const early = timeForOrder(0)
    const mid = timeForOrder(5)
    expect(early).toBeGreaterThan(9)
    expect(secondsPerFlower(0)).toBeGreaterThan(2.2)
    expect(secondsPerFlower(5)).toBeLessThan(1.35)
    expect(secondsPerFlower(5)).toBeLessThan(secondsPerFlower(2))
    // Mala 6 (index 5) should feel tight: not much slack above a skilled reaction.
    const slack = timeForOrder(5) / patternLength(5)
    expect(slack).toBeLessThan(1.45)
    expect(timeForOrder(5)).toBeLessThan(early)
    expect(difficultyOf(5)).toBeGreaterThan(difficultyOf(2) * 1.4)
    expect(difficultyOf(2)).toBeGreaterThan(difficultyOf(0))
    expect(mid).toBeGreaterThan(patternLength(5) * MIN_BEATABLE_REACTION)
  })

  it('stays monotonic and beatable, with specials and shuffles gating later', () => {
    let previous = 0
    for (let i = 0; i < 80; i += 1) {
      const difficulty = difficultyOf(i)
      expect(difficulty).toBeGreaterThanOrEqual(previous - 1e-9)
      previous = difficulty
      expect(timeForOrder(i)).toBeGreaterThanOrEqual(patternLength(i) * MIN_BEATABLE_REACTION + TIME_BUFFER * 0.5)
      expect(secondsPerFlower(i)).toBeGreaterThanOrEqual(FLOOR_SECONDS_PER_FLOWER - 1e-9)
    }
    expect(decoysAt(4)).toBe(false)
    expect(decoysAt(DECOY_FROM_ORDER)).toBe(true)
    expect(midShuffleAt(MID_SHUFFLE_FROM_ORDER - 1)).toBe(false)
    expect(midShuffleAt(MID_SHUFFLE_FROM_ORDER)).toBe(true)
    const late = generateArcadeRound(5, 11, 'endless')
    expect(late.decoys).toBe(true)
    expect(late.shuffleBaskets).toBe(true)
    expect(late.starTarget).toBe(starTargetFor(late.pattern))
    expect(late.starTarget).toBeGreaterThan(0)
    const early = generateArcadeRound(0, 11, 'endless')
    expect(early.decoys).toBe(false)
    expect(early.shuffleBaskets).toBe(false)
    expect(generateArcadeRound(SHUFFLE_FROM_ORDER, 11, 'endless').shuffleBaskets).toBe(true)
  })
})

describe('decoy and shuffle logic', () => {
  it('pairs jasmine with rose as the look-alike and reports a decoy on later orders', () => {
    expect(lookalikeOf('jasmine')).toBe('rose')
    expect(lookalikeOf('rose')).toBe('jasmine')
    expect(lookalikeOf('marigold')).toBeNull()

    let found = false
    for (let seed = 1; seed < 80 && !found; seed += 1) {
      let state = startGame('endless', { seed })
      let guard = 0
      while (state.roundIndex < DECOY_FROM_ORDER && state.phase === 'playing' && guard < 200) {
        guard += 1
        if (state.overlay !== 'none') {
          state = skipToPlaying(state)
          continue
        }
        if (state.beePresent) state = shooBee(state)
        if (state.knotPresent) state = tapKnot(tapKnot(state))
        const action = neededAction(state)
        if (!action) break
        state = tick(state, 0.25)
        state = placeAction(state, action).state
      }
      while (state.overlay !== 'none') state = skipToPlaying(state)
      if (state.beePresent) state = shooBee(state)
      if (state.knotPresent) state = tapKnot(tapKnot(state))
      expect(state.round.decoys).toBe(true)
      while (decoyFlower(state) == null && state.phase === 'playing' && state.overlay === 'none' && guard < 260) {
        const action = neededAction(state)
        if (!action || action === 'snip') {
          if (action) {
            state = tick(state, 0.25)
            state = placeAction(state, action).state
          }
          break
        }
        if (lookalikeOf(action)) {
          expect(decoyFlower(state)).toBe(lookalikeOf(action))
          found = true
          break
        }
        state = tick(state, 0.25)
        state = placeAction(state, action).state
        guard += 1
      }
      if (decoyFlower(state)) found = true
    }
    expect(found).toBe(true)
  })

  it('keeps a stable basket layout early and shuffles later with a seeded order', () => {
    const early = basketOrderFor(0, 99)
    expect(early).toEqual(['marigold', 'jasmine', 'rose', 'leaf'])
    const shuffled = shuffledBasketOrder(42, SHUFFLE_FROM_ORDER)
    expect(shuffled.slice().sort()).toEqual(['jasmine', 'leaf', 'marigold', 'rose'])
    expect(shuffledBasketOrder(42, SHUFFLE_FROM_ORDER)).toEqual(shuffled)
    expect(shuffledBasketOrder(42, SHUFFLE_FROM_ORDER + 1)).not.toEqual(shuffled)
    const midA = basketOrderFor(MID_SHUFFLE_FROM_ORDER, 7, 1)
    const midB = basketOrderFor(MID_SHUFFLE_FROM_ORDER, 7, 2)
    expect(midA).not.toEqual(midB)
  })
})

describe('tutorial state', () => {
  it('is three guided steps, skippable, and remembered in localStorage', () => {
    const memory = new Map<string, string>()
    const storage = {
      getItem: (key: string) => memory.get(key) ?? null,
      setItem: (key: string, value: string) => {
        memory.set(key, value)
      },
      removeItem: (key: string) => {
        memory.delete(key)
      },
    }
    expect(readTutorialDone(storage)).toBe(false)
    let state = startTutorial('play')
    expect(state.tutorialActive).toBe(true)
    expect(state.tutorialStep).toBe(0)
    expect(state.phase).toBe('playing')
    expect(tutorialPattern()).toHaveLength(3)
    expect(tutorialPattern()[2]?.special).toBe('wilted')
    expect(state.round.pattern[2]?.special).toBe('wilted')

    state = acknowledgeTutorialStep(state)
    expect(state.tutorialStep).toBe(1)

    const wrong = placeAction(state, 'jasmine')
    expect(wrong.ok).toBe(false)
    expect(wrong.state.lives).toBe(state.lives)
    expect(wrong.state.phase).toBe('playing')

    const first = placeAction(tick(state, 0.25), 'marigold')
    expect(first.ok).toBe(true)
    state = afterTutorialPlacement(first.state, first.ok)
    expect(state.tutorialStep).toBe(2)

    writeTutorialDone(storage)
    expect(readTutorialDone(storage)).toBe(true)
    clearTutorialDone(storage)
    expect(readTutorialDone(storage)).toBe(false)
  })

  it('freezes the timer until the practice mala is over', () => {
    const started = acknowledgeTutorialStep(startTutorial())
    const later = tick(started, 5)
    expect(later.timeLeft).toBe(started.timeLeft)
    expect(later.phase).toBe('playing')
  })
})

describe('end hints', () => {
  it('tells a careless first-minute loss what to do better', () => {
    let state = startGame('endless', { seed: 8 })
    state = placeAction(state, 'jasmine').state
    state = placeAction(state, 'jasmine').state
    state = placeAction(state, 'jasmine').state
    expect(state.phase).toBe('lost')
    const hint = endHint(state)
    expect(hint.toLowerCase()).toMatch(/basket|next|wrong/)
  })
})
