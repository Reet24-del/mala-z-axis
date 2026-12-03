import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, PerspectiveCamera } from '@react-three/drei'
import { Color, type Group, type Mesh } from 'three'
import { type AssetCatalog } from '../assets/manifest'
import { currentRound, decoyFlower, neededAction, neededFlower, perfectWindow, type FlowerId, type GameState } from '../game/logic'
import { FLOWER_COLORS, GOLDEN_COLOR, WILTED_COLOR } from '../game/types'
import { prefersReducedMotion } from '../ui/motion'
import { basketXs, cameraFraming } from './framing'
import { FlowerVisual } from './flowers'
import { BasketSet, LivesDiyas, PotSet, ReelSet, ScissorsSet, StallSet } from './setDressing'

const BASKET_ORDER: FlowerId[] = ['marigold', 'jasmine', 'rose', 'leaf']
// Meshy stall is fitted to 2.2 m height; its counter lands here. Game baskets sit on it.
const STALL_COUNTER_Y = 0.76
const BASKET_Z = 0.48

function slotPose(index: number, total: number): [number, number, number] {
  const width = Math.min(2.15, 0.15 * Math.max(total, 4) + 0.2)
  const t = total <= 1 ? 0.5 : index / (total - 1)
  const x = (t - 0.5) * width
  const y = 1.36 - 0.11 * Math.sin(t * Math.PI)
  const z = 0.5
  return [x, y, z]
}

function Thread({ count, glow, wind, proof }: { count: number; glow: number; wind: boolean; proof: boolean }) {
  const points = useMemo(() => {
    const list: [number, number, number][] = []
    for (let i = 0; i < count; i += 1) list.push(slotPose(i, count))
    return list
  }, [count])
  const color = proof ? '#c8f0ff' : glow > 0.4 ? '#ffd24a' : '#efe6c8'
  const group = useRef<Group>(null)
  useFrame((state) => {
    const g = group.current
    if (!g) return
    g.rotation.z = wind ? Math.sin(state.clock.elapsedTime * 6.2) * 0.08 : 0
  })

  return (
    <group ref={group}>
      {points.slice(0, -1).map((start, i) => {
        const end = points[i + 1]
        const mid: [number, number, number] = [
          (start[0] + end[0]) / 2,
          (start[1] + end[1]) / 2,
          (start[2] + end[2]) / 2,
        ]
        const dx = end[0] - start[0]
        const dy = end[1] - start[1]
        const len = Math.hypot(dx, dy)
        const rot = Math.atan2(dy, dx)
        return (
          <mesh key={i} position={mid} rotation={[0, 0, rot]}>
            <boxGeometry args={[len, 0.008, 0.008]} />
            <meshStandardMaterial color={color} roughness={0.45} emissive={color} emissiveIntensity={0.15 + glow * 0.5} />
          </mesh>
        )
      })}
    </group>
  )
}

function Bee({ at }: { at: [number, number, number] }) {
  const ref = useRef<Group>(null)
  useFrame((state) => {
    const g = ref.current
    if (!g) return
    const t = state.clock.elapsedTime
    g.position.set(at[0] + Math.sin(t * 9) * 0.06, at[1] + 0.14 + Math.sin(t * 13) * 0.04, at[2] + 0.08)
    g.rotation.y = t * 8
  })
  return (
    <group ref={ref}>
      <mesh>
        <sphereGeometry args={[0.045, 8, 6]} />
        <meshStandardMaterial color="#f4d03f" emissive="#f4d03f" emissiveIntensity={0.35} roughness={0.4} />
      </mesh>
      <mesh position={[0.02, 0, 0]}>
        <sphereGeometry args={[0.038, 8, 6]} />
        <meshStandardMaterial color="#1a140c" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.01, 0.01]} rotation={[0.4, 0, 0.3]}>
        <planeGeometry args={[0.08, 0.04]} />
        <meshStandardMaterial color="#f7f3e8" transparent opacity={0.7} side={2} />
      </mesh>
    </group>
  )
}

