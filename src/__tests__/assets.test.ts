import { describe, expect, it } from 'vitest'
import { MODEL_DIR, modelUrl } from '../assets/manifest'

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
