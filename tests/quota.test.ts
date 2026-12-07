import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { resolutionSpentToday } from '../src/db/queries.js'
import { cadenceStretch, quotaSnapshot, resolutionAllowed, spend } from '../src/lib/quota.js'

// The db, config, logger and queries are replaced so the suite runs without postgres or env vars.
const { execute } = vi.hoisted(() => ({ execute: vi.fn() }))

vi.mock('../src/db/client.js', () => ({ db: { execute } }))
vi.mock('../src/db/queries.js', () => ({ resolutionSpentToday: vi.fn() }))
vi.mock('../src/lib/config.js', () => ({
  config: {
    YOUTUBE_REFRESH_POOL: 7000,
    YOUTUBE_RESOLUTION_RESERVE: 1000,
    RESOLUTION_DAILY_PER_GUILD: 50,
  },
}))
vi.mock('../src/lib/logger.js', () => ({
  childLogger: () => ({ debug: vi.fn(), warn: vi.fn(), info: vi.fn(), error: vi.fn() }),
}))

beforeEach(() => {
  execute.mockReset()
  vi.mocked(resolutionSpentToday).mockReset()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-01T20:00:00Z'))
})

afterEach(() => {
  vi.useRealTimers()
})

describe('spend', () => {
  it('allows the spend when the update lands inside the pool', async () => {
    execute.mockResolvedValueOnce({ rows: [], rowCount: 0 })
    execute.mockResolvedValueOnce({ rows: [{ spent: '5' }], rowCount: 1 })

    const allowed = await spend('channels_list', 'refresh', 5)

    expect(allowed).toBe(true)
    expect(execute).toHaveBeenCalledTimes(2)
  })

  it('refuses when the pool is exhausted', async () => {
    execute.mockResolvedValueOnce({ rows: [], rowCount: 0 })
    execute.mockResolvedValueOnce({ rows: [], rowCount: 0 })

    const allowed = await spend('channels_list', 'refresh', 9999)

    expect(allowed).toBe(false)
  })
})

describe('cadenceStretch', () => {
  it('returns 1 with no spend recorded for the day', async () => {
    execute.mockResolvedValueOnce({ rows: [], rowCount: 0 })

    await expect(cadenceStretch('refresh')).resolves.toBe(1)
  })

  it('returns 1 when the pace projects exactly at the pool', async () => {
    execute.mockResolvedValueOnce({ rows: [{ value: { refresh: 3500 } }], rowCount: 1 })

    // 3500 units in 12 hours projects to exactly the 7000 pool.
    await expect(cadenceStretch('refresh')).resolves.toBe(1)
  })

  it('stretches by the projected over pool ratio', async () => {
    vi.setSystemTime(new Date('2026-12-01T14:00:00Z'))
    execute.mockResolvedValueOnce({ rows: [{ value: { refresh: 2100 } }], rowCount: 1 })

    // 2100 in 6 hours projects to 8400, a 1.2x overage of the 7000 pool.
    await expect(cadenceStretch('refresh')).resolves.toBeCloseTo(1.2)
  })

  it('caps the stretch at 10 even at runaway pace', async () => {
    vi.setSystemTime(new Date('2026-12-01T08:00:00Z'))
    execute.mockResolvedValueOnce({ rows: [{ value: { refresh: 7000 } }], rowCount: 1 })

    // Pacific midnight clamps elapsed hours to 1, 7000 spent projects to 168000.
    await expect(cadenceStretch('refresh')).resolves.toBe(10)
  })
})

describe('resolutionAllowed', () => {
  it('allows below the per guild daily cap', async () => {
    vi.mocked(resolutionSpentToday).mockResolvedValue(49)

    await expect(resolutionAllowed('123')).resolves.toBe(true)
  })

  it('refuses at the per guild daily cap', async () => {
    vi.mocked(resolutionSpentToday).mockResolvedValue(50)

    await expect(resolutionAllowed('123')).resolves.toBe(false)
  })
})

describe('quotaSnapshot', () => {
  it('reads both pools from the day row', async () => {
    execute.mockResolvedValueOnce({ rows: [{ value: { refresh: 100, resolution: 5 } }], rowCount: 1 })

    await expect(quotaSnapshot()).resolves.toEqual({ refresh: 100, resolution: 5 })
  })

  it('reports zeros when the day has no row', async () => {
    execute.mockResolvedValueOnce({ rows: [], rowCount: 0 })

    await expect(quotaSnapshot()).resolves.toEqual({ refresh: 0, resolution: 0 })
  })
})
