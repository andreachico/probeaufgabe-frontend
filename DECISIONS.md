# Entscheidungen

Zeitaufwand: ca. 3 Stunden

## 1. Volle Spaltenansicht und Smartphone-Bereitschaft

Die Desktopansicht behält eine breite Tabelle mit den administrativ relevanten Feldern bei: ID, Titel, CVE, Severity, CVSS, Hostname, IP, Erkennungsdatum, letzter Fund und Status. Unter 700 px wird die Tabelle durch kompakte Karten ersetzt. Auf dem Smartphone bleiben Suche, Severity-, Status- und Assetfilter verfügbar; die Karten zeigen Titel, CVE, Asset, Severity, CVSS und Status. Dafür entfallen auf kleinen Bildschirmen die ausführlichen Zeitstempel und die größtmögliche Spaltenparallelität zugunsten einer schnelleren Quittierung.

## 2. Sortierung und Filter bei Widerspruch zwischen CVSS und Severity

Severity wird für Filter und Darstellung case-insensitiv normalisiert. Die Standardsortierung nutzt den numerischen CVSS-Wert, weil CVSS als kontinuierlicher Basiswert eindeutig vergleichbar ist. Zusätzlich kann nach der normalisierten Severity sortiert werden. Bei Widersprüchen wird der CVSS-Wert sichtbar hervorgehoben und ein Warnsymbol beziehungsweise Banner zeigt den Unterschied zwischen dem CVSS-abgeleiteten Risiko und dem Scanner-Label.

## 3. Dubletten, fehlende Hostnamen und gemischte Zeitstempel

Dubletten werden nicht still gelöscht. `markDuplicateIds()` markiert Findings mit derselben CVE und derselben IP als Dubletten, sodass sowohl der Datensatz als auch mögliche manuelle Bereinigung nachvollziehbar bleiben. Ein fehlender Hostname fällt in `assetLabel()` auf die IP zurück. ISO-Zeitstempel und Unix-Sekunden werden in `timestampToMillis()` normalisiert und über `formatTimestamp()` deutsch formatiert. Diese Logik liegt gemeinsam in `src/utils/findings.ts`.

## 4. Änderungen für 50.000 Findings

Für 50.000 Findings würde die Datenmenge serverseitig paginiert, gesucht, gefiltert und sortiert werden. Der Browser sollte nur die aktuelle Seite laden. Die Tabelle würde Virtualisierung oder echte serverseitige Pagination verwenden, Filteroptionen könnten aus Backend-Facetten stammen, und Duplikate beziehungsweise Mismatches könnten vom Backend berechnet oder gecacht werden. Statusaktionen sollten per Batch-Endpoint verarbeitet werden, damit nicht für jede Auswahl ein separater PATCH erforderlich ist.

## 5. Offene ToDos

| Priorität | ToDo | Begründung | Schätzung (h) |
| --- | --- | --- | --- |
| 1 | Automatisierte Filter-, URL- und Dialogtests ergänzen | URL-Wiederherstellung und Tastaturfokus sind fehleranfällig und sollten in Vitest beziehungsweise einer Browser-Testumgebung abgesichert werden. | 1.0 |
| 2 | Sanitizer gegen eine etablierte Bibliothek ersetzen | Eine DOM-basierte Bereinigung erfüllt die Aufgabe, eine produktionsreife Policy benötigt aber breitere Pflege und Tests. | 1.0 |
| 3 | API-Abbruch und Race-Condition-Schutz vereinheitlichen | Wiederholtes Laden und schnelleres Filtern können ältere Antworten überschreiben. | 0.5 |

## Git-Branching

Für die Umsetzung wurde `develop` als Integrations- und Entwicklungsbranch verwendet. Feature-Arbeiten wurden auf separaten Branches umgesetzt und anschließend nach `develop` gemergt. `main` bleibt unverändert als Ausgangsstand; in einem realen Projekt wäre sie typischerweise die stabile Release-Basis. Diese Trennung ist für die Abgabe nachvollziehbar und zeigt, wie integrierte Arbeit vor einem späteren Release geprüft werden kann.

## KI-Nutzung

Für Strukturierung, Vue-/Quasar-Patterns, TypeScript-Typisierung, Utility-Funktionen, Tests und Dokumentation wurde GitHub Copilot eingesetzt. Einen Vorschlag, Scanner-HTML direkt über `v-html` auszugeben, habe ich verworfen und durch eine DOM-basierte Sanitization ersetzt. Ich habe generierte API- und URL-Logik jeweils gegen die vorhandenen Mock-Endpunkte und die Aufgabenanforderungen geprüft.