function ThreadKnot({ at }: { at: [number, number, number] }) {
  const ref = useRef<Mesh>(null)
  useFrame((state) => {
    const m = ref.current
    if (!m) return
    const s = 1 + Math.sin(state.clock.elapsedTime * 5) * 0.08
    m.scale.setScalar(s)
  })
  return (
    <mesh ref={ref} position={[at[0], at[1], at[2] + 0.03]}>
      <torusGeometry args={[0.045, 0.018, 8, 14]} />
      <meshStandardMaterial color="#c9a06a" roughness={0.55} emissive="#8a6230" emissiveIntensity={0.25} />
    </mesh>
  )
}

function Burst({ at, color, seed }: { at: [number, number, number]; color: string; seed: number }) {
  const ref = useRef<Group>(null)
  useFrame((_, dt) => {
    const g = ref.current
    if (!g) return
    g.userData.t = (g.userData.t ?? 0) + dt * 2.4
    const t = g.userData.t as number
    g.scale.setScalar(1 + t * 0.8)
    g.children.forEach((child, i) => {
      const a = (i / 8) * Math.PI * 2 + seed
      child.position.set(Math.cos(a) * t * 0.18, 0.04 + t * 0.12, Math.sin(a) * t * 0.18)
    })
    if (t > 1) g.visible = false
  })
  return (
    <group ref={ref} position={at}>
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.015, 6, 4]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.4} />
        </mesh>
      ))}
    </group>
  )
}

function PulseSlot({
  position,
  active,
  color,
  reduced,
}: {
  position: [number, number, number]
  active: boolean
  color: string
  reduced: boolean
}) {
  const ref = useRef<Mesh>(null)
  useFrame(({ clock }) => {
    const mesh = ref.current
    if (!mesh) return
    const wave = reduced ? 0 : Math.sin(clock.elapsedTime * 6)
    const pulse = active ? 0.75 + wave * 0.25 : 0.15
    const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material
    if (mat && 'opacity' in mat && 'color' in mat) {
      mat.opacity = pulse * 0.5
      ;(mat.color as Color).set(color)
    }
    mesh.scale.setScalar(active ? 1 + wave * 0.08 : 0.85)
  })
  return (
    <mesh ref={ref} position={position}>
      <torusGeometry args={[0.055, 0.008, 6, 18]} />
      <meshStandardMaterial color={color} transparent opacity={0.3} emissive={color} emissiveIntensity={0.6} />
    </mesh>
  )
}


function TimingRing({
  active,
  age,
  windowSeconds,
  color,
  reduced,
}: {
  active: boolean
  age: number
  windowSeconds: number
  color: string
  reduced: boolean
}) {
  const ref = useRef<Mesh>(null)
  useFrame(() => {
    const mesh = ref.current
    if (!mesh) return
    const span = Math.max(0.2, windowSeconds)
    const t = reduced ? 0.35 : Math.max(0, Math.min(1, age / span))
    const scale = active ? 1.15 - t * 0.45 : 0.7
    mesh.scale.setScalar(scale)
    mesh.visible = active
    const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material
    if (mat && 'opacity' in mat) {
      mat.opacity = active ? 0.95 - t * 0.7 : 0
    }
  })
  return (
    <mesh ref={ref} position={[0, STALL_COUNTER_Y - 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.2, 0.27, 36]} />
      <meshBasicMaterial color={color} transparent opacity={0.9} depthWrite={false} />
    </mesh>
  )
}

