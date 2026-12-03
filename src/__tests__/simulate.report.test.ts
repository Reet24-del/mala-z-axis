import { describe, expect, it } from 'vitest'
import { AVERAGE_PLAYER, SKILLED_PLAYER, simulateRun, summarize } from '../game/simulate'

describe('run-length report', () => {
  it('records average and skilled play over many seeds', () => {
    const seeds = Array.from({ length: 40 }, (_, i) => 20260000 + i * 97)
    const average = seeds.map((seed) => simulateRun({ player: AVERAGE_PLAYER, seed }))
    const skilled = seeds.map((seed) => simulateRun({ player: SKILLED_PLAYER, seed }))
    const a = summarize(average)
    const s = summarize(skilled)
    const report = { average: a, skilled: s }
    expect(report.average.count).toBe(40)
    // Sanity, not a tight flaky band: average should be a short arcade run, skilled longer.
    expect(a.meanSeconds).toBeGreaterThan(30)
    expect(a.meanSeconds).toBeLessThan(180)
    expect(s.meanSeconds).toBeGreaterThan(a.meanSeconds * 1.4)
    expect(s.maxSeconds).toBeGreaterThan(s.meanSeconds)
  })
})
