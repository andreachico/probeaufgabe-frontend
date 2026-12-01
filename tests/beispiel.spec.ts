// Beispieltest, damit das Test-Setup von Anfang an läuft. Darf gelöscht werden.
import { describe, expect, it } from 'vitest'
import findings from '../mock/findings.json'

describe('Mock-Daten', () => {
  it('enthalten 4.800 Findings mit eindeutiger id', () => {
    expect(findings).toHaveLength(4800)
    expect(new Set(findings.map((f) => f.id)).size).toBe(4800)
  })
})