function Basket({
  id,
  x,
  catalog,
  highlighted,
  golden,
  decoy,
  enabled,
  reduced,
  timingAge,
  timingWindow,
  onPick,
}: {
  id: FlowerId
  x: number
  catalog: AssetCatalog
  highlighted: boolean
  golden?: boolean
  decoy?: boolean
  enabled: boolean
  reduced: boolean
  timingAge: number
  timingWindow: number
  onPick: (id: FlowerId) => void
}) {
  const group = useRef<Group>(null)
  const [hovered, setHovered] = useState(false)
  useFrame((_, dt) => {
    const g = group.current
    if (!g) return
    const target = highlighted ? 0.08 : 0
    g.position.y += (STALL_COUNTER_Y + target - g.position.y) * Math.min(1, dt * 10)
    if (!reduced) g.rotation.y += dt * (highlighted ? 0.7 : 0.12)
    const punch = (g.userData.punch as number | undefined) ?? 1
    if (punch < 1 || (g.userData.punchT as number | undefined)) {
      g.userData.punchT = ((g.userData.punchT as number) ?? 0) + dt
      const t = g.userData.punchT as number
      const scale = t < 0.07 ? 1.16 - t : t < 0.2 ? 0.9 + (t - 0.07) * 0.8 : 1
      g.scale.setScalar(reduced ? 1 : scale)
      if (t > 0.22) {
        g.userData.punchT = 0
        g.scale.setScalar(1)
      }
    }
  })

  const glow = golden ? GOLDEN_COLOR : FLOWER_COLORS[id]

  return (
    <group position={[x, 0, BASKET_Z]}>
      <group
        ref={group}
        position={[0, STALL_COUNTER_Y, 0]}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
          document.body.style.cursor = enabled ? 'pointer' : 'default'
        }}
        onPointerOut={() => {
          setHovered(false)
          document.body.style.cursor = 'default'
        }}
        onPointerDown={(e) => {
          e.stopPropagation()
          if (!enabled) return
          const g = group.current
          if (g) g.userData.punchT = 0.001
          onPick(id)
        }}
      >
        <BasketSet catalog={catalog} accent={FLOWER_COLORS[id]} />
        <group position={[0, 0.09, 0]}>
          <FlowerVisual id={id} catalog={catalog} scale={1.15} special={golden && highlighted ? 'golden' : 'none'} />
        </group>
        <mesh position={[0, 0.1, 0]} visible={false}>
          <cylinderGeometry args={[0.28, 0.28, 0.5, 12]} />
        </mesh>
      </group>
      {highlighted ? <pointLight position={[0, STALL_COUNTER_Y + 0.24, 0.12]} intensity={golden ? 1.6 : 1.25} color={glow} distance={1.3} /> : null}
      {(highlighted || hovered) && (
        <>
          <mesh position={[0, STALL_COUNTER_Y + 0.12, 0.06]}>
            <sphereGeometry args={[0.2, 12, 8]} />
            <meshBasicMaterial color={glow} transparent opacity={highlighted ? 0.28 : 0.16} depthWrite={false} />
          </mesh>
          <mesh position={[0, STALL_COUNTER_Y - 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.17, 0.29, 28]} />
            <meshBasicMaterial color={glow} transparent opacity={highlighted ? 0.55 : 0.35} depthWrite={false} />
          </mesh>
        </>
      )}
      {highlighted ? (
        <TimingRing
          active={highlighted}
          age={timingAge}
          windowSeconds={timingWindow}
          color={golden ? '#ffd24a' : glow}
          reduced={reduced}
        />
      ) : null}
      {decoy && !highlighted ? (
        <>
          <mesh position={[0, STALL_COUNTER_Y - 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.17, 0.26, 28]} />
            <meshBasicMaterial color={FLOWER_COLORS[id]} transparent opacity={0.62} depthWrite={false} />
          </mesh>
          <mesh position={[0, STALL_COUNTER_Y + 0.12, 0.06]}>
            <sphereGeometry args={[0.16, 12, 8]} />
            <meshBasicMaterial color={FLOWER_COLORS[id]} transparent opacity={0.14} depthWrite={false} />
          </mesh>
        </>
      ) : null}
    </group>
  )
}

