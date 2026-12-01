import { describe, expect, it } from 'vitest'
import type { RawFinding } from '../src/types/finding'
import {
  assetLabel,
  hasSeverityMismatch,
  markDuplicateIds,
  normalizeSeverity,
  severityFromCvss,
  timestampToMillis,
} from '../src/utils/findings'

function finding(overrides: Partial<RawFinding> = {}): RawFinding {
  return {
    id: 'f-test',
    cve: 'CVE-2024-0001',
    title: 'Testfinding',
    severity: 'medium',
    cvss: 5.0,
    asset: { hostname: 'srv-test-01', ip: '10.0.0.10' },
    firstSeen: '2026-10-14T08:12:00Z',
    lastSeen: 1728893520,
    status: 'open',
    description: '<p>Test</p>',
    ...overrides,
  }
}

describe('Finding utilities', () => {
  it('normalizes severity casing', () => {
    expect(normalizeSeverity('High')).toBe('high')
    expect(normalizeSeverity('MEDIUM')).toBe('medium')
    expect(normalizeSeverity('critical')).toBe('critical')
  })

  it('detects CVSS and severity mismatches', () => {
    expect(severityFromCvss(9.1)).toBe('critical')
    expect(severityFromCvss(8.1)).toBe('high')
    expect(severityFromCvss(5.9)).toBe('medium')
    expect(hasSeverityMismatch(finding({ severity: 'medium', cvss: 9.1 }))).toBe(true)
  })

  it('normalizes ISO and Unix timestamps', () => {
    expect(timestampToMillis('2026-10-14T08:12:00Z')).toBe(Date.parse('2026-10-14T08:12:00Z'))
    expect(timestampToMillis(1728893520)).toBe(1728893520000)
  })

  it('falls back to IP and marks duplicate CVE-asset pairs', () => {
    const noHostname = finding({ asset: { hostname: null, ip: '10.0.0.20' } })
    expect(assetLabel(noHostname)).toBe('10.0.0.20')

    const first = finding({ id: 'f-a' })
    const second = finding({
      id: 'f-b',
      asset: { hostname: 'srv-test-renamed', ip: '10.0.0.10' },
    })
    expect(markDuplicateIds([first, second])).toEqual(new Set(['f-a', 'f-b']))
  })
})
