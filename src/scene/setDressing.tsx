import { useMemo, useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, MeshStandardMaterial, type Object3D } from 'three'
import { ASSET_SPECS, modelUrl, type AssetCatalog, type AssetTint } from '../assets/manifest'
import { lifeSlotCount } from '../game/types'
import { CatalogModel, FittedGltf } from './flowers'

function wood(color: string, roughness = 0.72) {
  return new MeshStandardMaterial({ color, roughness, metalness: 0.04 })
}

export function PlaceholderStall() {
  const teak = useMemo(() => wood('#8a4e28'), [])
  const dark = useMemo(() => wood('#5a301c'), [])
  const cloth = useMemo(
    () => new MeshStandardMaterial({ color: '#b63b2e', roughness: 0.85, metalness: 0 }),
    [],
  )
  const stripe = useMemo(
    () => new MeshStandardMaterial({ color: '#e8c84a', roughness: 0.8, metalness: 0 }),
    [],
  )
  const brass = useMemo(
    () => new MeshStandardMaterial({ color: '#e8c84a', roughness: 0.3, metalness: 0.55, emissive: '#e8c84a', emissiveIntensity: 0.85 }),
    [],
  )

  return (
    <group>
      <mesh position={[0, 0.42, 0]} material={teak} castShadow receiveShadow>
        <boxGeometry args={[2.6, 0.08, 1.1]} />
      </mesh>
      <mesh position={[0, 0.2, 0]} material={dark} castShadow receiveShadow>
        <boxGeometry args={[2.45, 0.36, 0.95]} />
      </mesh>
      {([-1.2, 1.2] as const).flatMap((x) =>
        ([-0.42, 0.42] as const).map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 1.05, z]} material={teak} castShadow>
            <cylinderGeometry args={[0.05, 0.06, 1.3, 8]} />
          </mesh>
        )),
      )}
      <mesh position={[0, 1.72, 0]} material={dark} castShadow>
        <boxGeometry args={[2.55, 0.07, 1.05]} />
      </mesh>
      <mesh position={[0, 1.88, 0.1]} rotation={[-0.18, 0, 0]} material={cloth} castShadow>
        <boxGeometry args={[2.7, 0.04, 1.3]} />
      </mesh>
      {[-0.9, 0, 0.9].map((x) => (
        <mesh key={x} position={[x, 1.9, 0.1]} rotation={[-0.18, 0, 0]} material={stripe}>
          <boxGeometry args={[0.12, 0.045, 1.32]} />
        </mesh>
      ))}
      <mesh position={[0, 1.05, -0.5]} material={teak} receiveShadow>
        <boxGeometry args={[2.3, 0.9, 0.06]} />
      </mesh>
      {[-0.8, -0.25, 0.25, 0.8].map((x, i) => (
        <mesh key={x} position={[x, 1.58, 0.55]} material={brass}>
          <sphereGeometry args={[0.035 + (i % 2) * 0.008, 10, 8]} />
        </mesh>
      ))}
    </group>
  )
}

export function PlaceholderBasket({ accent }: { accent: string }) {
  const cane = useMemo(() => wood('#d2a468', 0.62), [])
  const rim = useMemo(() => wood('#8a5628'), [])
  const cloth = useMemo(() => {
    const color = new Color(accent)
    return new MeshStandardMaterial({
      color,
      roughness: 0.55,
      emissive: color,
      emissiveIntensity: 0.22,
    })
  }, [accent])
  return (
    <group>
      <mesh position={[0, 0.07, 0]} material={cane} castShadow receiveShadow>
        <cylinderGeometry args={[0.16, 0.13, 0.14, 12]} />
      </mesh>
      <mesh position={[0, 0.14, 0]} material={rim} castShadow>
        <torusGeometry args={[0.16, 0.015, 6, 16]} />
      </mesh>
      <mesh position={[0, 0.09, 0]} rotation={[Math.PI / 2, 0, 0]} material={cloth}>
        <circleGeometry args={[0.13, 16]} />
      </mesh>
    </group>
  )
}