function StreetBackdrop() {
  const plaster = useMemo(() => ['#d4b08a', '#9a6a4c', '#e2cbb0', '#7a4a38'], [])
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#5a463c" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 1.5]} receiveShadow>
        <circleGeometry args={[2.7, 28]} />
        <meshStandardMaterial color="#7a5a3c" roughness={0.88} />
      </mesh>
      {[-7, -4.2, 4.4, 7.2].map((x, i) => (
        <mesh key={x} position={[x, 1.8 + (i % 2) * 0.4, -4.2]} castShadow>
          <boxGeometry args={[2.4, 3.6 + (i % 3) * 0.6, 1.6]} />
          <meshStandardMaterial color={plaster[i]} roughness={0.88} />
        </mesh>
      ))}
      <mesh position={[0, 1.4, -5.2]}>
        <boxGeometry args={[18, 0.2, 0.3]} />
        <meshStandardMaterial color="#4a3024" />
      </mesh>
      {/* Cheap distant lanterns — a little evening bokeh without a post pass. */}
      {[
        [-2.6, 2.15, -2.4, 1],
        [2.8, 2.35, -2.6, 1],
        [-3.4, 1.7, -1.4, 0],
        [3.2, 1.85, -1.6, 0],
      ].map(([x, y, z, lit], i) => (
        <group key={i} position={[x, y, z]}>
          <mesh>
            <sphereGeometry args={[0.06 + (i % 2) * 0.02, 8, 6]} />
            <meshStandardMaterial color="#ffd089" emissive="#ffc46a" emissiveIntensity={1.8} />
          </mesh>
          {lit ? <pointLight intensity={0.4} color="#ffc078" distance={3.2} /> : null}
        </group>
      ))}
    </group>
  )
}


function useAspect(): number {
  const size = useThree((s) => s.size)
  const [fallback, setFallback] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth / Math.max(window.innerHeight, 1) : 16 / 9,
  )
  useLayoutEffect(() => {
    const read = () => setFallback(window.innerWidth / Math.max(window.innerHeight, 1))
    read()
    window.addEventListener('resize', read)
    return () => window.removeEventListener('resize', read)
  }, [])
  if (size.width > 8 && size.height > 8) return size.width / size.height
  return fallback
}

function GameCamera() {
  const camera = useThree((s) => s.camera)
  const aspect = useAspect()
  const framing = useMemo(() => cameraFraming(aspect), [aspect])
  useLayoutEffect(() => {
    camera.position.set(...framing.position)
    camera.lookAt(...framing.lookAt)
    camera.updateProjectionMatrix()
  }, [camera, framing])
  return (
    <PerspectiveCamera
      makeDefault
      fov={framing.fov}
      position={framing.position}
      near={0.1}
      far={60}
    />
  )
}

function Squash({ stamp, reduced, children }: { stamp: number; reduced: boolean; children: ReactNode }) {
  const ref = useRef<Group>(null)
  const seen = useRef(stamp)
  useFrame((_, dt) => {
    const g = ref.current
    if (!g) return
    if (seen.current !== stamp) {
      seen.current = stamp
      g.userData.t = 0
    }
    if (reduced) {
      g.scale.setScalar(1)
      return
    }
    g.userData.t = ((g.userData.t as number) ?? 1) + dt
    const time = g.userData.t as number
    if (time > 0.28) {
      g.scale.setScalar(1)
      return
    }
    const scale = time < 0.08 ? 1.22 - time * 3.2 : time < 0.18 ? 0.88 + (time - 0.08) * 1.6 : 1.04 - (time - 0.18) * 0.4
    g.scale.setScalar(scale)
  })
  return <group ref={ref}>{children}</group>
}

function SnippedKnot() {
  return (
    <mesh rotation={[0, 0, 0.4]}>
      <cylinderGeometry args={[0.01, 0.01, 0.05, 6]} />
      <meshStandardMaterial color="#7a5a30" roughness={0.7} />
    </mesh>
  )
}

function GlowScissors({
  active,
  enabled,
  onSnip,
}: {
  active: boolean
  enabled: boolean
  onSnip: () => void
}) {
  const group = useRef<Group>(null)
  useFrame((_, dt) => {
    const g = group.current
    if (!g) return
    g.position.y += ((active ? 0.08 : 0) - (g.userData.y ?? 0)) * Math.min(1, dt * 10)
    g.userData.y = g.position.y
  })
  return (
    <group
      ref={group}
      onPointerOver={(e) => {
        e.stopPropagation()
        document.body.style.cursor = enabled && active ? 'pointer' : 'default'
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default'
      }}
      onPointerDown={(e) => {
        e.stopPropagation()
        if (enabled && active) onSnip()
      }}
    >
      {active ? (
        <mesh position={[0, 0.12, 0.08]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.12, 0.16, 20]} />
          <meshStandardMaterial
            color={WILTED_COLOR}
            emissive={WILTED_COLOR}
            emissiveIntensity={0.9}
            transparent
            opacity={0.85}
          />
        </mesh>
      ) : null}
    </group>
  )
}

