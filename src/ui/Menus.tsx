import {
  comboMultiplier,
  currentRound,
  endHint,
  hudGoal,
  isNewBest,
  neededAction,
  pointsShortOfBest,
  type GameState,
  type ModeId,
} from '../game/logic'
import { CHARM_INFO, HINT_COPY, type CharmId, type HintId } from '../game/festival'
import { tutorialInfo } from '../game/tutorial'
import { FLOWER_LABELS, MAX_LIVES, MODE_LABELS, STARTING_LIVES, type TutorialStep } from '../game/types'

export interface BestScores {
  endless: number
  daily: number
  story: number
  date: string
}

export function TitleScreen({
  onStart,
  onHelp,
  bests,
  vrSupported,
  onEnterVr,
}: {
  onStart: (mode: ModeId) => void
  onHelp: () => void
  bests: BestScores
  vrSupported: boolean | null
  onEnterVr: () => void
}) {
  return (
    <div className="overlay title-screen" data-testid="title-screen">
      <div className="panel">
        <div className="title-row">
          <p className="eyebrow">A stall that never quite closes</p>
          <button type="button" className="icon-btn help-btn" data-testid="help-button" onClick={onHelp} aria-label="How to play">
            ?
          </button>
        </div>
        <h1>Mala</h1>
        <p className="lede">
          Customers arrive with a flower order. String it on the hanging mala, in order, before the timer runs out.
        </p>
        <p className="lede second">
          Tap the matching basket, snip wilted blooms, and keep a combo going — a miss costs a life. Later malas bring stall hazards, blessings, and a Nazar eye.
        </p>
        <div className="mode-actions">
          <button type="button" className="primary play-btn" data-testid="start-button" onClick={() => onStart('endless')}>
            Play
          </button>
        </div>
        <div className="mode-actions secondary-modes">
          <button type="button" className="ghost" data-testid="daily-button" onClick={() => onStart('daily')}>
            Today’s stall
          </button>
          <button type="button" className="ghost" data-testid="story-button" onClick={() => onStart('story')}>
            Wedding Morning
          </button>
        </div>
        <p className="hint">Endless is the default. Press Space or Enter to play. Same keys restart instantly.</p>
        <div className="bests">
          {bests.endless > 0 ? (
            <p className="best">
              Endless best <strong>{bests.endless.toLocaleString()}</strong>
            </p>
          ) : (
            <p className="best dim">No endless best yet — that’s the hook.</p>
          )}
          <p className="best dim">
            Today ({bests.date}){bests.daily > 0 ? `: ${bests.daily.toLocaleString()}` : ': not yet played'}
          </p>
          {bests.story > 0 ? <p className="best dim">Wedding Morning best {bests.story.toLocaleString()}</p> : null}
        </div>
        <div className="vr-note">
          {vrSupported ? (
            <button type="button" className="ghost" data-testid="enter-vr" onClick={onEnterVr}>
              Enter VR
            </button>
          ) : (
            <p data-testid="vr-unsupported">
              WebXR is optional. On a headset browser, Enter VR will appear. Not tested on a physical headset.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export function TutorialCard({
  step,
  onNext,
  onSkip,
}: {
  step: TutorialStep
  onNext: () => void
  onSkip: () => void
}) {
  const copy = tutorialInfo(step)
  return (
    <div className="tutorial-card" data-testid="tutorial-card" data-step={step}>
      <p className="eyebrow">
        Practice {step + 1} of 3
      </p>
      <h2>{copy.title}</h2>
      <p>{copy.body}</p>
      <div className="tutorial-actions">
        {step === 0 ? (
          <button type="button" className="primary" data-testid="tutorial-next" onClick={onNext}>
            Got it
          </button>
        ) : (
          <p className="tutorial-hint">{copy.hint}</p>
        )}
        <button type="button" className="ghost" data-testid="tutorial-skip" onClick={onSkip}>
          Skip
        </button>
      </div>
    </div>
  )
}

export function HUD({
  state,
  best,
  muted,
  onMute,
  onSnip,
  onShoo,
  onUntieTap,
  onUntieHold,
  onHelp,
  vrSupported,
  onEnterVr,
}: {
  state: GameState
  best: number
  muted: boolean
  onMute: () => void
  onSnip: () => void
  onShoo: () => void
  onUntieTap: () => void
  onUntieHold: (holding: boolean) => void
  onHelp: () => void
  vrSupported: boolean | null
  onEnterVr: () => void
}) {
  const round = currentRound(state)
  const needed = neededAction(state)
  const ratio = state.timeMax <= 0 ? 0 : Math.max(0, state.timeLeft / state.timeMax)
  const mult = comboMultiplier(state.combo)
  const snip = needed === 'snip'
  const nextLabel = snip
    ? 'Snip the wilted bloom'
    : state.nazarStrike
      ? 'Next: Trust the glow'
      : needed
        ? `Next: ${state.round.pattern[state.filled.findIndex((slot) => slot === null)]?.special === 'golden' ? 'Golden ' : ''}${FLOWER_LABELS[needed]}`
        : 'Mala complete'
  const lifeSlots = Math.min(MAX_LIVES, Math.max(STARTING_LIVES, state.lives))
  const flame = state.combo >= 3
  const goal = hudGoal(state)

  return (
    <div className={`hud ${state.festivalRush ? 'is-rush' : ''} ${state.nazarStrike ? 'is-nazar' : ''} ${state.nazarProofGlow ? 'is-proof' : ''} ${state.windWarning > 0 ? 'is-wind-warn' : ''} ${state.impatient ? 'is-impatient' : ''}`} data-testid="hud">
      <div className="hud-top">
        <div>
          <p className="eyebrow">
            {state.tutorialActive
              ? 'Practice'
              : `${state.mode === 'daily' ? 'Today' : state.mode === 'story' ? 'Wedding' : 'Endless'} · Mala ${round.id}`}
            {state.mode === 'story' && !state.tutorialActive ? '/7' : ''}
            {state.festivalRush ? ' · Rush' : ''}
          </p>
        </div>
        <div className="meters">
          <p data-testid="score">
            Score <strong>{state.score.toLocaleString()}</strong>
          </p>
          <p data-testid="combo" className={state.combo >= 8 ? 'hot' : undefined}>
            {flame ? <span className={`combo-flame ${state.combo >= 8 ? 'hot' : 'on'}`} aria-hidden="true" /> : null}
            Combo <strong>×{mult.toFixed(mult % 1 === 0 ? 0 : 2).replace(/\.00$/, '')}</strong>
            {state.combo > 0 ? <span className="streak"> {state.combo} streak</span> : null}
          </p>
          <p className="star-meter" data-testid="star-target">
            <span className={state.starReached ? 'star on' : 'star'}>{state.starReached ? '★' : '☆'}</span>
            {state.starReached
              ? ` ${state.stars} star${state.stars === 1 ? '' : 's'}`
              : ` Star ${state.round.starTarget.toLocaleString()}`}
            {state.stars > 0 && !state.starReached ? ` · ${state.stars}` : ''}
          </p>
          {best > 0 ? <p className="dim">Best {best.toLocaleString()}</p> : null}
        </div>
      </div>
      <p className="goal" data-testid="hud-goal">
        {goal}
      </p>
      <div className="festival-row">
        <div
          className={`nazar-meter ${state.nazarStrike ? 'strike' : ''} ${state.nazarProofGlow ? 'proof' : ''}`}
          data-testid="nazar-meter"
          aria-label={`Nazar ${Math.round(state.nazar * 100)} percent`}
        >
          <span className="nazar-eye" style={{ ['--fill' as string]: String(state.nazar) }} />
        </div>
        {state.blessings.length > 0 ? (
          <ul className="charm-chips" data-testid="charm-chips">
            {state.blessings.map((id) => (
              <li key={id} title={CHARM_INFO[id].line}>
                {CHARM_INFO[id].name}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <div className="popup-slot">
        {state.lastPopup ? (
          <p
            key={`${state.flowersPlaced}-${state.mistakesThisRound}-${state.lastPopup}`}
            className={`popup ${state.lastPopupKind ?? 'good'}`}
            data-testid="popup"
          >
            {state.lastPopup}
          </p>
        ) : null}
        {state.overlay === 'complete' ? (
          <p className="banner good-banner">{state.festivalRush ? 'Rush mala tied.' : 'The mala is tied.'}</p>
        ) : null}
        {state.overlay === 'failed' ? <p className="banner bad-banner">They walked on.</p> : null}
      </div>
      <div className="hud-fill" />
      <div className="hud-dock">
        {state.beePresent && state.overlay === 'none' ? (
          <button type="button" className="snip-btn shoo-btn" data-testid="shoo-button" onClick={onShoo}>
            Shoo
          </button>
        ) : null}
        {state.knotPresent && state.overlay === 'none' ? (
          <button
            type="button"
            className="snip-btn untie-btn"
            data-testid="untie-button"
            onClick={onUntieTap}
            onPointerDown={(e) => {
              e.preventDefault()
              onUntieHold(true)
            }}
            onPointerUp={() => onUntieHold(false)}
            onPointerCancel={() => onUntieHold(false)}
            onPointerLeave={() => onUntieHold(false)}
          >
            Untie
          </button>
        ) : null}
        {snip && state.overlay === 'none' && !state.knotPresent && !state.beePresent ? (
          <button type="button" className="snip-btn" data-testid="snip-button" onClick={onSnip}>
            Snip
          </button>
        ) : null}
        {state.overlay !== 'blessing' ? (
        <div className="patience" data-testid="patience">
          <span className={ratio < 0.25 ? 'low' : undefined} style={{ width: `${ratio * 100}%` }} />
        </div>
        ) : null}
        {state.overlay !== 'blessing' ? (
        <div className="hud-bottom">
          <p className={`need ${snip ? 'need-snip' : ''}`} data-testid="needed">
            {nextLabel}
          </p>
          <p className="lives" data-testid="lives" aria-label={`${state.lives} lives`}>
            {Array.from({ length: lifeSlots }, (_, i) => (
              <span key={i} className={i < state.lives ? 'life on' : 'life'} />
            ))}
          </p>
          <button type="button" className="icon-btn help-btn" data-testid="hud-help" onClick={onHelp} aria-label="How to play">
            ?
          </button>
          <button type="button" className="icon-btn" onClick={onMute} aria-label={muted ? 'Unmute' : 'Mute'}>
            {muted ? 'Sound off' : 'Sound on'}
          </button>
          {vrSupported ? (
            <button type="button" className="icon-btn" onClick={onEnterVr}>
              Enter VR
            </button>
          ) : null}
        </div>
        ) : null}
      </div>
    </div>
  )
}

export function EndScreen({
  state,
  previousBest,
  savedBest,
  onReplay,
  onTitle,
}: {
  state: GameState
  previousBest: number
  savedBest: number
  onReplay: () => void
  onTitle: () => void
}) {
  const won = state.phase === 'won'
  const freshBest = isNewBest(state.score, previousBest)
  const short = pointsShortOfBest(state.score, previousBest)
  const modeName = MODE_LABELS[state.mode]
  const hint = endHint(state)
  return (
    <div
      className={`overlay end-screen ${freshBest ? 'is-best' : ''}`}
      data-testid="end-screen"
      data-outcome={won ? 'won' : freshBest ? 'best' : 'lost'}
    >
      <div className="panel">
        <p className="eyebrow">
          {won ? 'The wedding mala is ready' : freshBest ? 'A new mark on the slate' : 'The stall has gone quiet'}
        </p>
        <h1>{won ? 'Morning complete' : freshBest ? 'New best!' : 'Thread snapped'}</h1>
        <p className="lede">
          {won
            ? 'You kept the thread going until the last order of the morning. The stall can stay open in Endless whenever you want one more try.'
            : freshBest
              ? `You pushed the ${modeName.toLowerCase()} record. One more try is already waiting.`
              : short > 0
                ? 'The next order is already in your hands. Instant restart. Same stall, same hunger for a better score.'
                : 'Patience ran out. Open the stall again — it takes less than a second.'}
        </p>
        <p className="coach" data-testid="end-hint">
          {hint}
        </p>
        {!won && !freshBest && short > 0 ? (
          <p className="short" data-testid="points-short">
            {short.toLocaleString()} points short of your best
          </p>
        ) : null}
        {freshBest ? (
          <p className="new-best" data-testid="new-best">
            New best · {savedBest.toLocaleString()}
          </p>
        ) : null}
        {state.blessings.length > 0 ? (
          <p className="end-charms" data-testid="end-charms">
            Blessings: {state.blessings.map((id) => CHARM_INFO[id].name).join(' · ')}
          </p>
        ) : null}
        <dl className="stats">
          <div>
            <dt>Score</dt>
            <dd data-testid="final-score">{state.score.toLocaleString()}</dd>
          </div>
          <div>
            <dt>Best</dt>
            <dd data-testid="best-score">{savedBest.toLocaleString()}</dd>
          </div>
          <div>
            <dt>Malas</dt>
            <dd>
              {state.roundsCompleted}
              {state.mode === 'story' ? '/7' : ''}
            </dd>
          </div>
          <div>
            <dt>Max combo</dt>
            <dd>{state.maxCombo}</dd>
          </div>
        </dl>
        <button type="button" className="primary play-btn" data-testid="replay-button" onClick={onReplay}>
          One more try
        </button>
        <p className="hint">Press Space or Enter</p>
        <button type="button" className="ghost linkish" data-testid="title-button" onClick={onTitle}>
          Back to the street
        </button>
      </div>
    </div>
  )
}



export function BlessingPicker({
  choices,
  onPick,
}: {
  choices: CharmId[]
  onPick: (id: CharmId) => void
}) {
  return (
    <div className="overlay blessing-screen" data-testid="blessing-picker">
      <div className="panel">
        <p className="eyebrow">A blessing for the stall</p>
        <h1>Pick a charm</h1>
        <p className="lede">One gift to carry for the rest of this run. No catch, and nothing to buy.</p>
        <div className="blessing-choices">
          {choices.map((id) => (
            <button type="button" key={id} className="blessing-card" data-testid={`blessing-${id}`} onClick={() => onPick(id)}>
              <strong>{CHARM_INFO[id].name}</strong>
              <span>{CHARM_INFO[id].line}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export function HintCard({
  hint,
  onDismiss,
}: {
  hint: HintId
  onDismiss: () => void
}) {
  const copy = HINT_COPY[hint]
  return (
    <div className="tutorial-card hint-card" data-testid="hint-card" data-hint={hint}>
      <p className="eyebrow">First time</p>
      <h2>{copy.title}</h2>
      <p>{copy.body}</p>
      <div className="tutorial-actions">
        <button type="button" className="primary" data-testid="hint-dismiss" onClick={onDismiss}>
          Got it
        </button>
      </div>
    </div>
  )
}
