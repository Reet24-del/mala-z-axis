import {
  basketOrderFor,
  dailySeed,
  estimateStarTarget,
  generateArcadeRound,
  lookalikeOf,
  midShuffleAt,
  perfectWindow,
  todayDate,
} from './difficulty'
import {
  applyCharmEffects,
  BARRIER_FREE_ORDERS,
  bumpLuckyGold,
  CHARM_INFO,
  defaultFestival,
  hasCharm,
  hintForArrival,
  inPerfectWindow,
  KNOT_DOUBLE_TAP_SECONDS,
  KNOT_HOLD_SECONDS,
  nazarAfterMiss,
  nazarAfterPerfect,
  NAZAR_PROOF_MALAS,
  nextComboOnMiss,
  rollBlessingChoices,
  scheduledBarrier,
  shouldNazarStrike,
  shouldOfferBlessing,
  timerWithModifiers,
  WIND_DURATION_SECONDS,
  WIND_WARNING_SECONDS,
  type CharmId,
  type HintId,
} from './festival'
import {
  BASE_PLACE_SCORE,
  COMPLETE_OVERLAY_SECONDS,
  COMBO_STEP,
  DAILY_STORAGE_PREFIX,
  ENDLESS_STORAGE_KEY,
  FAILED_OVERLAY_SECONDS,
  FESTIVAL_SCORE_MULT,
  FLOWER_IDS,
  GOLDEN_BONUS,
  HUD_GOAL,
  LEGACY_STORAGE_KEY,
  LIFE_BONUS,
  MALA_COMPLETE_BASE,
  MAX_COMBO_MULT,
  PERFECT_MALA_BONUS,
  PERFECT_TIMING_BASE,
  SNIP_BONUS,
  STARTING_LIVES,
  STORY_ROUND_COUNT,
  STORY_STORAGE_KEY,
  TIME_BONUS_MAX,
  WIN_BONUS,
  WRONG_TIME_PENALTY,
  type FlowerId,
  type GameState,
  type InputAction,
  type ModeId,
  type RoundConfig,
  type SlotSpec,
} from './types'

export { FLOWER_IDS }
export type { FlowerId, GameState, InputAction, ModeId, RoundConfig, SlotSpec }
export {
  basketOrderFor,
  basketsShuffleAt,
  dailySeed,
  decoysAt,
  difficultyOf,
  estimateStarTarget,
  generateArcadeRound,
  hashSeed,
  isFestivalRush,
  lookalikeOf,
  midShuffleAt,
  mulberry32,
  patternLength,
  perfectWindow,
  secondsPerFlower,
  shuffledBasketOrder,
  timeForOrder,
  todayDate,
  typesForOrder,
} from './difficulty'

export {
  BARRIER_FREE_ORDERS,
  BLESSING_EVERY,
  CHARM_IDS,
  CHARM_INFO,
  HINT_COPY,
  HINT_STORAGE_KEY,
  MAX_LIVES,
  rollBlessingChoices,
  scheduledBarrier,
  shouldOfferBlessing,
  usefulCharms,
  hasCharm,
  nazarAfterMiss,
  nazarAfterPerfect,
  shouldNazarStrike,
  readSeenHints,
  writeSeenHints,
} from './festival'
export type { BarrierKind, CharmId, HintId } from './festival'

export function starTargetFor(pattern: SlotSpec[]): number {
  return estimateStarTarget(pattern)
}

export function decoyFlower(state: GameState): FlowerId | null {
  if (!state.round.decoys || state.phase !== 'playing') return null
  const needed = neededFlower(state)
  if (!needed) return null
  return lookalikeOf(needed)
}

export function hudGoal(state: GameState): string {
  if (state.tutorialActive && state.tutorialStep === 1) return 'Tap the glowing marigold basket.'
  if (state.tutorialActive && state.tutorialStep === 2) return 'Tap quickly, then Snip the wilted bloom.'
  if (state.beePresent) return 'Shoo the bee, then string the flower.'
  if (state.knotPresent) return 'Hold or double-tap Untie to free the thread.'
  if (state.windWarning > 0) return 'Wind is coming — get ready for the swing.'
  if (state.windLeft > 0) return 'The thread is swinging. Time your tap to the sway.'
  if (neededAction(state) === 'snip') return 'Snip the wilted bloom — don’t string it.'
  if (state.nazarStrike) return 'Nazar strike — trust the glow.'
  if (state.impatient) return 'A hurried customer — string the order faster.'
  if (state.festivalRush) return 'Festival rush — string the order. Points are doubled.'
  return HUD_GOAL
}

