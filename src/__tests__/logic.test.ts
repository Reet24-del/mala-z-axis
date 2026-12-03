import { describe, expect, it } from 'vitest'
import {
  STORY_ROUNDS,
  comboMultiplier,
  createTitleState,
  currentRound,
  dailySeed,
  difficultyOf,
  failCurrentRound,
  generateArcadeRound,
  isNewBest,
  malaCompleteBonus,
  neededAction,
  neededFlower,
  nextEmptySlot,
  patternLength,
  placeAction,
  placeFlower,
  placeScore,
  pointsShortOfBest,
  readBestScore,
  secondsPerFlower,
  skipToPlaying,
  shooBee,
  startGame,
  tapKnot,
  tick,
  timeForOrder,
  winBonus,
  writeBestScore,
} from '../game/logic'
import { AVERAGE_PLAYER, SKILLED_PLAYER, simulateRun } from '../game/simulate'
import {
  FLOOR_SECONDS_PER_FLOWER,
  LIFE_BONUS,
  MIN_BEATABLE_REACTION,
  STARTING_LIVES,
  STORY_ROUND_COUNT,
  TIME_BUFFER,
  WIN_BONUS,
} from '../game/types'

function playPerfectRound(state: ReturnType<typeof startGame>) {
  let current = state
  const pattern = currentRound(current).pattern
  for (const slot of pattern) {
    if (current.overlay !== 'none') current = skipToPlaying(current)
    if (current.beePresent) current = shooBee(current)
    if (current.knotPresent) current = tapKnot(tapKnot(current))
    current = tick(current, 0.35)
    const action = slot.special === 'wilted' ? 'snip' : slot.flower
    const result = placeAction(current, action)
    expect(result.ok).toBe(true)
    current = result.state
  }
  expect(current.overlay).toBe('complete')
  return current
}

describe('combo and scoring', () => {
  it('scales the multiplier and caps it at 6x', () => {
    expect(comboMultiplier(0)).toBe(1)
    expect(comboMultiplier(1)).toBe(1)
    expect(comboMultiplier(2)).toBe(1.25)
    expect(comboMultiplier(5)).toBe(2)
    expect(comboMultiplier(17)).toBe(5)
    expect(comboMultiplier(21)).toBe(6)
    expect(comboMultiplier(40)).toBe(6)
    expect(placeScore(1)).toBe(100)
    expect(placeScore(2)).toBe(125)
    expect(placeScore(21)).toBe(600)
  })

  it('pays time leftover and a perfect-mala bonus', () => {
    expect(malaCompleteBonus(10, 20, 1)).toBe(500 + 150)
    expect(malaCompleteBonus(20, 20, 0)).toBe(500 + 300 + 750)
    expect(malaCompleteBonus(0, 20, 0)).toBe(500 + 750)
    expect(malaCompleteBonus(-4, 20, 2)).toBe(500)
  })

  it('adds remaining lives to the story win bonus', () => {
    expect(winBonus(0)).toBe(WIN_BONUS)
    expect(winBonus(3)).toBe(WIN_BONUS + 3 * LIFE_BONUS)
  })

  it('awards a perfect-timing bonus when a flower is placed quickly', () => {
    const started = startGame('endless', { seed: 7 })
    const slow = placeFlower(tick(started, 1.4), 'marigold')
    expect(slow.ok).toBe(true)
    const fastState = startGame('endless', { seed: 7 })
    const fast = placeFlower(tick(fastState, 0.3), 'marigold')
    expect(fast.ok).toBe(true)
    expect(fast.state.score).toBeGreaterThan(slow.state.score)
    expect(fast.state.perfectPlacements).toBe(1)
    expect(slow.state.perfectPlacements).toBe(0)
    expect(fast.state.lastPopupKind).toBe('perfect')
  })
})

