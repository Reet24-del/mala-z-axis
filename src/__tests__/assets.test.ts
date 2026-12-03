import { describe, expect, it } from 'vitest'
import { ASSET_SPECS, effectiveTint, MODEL_DIR, modelUrl } from '../assets/manifest'
import { lifeSlotCount, MAX_LIVES, STARTING_LIVES } from '../game/types'

describe('modelUrl', () => {
  it('places GLBs under the Vite base path and the models directory', () => {
    const url = modelUrl('marigold.glb')
    expect(url.endsWith(`${MODEL_DIR}/marigold.glb`)).toBe(true)
    expect(url.includes('//models/')).toBe(false)
    expect(url.startsWith('/') || url.startsWith('./') || url.startsWith('../')).toBe(true)
  })

  it('strips a leading slash on the filename', () => {
    expect(modelUrl('/stall.glb').endsWith(`${MODEL_DIR}/stall.glb`)).toBe(true)
  })
})


describe('shipped Meshy assets', () => {

  it('applies in-game colour to the untextured marigold, including golden and wilted variants', () => {
    const tint = ASSET_SPECS.find((spec) => spec.id === 'marigold')?.tint
    expect(tint?.color).toBe('#ffb024')
    expect(tint?.stemColor).toBe('#3a6b32')
    expect(effectiveTint(tint, 'none')?.color).toBe('#ffb024')
    expect(effectiveTint(tint, 'golden')?.color).toBe('#ffd24a')
    expect(effectiveTint(tint, 'wilted')?.color).toBe('#6a4a28')
  })

  it('colours the stall teak with a rust awning, and the basket tan, in-game', () => {
    const stall = ASSET_SPECS.find((spec) => spec.id === 'stall')?.tint
    const basket = ASSET_SPECS.find((spec) => spec.id === 'basket')?.tint
    expect(stall?.color).toBe('#6b3d22')
    expect(stall?.awningColor).toBe('#b63b2e')
    expect(basket?.color).toBe('#c9a06a')
  })

  it('colours the diya tan-terracotta in-game, and lists diya.glb in the pack', () => {
    const diya = ASSET_SPECS.find((spec) => spec.id === 'diya')
    expect(diya?.file).toBe('diya.glb')
    expect(diya?.targetTriangles).toBe(2000)
    expect(diya?.tint?.color).toBe('#c46a3a')
  })
})



describe('lifeSlotCount', () => {
  it('shows at least the starting lives and grows up to MAX_LIVES', () => {
    expect(lifeSlotCount(0)).toBe(STARTING_LIVES)
    expect(lifeSlotCount(STARTING_LIVES)).toBe(STARTING_LIVES)
    expect(lifeSlotCount(STARTING_LIVES + 1)).toBe(STARTING_LIVES + 1)
    expect(lifeSlotCount(MAX_LIVES + 3)).toBe(MAX_LIVES)
  })
})
