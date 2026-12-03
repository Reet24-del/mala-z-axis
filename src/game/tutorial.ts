import { basketOrderFor, mulberry32 } from './difficulty'
import {
  createTitleState,
  starTargetFor,
  type GameState,
} from './logic'
import {
  HUD_GOAL,
  STARTING_LIVES,
  TUTORIAL_STORAGE_KEY,
  TUTORIAL_STEP_COUNT,
  type FlowerId,
  type SlotSpec,
  type TutorialExit,
  type TutorialStep,
} from './types'

export { TUTORIAL_STEP_COUNT, TUTORIAL_STORAGE_KEY }

export interface TutorialStepInfo {
  step: TutorialStep
  title: string
  body: string
  hint: string
}

export const TUTORIAL_COPY: TutorialStepInfo[] = [
  {
    step: 0,
    title: 'The order',
    body: 'The dots on the slate are this customer’s order. String those flowers, in that order, before the gold bar runs out.',
    hint: HUD_GOAL,
  },
  {
    step: 1,
    title: 'The right basket',
    body: 'Look at Next, then tap the matching glowing basket. Only that flower belongs on the thread.',
    hint: 'Tap the glowing marigold basket.',
  },
  {
    step: 2,
    title: 'Timing and snips',
    body: 'The ring around the basket is your timing window — tap while it is bright for a Perfect bonus. A wilted bloom must be Snipped, not strung.',
    hint: 'Tap quickly, then Snip the wilted bloom.',
  },
]

export function tutorialPattern(): SlotSpec[] {
  return [
    { flower: 'marigold', special: 'none' },
    { flower: 'marigold', special: 'none' },
    { flower: 'marigold', special: 'wilted' },
  ]
}

export function readTutorialDone(storage: Pick<Storage, 'getItem'> | null | undefined): boolean {
  if (!storage) return false
  return storage.getItem(TUTORIAL_STORAGE_KEY) === '1'
}

export function writeTutorialDone(storage: Pick<Storage, 'setItem'> | null | undefined): void {
  storage?.setItem(TUTORIAL_STORAGE_KEY, '1')
}

export function clearTutorialDone(storage: Pick<Storage, 'removeItem'> | null | undefined): void {
  storage?.removeItem(TUTORIAL_STORAGE_KEY)
}

export function tutorialInfo(step: TutorialStep | null): TutorialStepInfo {
  return TUTORIAL_COPY[step ?? 0] ?? TUTORIAL_COPY[0]
}

export function startTutorial(exit: TutorialExit = 'play'): GameState {
  const pattern = tutorialPattern()
  const base = createTitleState()
  const timeSeconds = 99
  return {
    ...base,
    phase: 'playing',
    mode: 'endless',
    seed: 1,
    lives: STARTING_LIVES,
    score: 0,
    combo: 0,
    maxCombo: 0,
    tutorialActive: true,
    tutorialStep: 0,
    tutorialExit: exit,
    failReason: null,
    lastWrongWasDecoy: false,
    mistakesThisRun: 0,
    stars: 0,
    starReached: false,
    basketOrder: basketOrderFor(0, 1),
    timeLeft: timeSeconds,
    timeMax: timeSeconds,
    filled: pattern.map(() => null),
    festivalRush: false,
    lastPopup: null,
    lastPopupKind: null,
    overlay: 'none',
    overlaySeconds: 0,
    lastPlaceAge: 0,
    runSeconds: 0,
    roundIndex: 0,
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
}

export function acknowledgeTutorialStep(state: GameState): GameState {
  if (!state.tutorialActive || state.tutorialStep !== 0) return state
  return { ...state, tutorialStep: 1, lastPlaceAge: 0 }
}

export function skipTutorial(state: GameState): { done: true; exit: TutorialExit } {
  return { done: true, exit: state.tutorialExit }
}

export function afterTutorialPlacement(state: GameState, ok: boolean): GameState {
  if (!state.tutorialActive) return state
  if (state.tutorialStep === 1 && ok) {
    return { ...state, tutorialStep: 2, lastPlaceAge: 0 }
  }
  return state
}

export function showTutorialState(step: TutorialStep = 1): GameState {
  let state = startTutorial('title')
  if (step >= 1) state = acknowledgeTutorialStep(state)
  if (step >= 2) {
    const first = state.round.pattern[0]
    state = {
      ...state,
      tutorialStep: 2,
      filled: [first, null, null],
      flowersPlaced: 1,
      combo: 1,
      score: 100,
      lastPlaceAge: 0,
      lastPopup: 'Perfect +150',
      lastPopupKind: 'perfect',
    }
  }
  return state
}

/** For tests: a tiny rng hook used only by shuffle unit tests. */
export function shuffledOnce(seed: number, orderIndex: number): FlowerId[] {
  const rng = mulberry32(seed + orderIndex)
  void rng
  return basketOrderFor(orderIndex, seed)
}