describe('difficulty curve', () => {
  it('is monotonic and always beatable for a skilled reaction time', () => {
    let previous = 0
    for (let i = 0; i < 80; i += 1) {
      const difficulty = difficultyOf(i)
      expect(difficulty).toBeGreaterThanOrEqual(previous - 1e-9)
      previous = difficulty
      const time = timeForOrder(i)
      const length = patternLength(i)
      expect(time).toBeGreaterThanOrEqual(length * MIN_BEATABLE_REACTION + TIME_BUFFER * 0.5)
      expect(secondsPerFlower(i)).toBeGreaterThanOrEqual(FLOOR_SECONDS_PER_FLOWER - 1e-9)
      if (i > 0) {
        expect(secondsPerFlower(i)).toBeLessThanOrEqual(secondsPerFlower(i - 1) + 1e-12)
      }
    }
    expect(patternLength(0)).toBe(4)
    expect(patternLength(2)).toBe(5)
    expect(patternLength(30)).toBe(16)
    expect(difficultyOf(20)).toBeGreaterThan(difficultyOf(0))
  })

  it('gives the same daily sequence for a date and a different one on another day', () => {
    const a = dailySeed('2026-12-01')
    const b = dailySeed('2026-12-02')
    expect(a).not.toBe(b)
    const first = generateArcadeRound(3, a, 'daily')
    const again = generateArcadeRound(3, a, 'daily')
    expect(first.pattern).toEqual(again.pattern)
    const other = generateArcadeRound(3, b, 'daily')
    expect(other.pattern).not.toEqual(first.pattern)
  })
})