export function endHint(state: GameState): string {
  if (state.phase === 'won') {
    return 'The stall stays open in Endless whenever you want a longer run.'
  }
  if (state.failReason === 'time' && state.impatient) {
    return 'Hurried customers have a shorter timer. Start stitching as soon as you see Next.'
  }
  if (state.nazar >= 0.7 || state.nazarStrike) {
    return 'Misses fill the Nazar eye. A clean mala can make you Nazar-proof.'
  }
  if (state.roundsCompleted <= 1 && state.failReason === 'wrong') {
    return 'Watch Next and tap only that glowing basket. A wrong flower costs a life.'
  }
  if (state.lastWrongWasDecoy || (state.failReason === 'wrong' && state.roundsCompleted >= 5)) {
    return 'Ignore the faint ring. Only the bright basket is the right flower.'
  }
  if (state.failReason === 'snip') {
    return 'Brown wilted blooms must be Snipped, not strung.'
  }
  if (state.failReason === 'time') {
    return 'Don’t wait — the gold bar is the customer’s patience. Tap as soon as you know the flower.'
  }
  if (state.mistakesThisRun >= 3) {
    return 'A wrong basket costs a life. Match the Next flower before you tap.'
  }
  if (state.perfectPlacements <= 1 && state.flowersPlaced >= 8) {
    return 'Tap while the basket ring is bright for Perfect bonuses and a hotter combo.'
  }
  if (state.roundsCompleted >= 5) {
    return 'From mala 6 the baskets shuffle and look-alikes appear. Stay on the bright ring.'
  }
  return 'Keep the combo going. Orders get longer and tighter after the first few customers.'
}

const M: FlowerId = 'marigold'
const J: FlowerId = 'jasmine'
const R: FlowerId = 'rose'
const L: FlowerId = 'leaf'

function slots(...flowers: FlowerId[]): SlotSpec[] {
  return flowers.map((flower) => ({ flower, special: 'none' as const }))
}

export const STORY_ROUNDS: RoundConfig[] = [
  {
    id: 1,
    title: 'The first thread',
    subtitle: 'Four marigolds. Tap the glowing basket.',
    pattern: slots(M, M, M, M),
    timeSeconds: 28,
    festivalRush: false,
    starTarget: 0,
    shuffleBaskets: false,
    decoys: false,
  },
  {
    id: 2,
    title: 'Morning pile',
    subtitle: 'Keep the spacing even. Six more gold heads.',
    pattern: slots(M, M, M, M, M, M),
    timeSeconds: 22,
    festivalRush: false,
    starTarget: 0,
    shuffleBaskets: false,
    decoys: false,
  },
  {
    id: 3,
    title: 'Jasmine in between',
    subtitle: 'Gold, then white, and again.',
    pattern: slots(M, J, M, J, M, J),
    timeSeconds: 24,
    festivalRush: false,
    starTarget: 0,
    shuffleBaskets: false,
    decoys: false,
  },
  {
    id: 4,
    title: 'The neighbour’s order',
    subtitle: 'Leaves mark the pause in the pattern.',
    pattern: slots(M, M, J, L, M, M, J, L),
    timeSeconds: 26,
    festivalRush: false,
    starTarget: 0,
    shuffleBaskets: false,
    decoys: false,
  },
  {
    id: 5,
    title: 'Wedding colours',
    subtitle: 'A longer mala, still one flower at a time.',
    pattern: slots(M, R, M, J, L, M, R, M, J, L, M, R),
    timeSeconds: 34,
    festivalRush: false,
    starTarget: 0,
    shuffleBaskets: false,
    decoys: false,
  },
  {
    id: 6,
    title: 'Don’t keep them waiting',
    subtitle: 'Same stall, shorter patience.',
    pattern: slots(J, M, R, L, J, M, R, L, M, J),
    timeSeconds: 18,
    festivalRush: false,
    starTarget: 0,
    shuffleBaskets: false,
    decoys: false,
  },
  {
    id: 7,
    title: 'The wedding mala',
    subtitle: 'The last order of the morning. Don’t rush the thread.',
    pattern: slots(M, M, R, J, L, M, R, J, M, L, M, R, J, M, L, M),
    timeSeconds: 40,
    festivalRush: false,
    starTarget: 0,
    shuffleBaskets: false,
    decoys: false,
  },
]

if (STORY_ROUNDS.length !== STORY_ROUND_COUNT) {
  throw new Error('STORY_ROUNDS length must match STORY_ROUND_COUNT')
}

for (const round of STORY_ROUNDS) {
  round.starTarget = starTargetFor(round.pattern)
}

export function comboMultiplier(combo: number): number {
  if (combo <= 0) return 1
  return Math.min(MAX_COMBO_MULT, 1 + (combo - 1) * COMBO_STEP)
}

export function placeScore(comboAfterPlace: number): number {
  return Math.round(BASE_PLACE_SCORE * comboMultiplier(comboAfterPlace))
}

export function malaCompleteBonus(timeLeft: number, timeMax: number, mistakes: number): number {
  const ratio = timeMax <= 0 ? 0 : Math.max(0, Math.min(1, timeLeft / timeMax))
  const timeBonus = Math.round(ratio * TIME_BONUS_MAX)
  const perfect = mistakes === 0 ? PERFECT_MALA_BONUS : 0
  return MALA_COMPLETE_BASE + timeBonus + perfect
}

export function winBonus(livesRemaining: number): number {
  return WIN_BONUS + Math.max(0, livesRemaining) * LIFE_BONUS
}

export function rushMultiplier(festivalRush: boolean): number {
  return festivalRush ? FESTIVAL_SCORE_MULT : 1
}

export function nextEmptySlot(filled: Array<SlotSpec | null>): number {
  return filled.findIndex((slot) => slot === null)
}

export function currentRound(state: Pick<GameState, 'round'>): RoundConfig {
  return state.round
}

