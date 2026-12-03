import type { FlowerId } from '../game/types'

export type AssetRole = 'hero' | 'prop'

/** In-game colour applied to an untextured (or weakly textured) Meshy mesh. */
export interface AssetTint {
  color: string
  roughness?: number
  metalness?: number
  emissive?: string
  emissiveIntensity?: number
  /** Optional calyx / stem colour for flowers, used below stemBelow in model space. */
  stemColor?: string
  stemBelow?: number
  /** Optional awning / upper-region colour, used at or above awningAbove in model space. */
  awningColor?: string
  awningAbove?: number
}

export interface AssetSpec {
  id: string
  file: string
  role: AssetRole
  title: string
  usedAs: string
  /** Target triangle count after remesh, for a web-friendly GLB. */
  targetTriangles: number
  /** Suggested uniform scale once the GLB is dropped in. */
  targetHeightMeters: number
  /**
   * Pivot convention: origin at the contact point that sits on the stall,
   * or at the flower calyx so it hangs on the thread.
   */
  pivot: string
  /** Colour set in-game. Geometry may be Meshy-generated and untextured. */
  tint?: AssetTint
}

export const ASSET_SPECS: AssetSpec[] = [
  {
    id: 'marigold',
    file: 'marigold.glb',
    role: 'hero',
    title: 'Marigold (genda)',
    usedAs: 'Hero flower, strung on almost every mala',
    targetTriangles: 4000,
    targetHeightMeters: 0.12,
    pivot: 'Origin at the calyx / stem top, flower facing +Y, stem toward -Y',
    tint: {
      color: '#ffb024',
      roughness: 0.52,
      metalness: 0.02,
      emissive: '#d45810',
      emissiveIntensity: 0.14,
      stemColor: '#3a6b32',
      stemBelow: 0,
    },
  },
  {
    id: 'jasmine',
    file: 'jasmine.glb',
    role: 'prop',
    title: 'Jasmine (mogra) sprig',
    usedAs: 'White flower in mixed patterns',
    targetTriangles: 2500,
    targetHeightMeters: 0.08,
    pivot: 'Origin at the calyx, bloom facing +Y',
  },
  {
    id: 'rose',
    file: 'rose.glb',
    role: 'prop',
    title: 'Small rose bud',
    usedAs: 'Wedding-colour accent on later malas',
    targetTriangles: 3500,
    targetHeightMeters: 0.11,
    pivot: 'Origin at the calyx, bloom facing +Y',
  },
  {
    id: 'leaf',
    file: 'leaf.glb',
    role: 'prop',
    title: 'Mango leaf',
    usedAs: 'Green spacer in a pattern',
    targetTriangles: 1500,
    targetHeightMeters: 0.14,
    pivot: 'Origin at the stem, blade along +Y',
  },
  {
    id: 'basket',
    file: 'basket.glb',
    role: 'prop',
    title: 'Woven cane basket',
    usedAs: 'Four baskets on the counter, one per flower type',
    targetTriangles: 3000,
    // The Meshy mesh is a wide shallow bowl (width ~2.5× height). 0.22 m tall
    // would be ~0.55 m wide and overlap on a 360-wide phone (0.28 m spacing).
    targetHeightMeters: 0.1,
    pivot: 'Origin at the centre of the base, sitting on +Y up',
    tint: { color: '#c9a06a', roughness: 0.72, metalness: 0.02 },
  },
  {
    id: 'stall',
    file: 'stall.glb',
    role: 'prop',
    title: 'Wooden flower stall',
    usedAs: 'The main set piece: counter, posts, and a beam to hang the mala',
    targetTriangles: 8000,
    targetHeightMeters: 2.2,
    pivot: 'Origin at ground centre, counter along +X, facing +Z',
    tint: {
      color: '#6b3d22',
      roughness: 0.78,
      metalness: 0.04,
      awningColor: '#b63b2e',
      awningAbove: 1.25,
    },
  },
  {
    id: 'diya',
    file: 'diya.glb',
    role: 'prop',
    title: 'Clay diya',
    usedAs: 'Lives display on the counter: one lamp per life, lit when held, dim when lost',
    targetTriangles: 2000,
    // The Meshy mesh is a wide shallow bowl (~3× wider than it is tall).
    // 0.06 m tall is about 18 cm across, large enough to read as lives
    // without overlapping a row of five on the counter lip.
    targetHeightMeters: 0.06,
    pivot: 'Origin at the centre of the base, opening +Y',
    tint: { color: '#c46a3a', roughness: 0.72, metalness: 0.03, emissive: '#c45a20', emissiveIntensity: 0.16 },
  },
  {
    id: 'scissors',
    file: 'scissors.glb',
    role: 'prop',
    title: 'Cloth shears',
    usedAs: 'Set dressing on the counter',
    targetTriangles: 2000,
    targetHeightMeters: 0.18,
    pivot: 'Origin at the pivot screw, closed shears along +X',
  },
  {
    id: 'thread-reel',
    file: 'thread-reel.glb',
    role: 'prop',
    title: 'Wooden thread reel',
    usedAs: 'Set dressing; the string source for the mala',
    targetTriangles: 1800,
    targetHeightMeters: 0.1,
    pivot: 'Origin at the centre of the reel',
  },
  {
    id: 'pot',
    file: 'pot.glb',
    role: 'prop',
    title: 'Clay water pot',
    usedAs: 'Set dressing under the counter / beside the stall',
    targetTriangles: 2000,
    targetHeightMeters: 0.28,
    pivot: 'Origin at the centre of the base',
  },
]

/** Directory under the Vite `base` where GLBs live (copied from `public/models`). */
export const MODEL_DIR = 'models'

export function modelUrl(file: string): string {
  const base = import.meta.env.BASE_URL || './'
  const prefix = base.endsWith('/') ? base : `${base}/`
  const name = file.replace(/^\/+/, '')
  return `${prefix}${MODEL_DIR}/${name}`
}

export function effectiveTint(
  tint: AssetTint | undefined,
  special: 'none' | 'golden' | 'wilted' = 'none',
): AssetTint | undefined {
  if (special === 'golden') {
    return {
      color: '#ffd24a',
      roughness: 0.38,
      metalness: 0.08,
      emissive: '#ffb024',
      emissiveIntensity: 0.5,
    }
  }
  if (special === 'wilted') {
    return {
      color: '#6a4a28',
      roughness: 0.85,
      metalness: 0.02,
      emissive: '#000000',
      emissiveIntensity: 0,
      stemColor: tint?.stemColor ? '#3a3220' : undefined,
      stemBelow: tint?.stemBelow,
    }
  }
  return tint ? { ...tint } : undefined
}

export function specForFlower(id: FlowerId): AssetSpec {
  const spec = ASSET_SPECS.find((item) => item.id === id)
  if (!spec) throw new Error(`No asset spec for flower ${id}`)
  return spec
}

export interface AssetCatalog {
  ready: boolean
  present: Record<string, boolean>
  missing: string[]
  usingPlaceholders: boolean
}

export const EMPTY_CATALOG: AssetCatalog = {
  ready: false,
  present: Object.fromEntries(ASSET_SPECS.map((spec) => [spec.id, false])),
  missing: ASSET_SPECS.map((spec) => spec.file),
  usingPlaceholders: true,
}
