import type { FlowerId } from '../game/types'

export type AssetRole = 'hero' | 'prop'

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
    targetHeightMeters: 0.22,
    pivot: 'Origin at the centre of the base, sitting on +Y up',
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