export function neededAction(state: GameState): InputAction | null {
  if (state.phase !== 'playing') return null
  const index = nextEmptySlot(state.filled)
  if (index < 0) return null
  const slot = state.round.pattern[index]
  if (!slot) return null
  if (slot.special === 'wilted') return 'snip'
  return slot.flower
}

export function neededFlower(state: GameState): FlowerId | null {
  const action = neededAction(state)
  if (!action || action === 'snip') return null
  return action
}

function blankFilled(round: RoundConfig): Array<SlotSpec | null> {
  return Array.from({ length: round.pattern.length }, () => null)
}

function makeRound(mode: ModeId, roundIndex: number, seed: number): RoundConfig {
  if (mode === 'story') {
    return STORY_ROUNDS[Math.max(0, Math.min(STORY_ROUNDS.length - 1, roundIndex))]
  }
  return generateArcadeRound(roundIndex, seed, mode)
}

function applyRound(state: GameState, roundIndex: number): GameState {
  let round = makeRound(state.mode, roundIndex, state.seed)
  if (hasCharm(state.blessings, 'luckyMarigold')) {
    round = { ...round, pattern: bumpLuckyGold(round.pattern, state.seed, roundIndex) }
  }
  const tutorial = state.tutorialActive
  const barrier = tutorial ? null : scheduledBarrier(roundIndex, state.seed, state.mode, state.lastBarrier)
  const usedProofLastRound = state.nazarProofGlow
  const proof = usedProofLastRound ? Math.max(0, state.nazarProof - 1) : state.nazarProof
  const strike = shouldNazarStrike(state.nazar, proof, roundIndex, tutorial)
  const impatient = barrier === 'impatient'
  const timeSeconds = tutorial
    ? round.timeSeconds
    : timerWithModifiers(round.timeSeconds, {
        blessings: state.blessings,
        impatient,
        nazarStrike: strike,
      })
  round = { ...round, timeSeconds }
  const hint = tutorial ? null : hintForArrival(barrier, strike, state.seenHints)
  const opening = strike ? 'Nazar strikes!' : barrier === 'bees' ? 'A bee on the bloom' : barrier === 'wind' ? 'Wind is rising' : barrier === 'knot' ? 'The thread is tangled' : barrier === 'impatient' ? 'A hurried customer' : round.festivalRush ? 'Festival rush!' : null
  const openingKind = strike ? 'nazar' : barrier || round.festivalRush ? (round.festivalRush ? 'rush' : 'bad') : null
  return {
    ...state,
    roundIndex,
    round,
    filled: blankFilled(round),
    mistakesThisRound: 0,
    timeLeft: timeSeconds,
    timeMax: timeSeconds,
    overlay: 'none',
    overlaySeconds: 0,
    lastPopup: opening,
    lastPopupKind: openingKind === 'rush' || openingKind === 'nazar' || openingKind === 'bad' ? openingKind : null,
    lastPlaceAge: 0,
    festivalRush: round.festivalRush,
    starReached: false,
    basketOrder: basketOrderFor(round.shuffleBaskets ? roundIndex : 0, state.seed),
    failReason: null,
    lastWrongWasDecoy: false,
    roundStartScore: state.score,
    barrier,
    lastBarrier: barrier,
    beePresent: barrier === 'bees',
    windWarning: barrier === 'wind' ? WIND_WARNING_SECONDS : 0,
    windLeft: 0,
    knotPresent: barrier === 'knot',
    knotHold: 0,
    knotHolding: false,
    lastKnotTapAge: 99,
    impatient,
    nazar: strike ? 0 : state.nazar,
    nazarStrike: strike,
    nazarProof: proof,
    nazarProofGlow: proof > 0 && !strike,
    pendingHint: hint ?? null,
    blessingChoices: null,
  }
}

function randomSeed(): number {
  const cryptoObj = globalThis.crypto
  if (cryptoObj && 'getRandomValues' in cryptoObj) {
    const buf = new Uint32Array(1)
    cryptoObj.getRandomValues(buf)
    return buf[0] >>> 0
  }
  return (Math.floor(Math.random() * 0xffffffff) >>> 0) || 1
}

export function createTitleState(): GameState {
  const round = STORY_ROUNDS[0]
  return {
    phase: 'title',
    overlay: 'none',
    overlaySeconds: 0,
    mode: 'endless',
    seed: 0,
    dailyDate: null,
    roundIndex: 0,
    round,
    lives: STARTING_LIVES,
    score: 0,
    combo: 0,
    maxCombo: 0,
    filled: blankFilled(round),
    mistakesThisRound: 0,
    timeLeft: round.timeSeconds,
    timeMax: round.timeSeconds,
    lastPopup: null,
    lastPopupKind: null,
    perfectRounds: 0,
    perfectPlacements: 0,
    flowersPlaced: 0,
    roundsCompleted: 0,
    goldenCollected: 0,
    wiltedSnipped: 0,
    lastPlaceAge: 0,
    roundStartScore: 0,
    runSeconds: 0,
    festivalRush: false,
    basketOrder: basketOrderFor(0, 0),
    stars: 0,
    starReached: false,
    mistakesThisRun: 0,
    failReason: null,
    lastWrongWasDecoy: false,
    tutorialActive: false,
    tutorialStep: null,
    tutorialExit: 'play',
    ...defaultFestival(),
  }
}

