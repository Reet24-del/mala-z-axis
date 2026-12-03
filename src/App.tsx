import { useCallback, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { PCFShadowMap } from 'three'
import { XR } from '@react-three/xr'
import { useAssetCatalog } from './assets/useAssetCatalog'
import {
  buildBarrierState,
  buildBlessingState,
  buildMidState,
  buildNazarState,
  createTitleState,
  dismissHint,
  failCurrentRound,
  isNewBest,
  neededAction,
  pickBlessing,
  placeAction,
  readBestScore,
  readBests,
  setKnotHolding,
  shooBee,
  showEndState,
  startGame,
  tapKnot,
  tick,
  writeBestScore,
  type FlowerId,
  type GameState,
  type ModeId,
} from './game/logic'
import { readSeenHints, writeSeenHints, type CharmId } from './game/festival'
import { isMuted, setMusicParams, setMuted, sfx, startMusic, stopMusic, unlockAudio } from './game/audio'
import { Experience } from './scene/Experience'
import { AssetFlag } from './ui/AssetFlag'
import { BlessingPicker, EndScreen, HintCard, HUD, TitleScreen, TutorialCard, type BestScores } from './ui/Menus'
import { detectImmersiveVr, enterVr, xrStore } from './xr/store'
import {
  acknowledgeTutorialStep,
  readTutorialDone,
  showTutorialState,
  startTutorial,
  writeTutorialDone,
} from './game/tutorial'

function preferShadows(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(pointer: fine)').matches && window.innerWidth >= 800
}

function readAllBests(): BestScores {
  if (typeof window === 'undefined') return { endless: 0, daily: 0, story: 0, date: '2026-12-01' }
  return readBests(window.localStorage)
}

function currentBestFor(state: GameState, bests: BestScores): number {
  if (state.mode === 'story') return bests.story
  if (state.mode === 'daily') return bests.daily
  return bests.endless
}

function initialBundle(): { state: GameState; bests: BestScores; previousBest: number } {
  const bests = readAllBests()
  if (typeof window === 'undefined') {
    return { state: createTitleState(), bests, previousBest: 0 }
  }
  const shot = new URLSearchParams(window.location.search).get('shot')
  if (shot === 'end-win') {
    return { state: showEndState('won'), bests: { ...bests, story: 12000 }, previousBest: 7000 }
  }
  if (shot === 'end-best') {
    return { state: showEndState('best'), bests: { ...bests, endless: 18640 }, previousBest: 12000 }
  }
  if (shot === 'end-lose') {
    return { state: showEndState('lost'), bests: { ...bests, endless: 12000 }, previousBest: 12000 }
  }
  if (shot === 'mid') {
    const mid = buildMidState(424242)
    return { state: mid, bests: { ...bests, endless: Math.max(bests.endless, mid.score + 800) }, previousBest: bests.endless }
  }
  if (shot === 'tutorial') {
    return { state: showTutorialState(1), bests, previousBest: bests.endless }
  }
  if (shot === 'blessing') {
    return { state: buildBlessingState(424242), bests, previousBest: bests.endless }
  }
  if (shot === 'barrier') {
    return { state: buildBarrierState(7), bests, previousBest: bests.endless }
  }
  if (shot === 'nazar') {
    return { state: buildNazarState(11), bests, previousBest: bests.endless }
  }
  return { state: createTitleState(), bests, previousBest: bests.endless }
}

function isShotPreview(): boolean {
  if (typeof window === 'undefined') return false
  return Boolean(new URLSearchParams(window.location.search).get('shot'))
}

function persistIfEnded(next: GameState): { saved: number; previous: number } | null {
  if (next.phase !== 'won' && next.phase !== 'lost') return null
  if (typeof window === 'undefined' || isShotPreview()) return { saved: next.score, previous: 0 }
  const previous = readBestScore(window.localStorage, next.mode, next.dailyDate)
  const saved = writeBestScore(window.localStorage, next.score, next.mode, next.dailyDate)
  return { saved, previous }
}

const boot = initialBundle()

export default function App() {
  const catalog = useAssetCatalog()
  const [state, setState] = useState<GameState>(boot.state)
  const stateRef = useRef<GameState | null>(null)
  if (stateRef.current === null) stateRef.current = state
  const [bests, setBests] = useState<BestScores>(boot.bests)
  const [previousBest, setPreviousBest] = useState(boot.previousBest)
  const [muted, setMutedState] = useState(false)
  const [vrSupported, setVrSupported] = useState<boolean | null>(null)
  const [shadows] = useState(preferShadows)
  const modeRef = useRef<ModeId>(boot.state.mode)
  const persistedEnd = useRef(boot.state.phase === 'won' || boot.state.phase === 'lost')

  useEffect(() => {
    void detectImmersiveVr().then(setVrSupported)
  }, [])

  useEffect(() => {
    let frame = 0
    let last = performance.now()
    let lastFlush = 0
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const prev = stateRef.current ?? createTitleState()
      const next = tick(prev, dt)
      stateRef.current = next
      const phaseChange = next.phase !== prev.phase || next.overlay !== prev.overlay
      const scoreChange =
        next.score !== prev.score ||
        next.combo !== prev.combo ||
        next.lives !== prev.lives ||
        next.festivalRush !== prev.festivalRush
      const timeBucket = Math.floor(next.timeLeft * 10) !== Math.floor(prev.timeLeft * 10)
      if (phaseChange || scoreChange || timeBucket || now - lastFlush > 120) {
        lastFlush = now
        if (prev.tutorialActive && !next.tutorialActive && typeof window !== 'undefined' && !isShotPreview()) {
          writeTutorialDone(window.localStorage)
        }
        if (next.phase !== prev.phase && (next.phase === 'won' || next.phase === 'lost') && !persistedEnd.current) {
          persistedEnd.current = true
          const saved = persistIfEnded(next)
          if (saved != null) {
            setPreviousBest(saved.previous)
            setBests(readAllBests())
            stopMusic()
            if (isNewBest(next.score, saved.previous)) sfx.newBest()
            else if (next.phase === 'won') sfx.win()
            else sfx.fail()
          }
        }
        setState(next)
      }
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [])

  const apply = useCallback((next: GameState) => {
    stateRef.current = next
    if ((next.phase === 'won' || next.phase === 'lost') && !persistedEnd.current) {
      persistedEnd.current = true
      const saved = persistIfEnded(next)
      if (saved != null) {
        setPreviousBest(saved.previous)
        setBests(readAllBests())
      }
    }
    setState(next)
  }, [])

  const begin = useCallback(
    (mode: ModeId, opts: { skipTutorial?: boolean } = {}) => {
      void unlockAudio().then(() => {
        sfx.start()
        startMusic()
      })
      modeRef.current = mode
      persistedEnd.current = false
      const wantsTutorial =
        mode === 'endless' &&
        !opts.skipTutorial &&
        !isShotPreview() &&
        typeof window !== 'undefined' &&
        !readTutorialDone(window.localStorage)
      const seenHints = typeof window !== 'undefined' ? readSeenHints(window.localStorage) : []
      const next = wantsTutorial ? startTutorial('play') : startGame(mode, { seenHints })
      setMusicParams(0, 0, next.festivalRush)
      apply(next)
    },
    [apply],
  )

  const onHelp = useCallback(() => {
    void unlockAudio()
    persistedEnd.current = false
    const current = stateRef.current ?? createTitleState()
    const exit = current.phase === 'title' ? 'title' : 'play'
    apply(startTutorial(exit))
  }, [apply])

  const onTutorialNext = useCallback(() => {
    const current = stateRef.current ?? createTitleState()
    apply(acknowledgeTutorialStep(current))
  }, [apply])

  const onTutorialSkip = useCallback(() => {
    if (typeof window !== 'undefined' && !isShotPreview()) {
      writeTutorialDone(window.localStorage)
    }
    const current = stateRef.current ?? createTitleState()
    if (current.tutorialExit === 'title') {
      stopMusic()
      apply(createTitleState())
      return
    }
    begin('endless', { skipTutorial: true })
  }, [apply, begin])

  const onPickBlessing = useCallback(
    (id: CharmId) => {
      const current = stateRef.current ?? createTitleState()
      sfx.blessing()
      apply(pickBlessing(current, id))
    },
    [apply],
  )

  const onShoo = useCallback(() => {
    const current = stateRef.current ?? createTitleState()
    sfx.shoo()
    apply(shooBee(current))
  }, [apply])

  const onUntieTap = useCallback(() => {
    const current = stateRef.current ?? createTitleState()
    const next = tapKnot(current)
    if (!next.knotPresent && current.knotPresent) sfx.untie()
    else sfx.knot()
    apply(next)
  }, [apply])

  const onUntieHold = useCallback(
    (holding: boolean) => {
      const current = stateRef.current ?? createTitleState()
      apply(setKnotHolding(current, holding))
    },
    [apply],
  )

  const onDismissHint = useCallback(() => {
    const current = stateRef.current ?? createTitleState()
    const next = dismissHint(current)
    if (typeof window !== 'undefined' && !isShotPreview()) {
      writeSeenHints(window.localStorage, next.seenHints)
    }
    apply(next)
  }, [apply])

  const onReplay = useCallback(() => {
    begin(modeRef.current)
  }, [begin])

  const onTitle = useCallback(() => {
    stopMusic()
    apply(createTitleState())
  }, [apply])

  const playResult = useCallback(
    (current: GameState, result: ReturnType<typeof placeAction>) => {
      apply(result.state)
      setMusicParams(result.state.roundIndex, result.state.combo, result.state.festivalRush)
      if (result.completed) {
        if (result.state.festivalRush) sfx.rush()
        else sfx.complete(result.state.mistakesThisRound === 0)
      } else if (result.ok) {
        if (result.state.lastPopupKind === 'golden') sfx.golden(result.state.combo)
        else if (result.state.lastPopupKind === 'perfect') sfx.perfect(result.state.combo)
        else if (neededAction(current) === 'snip') sfx.snip()
        else sfx.place(result.state.combo)
      } else if (current.phase === 'playing' && current.overlay === 'none') {
        sfx.wrong()
      }
    },
    [apply],
  )

  const onPick = useCallback(
    (flower: FlowerId) => {
      void unlockAudio().then(startMusic)
      const current = stateRef.current ?? createTitleState()
      playResult(current, placeAction(current, flower))
    },
    [playResult],
  )

  const onSnip = useCallback(() => {
    void unlockAudio().then(startMusic)
    const current = stateRef.current ?? createTitleState()
    playResult(current, placeAction(current, 'snip'))
  }, [playResult])

  const onMute = useCallback(() => {
    const next = !isMuted()
    setMuted(next)
    setMutedState(next)
    if (!next) {
      void unlockAudio().then(() => {
        const current = stateRef.current
        if (current?.phase === 'playing') startMusic()
      })
    }
  }, [])

  const onEnterVr = useCallback(() => {
    void unlockAudio()
    void enterVr()
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat) return
      if (event.code !== 'Space' && event.code !== 'Enter') return
      const target = event.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return
      event.preventDefault()
      const current = stateRef.current ?? createTitleState()
      if (current.phase === 'title') begin('endless')
      else if (current.phase === 'won' || current.phase === 'lost') onReplay()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [begin, onReplay])

  useEffect(() => {
    window.__mala = {
      getState: () => stateRef.current ?? createTitleState(),
      start: (mode = 'endless') => begin(mode),
      place: (flower) => {
        const current = stateRef.current ?? createTitleState()
        const result = placeAction(current, flower)
        playResult(current, result)
        return result.ok
      },
      snip: () => {
        const current = stateRef.current ?? createTitleState()
        const result = placeAction(current, 'snip')
        playResult(current, result)
        return result.ok
      },
      failRound: () => {
        apply(failCurrentRound(stateRef.current ?? createTitleState()))
      },
      tickBy: (seconds) => {
        const next = tick(stateRef.current ?? createTitleState(), seconds)
        apply(next)
        return next
      },
      showEnd: (outcome) => apply(showEndState(outcome, stateRef.current ?? createTitleState())),
      needed: () => neededAction(stateRef.current ?? createTitleState()),
      startTutorial: () => apply(startTutorial('play')),
      skipTutorial: () => onTutorialSkip(),
    }
    return () => {
      delete window.__mala
    }
  }, [apply, begin, playResult, onTutorialSkip])

  useEffect(() => {
    setMusicParams(state.roundIndex, state.combo, state.festivalRush)
    if (state.phase !== 'playing') stopMusic()
  }, [state.roundIndex, state.combo, state.festivalRush, state.phase])

  const cueRef = useRef('')
  useEffect(() => {
    if (state.phase !== 'playing' || isShotPreview()) return
    const cue = `${state.roundIndex}-${state.barrier}-${state.nazarStrike}-${state.overlay}-${state.windWarning > 0}`
    if (cueRef.current === cue) return
    cueRef.current = cue
    if (state.overlay === 'blessing') sfx.blessing()
    else if (state.nazarStrike && state.lastPopupKind === 'nazar') sfx.nazar()
    else if (state.barrier === 'bees' && state.beePresent) sfx.bee()
    else if (state.barrier === 'wind' && state.windWarning > 0) sfx.wind()
    else if (state.barrier === 'knot' && state.knotPresent) sfx.knot()
    else if (state.impatient) sfx.impatient()
  }, [state])

  const displayBest = currentBestFor(state, bests)
  const flash =
    state.lastPopupKind === 'bad'
      ? 'hurt'
      : state.lastPopupKind === 'perfect'
        ? 'perfect-flash'
        : state.lastPopupKind === 'good' || state.lastPopupKind === 'golden'
          ? 'good-flash'
          : ''
  const appClass = ['app', flash, state.festivalRush ? 'rush' : '', state.nazarStrike ? 'nazar' : '', state.windWarning > 0 ? 'wind-warn' : ''].filter(Boolean).join(' ')

  return (
    <div className={appClass}>
      <Canvas
        dpr={[1, 1.5]}
        shadows={shadows}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.shadowMap.enabled = shadows
          gl.shadowMap.type = PCFShadowMap
          gl.toneMappingExposure = 1.18
        }}
        onPointerMissed={() => {
          document.body.style.cursor = 'default'
        }}
      >
        <XR store={xrStore}>
          <Experience state={state} catalog={catalog} onPick={onPick} onSnip={onSnip} shadows={shadows} />
        </XR>
      </Canvas>

      {state.phase === 'title' ? (
        <TitleScreen onStart={begin} onHelp={onHelp} bests={bests} vrSupported={vrSupported} onEnterVr={onEnterVr} />
      ) : null}
      {state.phase === 'playing' ? (
        <>
          <HUD
            state={state}
            best={displayBest}
            muted={muted}
            onMute={onMute}
            onSnip={onSnip}
            onShoo={onShoo}
            onUntieTap={onUntieTap}
            onUntieHold={onUntieHold}
            onHelp={onHelp}
            vrSupported={vrSupported}
            onEnterVr={onEnterVr}
          />
          {state.tutorialActive && state.tutorialStep !== null ? (
            <TutorialCard step={state.tutorialStep} onNext={onTutorialNext} onSkip={onTutorialSkip} />
          ) : null}
          {state.pendingHint && !state.tutorialActive ? (
            <HintCard hint={state.pendingHint} onDismiss={onDismissHint} />
          ) : null}
        </>
      ) : null}
      {state.overlay === 'blessing' && state.blessingChoices ? (
        <BlessingPicker choices={state.blessingChoices} onPick={onPickBlessing} />
      ) : null}
      {state.phase === 'won' || state.phase === 'lost' ? (
        <EndScreen
          state={state}
          previousBest={previousBest}
          savedBest={Math.max(displayBest, state.score)}
          onReplay={onReplay}
          onTitle={onTitle}
        />
      ) : null}

      <AssetFlag catalog={catalog} compact={state.phase === 'playing'} />
    </div>
  )
}
