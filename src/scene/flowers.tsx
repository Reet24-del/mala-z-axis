import { Suspense, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react'
import { useGLTF } from '@react-three/drei'
import {
  Box3,
  BufferAttribute,
  Color,
  DoubleSide,
  InstancedMesh,
  MeshStandardMaterial,
  Object3D,
  Vector3,
  type Mesh,
} from 'three'
import { effectiveTint, modelUrl, specForFlower, type AssetCatalog, type AssetSpec, type AssetTint } from '../assets/manifest'
import type { FlowerId } from '../game/types'

const scratch = new Object3D()
const box = new Box3()
const size = new Vector3()

function petalMaterial(color: string, roughness = 0.55, emissive = '#000000', em = 0) {
  return new MeshStandardMaterial({
    color,
    roughness,
    metalness: 0.02,
    emissive: new Color(emissive),
    emissiveIntensity: em,
    side: DoubleSide,
  })
}

export function PlaceholderMarigold({ scale = 1 }: { scale?: number }) {
  const mesh = useRef<InstancedMesh>(null)
  const count = 22
  useLayoutEffect(() => {
    const inst = mesh.current
    if (!inst) return
    let i = 0
    for (let ring = 0; ring < 3; ring += 1) {
      const n = 6 + ring * 4
      for (let p = 0; p < n; p += 1) {
        const a = (p / n) * Math.PI * 2 + ring * 0.2
        const r = 0.03 + ring * 0.018
        scratch.position.set(Math.cos(a) * r, 0.02 + ring * 0.01, Math.sin(a) * r)
        scratch.rotation.set(0.9 + ring * 0.15, a, 0)
        scratch.scale.set(1, 1, 1)
        scratch.updateMatrix()
        inst.setMatrixAt(i, scratch.matrix)
        i += 1
      }
    }
    inst.count = count
    inst.instanceMatrix.needsUpdate = true
  }, [])

  const petal = useMemo(() => petalMaterial('#ffb024'), [])
  const core = useMemo(() => petalMaterial('#d45810', 0.7, '#a83c00', 0.22), [])

  return (
    <group scale={scale}>
      <mesh material={core} castShadow>
        <sphereGeometry args={[0.028, 10, 8]} />
      </mesh>
      <instancedMesh ref={mesh} args={[undefined, undefined, count]} material={petal} castShadow>
        <coneGeometry args={[0.02, 0.05, 5]} />
      </instancedMesh>
    </group>
  )
}

export function PlaceholderJasmine({ scale = 1 }: { scale?: number }) {
  const petals = useMemo(() => petalMaterial('#f4e7c2', 0.42, '#c9a56a', 0.08), [])
  const underside = useMemo(() => petalMaterial('#c9b48a', 0.55), [])
  const centre = useMemo(() => petalMaterial('#d4a012', 0.35, '#e8c84a', 0.35), [])
  const sepal = useMemo(() => petalMaterial('#2f6b38', 0.6), [])
  return (
    <group scale={scale * 1.12}>
      {Array.from({ length: 4 }, (_, i) => {
        const a = (i / 4) * Math.PI * 2 + 0.2
        return (
          <mesh
            key={`s${i}`}
            position={[Math.cos(a) * 0.01, -0.006, Math.sin(a) * 0.01]}
            rotation={[0.9, a, 0]}
            material={sepal}
            castShadow
          >
            <coneGeometry args={[0.01, 0.022, 5]} />
          </mesh>
        )
      })}
      <mesh material={centre} position={[0, 0.004, 0]} castShadow>
        <sphereGeometry args={[0.013, 8, 6]} />
      </mesh>
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2
        return (
          <group key={i} position={[Math.cos(a) * 0.022, 0.006, Math.sin(a) * 0.022]} rotation={[-0.45, a, 0]}>
            <mesh material={underside} position={[0, -0.001, 0]} castShadow>
              <planeGeometry args={[0.034, 0.048]} />
            </mesh>
            <mesh material={petals} castShadow>
              <planeGeometry args={[0.03, 0.044]} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

export function PlaceholderRose({ scale = 1 }: { scale?: number }) {
  const dark = useMemo(() => petalMaterial('#9a3048', 0.45), [])
  const light = useMemo(() => petalMaterial('#ee6a7c', 0.4, '#e05670', 0.12), [])
  return (
    <group scale={scale}>
      <mesh material={dark} castShadow>
        <sphereGeometry args={[0.02, 10, 8]} />
      </mesh>
      {[0.03, 0.042, 0.055].map((r, i) => (
        <mesh key={r} rotation={[Math.PI / 2, 0, i * 0.4]} material={i === 2 ? light : dark} castShadow>
          <torusGeometry args={[r, 0.008 + i * 0.002, 6, 12]} />
        </mesh>
      ))}
    </group>
  )
}

export function PlaceholderLeaf({ scale = 1 }: { scale?: number }) {
  const mat = useMemo(() => petalMaterial('#3d9a42', 0.65), [])
  const vein = useMemo(() => petalMaterial('#2a5528', 0.6), [])
  return (
    <group scale={scale} rotation={[0, 0, 0.4]}>
      <mesh scale={[0.45, 1.2, 0.18]} material={mat} castShadow>
        <sphereGeometry args={[0.05, 10, 8]} />
      </mesh>
      <mesh material={vein}>
        <boxGeometry args={[0.006, 0.11, 0.004]} />
      </mesh>
    </group>
  )
}

export function PlaceholderFlower({ id, scale = 1 }: { id: FlowerId; scale?: number }) {
  switch (id) {
    case 'jasmine':
      return <PlaceholderJasmine scale={scale} />
    case 'rose':
      return <PlaceholderRose scale={scale} />
    case 'leaf':
      return <PlaceholderLeaf scale={scale} />
    default:
      return <PlaceholderMarigold scale={scale} />
  }
}


export function applyAssetLook(
  root: Object3D,
  tint: AssetTint | undefined,
  special: 'none' | 'golden' | 'wilted' = 'none',
): void {
  const look = effectiveTint(tint, special)
  if (!look) return
  const base = new Color(look.color)
  const stem = look.stemColor ? new Color(look.stemColor) : null
  const awning = look.awningColor ? new Color(look.awningColor) : null
  const stemCut = look.stemBelow ?? 0
  const awningCut = look.awningAbove ?? 0
  const parted = Boolean(stem || awning)
  root.traverse((obj) => {
    const mesh = obj as Mesh
    if (!mesh.isMesh) return
    mesh.castShadow = true
    mesh.receiveShadow = true
    const material = new MeshStandardMaterial({
      // When vertex colours carry regions, keep the material factor white so they do not multiply muddy.
      color: parted ? '#ffffff' : base,
      roughness: look.roughness ?? 0.55,
      metalness: look.metalness ?? 0.02,
      emissive: new Color(look.emissive ?? '#000000'),
      emissiveIntensity: look.emissiveIntensity ?? 0,
      side: DoubleSide,
      vertexColors: parted,
    })
    mesh.material = material
    if (!parted) return
    const geom = mesh.geometry.clone()
    const pos = geom.getAttribute('position')
    if (!pos) return
    const colors = new Float32Array(pos.count * 3)
    const tmp = new Vector3()
    for (let i = 0; i < pos.count; i += 1) {
      tmp.fromBufferAttribute(pos, i)
      const c = awning && tmp.y >= awningCut ? awning : stem && tmp.y < stemCut ? stem : base
      colors[i * 3] = c.r
      colors[i * 3 + 1] = c.g
      colors[i * 3 + 2] = c.b
    }
    geom.setAttribute('color', new BufferAttribute(colors, 3))
    mesh.geometry = geom
  })
}

function FittedGltfInner({
  url,
  targetHeight,
  flower = false,
  tint,
  special = 'none',
}: {
  url: string
  targetHeight: number
  flower?: boolean
  tint?: AssetTint
  special?: 'none' | 'golden' | 'wilted'
}) {
  const { scene } = useGLTF(url)
  const fitted = useMemo(() => {
    const clone = scene.clone(true)
    applyAssetLook(clone, tint, special)
    clone.updateMatrixWorld(true)
    box.setFromObject(clone)
    box.getSize(size)
    const height = Math.max(size.y, 0.001)
    const s = targetHeight / height
    const cx = (box.min.x + box.max.x) / 2
    const cz = (box.min.z + box.max.z) / 2
    const y = flower ? 0 : -box.min.y * s
    return { clone, scale: s, position: [-cx * s, y, -cz * s] as [number, number, number] }
  }, [scene, targetHeight, flower, tint, special])

  return (
    <group scale={fitted.scale} position={fitted.position}>
      <primitive object={fitted.clone} />
    </group>
  )
}

export function FittedGltf(props: {
  url: string
  targetHeight: number
  flower?: boolean
  tint?: AssetTint
  special?: 'none' | 'golden' | 'wilted'
  fallback?: ReactNode
}) {
  return (
    <Suspense fallback={props.fallback ?? null}>
      <FittedGltfInner
        url={props.url}
        targetHeight={props.targetHeight}
        flower={props.flower}
        tint={props.tint}
        special={props.special}
      />
    </Suspense>
  )
}

export function CatalogModel({
  spec,
  catalog,
  fallback,
}: {
  spec: AssetSpec
  catalog: AssetCatalog
  fallback: ReactNode
}) {
  if (!catalog.present[spec.id]) return <>{fallback}</>
  return (
    <FittedGltf
      url={modelUrl(spec.file)}
      targetHeight={spec.targetHeightMeters}
      flower={['marigold', 'jasmine', 'rose', 'leaf'].includes(spec.id)}
      tint={spec.tint}
      fallback={fallback}
    />
  )
}

export function FlowerVisual({
  id,
  catalog,
  scale = 1,
  special = 'none',
}: {
  id: FlowerId
  catalog: AssetCatalog
  scale?: number
  special?: 'none' | 'golden' | 'wilted'
}) {
  const present = catalog.present[id]
  const wilted = special === 'wilted'
  const golden = special === 'golden'
  const height = id === 'jasmine' ? 0.08 : id === 'leaf' ? 0.14 : id === 'rose' ? 0.11 : 0.12
  const inner = present ? (
    <FittedGltf
      url={modelUrl(`${id}.glb`)}
      targetHeight={height}
      flower
      tint={specForFlower(id).tint}
      special={special}
      fallback={<PlaceholderFlower id={id} scale={1} />}
    />
  ) : (
    <PlaceholderFlower id={id} scale={1} />
  )
  return (
    <group
      scale={scale * (golden ? 1.14 : wilted ? 0.88 : 1)}
      rotation={wilted ? [0.55, 0.15, 0.35] : [0, 0, 0]}
      position={wilted ? [0, -0.025, 0] : [0, 0, 0]}
    >
      {inner}
      {golden ? <pointLight intensity={0.85} color="#ffd24a" distance={0.55} /> : null}
      {golden ? (
        <mesh>
          <sphereGeometry args={[0.055, 8, 6]} />
          <meshStandardMaterial color="#ffd24a" emissive="#ffd24a" emissiveIntensity={0.7} transparent opacity={0.28} />
        </mesh>
      ) : null}
      {wilted ? (
        <mesh>
          <sphereGeometry args={[0.045, 8, 6]} />
          <meshStandardMaterial color="#4a3018" transparent opacity={0.45} />
        </mesh>
      ) : null}
    </group>
  )
}