export function startGame(
  mode: ModeId = 'endless',
  opts: { seed?: number; date?: string; now?: Date; seenHints?: HintId[] } = {},
): GameState {
  const date = mode === 'daily' ? (opts.date ?? todayDate(opts.now)) : null
  const seed =
    mode === 'daily'
      ? dailySeed(date ?? todayDate(opts.now))
      : mode === 'story'
        ? 1
        : (opts.seed ?? randomSeed())
  return applyRound(
    {
      ...createTitleState(),
      phase: 'playing',
      mode,
      seed,
      dailyDate: date,
      lives: STARTING_LIVES,
      score: 0,
      combo: 0,
      maxCombo: 0,
      perfectRounds: 0,
      perfectPlacements: 0,
      flowersPlaced: 0,
      roundsCompleted: 0,
      goldenCollected: 0,
      wiltedSnipped: 0,
      runSeconds: 0,
      stars: 0,
      starReached: false,
      mistakesThisRun: 0,
      failReason: null,
      lastWrongWasDecoy: false,
      tutorialActive: false,
      tutorialStep: null,
      tutorialExit: 'play',
      ...defaultFestival(opts.seenHints ?? []),
    },
    0,
  )
}

function wrongMessage(needed: InputAction, action: InputAction): string {
  if (needed === 'snip') return 'Snip the wilted bloom'
  if (action === 'snip') return 'Nothing to snip'
  return 'Wrong flower'
}

export function placeAction(
  state: GameState,
  action: InputAction,
): { state: GameState; ok: boolean; completed: boolean } {
  if (state.phase !== 'playing' || state.overlay !== 'none') {
    return { state, ok: false, completed: false }
  }

  const needed = neededAction(state)
  const index = nextEmptySlot(state.filled)
  if (needed == null || index < 0) return { state, ok: false, completed: false }

  if (state.knotPresent && !state.tutorialActive) {
    return {
      state: {
        ...state,
        lastPopup: 'Untie the knot first',
        lastPopupKind: 'bad',
      },
      ok: false,
      completed: false,
    }
  }

  const beeMiss = state.beePresent && !state.tutorialActive
  if (action !== needed || beeMiss) {
    const snipMistake = !beeMiss && (needed === 'snip' || action === 'snip')
    const failReason: GameState['failReason'] = beeMiss ? 'wrong' : snipMistake ? 'snip' : 'wrong'
    const wasDecoy = !beeMiss && !snipMistake && decoyFlower(state) === action
    if (state.tutorialActive) {
      return {
        state: {
          ...state,
          combo: 0,
          mistakesThisRound: state.mistakesThisRound + 1,
          lastPopup: wrongMessage(needed, action),
          lastPopupKind: 'bad',
          lastWrongWasDecoy: wasDecoy,
        },
        ok: false,
        completed: false,
      }
    }
    const early = state.roundIndex < BARRIER_FREE_ORDERS
    const forgiven = state.steadyHandsCharges > 0
    const charges = forgiven ? state.steadyHandsCharges - 1 : state.steadyHandsCharges
    const combo = nextComboOnMiss(state.combo, state.blessings)
    const nazar = nazarAfterMiss(state.nazar, { granted: forgiven, proof: state.nazarProof, early })
    const popup = forgiven
      ? beeMiss
        ? 'Bee stitch — Steady Hands saved you'
        : 'Steady Hands — forgiven'
      : beeMiss
        ? 'The bee spoiled the stitch · life lost'
        : wasDecoy
          ? 'Look-alike — life lost'
          : `${wrongMessage(needed, action)} · life lost`
    const lives = forgiven ? state.lives : state.lives - 1
    const next: GameState = {
      ...state,
      combo,
      lives: Math.max(0, lives),
      mistakesThisRound: state.mistakesThisRound + 1,
      mistakesThisRun: state.mistakesThisRun + (forgiven ? 0 : 1),
      lastPopup: popup,
      lastPopupKind: 'bad',
      timeLeft: Math.max(0.35, state.timeLeft - (forgiven ? WRONG_TIME_PENALTY * 0.5 : WRONG_TIME_PENALTY)),
      failReason,
      lastWrongWasDecoy: wasDecoy,
      beePresent: false,
      nazar,
      steadyHandsCharges: charges,
    }
    if (lives <= 0) {
      return { state: gameOver(next), ok: false, completed: false }
    }
    return { state: next, ok: false, completed: false }
  }

  const slot = state.round.pattern[index]
  const combo = state.combo + 1
  const rush = rushMultiplier(state.festivalRush)
  const timed = inPerfectWindow(state.lastPlaceAge, perfectWindow(state.roundIndex), state.windLeft)
  let gained = placeScore(combo) * rush
  if (action === 'snip') gained = Math.round((placeScore(combo) + SNIP_BONUS) * rush)
  if (timed) gained += Math.round(PERFECT_TIMING_BASE * comboMultiplier(combo) * rush)
  if (slot.special === 'golden') gained += GOLDEN_BONUS * rush
  gained = Math.round(gained)

  const filled = state.filled.slice()
  filled[index] = slot
  const completed = nextEmptySlot(filled) === -1
  const perfectRound = state.mistakesThisRound === 0
  let popup = `+${gained}`
  let kind: GameState['lastPopupKind'] = 'good'
  if (slot.special === 'golden') {
    popup = `Golden +${gained}`
    kind = 'golden'
  } else if (timed) {
    popup = `Perfect +${gained}`
    kind = 'perfect'
  } else if (action === 'snip') {
    popup = `Snipped +${gained}`
  }

  const shuffled =
    !state.tutorialActive && midShuffleAt(state.roundIndex)
      ? basketOrderFor(state.roundIndex, state.seed, state.flowersPlaced + 1)
      : state.basketOrder

  let next: GameState = {
    ...state,
    filled,
    combo,
    maxCombo: Math.max(state.maxCombo, combo),
    score: state.score + gained,
    flowersPlaced: state.flowersPlaced + 1,
    lastPopup: popup,
    lastPopupKind: kind,
    lastPlaceAge: 0,
    perfectPlacements: state.perfectPlacements + (timed ? 1 : 0),
    goldenCollected: state.goldenCollected + (slot.special === 'golden' ? 1 : 0),
    wiltedSnipped: state.wiltedSnipped + (action === 'snip' ? 1 : 0),
    basketOrder: shuffled,
    nazar: timed ? nazarAfterPerfect(state.nazar, state.nazarProof) : state.nazar,
    tutorialStep:
      state.tutorialActive && state.tutorialStep === 1
        ? 2
        : state.tutorialStep,
  }

  if (completed) {
    const bonus = malaCompleteBonus(state.timeLeft, state.timeMax, state.mistakesThisRound) * rush
    const label = state.festivalRush
      ? `Rush mala +${bonus}`
      : perfectRound
        ? `Perfect mala +${bonus}`
        : `Mala done +${bonus}`
    const totalThisMala = next.score + bonus - (state.roundStartScore ?? 0)
    const earnedStar = totalThisMala >= state.round.starTarget
    next = {
      ...next,
      score: next.score + bonus,
      roundsCompleted: state.roundsCompleted + 1,
      perfectRounds: state.perfectRounds + (perfectRound ? 1 : 0),
      overlay: 'complete',
      overlaySeconds: COMPLETE_OVERLAY_SECONDS,
      lastPopup: earnedStar ? `★ ${label}` : label,
      lastPopupKind: state.festivalRush ? 'rush' : perfectRound ? 'perfect' : 'good',
      starReached: earnedStar,
      stars: state.stars + (earnedStar ? 1 : 0),
      nazarProof: perfectRound && !state.tutorialActive ? Math.max(state.nazarProof, NAZAR_PROOF_MALAS) : state.nazarProof,
    }
  }

  return { state: next, ok: true, completed }
}

