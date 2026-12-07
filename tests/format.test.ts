import { describe, expect, it } from 'vitest'

import { formatCount } from '../src/lib/counters/format.js'

describe('formatCount', () => {
  it('formats thousands compactly', () => {
    expect(formatCount(1234, 'compact', 'en')).toBe('1.23K')
  })

  it('formats millions compactly', () => {
    expect(formatCount(1_234_567, 'compact', 'en')).toBe('1.23M')
  })

  it('formats billions compactly', () => {
    expect(formatCount(9_876_543_210, 'compact', 'en')).toBe('9.88B')
  })

  it('formats trillions compactly', () => {
    expect(formatCount(1_234_567_890_123, 'compact', 'en')).toBe('1.23T')
  })

  it('keeps three digit numbers plain in compact mode', () => {
    expect(formatCount(999, 'compact', 'en')).toBe('999')
  })

  it('renders zero', () => {
    expect(formatCount(0, 'compact', 'en')).toBe('0')
  })

  it('uses the locale decimal separator in compact mode', () => {
    expect(formatCount(1234, 'compact', 'tr')).toBe('1,23K')
  })

  it('formats full numbers with group separators', () => {
    expect(formatCount(1_234_567, 'full', 'en')).toBe('1,234,567')
  })

  it('formats full numbers with the locale group separator', () => {
    expect(formatCount(1_234_567, 'full', 'tr')).toBe('1.234.567')
  })

  it('formats small full numbers without separators', () => {
    expect(formatCount(42, 'full', 'en')).toBe('42')
  })
})