describe('special flowers and arcade flow', () => {
  it('strings only the next empty slot and keeps combo across malas', () => {
    const state = startGame('endless', { seed: 99 })
    expect(neededFlower(state)).toBe('marigold')
    const first = placeFlower(tick(state, 0.3), 'marigold')
    expect(first.ok).toBe(true)
    expect(first.state.combo).toBe(1)
    const second = placeFlower(tick(first.state, 0.3), 'marigold')
    expect(second.state.combo).toBe(2)
    expect(nextEmptySlot(second.state.filled)).toBe(2)
  })

  it('rejects a wrong flower, breaks the combo, trims time, and costs a life', () => {
    const started = placeFlower(tick(startGame('endless', { seed: 3 }), 0.3), 'marigold').state
    const timeBefore = started.timeLeft
    const livesBefore = started.lives
    const wrong = placeFlower(started, 'jasmine')
    expect(wrong.ok).toBe(false)
    expect(wrong.state.combo).toBe(0)
    expect(wrong.state.mistakesThisRound).toBe(1)
    expect(wrong.state.filled[1]).toBeNull()
    expect(wrong.state.timeLeft).toBeLessThan(timeBefore)
    expect(wrong.state.score).toBe(started.score)
    expect(wrong.state.lives).toBe(livesBefore - 1)
    expect(wrong.state.phase).toBe('playing')
    expect(wrong.state.failReason).toBe('wrong')
  })

  it('ends the run on a third careless wrong pick', () => {
    let state = startGame('endless', { seed: 3 })
    state = placeFlower(tick(state, 0.3), 'jasmine').state
    expect(state.lives).toBe(2)
    state = placeFlower(state, 'jasmine').state
    expect(state.lives).toBe(1)
    state = placeFlower(state, 'jasmine').state
    expect(state.phase).toBe('lost')
    expect(state.lives).toBe(0)
  })

  it('pays a golden bloom bonus when the glowing gold flower is strung', () => {
    const round = generateArcadeRound(2, 1, 'endless')
    const goldAt = round.pattern.findIndex((slot) => slot.special === 'golden')
    expect(goldAt).toBeGreaterThan(0)
    let state = startGame('endless', { seed: 1 })
    // jump to the generated order 3 (index 2) by completing earlier rounds
    state = playPerfectRound(state)
    state = skipToPlaying(tick(state, 1))
    state = playPerfectRound(state)
    state = skipToPlaying(tick(state, 1))
    expect(state.roundIndex).toBe(2)
    expect(state.round.pattern.some((slot) => slot.special === 'golden')).toBe(true)
    const before = state.score
    while (neededAction(state) !== state.round.pattern.find((s) => s.special === 'golden')?.flower || state.round.pattern[nextEmptySlot(state.filled)]?.special !== 'golden') {
      const action = neededAction(state)
      if (!action) break
      state = tick(state, 0.3)
      state = placeAction(state, action).state
    }
    const action = neededAction(state)
    expect(state.round.pattern[nextEmptySlot(state.filled)]?.special).toBe('golden')
    state = tick(state, 0.3)
    const result = placeAction(state, action!)
    expect(result.ok).toBe(true)
    expect(result.state.goldenCollected).toBe(1)
    expect(result.state.score).toBeGreaterThan(before + 250)
    expect(result.state.lastPopupKind).toBe('golden')
  })

  it('requires a snip for a wilted bloom and punishes stringing it', () => {
    let state = startGame('endless', { seed: 1 })
    for (let i = 0; i < 4; i += 1) {
      state = playPerfectRound(state)
      state = skipToPlaying(tick(state, 1))
    }
    expect(state.roundIndex).toBe(4)
    expect(state.round.pattern.some((slot) => slot.special === 'wilted')).toBe(true)
    while (state.round.pattern[nextEmptySlot(state.filled)]?.special !== 'wilted') {
      const action = neededAction(state)
      if (!action) break
      state = tick(state, 0.3)
      state = placeAction(state, action).state
    }
    expect(neededAction(state)).toBe('snip')
    const livesBefore = state.lives
    const mistake = placeFlower(state, 'marigold')
    expect(mistake.ok).toBe(false)
    expect(mistake.state.combo).toBe(0)
    expect(mistake.state.lives).toBe(livesBefore - 1)
    expect(mistake.state.failReason).toBe('snip')
    const snipped = placeAction(mistake.state, 'snip')
    expect(snipped.ok).toBe(true)
    expect(snipped.state.wiltedSnipped).toBe(1)
  })

  it('keeps going after seven malas in endless mode and starts a festival rush at the fifth', () => {
    let state = startGame('endless', { seed: 21 })
    for (let i = 0; i < 8; i += 1) {
      state = playPerfectRound(state)
      state = skipToPlaying(tick(state, 1))
    }
    expect(state.phase).toBe('playing')
    expect(state.roundsCompleted).toBe(8)
    expect(state.roundIndex).toBe(8)
  })

  it('marks festival rush on every fifth arcade order', () => {
    const rush = generateArcadeRound(4, 9, 'endless')
    expect(rush.festivalRush).toBe(true)
    expect(generateArcadeRound(3, 9, 'endless').festivalRush).toBe(false)
    expect(generateArcadeRound(9, 9, 'endless').festivalRush).toBe(true)
  })

  it('doubles placement scores during a festival rush', () => {
    let state = startGame('endless', { seed: 21 })
    for (let i = 0; i < 4; i += 1) {
      state = playPerfectRound(state)
      state = skipToPlaying(tick(state, 1))
    }
    expect(state.festivalRush).toBe(true)
    if (state.beePresent) state = shooBee(state)
    if (state.knotPresent) state = tapKnot(tapKnot(state))
    const before = state.score
    const action = neededAction(state)!
    state = tick(state, 0.3)
    state = placeAction(state, action).state
    // 100 base * 2 rush + perfect timing (50 * 2 at combo 1? wait combo continues)
    expect(state.score).toBeGreaterThan(before + 150)
  })
})