export function Experience({
  state,
  catalog,
  onPick,
  onSnip,
  shadows,
}: {
  state: GameState
  catalog: AssetCatalog
  onPick: (id: FlowerId) => void
  onSnip: () => void
  shadows: boolean
}) {
  const round = currentRound(state)
  const needed = neededFlower(state)
  const action = neededAction(state)
  const playing = state.phase === 'playing' && state.overlay === 'none'
  const nextIndex = state.filled.findIndex((slot) => slot === null)
  const nextSlot = nextIndex >= 0 ? round.pattern[nextIndex] : null
  const filledCount = state.filled.filter(Boolean).length
  const justPlaced = filledCount > 0 ? filledCount - 1 : -1
  const burstKey = `${state.roundIndex}-${justPlaced}-${state.flowersPlaced}`
  const glow = Math.min(1, state.combo / 16) + (state.festivalRush ? 0.35 : 0) + (state.nazarProofGlow ? 0.25 : 0)
  const nazar = state.nazarStrike
  const windOn = state.windLeft > 0
  const aspect = useAspect()
  const framing = useMemo(() => cameraFraming(aspect), [aspect])
  const xs = basketXs(framing.basketSpan)
  const [reduced] = useState(() => prefersReducedMotion())

  return (
    <>
      <GameCamera />
      <color attach="background" args={[nazar ? '#121018' : state.windWarning > 0 ? '#3a3040' : '#1c1622']} />
      <fog attach="fog" args={[nazar ? '#1a1520' : '#2a2230', nazar ? 6 : 9, nazar ? 18 : 26]} />
      <hemisphereLight args={[nazar ? '#8a7aa0' : state.festivalRush ? '#ffe6c0' : '#ffe0c4', nazar ? '#1a1420' : '#3a3548', nazar ? 0.45 : state.festivalRush ? 0.95 : 0.8]} />
      <directionalLight
        position={[4.2, 7.2, 5.2]}
        intensity={nazar ? 1.15 : state.festivalRush ? 2.35 : 2.05}
        color={nazar ? '#8a7cb0' : state.festivalRush ? '#ffc078' : '#ffd4a0'}
        castShadow={shadows}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={20}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
      />
      <directionalLight position={[-5, 3.2, -2.4]} intensity={nazar ? 0.25 : 0.65} color={nazar ? '#4a3a68' : '#9bb8d4'} />
      <pointLight position={[0, 1.9, 0.35]} intensity={nazar ? 0.35 : state.festivalRush ? 1.25 : 0.8} color={nazar ? '#6a5a88' : '#ffc878'} distance={4.5} />
      {state.windWarning > 0 ? <pointLight position={[0, 2.1, 1.2]} intensity={2.2} color="#fff4e0" distance={6} /> : null}
      <pointLight position={[-0.8, 1.62, 0.55]} intensity={0.35} color="#ffe29a" distance={1.6} />
      <pointLight position={[0.8, 1.62, 0.55]} intensity={0.35} color="#ffe29a" distance={1.6} />
      <ambientLight intensity={0.28} />

      <StreetBackdrop />
      <StallSet catalog={catalog} />

      <group position={[1.05, 0.47, 0.15]}>
        <ScissorsSet catalog={catalog} />
        <GlowScissors active={playing && action === 'snip'} enabled={playing} onSnip={onSnip} />
      </group>
      <group position={[-1.1, 0.5, 0.18]}>
        <ReelSet catalog={catalog} />
      </group>
      <group position={[-1.35, 0, 0.85]}>
        <PotSet catalog={catalog} />
      </group>

      <Thread count={round.pattern.length} glow={glow} wind={windOn} proof={state.nazarProofGlow} />

      {round.pattern.map((slot, index) => {
        const pose = slotPose(index, round.pattern.length)
        const filled = state.filled[index]
        const isNext = index === nextIndex && playing
        const pulseColor =
          slot.special === 'wilted' ? WILTED_COLOR : slot.special === 'golden' ? GOLDEN_COLOR : FLOWER_COLORS[slot.flower]
        return (
          <group key={`${state.roundIndex}-${index}`}>
            <PulseSlot position={pose} active={isNext} color={pulseColor} reduced={reduced} />
            {filled ? (
              <group position={pose}>
                <Squash stamp={state.flowersPlaced} reduced={reduced}>
                  {filled.special === 'wilted' ? (
                    <SnippedKnot />
                  ) : (
                    <FlowerVisual id={filled.flower} catalog={catalog} special={filled.special} />
                  )}
                </Squash>
              </group>
            ) : isNext && slot.special === 'wilted' ? (
              <group position={pose}>
                <FlowerVisual id={slot.flower} catalog={catalog} special="wilted" />
              </group>
            ) : null}
          </group>
        )
      })}

      {state.beePresent && nextIndex >= 0 ? <Bee at={slotPose(nextIndex, round.pattern.length)} /> : null}
      {state.knotPresent && nextIndex >= 0 ? <ThreadKnot at={slotPose(nextIndex, round.pattern.length)} /> : null}

      {justPlaced >= 0 && state.lastPopupKind && state.lastPopupKind !== 'bad' ? (
        <Burst
          key={burstKey}
          seed={justPlaced}
          at={slotPose(justPlaced, round.pattern.length)}
          color={
            state.filled[justPlaced]?.special === 'golden'
              ? GOLDEN_COLOR
              : FLOWER_COLORS[state.filled[justPlaced]?.flower ?? 'marigold']
          }
        />
      ) : null}

      {(state.basketOrder ?? BASKET_ORDER).map((id, i) => (
        <Basket
          key={id}
          id={id}
          x={xs[i] ?? 0}
          catalog={catalog}
          highlighted={playing && needed === id}
          golden={playing && needed === id && nextSlot?.special === 'golden'}
          decoy={playing && decoyFlower(state) === id}
          enabled={playing && !(state.tutorialActive && state.tutorialStep === 0)}
          reduced={reduced}
          timingAge={state.lastPlaceAge}
          timingWindow={perfectWindow(state.roundIndex)}
          onPick={onPick}
        />
      ))}

      <LivesDiyas lives={state.lives} catalog={catalog} reduced={reduced} />

      <Slate state={state} />

      {shadows ? <ContactShadows position={[0, 0.02, 0]} opacity={0.45} scale={8} blur={2.2} far={3} /> : null}
    </>
  )
}