export function placeFlower(
  state: GameState,
  flower: FlowerId,
): { state: GameState; ok: boolean; completed: boolean } {
  return placeAction(state, flower)
}

export function snipWilted(state: GameState): { state: GameState; ok: boolean; completed: boolean } {
  return placeAction(state, 'snip')
}

function gameOver(state: GameState): GameState {
  return {
    ...state,
    lives: 0,
    phase: 'lost',
    overlay: 'none',
    overlaySeconds: 0,
    combo: 0,
    lastPopup: null,
    lastPopupKind: null,
    festivalRush: false,
  }
}

function afterFailedOverlay(state: GameState): GameState {
  const lives = state.lives - 1
  if (lives <= 0) return gameOver({ ...state, lives: 0 })
  return applyRound({ ...state, lives, combo: 0 }, state.roundIndex)
}

function afterCompleteOverlay(state: GameState): GameState {
  if (state.tutorialActive) {
    return {
      ...startGame('endless'),
      lastPopup: 'Tutorial complete — the stall is open',
      lastPopupKind: 'good',
    }
  }
  if (shouldOfferBlessing(state.roundsCompleted, state.tutorialActive)) {
    const choices = rollBlessingChoices(
      state.seed,
      state.roundsCompleted,
      state.blessings,
      state.lives,
      state.steadyHandsCharges,
    )
    if (choices.length > 0) {
      return {
        ...state,
        overlay: 'blessing',
        overlaySeconds: 0,
        blessingChoices: choices,
        lastPopup: 'A blessing for the stall',
        lastPopupKind: 'blessing',
      }
    }
  }
  if (state.mode === 'story' && state.roundIndex + 1 >= STORY_ROUND_COUNT) {
    const bonus = winBonus(state.lives)
    return {
      ...state,
      phase: 'won',
      score: state.score + bonus,
      overlay: 'none',
      overlaySeconds: 0,
      lastPopup: `Morning complete +${bonus}`,
      lastPopupKind: 'good',
      festivalRush: false,
    }
  }
  return applyRound(state, state.roundIndex + 1)
}

export function failCurrentRound(state: GameState): GameState {
  if (state.phase !== 'playing' || state.overlay !== 'none') return state
  if (state.tutorialActive) {
    return {
      ...state,
      timeLeft: state.timeMax,
      lastPopup: 'The gold bar is the timer — try again',
      lastPopupKind: 'bad',
    }
  }
  const early = state.roundIndex < BARRIER_FREE_ORDERS
  const nazar = nazarAfterMiss(state.nazar, { proof: state.nazarProof, early })
  if (state.lives <= 1) {
    return gameOver({ ...state, combo: 0, failReason: state.failReason ?? 'time', nazar })
  }
  return {
    ...state,
    overlay: 'failed',
    overlaySeconds: FAILED_OVERLAY_SECONDS,
    combo: nextComboOnMiss(state.combo, state.blessings),
    lastPopup: 'The customer left',
    lastPopupKind: 'bad',
    failReason: state.failReason ?? 'time',
    nazar,
  }
}

