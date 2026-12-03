import { describe, expect, it } from 'vitest'
import { basketXs, cameraFraming, coverageWidth } from '../scene/framing'

describe('camera framing', () => {
  it('keeps all four baskets inside the view on phone and desktop aspects', () => {
    const aspects = [360 / 740, 390 / 844, 430 / 932, 768 / 1024, 1440 / 900]
    for (const aspect of aspects) {
      const framing = cameraFraming(aspect)
      const width = coverageWidth(framing, aspect)
      const xs = basketXs(framing.basketSpan)
      const needed = 2 * (framing.basketSpan + 0.22)
      expect(width, `aspect ${aspect}`).toBeGreaterThanOrEqual(needed)
      expect(xs[0]).toBeLessThan(xs[1]!)
      expect(xs[3]).toBeCloseTo(framing.basketSpan)
    }
  })
})