function Slate({ state }: { state: GameState }) {
  const round = currentRound(state)
  const ratio = state.timeMax <= 0 ? 0 : Math.max(0, state.timeLeft / state.timeMax)
  return (
    <group position={[0, 1.18, -0.44]}>
      <mesh>
        <boxGeometry args={[1.15, 0.42, 0.04]} />
        <meshStandardMaterial color="#2c1a10" roughness={0.8} />
      </mesh>
      <mesh position={[0, -0.13, 0.025]}>
        <boxGeometry args={[0.92, 0.045, 0.02]} />
        <meshStandardMaterial color="#3d2414" />
      </mesh>
      <mesh position={[-(1 - ratio) * 0.46, -0.13, 0.03]} scale={[ratio || 0.001, 1, 1]}>
        <boxGeometry args={[0.92, 0.03, 0.015]} />
        <meshStandardMaterial
          color={ratio < 0.25 ? '#d45c3a' : '#e8c84a'}
          emissive={ratio < 0.25 ? '#d45c3a' : '#e8c84a'}
          emissiveIntensity={0.35}
        />
      </mesh>
      {round.pattern.slice(0, 16).map((slot, i) => {
        const color =
          slot.special === 'wilted' ? WILTED_COLOR : slot.special === 'golden' ? GOLDEN_COLOR : FLOWER_COLORS[slot.flower]
        const step = Math.min(0.08, 0.92 / Math.max(8, round.pattern.length))
        return (
          <mesh key={i} position={[-0.46 + i * step, 0.05, 0.03]}>
            <sphereGeometry args={[slot.special === 'golden' ? 0.03 : 0.025, 8, 6]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={state.filled[i] ? 0.15 : 0.45}
              transparent
              opacity={state.filled[i] ? 1 : 0.4}
            />
          </mesh>
        )
      })}
    </group>
  )
}