export function tick(state: GameState, dtSeconds: number): GameState {
  if (dtSeconds <= 0) return state
  if (state.phase === 'title' || state.phase === 'won' || state.phase === 'lost') {
    return state
  }

  if (state.overlay === 'blessing') {
    return { ...state, runSeconds: state.runSeconds + dtSeconds }
  }

  if (state.overlay !== 'none') {
    const remaining = state.overlaySeconds - dtSeconds
    if (remaining > 0) return { ...state, overlaySeconds: remaining, runSeconds: state.runSeconds + dtSeconds }
    const after = state.overlay === 'complete' ? afterCompleteOverlay(state) : afterFailedOverlay(state)
    return { ...after, runSeconds: state.runSeconds + dtSeconds }
  }

  let windWarning = state.windWarning
  let windLeft = state.windLeft
  if (windWarning > 0) {
    windWarning = Math.max(0, windWarning - dtSeconds)
    if (state.windWarning > 0 && windWarning === 0) windLeft = WIND_DURATION_SECONDS
  } else if (windLeft > 0) {
    windLeft = Math.max(0, windLeft - dtSeconds)
  }

  let knotHold = state.knotHold
  let knotPresent = state.knotPresent
  let knotHolding = state.knotHolding
  let lastPopup = state.lastPopup
  let lastPopupKind = state.lastPopupKind
  if (knotHolding && knotPresent) {
    knotHold += dtSeconds
    if (knotHold >= KNOT_HOLD_SECONDS) {
      knotPresent = false
      knotHold = 0
      knotHolding = false
      lastPopup = 'Thread untied'
      lastPopupKind = 'good'
    }
  }

  const aged = {
    ...state,
    lastPlaceAge: state.lastPlaceAge + dtSeconds,
    lastKnotTapAge: state.lastKnotTapAge + dtSeconds,
    runSeconds: state.runSeconds + dtSeconds,
    windWarning,
    windLeft,
    knotHold,
    knotPresent,
    knotHolding,
    lastPopup,
    lastPopupKind,
  }
  if (state.tutorialActive) {
    return aged
  }
  const timeLeft = state.timeLeft - dtSeconds
  if (timeLeft <= 0) {
    return failCurrentRound({ ...aged, timeLeft: 0, failReason: 'time' })
  }
  return { ...aged, timeLeft }
}

export function pointsShortOfBest(score: number, previousBest: number): number {
  if (previousBest <= 0) return 0
  return Math.max(0, Math.floor(previousBest) - Math.floor(score))
}

export function isNewBest(score: number, previousBest: number): boolean {
  return Math.floor(score) > 0 && Math.floor(score) > previousBest
}


export function pickBlessing(state: GameState, id: CharmId): GameState {
  if (state.overlay !== 'blessing' || !state.blessingChoices?.includes(id)) return state
  const applied = applyCharmEffects(state.blessings, id, state.lives, state.steadyHandsCharges)
  const next: GameState = {
    ...state,
    blessings: applied.blessings,
    lives: applied.lives,
    steadyHandsCharges: applied.charges,
    blessingChoices: null,
    overlay: 'none',
    overlaySeconds: 0,
    lastPopup: `${CHARM_INFO[id].name} is with you`,
    lastPopupKind: 'blessing',
  }
  return applyRound(next, state.roundIndex + 1)
}

export function shooBee(state: GameState): GameState {
  if (state.phase !== 'playing' || state.overlay !== 'none' || !state.beePresent) return state
  return {
    ...state,
    beePresent: false,
    lastPopup: 'Shooed',
    lastPopupKind: 'good',
  }
}

export function tapKnot(state: GameState): GameState {
  if (state.phase !== 'playing' || state.overlay !== 'none' || !state.knotPresent) return state
  if (state.lastKnotTapAge <= KNOT_DOUBLE_TAP_SECONDS) {
    return {
      ...state,
      knotPresent: false,
      knotHold: 0,
      knotHolding: false,
      lastKnotTapAge: 99,
      lastPopup: 'Thread untied',
      lastPopupKind: 'good',
    }
  }
  return { ...state, lastKnotTapAge: 0 }
}

export function setKnotHolding(state: GameState, holding: boolean): GameState {
  if (state.phase !== 'playing' || state.overlay !== 'none' || !state.knotPresent) return state
  return { ...state, knotHolding: holding, knotHold: holding ? state.knotHold : 0 }
}

export function dismissHint(state: GameState): GameState {
  if (!state.pendingHint) return state
  const seen = state.seenHints.includes(state.pendingHint)
    ? state.seenHints
    : [...state.seenHints, state.pendingHint]
  return { ...state, pendingHint: null, seenHints: seen }
}

export function skipToPlaying(state: GameState, pickIndex = 0): GameState {
  let current = state
  let guard = 0
  while (current.phase === 'playing' && current.overlay !== 'none' && guard < 12) {
    guard += 1
    if (current.overlay === 'blessing') {
      const id = current.blessingChoices?.[pickIndex] ?? current.blessingChoices?.[0]
      if (!id) break
      current = pickBlessing(current, id)
      continue
    }
    current = tick(current, current.overlaySeconds + 0.05)
  }
  return current
}

