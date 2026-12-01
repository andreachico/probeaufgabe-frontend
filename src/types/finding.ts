// Ein Finding so, wie die Mock-API es liefert. Die Daten sind nicht bereinigt.
export interface RawFinding {
  id: string
  /** null oder leerer String, wenn das Finding keine CVE hat */
  cve: string | null
  title: string
  /** Schreibweise uneinheitlich, zum Beispiel "critical", "High" oder "MEDIUM" */
  severity: string
  /** CVSS-Basiswert von 0.0 bis 10.0 */
  cvss: number
  asset: {
    /** null oder leerer String, wenn der Hostname unbekannt ist */
    hostname: string | null
    ip: string
  }
  /** ISO-8601-Zeitstempel oder Unix-Sekunden */
  firstSeen: string | number
  /** ISO-8601-Zeitstempel oder Unix-Sekunden */
  lastSeen: string | number
  status: 'open' | 'acknowledged' | 'resolved'
  /** HTML aus dem Scanner, nicht bereinigt */
  description: string
}

export type FindingStatus = RawFinding['status']