export function PlaceholderScissors() {
  const iron = useMemo(
    () => new MeshStandardMaterial({ color: '#8a8f96', roughness: 0.3, metalness: 0.7 }),
    [],
  )
  const handle = useMemo(() => wood('#5a301c'), [])
  return (
    <group rotation={[0, 0.4, 0.1]}>
      <mesh position={[0.06, 0.01, 0]} rotation={[0, 0, 0.15]} material={iron} castShadow>
        <boxGeometry args={[0.14, 0.01, 0.02]} />
      </mesh>
      <mesh position={[0.06, 0.0, 0.012]} rotation={[0, 0, -0.15]} material={iron} castShadow>
        <boxGeometry args={[0.14, 0.01, 0.02]} />
      </mesh>
      <mesh position={[-0.05, 0.01, -0.02]} material={handle} castShadow>
        <torusGeometry args={[0.025, 0.007, 6, 12]} />
      </mesh>
      <mesh position={[-0.05, 0.01, 0.02]} material={handle} castShadow>
        <torusGeometry args={[0.025, 0.007, 6, 12]} />
      </mesh>
    </group>
  )
}

export function PlaceholderReel() {
  const woodMat = useMemo(() => wood('#c49a5a'), [])
  const thread = useMemo(() => new MeshStandardMaterial({ color: '#efe6c8', roughness: 0.7 }), [])
  return (
    <group>
      <mesh rotation={[0, 0, Math.PI / 2]} material={thread} castShadow>
        <cylinderGeometry args={[0.045, 0.045, 0.06, 12]} />
      </mesh>
      <mesh position={[-0.035, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={woodMat} castShadow>
        <cylinderGeometry args={[0.055, 0.055, 0.012, 12]} />
      </mesh>
      <mesh position={[0.035, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={woodMat} castShadow>
        <cylinderGeometry args={[0.055, 0.055, 0.012, 12]} />
      </mesh>
    </group>
  )
}

export function PlaceholderPot() {
  const clay = useMemo(() => new MeshStandardMaterial({ color: '#a35a32', roughness: 0.85 }), [])
  const rim = useMemo(() => new MeshStandardMaterial({ color: '#8a4424', roughness: 0.8 }), [])
  return (
    <group>
      <mesh position={[0, 0.1, 0]} material={clay} castShadow>
        <sphereGeometry args={[0.11, 14, 10]} />
      </mesh>
      <mesh position={[0, 0.2, 0]} material={rim} castShadow>
        <cylinderGeometry args={[0.06, 0.07, 0.05, 12]} />
      </mesh>
    </group>
  )
}

function spec(id: string) {
  const found = ASSET_SPECS.find((item) => item.id === id)
  if (!found) throw new Error(`Missing spec ${id}`)
  return found
}

export function StallSet({ catalog }: { catalog: AssetCatalog }) {
  return (
    <CatalogModel spec={spec('stall')} catalog={catalog} fallback={<PlaceholderStall />} />
  )
}

export function BasketSet({ catalog, accent }: { catalog: AssetCatalog; accent: string }) {
  return (
    <CatalogModel spec={spec('basket')} catalog={catalog} fallback={<PlaceholderBasket accent={accent} />} />
  )
}

export function ScissorsSet({ catalog }: { catalog: AssetCatalog }) {
  return <CatalogModel spec={spec('scissors')} catalog={catalog} fallback={<PlaceholderScissors />} />
}

export function ReelSet({ catalog }: { catalog: AssetCatalog }) {
  return <CatalogModel spec={spec('thread-reel')} catalog={catalog} fallback={<PlaceholderReel />} />
}

export function PotSet({ catalog }: { catalog: AssetCatalog }) {
  return <CatalogModel spec={spec('pot')} catalog={catalog} fallback={<PlaceholderPot />} />
}

const STALL_COUNTER_Y = 0.76

const DIYA_LIT: AssetTint = {
  color: '#c46a3a',
  roughness: 0.72,
  metalness: 0.03,
  emissive: '#c45a20',
  emissiveIntensity: 0.18,
}

const DIYA_DIM: AssetTint = {
  color: '#5a3a2c',
  roughness: 0.86,
  metalness: 0.02,
  emissive: '#000000',
  emissiveIntensity: 0,
}

function emptyRaycast() {}

/** Lives sit in front of the baskets; swallow their rays so basket clicks still work. */
function IgnoreRays({ children }: { children: ReactNode }) {
  const ref = useRef<Object3D>(null)
  useFrame(() => {
    const g = ref.current
    if (!g) return
    g.traverse((obj) => {
      if (obj.raycast !== emptyRaycast) {
        obj.raycast = emptyRaycast
      }
    })
  })
  return <group ref={ref}>{children}</group>
}

export function PlaceholderDiya({ lit }: { lit: boolean }) {
  const clay = useMemo(
    () =>
      new MeshStandardMaterial({
        color: lit ? '#c46a3a' : '#5a3a2c',
        roughness: lit ? 0.72 : 0.86,
        metalness: 0.03,
        emissive: lit ? '#c45a20' : '#000000',
        emissiveIntensity: lit ? 0.18 : 0,
      }),
    [lit],
  )
  return (
    <group>
      <mesh position={[0, 0.012, 0]} material={clay} castShadow receiveShadow>
        <cylinderGeometry args={[0.055, 0.04, 0.024, 16]} />
      </mesh>
      <mesh position={[0, 0.024, 0]} rotation={[Math.PI / 2, 0, 0]} material={clay} castShadow>
        <torusGeometry args={[0.05, 0.008, 8, 16]} />
      </mesh>
    </group>
  )
}

function DiyaFlame({ lit, reduced }: { lit: boolean; reduced: boolean }) {
  const ref = useRef<Object3D>(null)
  useFrame((state) => {
    const g = ref.current
    if (!g) return
    g.visible = lit
    if (!lit) return
    if (reduced) {
      g.scale.setScalar(1)
      g.position.y = 0.04
      return
    }
    const t = state.clock.elapsedTime
    const s = 1 + Math.sin(t * 12 + g.id) * 0.14
    g.scale.setScalar(s)
    g.position.y = 0.04 + Math.sin(t * 16 + g.id) * 0.002
  })
  if (!lit) return null
  return (
    <group ref={ref} position={[0, 0.04, 0.008]}>
      <mesh>
        <coneGeometry args={[0.01, 0.028, 6]} />
        <meshStandardMaterial
          color="#ffd56a"
          emissive="#ff9a2a"
          emissiveIntensity={1.35}
          toneMapped={false}
          roughness={0.35}
        />
      </mesh>
      <mesh position={[0, 0.01, 0]}>
        <sphereGeometry args={[0.007, 6, 6]} />
        <meshStandardMaterial
          color="#fff4c8"
          emissive="#ffd56a"
          emissiveIntensity={1.1}
          toneMapped={false}
          roughness={0.4}
        />
      </mesh>
      {reduced ? null : <pointLight color="#ffb040" intensity={0.4} distance={0.55} />}
    </group>
  )
}

export function LivesDiyas({
  lives,
  catalog,
  reduced,
}: {
  lives: number
  catalog: AssetCatalog
  reduced: boolean
}) {
  const slots = lifeSlotCount(lives)
  const spacing = 0.14
  const present = catalog.present.diya
  return (
    <IgnoreRays>
      <group position={[0, STALL_COUNTER_Y, 0.68]}>
        {Array.from({ length: slots }, (_, i) => {
          const lit = i < lives
          const x = (i - (slots - 1) / 2) * spacing
          return (
            <group key={i} position={[x, 0, 0]}>
              {present ? (
                <FittedGltf
                  url={modelUrl('diya.glb')}
                  targetHeight={0.045}
                  tint={lit ? DIYA_LIT : DIYA_DIM}
                  fallback={<PlaceholderDiya lit={lit} />}
                />
              ) : (
                <PlaceholderDiya lit={lit} />
              )}
              <DiyaFlame lit={lit} reduced={reduced} />
            </group>
          )
        })}
      </group>
    </IgnoreRays>
  )
}