export function buildBlessingState(seed = 424242): GameState {
  let state = startGame('endless', { seed })
  let guard = 0
  while (state.roundsCompleted < 3 && state.phase === 'playing' && guard < 80) {
    guard += 1
    if (state.overlay !== 'none') {
      state = tick(state, state.overlaySeconds + 0.05)
      continue
    }
    const action = neededAction(state)
    if (!action) break
    state = tick(state, 0.25)
    state = placeAction(state, action).state
  }
  if (state.overlay === 'complete') state = tick(state, state.overlaySeconds + 0.05)
  if (state.overlay !== 'blessing') {
    const choices = rollBlessingChoices(seed, 3, [], STARTING_LIVES, 0)
    state = {
      ...state,
      overlay: 'blessing',
      blessingChoices: choices,
      roundsCompleted: Math.max(3, state.roundsCompleted),
      lastPopup: 'A blessing for the stall',
      lastPopupKind: 'blessing',
    }
  }
  return state
}

export function buildBarrierState(seed = 7): GameState {
  let state = startGame('endless', { seed })
  let guard = 0
  while (state.roundIndex < BARRIER_FREE_ORDERS && state.phase === 'playing' && guard < 160) {
    guard += 1
    state = skipToPlaying(state)
    const action = neededAction(state)
    if (!action) break
    if (state.beePresent) state = shooBee(state)
    if (state.knotPresent) state = tapKnot(tapKnot(state))
    state = tick(state, 0.25)
    state = placeAction(state, action).state
  }
  state = skipToPlaying(state)
  // Always force a visible bee for the screenshot (the builder may have shooed
  // it while finishing the first three malas).
  state = {
    ...state,
    overlay: 'none',
    barrier: 'bees',
    beePresent: true,
    knotPresent: false,
    lastBarrier: 'bees',
    pendingHint: null,
    lastPopup: 'A bee on the bloom',
    lastPopupKind: 'bad',
  }
  return state
}

export function buildNazarState(seed = 11): GameState {
  let state = startGame('endless', { seed })
  state = {
    ...state,
    nazar: 1,
    nazarProof: 0,
    nazarProofGlow: false,
    blessings: ['slowTime'],
    roundsCompleted: 4,
  }
  state = applyRoundExposed(state, 4)
  const filled = Math.min(2, state.round.pattern.length - 1)
  let guard = 0
  while (state.filled.filter(Boolean).length < filled && state.phase === 'playing' && state.overlay === 'none' && guard < 20) {
    guard += 1
    if (state.beePresent) state = shooBee(state)
    if (state.knotPresent) state = tapKnot(tapKnot(state))
    const action = neededAction(state)
    if (!action) break
    state = tick(state, 0.25)
    state = placeAction(state, action).state
  }
  state = {
    ...state,
    nazarStrike: true,
    nazar: 0,
    pendingHint: null,
    lastPopup: 'Nazar strikes!',
    lastPopupKind: 'nazar',
    overlay: 'none',
  }
  return state
}

/** Test/screenshot hook for applyRound. */
export function applyRoundExposed(state: GameState, roundIndex: number): GameState {
  return applyRound(state, roundIndex)
}

export function showEndState(
  outcome: 'won' | 'lost' | 'best',
  from = createTitleState(),
): GameState {
  if (outcome === 'won') {
    const bonus = winBonus(2)
    return {
      ...from,
      mode: 'story',
      phase: 'won',
      lives: 2,
      score: 9000 + bonus,
      roundsCompleted: STORY_ROUND_COUNT,
      perfectRounds: 4,
      maxCombo: 12,
      flowersPlaced: 62,
      overlay: 'none',
      lastPopup: null,
      lastPopupKind: null,
      festivalRush: false,
      failReason: null,
      mistakesThisRun: 0,
      blessings: ['luckyMarigold', 'extraDiya'],
    }
  }
  const high = outcome === 'best'
  return {
    ...from,
    mode: 'endless',
    phase: 'lost',
    lives: 0,
    score: high ? 18640 : 8420,
    roundsCompleted: high ? 14 : 6,
    perfectRounds: high ? 9 : 2,
    maxCombo: high ? 28 : 9,
    flowersPlaced: high ? 110 : 38,
    goldenCollected: high ? 8 : 2,
    wiltedSnipped: high ? 7 : 2,
    overlay: 'none',
    lastPopup: null,
    lastPopupKind: null,
    festivalRush: false,
    failReason: high ? null : 'time',
    mistakesThisRun: high ? 2 : 4,
    lastWrongWasDecoy: false,
    stars: high ? 10 : 3,
    blessings: high ? ['luckyMarigold', 'extraDiya', 'steadyHands'] : ['slowTime', 'sweetTongue'],
    nazar: high ? 0.2 : 0.6,
    nazarProofGlow: Boolean(high),
  }
}

