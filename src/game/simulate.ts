import { FLOWER_IDS, type FlowerId, type ModeId } from './types'
import { failCurrentRound, mulberry32, neededAction, placeAction, skipToPlaying, shooBee, startGame, tapKnot, tick, type GameState } from './logic'

export interface SimPlayer {
  name: string
  /** Seconds taken to act on each flower. */
  reaction: (rng: () => number) => number
  /** Chance of tapping the wrong flower when a flower is needed. */
  errorRate: number
  /** Chance of tapping a flower instead of snipping a wilted bloom. */
  snipMissRate: number
}

export const AVERAGE_PLAYER: SimPlayer = {
  name: 'average',
  reaction: (rng) => 0.82 + rng() * 0.5 + (rng() < 0.08 ? 0.45 : 0),
  errorRate: 0.09,
  snipMissRate: 0.2,
}

export const SKILLED_PLAYER: SimPlayer = {
  name: 'skilled',
  reaction: (rng) => 0.36 + rng() * 0.14,
  errorRate: 0.012,
  snipMissRate: 0.03,
}

export interface SimResult {
  player: string
  seed: number
  phase: GameState['phase']
  score: number
  malas: number
  runSeconds: number
  flowersPlaced: number
  maxCombo: number
  lives: number
}

function otherFlower(needed: FlowerId, rng: () => number): FlowerId {
  const options = FLOWER_IDS.filter((id) => id !== needed)
  return options[Math.floor(rng() * options.length)] ?? 'jasmine'
}

export function simulateRun(options: {
  player: SimPlayer
  seed: number
  mode?: ModeId
  maxSeconds?: number
}): SimResult {
  const rng = mulberry32((options.seed + 17) >>> 0)
  const maxSeconds = options.maxSeconds ?? 3600
  let state = startGame(options.mode ?? 'endless', { seed: options.seed })
  let guard = 0

  while (state.phase === 'playing' && state.runSeconds < maxSeconds && guard < 20000) {
    guard += 1
    if (state.overlay !== 'none') {
      state = skipToPlaying(state)
      continue
    }
    if (state.beePresent) {
      state = tick(state, 0.12)
      state = shooBee(state)
      continue
    }
    if (state.knotPresent) {
      state = tick(state, 0.12)
      state = tapKnot(state)
      state = tick(state, 0.05)
      state = tapKnot(state)
      continue
    }
    const needed = neededAction(state)
    if (!needed) {
      state = failCurrentRound(state)
      continue
    }
    const reaction = Math.max(0.05, options.player.reaction(rng))
    if (reaction >= state.timeLeft) {
      state = tick(state, state.timeLeft + 0.02)
      continue
    }
    state = tick(state, reaction)
    const miss =
      needed === 'snip' ? rng() < options.player.snipMissRate : rng() < options.player.errorRate
    const action =
      needed === 'snip'
        ? miss
          ? otherFlower('marigold', rng)
          : 'snip'
        : miss
          ? otherFlower(needed, rng)
          : needed
    state = placeAction(state, action).state
  }

  return {
    player: options.player.name,
    seed: options.seed,
    phase: state.phase,
    score: state.score,
    malas: state.roundsCompleted,
    runSeconds: state.runSeconds,
    flowersPlaced: state.flowersPlaced,
    maxCombo: state.maxCombo,
    lives: state.lives,
  }
}

export function summarize(results: SimResult[]): {
  count: number
  meanSeconds: number
  medianSeconds: number
  minSeconds: number
  maxSeconds: number
  meanScore: number
  minScore: number
  maxScore: number
  meanMalas: number
  minMalas: number
  maxMalas: number
} {
  const seconds = results.map((r) => r.runSeconds).sort((a, b) => a - b)
  const scores = results.map((r) => r.score).sort((a, b) => a - b)
  const malas = results.map((r) => r.malas).sort((a, b) => a - b)
  const mid = Math.floor(seconds.length / 2)
  const sum = (list: number[]) => list.reduce((a, b) => a + b, 0)
  return {
    count: results.length,
    meanSeconds: sum(seconds) / results.length,
    medianSeconds: seconds[mid] ?? 0,
    minSeconds: seconds[0] ?? 0,
    maxSeconds: seconds[seconds.length - 1] ?? 0,
    meanScore: sum(scores) / results.length,
    minScore: scores[0] ?? 0,
    maxScore: scores[scores.length - 1] ?? 0,
    meanMalas: sum(malas) / results.length,
    minMalas: malas[0] ?? 0,
    maxMalas: malas[malas.length - 1] ?? 0,
  }
}
