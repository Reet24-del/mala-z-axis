import type { BarrierKind, CharmId, HintId } from './festival'

export const FLOWER_IDS = ['marigold', 'jasmine', 'rose', 'leaf'] as const
export type FlowerId = (typeof FLOWER_IDS)[number]

export type ModeId = 'endless' | 'daily' | 'story'
export type Phase = 'title' | 'playing' | 'won' | 'lost'
export type Overlay = 'none' | 'complete' | 'failed' | 'blessing'
export type SpecialKind = 'none' | 'golden' | 'wilted'
export type InputAction = FlowerId | 'snip'
export type PopupKind = 'good' | 'bad' | 'perfect' | 'golden' | 'rush' | 'blessing' | 'nazar' | null

export interface SlotSpec {
  flower: FlowerId
  special: SpecialKind
}

export interface RoundConfig {
  id: number
  title: string
  subtitle: string
  pattern: SlotSpec[]
  timeSeconds: number
  festivalRush: boolean
  starTarget: number
  shuffleBaskets: boolean
  decoys: boolean
}

export interface GameState {
  phase: Phase
  overlay: Overlay
  overlaySeconds: number
  mode: ModeId
  seed: number
  dailyDate: string | null
  roundIndex: number
  round: RoundConfig
  lives: number
  score: number
  combo: number
  maxCombo: number
  filled: Array<SlotSpec | null>
  mistakesThisRound: number
  timeLeft: number
  timeMax: number
  lastPopup: string | null
  lastPopupKind: PopupKind
  perfectRounds: number
  perfectPlacements: number
  flowersPlaced: number
  roundsCompleted: number
  goldenCollected: number
  wiltedSnipped: number
  lastPlaceAge: number
  roundStartScore: number
  runSeconds: number
  festivalRush: boolean
  basketOrder: FlowerId[]
  stars: number
  starReached: boolean
  mistakesThisRun: number
  failReason: FailReason
  lastWrongWasDecoy: boolean
  tutorialActive: boolean
  tutorialStep: TutorialStep | null
  tutorialExit: TutorialExit
  barrier: BarrierKind
  beePresent: boolean
  windWarning: number
  windLeft: number
  knotPresent: boolean
  knotHold: number
  knotHolding: boolean
  lastKnotTapAge: number
  impatient: boolean
  blessings: CharmId[]
  blessingChoices: CharmId[] | null
  nazar: number
  nazarStrike: boolean
  nazarProof: number
  nazarProofGlow: boolean
  pendingHint: HintId | null
  seenHints: HintId[]
  steadyHandsCharges: number
  lastBarrier: BarrierKind
}

export const STORY_ROUND_COUNT = 7
export const STARTING_LIVES = 3
export const MAX_LIVES = 5

/** Visible life slots: at least the starting three, up to MAX_LIVES if Extra Diya is held. */
export function lifeSlotCount(lives: number): number {
  return Math.min(MAX_LIVES, Math.max(STARTING_LIVES, lives))
}
export const BASE_PLACE_SCORE = 100
export const MAX_COMBO_MULT = 6
export const COMBO_STEP = 0.25
export const MALA_COMPLETE_BASE = 500
export const TIME_BONUS_MAX = 300
export const PERFECT_MALA_BONUS = 750
export const PERFECT_TIMING_BASE = 50
export const GOLDEN_BONUS = 250
export const SNIP_BONUS = 120
export const FESTIVAL_SCORE_MULT = 2
export const WIN_BONUS = 2000
export const LIFE_BONUS = 500
export const COMPLETE_OVERLAY_SECONDS = 0.55
export const FAILED_OVERLAY_SECONDS = 0.65
export const WRONG_TIME_PENALTY = 1.25
export const MIN_BEATABLE_REACTION = 0.5
export const TIME_BUFFER = 0.45
export const PERFECT_WINDOW_MIN = 0.42
export const PERFECT_WINDOW_MAX = 1.05
export const FESTIVAL_EVERY = 5
export const MAX_PATTERN_LENGTH = 16
export const START_SECONDS_PER_FLOWER = 2.6
export const FLOOR_SECONDS_PER_FLOWER = 0.7
export const DIFFICULTY_DECAY = 0.22

export const SHUFFLE_FROM_ORDER = 3
export const DECOY_FROM_ORDER = 5
export const MID_SHUFFLE_FROM_ORDER = 6
export const GOLDEN_FROM_ORDER = 2
export const WILTED_FROM_ORDER = 4
export const HUD_GOAL = 'String the order before the timer ends'
export const TUTORIAL_STORAGE_KEY = 'mala-tutorial-done'
export const TUTORIAL_STEP_COUNT = 3

export type TutorialStep = 0 | 1 | 2
export type TutorialExit = 'play' | 'title'
export type FailReason = 'time' | 'wrong' | 'snip' | null

export const LEGACY_STORAGE_KEY = 'mala-best-score'
export const ENDLESS_STORAGE_KEY = 'mala-best-endless'
export const STORY_STORAGE_KEY = 'mala-best-story'
export const DAILY_STORAGE_PREFIX = 'mala-best-daily-'

export const FLOWER_LABELS: Record<FlowerId, string> = {
  marigold: 'Marigold',
  jasmine: 'Jasmine',
  rose: 'Rose',
  leaf: 'Leaf',
}

export const FLOWER_COLORS: Record<FlowerId, string> = {
  marigold: '#ffb024',
  jasmine: '#f0d9a0',
  rose: '#e05670',
  leaf: '#3d9a42',
}

export const GOLDEN_COLOR = '#ffd24a'
export const WILTED_COLOR = '#6a4a28'

export const MODE_LABELS: Record<ModeId, string> = {
  endless: 'Endless stall',
  daily: "Today's stall",
  story: 'Wedding Morning',
}
