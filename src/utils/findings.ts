import type { RawFinding } from 'src/types/finding'

export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info'

export function normalizeSeverity(value: string): Severity {
  const normalized = value.trim().toLowerCase()
  if (normalized === 'critical' || normalized === 'high' || normalized === 'medium' || normalized === 'low') {
    return normalized
  }
  return 'info'
}

export function severityFromCvss(cvss: number): Severity {
  if (cvss >= 9) return 'critical'
  if (cvss >= 7) return 'high'
  if (cvss >= 4) return 'medium'
  if (cvss > 0) return 'low'
  return 'info'
}

export function hasSeverityMismatch(finding: RawFinding): boolean {
  return normalizeSeverity(finding.severity) !== severityFromCvss(finding.cvss)
}

export function timestampToMillis(value: string | number): number {
  if (typeof value === 'number') {
    return value < 10_000_000_000 ? value * 1000 : value
  }

  const parsed = Date.parse(value)
  return Number.isNaN(parsed) ? 0 : parsed
}

export function formatTimestamp(value: string | number): string {
  const milliseconds = timestampToMillis(value)
  if (!milliseconds) return 'Unbekannt'

  return new Intl.DateTimeFormat('de-DE', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(milliseconds))
}

export function assetLabel(finding: RawFinding): string {
  return finding.asset.hostname?.trim() || finding.asset.ip
}

export function duplicateKey(finding: RawFinding): string {
  const cve = finding.cve?.trim().toUpperCase()
  return `${cve || 'NO-CVE'}|${assetLabel(finding)}`
}

export function markDuplicateIds(findings: RawFinding[]): Set<string> {
  const counts = new Map<string, number>()

  for (const finding of findings) {
    const key = duplicateKey(finding)
    counts.set(key, (counts.get(key) || 0) + 1)
  }

  return new Set(
    findings
      .filter((finding) => (counts.get(duplicateKey(finding)) || 0) > 1)
      .map((finding) => finding.id),
  )
}

export function sanitizeScannerHtml(html: string): string {
  if (typeof DOMParser === 'undefined') return ''

  const document = new DOMParser().parseFromString(html, 'text/html')
  document.querySelectorAll('script, object, embed, iframe, style').forEach((node) => node.remove())

  document.body.querySelectorAll('*').forEach((element) => {
    for (const attribute of Array.from(element.attributes)) {
      const name = attribute.name.toLowerCase()
      const value = attribute.value.trim()

      if (name.startsWith('on')) {
        element.removeAttribute(attribute.name)
      }

      if ((name === 'href' || name === 'src') && /^\s*(javascript|data):/i.test(value)) {
        element.removeAttribute(attribute.name)
      }

      if (element.tagName === 'A' && name === 'href') {
        element.setAttribute('target', '_blank')
        element.setAttribute('rel', 'noopener noreferrer')
      }
    }
  })

  return document.body.innerHTML
}