export function buildMidState(seed = 424242): GameState {
  let state = startGame('endless', { seed })
  let guard = 0
  // Reach a decoy order (index 5+), then stop mid-thread with a look-alike in play if possible.
  while (state.roundIndex < 5 && state.phase === 'playing' && guard < 160) {
    guard += 1
    state = skipToPlaying(state)
    if (state.beePresent) state = shooBee(state)
    if (state.knotPresent) state = tapKnot(tapKnot(state))
    if (state.overlay !== 'none' || state.phase !== 'playing') break
    const action = neededAction(state)
    if (!action) break
    state = tick(state, 0.35)
    state = placeAction(state, action).state
  }
  state = skipToPlaying(state)
  if (state.beePresent) state = shooBee(state)
  if (state.knotPresent) state = tapKnot(tapKnot(state))
  const targetFills = Math.min(3, Math.max(2, Math.floor(state.round.pattern.length / 2)))
  while (
    state.filled.filter(Boolean).length < targetFills &&
    state.phase === 'playing' &&
    state.overlay === 'none' &&
    guard < 200
  ) {
    guard += 1
    if (state.beePresent) state = shooBee(state)
    if (state.knotPresent) state = tapKnot(tapKnot(state))
    const action = neededAction(state)
    if (!action) break
    state = tick(state, 0.35)
    state = placeAction(state, action).state
  }
  // Prefer a mid-order frame where the look-alike decoy is visible.
  let hunt = 0
  while (decoyFlower(state) == null && state.phase === 'playing' && state.overlay === 'none' && hunt < 8) {
    hunt += 1
    if (state.beePresent) state = shooBee(state)
    if (state.knotPresent) state = tapKnot(tapKnot(state))
    const action = neededAction(state)
    if (!action) break
    if (state.filled.filter(Boolean).length >= state.round.pattern.length - 1) break
    state = tick(state, 0.35)
    state = placeAction(state, action).state
  }
  return state
}

export function buildTutorialState(step: 0 | 1 | 2 = 1): GameState {
  // Imported lazily-shaped helper so screenshot flags can share one module.
  const pattern = [
    { flower: 'marigold' as const, special: 'none' as const },
    { flower: 'marigold' as const, special: 'none' as const },
    { flower: 'marigold' as const, special: 'wilted' as const },
  ]
  const base = startTutorialCompat(step, pattern)
  return base
}

function startTutorialCompat(step: 0 | 1 | 2, pattern: GameState['round']['pattern']): GameState {
  const state = startGame('endless', { seed: 1 })
  const timeSeconds = 99
  let next: GameState = {
    ...state,
    tutorialActive: true,
    tutorialStep: step === 0 ? 0 : step,
    tutorialExit: 'title',
    timeLeft: timeSeconds,
    timeMax: timeSeconds,
    filled: pattern.map(() => null),
    basketOrder: basketOrderFor(0, 1),
    festivalRush: false,
    lastPopup: step >= 2 ? 'Perfect +150' : null,
    lastPopupKind: step >= 2 ? 'perfect' : null,
    combo: step >= 2 ? 1 : 0,
    score: step >= 2 ? 150 : 0,
    flowersPlaced: step >= 2 ? 1 : 0,
    lastPlaceAge: 0,
    round: {
      id: 1,
      title: 'Practice mala',
      subtitle: 'A short practice order. Take your time.',
      pattern,
      timeSeconds,
      festivalRush: false,
      starTarget: starTargetFor(pattern),
      shuffleBaskets: false,
      decoys: false,
    },
  }
  if (step >= 2) {
    next = { ...next, filled: [pattern[0], null, null] }
  }
  return next
}

export function storageKeyFor(mode: ModeId, date?: string | null): string {
  if (mode === 'story') return STORY_STORAGE_KEY
  if (mode === 'daily') return `${DAILY_STORAGE_PREFIX}${date ?? todayDate()}`
  return ENDLESS_STORAGE_KEY
}

function migrateLegacy(storage: Pick<Storage, 'getItem' | 'setItem'>): void {
  const endless = storage.getItem(ENDLESS_STORAGE_KEY)
  const legacy = storage.getItem(LEGACY_STORAGE_KEY)
  if ((endless == null || endless === '') && legacy != null) {
    storage.setItem(ENDLESS_STORAGE_KEY, legacy)
  }
}

export function readBestScore(
  storage: Pick<Storage, 'getItem' | 'setItem'> | null | undefined,
  mode: ModeId = 'endless',
  date?: string | null,
): number {
  if (!storage) return 0
  if (mode === 'endless') migrateLegacy(storage)
  const raw = storage.getItem(storageKeyFor(mode, date))
  const value = raw == null ? 0 : Number.parseInt(raw, 10)
  return Number.isFinite(value) && value > 0 ? value : 0
}

export function writeBestScore(
  storage: Pick<Storage, 'getItem' | 'setItem'> | null | undefined,
  score: number,
  mode: ModeId = 'endless',
  date?: string | null,
): number {
  const previous = readBestScore(storage, mode, date)
  const best = Math.max(previous, Math.max(0, Math.floor(score)))
  storage?.setItem(storageKeyFor(mode, date), String(best))
  return best
}

export function readBests(
  storage: Pick<Storage, 'getItem' | 'setItem'> | null | undefined,
  date?: string,
): { endless: number; daily: number; story: number; date: string } {
  const day = date ?? todayDate()
  return {
    endless: readBestScore(storage, 'endless'),
    daily: readBestScore(storage, 'daily', day),
    story: readBestScore(storage, 'story'),
    date: day,
  }
}