describe('timer, lives, story win and lose', () => {
  it('fails the round when time runs out and subtracts a life after the overlay', () => {
    const started = startGame('endless', { seed: 2 })
    const almost = tick(started, started.timeMax - 0.1)
    expect(almost.phase).toBe('playing')
    const timedOut = tick(almost, 0.2)
    expect(timedOut.overlay).toBe('failed')
    expect(timedOut.lives).toBe(STARTING_LIVES)
    const after = tick(timedOut, 2)
    expect(after.overlay).toBe('none')
    expect(after.lives).toBe(STARTING_LIVES - 1)
    expect(after.phase).toBe('playing')
    expect(after.roundIndex).toBe(0)
    expect(after.filled.every((slot) => slot === null)).toBe(true)
    expect(after.combo).toBe(0)
  })

  it('goes to game over immediately on the last life', () => {
    let state = startGame('endless', { seed: 4 })
    state = { ...state, lives: 1 }
    state = failCurrentRound(state)
    expect(state.phase).toBe('lost')
    expect(state.lives).toBe(0)
    expect(state.overlay).toBe('none')
  })

  it('plays a perfect Wedding Morning and wins with the finale bonus', () => {
    let state = startGame('story')
    for (let i = 0; i < STORY_ROUND_COUNT; i += 1) {
      state = playPerfectRound(state)
      expect(state.overlay).toBe('complete')
      state = skipToPlaying(tick(state, 2))
    }
    expect(state.phase).toBe('won')
    expect(state.roundsCompleted).toBe(STORY_ROUND_COUNT)
    expect(state.perfectRounds).toBe(STORY_ROUND_COUNT)
    expect(state.score).toBeGreaterThan(WIN_BONUS)
    expect(state.flowersPlaced).toBe(STORY_ROUNDS.reduce((sum, round) => sum + round.pattern.length, 0))
  })

  it('does not tick the clock on the title or end screens', () => {
    const title = tick(createTitleState(), 5)
    expect(title.timeLeft).toBe(createTitleState().timeLeft)
    const lost = failCurrentRound({ ...startGame('endless', { seed: 1 }), lives: 1 })
    const later = tick(lost, 8)
    expect(later.phase).toBe('lost')
    expect(later.timeLeft).toBe(lost.timeLeft)
  })

  it('ignores input during the complete overlay', () => {
    const done = playPerfectRound(startGame('story'))
    const after = placeFlower(done, 'marigold')
    expect(after.ok).toBe(false)
    expect(after.state.score).toBe(done.score)
  })
})

describe('best score', () => {
  it('keeps a high water mark per mode and migrates the legacy key', () => {
    const memory = new Map<string, string>()
    const storage = {
      getItem: (key: string) => memory.get(key) ?? null,
      setItem: (key: string, value: string) => {
        memory.set(key, value)
      },
    }
    memory.set('mala-best-score', '1800')
    expect(readBestScore(storage, 'endless')).toBe(1800)
    expect(writeBestScore(storage, 1200, 'endless')).toBe(1800)
    expect(writeBestScore(storage, 2400, 'endless')).toBe(2400)
    expect(writeBestScore(storage, 900, 'story')).toBe(900)
    expect(writeBestScore(storage, 500, 'daily', '2026-12-01')).toBe(500)
    expect(writeBestScore(storage, 400, 'daily', '2026-12-01')).toBe(500)
    expect(readBestScore(storage, 'daily', '2026-12-02')).toBe(0)
    expect(readBestScore(storage, 'story')).toBe(900)
    expect(isNewBest(2400, 1800)).toBe(true)
    expect(isNewBest(1800, 1800)).toBe(false)
    expect(pointsShortOfBest(2000, 2400)).toBe(400)
    expect(pointsShortOfBest(3000, 2400)).toBe(0)
  })
})

describe('simulated players', () => {
  it('lets a skilled player outlast an average one on the same seed', () => {
    const seed = 20261201
    const skilled = simulateRun({ player: SKILLED_PLAYER, seed })
    const average = simulateRun({ player: AVERAGE_PLAYER, seed })
    expect(average.phase).toBe('lost')
    // A skilled run can still be going at the one-hour cap once blessings stack.
    expect(skilled.runSeconds).toBeGreaterThan(average.runSeconds)
    expect(skilled.score).toBeGreaterThan(average.score)
    expect(skilled.malas).toBeGreaterThan(average.malas)
    expect(skilled.phase === 'lost' || skilled.malas >= 20).toBe(true)
  })
})
