# Probeaufgabe Frontend Development: Findings-Übersicht

## Ausgangslage

Du baust eine Übersicht für Schwachstellen-Findings aus Netzwerkscans und prüfst eine bestehende Komponente auf Fehler. Grundlage ist dieses Repository mit Vue.js 3.5, Quasar 2, TypeScript und Vite sowie die Datei `mock/findings.json` mit 4.800 Findings.

KI-Werkzeuge wie ChatGPT, Claude oder GitHub Copilot darfst du nutzen. Wir arbeiten selbst täglich damit. Uns interessiert, welche Entscheidungen du triffst, wie du Daten und Nutzende einschätzt und ob du deinen Code im Folgegespräch erklären und live erweitern kannst.

Die Anforderungen sind an zwei Stellen absichtlich unvollständig oder widersprüchlich. Das entspricht unserem Alltag: Product, Support und Kundschaft wünschen sich Unterschiedliches. Triff eine begründete Entscheidung und halte sie in der `DECISIONS.md` fest.

## Teil 1: Findings-Übersicht bauen

Baue unter `src/pages/FindingsPage.vue` eine Seite, auf der Administrierende 4.800 Findings durchsuchen, filtern, im Detail ansehen und ihren Status ändern. Die Endpunkte der Mock-API stehen in der `README.md`.

### Die Daten

| Feld | Beispiel | Hinweis |
| --- | --- | --- |
| id | f-02317 | eindeutig |
| cve | CVE-2024-3400 | bei 6 % der Einträge leer |
| title | PAN-OS GlobalProtect Command Injection | |
| severity | critical, High, MEDIUM, low, info | Schreibweise uneinheitlich |
| cvss | 10.0 | passt in 41 Einträgen nicht zur severity |
| asset.hostname | fw-jena-01 | bei 112 Einträgen leer, dann nur IP |
| asset.ip | 10.20.0.1 | |
| firstSeen, lastSeen | 2026-10-14T08:12:00Z oder 1728893520 | ISO-Zeitstempel und Unix-Sekunden gemischt |
| status | open, acknowledged, resolved | |
| description | HTML-Text aus dem Scanner | enthält Links, Listen und in Einzelfällen Skript-Tags |

Rund 150 Einträge sind Dubletten: gleiche CVE auf gleichem Asset mit unterschiedlicher id. Die Mock-API antwortet nach 300 bis 1.500 ms. Etwa jede zehnte Anfrage schlägt mit HTTP 500 fehl. Der Typ `RawFinding` in `src/types/finding.ts` beschreibt die Rohdaten.

### Anforderungen

- Liste oder Tabelle aller Findings mit Sortierung, Volltextsuche sowie Filtern für Severity, Status und Asset
- Filter- und Sortierzustand in der URL, sodass ein kopierter Link dieselbe Ansicht öffnet
- Detailansicht eines Findings mit der Beschreibung aus dem Scanner
- Statuswechsel von „open“ auf „acknowledged“ oder „resolved“, einzeln und für mehrere markierte Findings
- Sichtbare Zustände für Laden, leere Ergebnisse und Fehler
- Bedienung per Tastatur: Tab-Reihenfolge, Fokus nach Schließen der Detailansicht, Escape schließt Dialoge
- Mindestens drei Tests mit Vitest für Logik, die du selbst für fehleranfällig hältst

### Zwei widersprüchliche Wünsche

Das Produktmanagement möchte alle Felder als Spalten sehen, weil Administrierende in großen Netzen viel vergleichen. Ein Kollege aus dem Support hat nachts Bereitschaft und möchte auf einem Smartphone mit 375 px Breite in unter zehn Sekunden alle kritischen offenen Findings sehen und quittieren.

Der zweite Konflikt steckt in den Daten. Bei 41 Findings widersprechen sich CVSS-Wert und Severity-Label, zum Beispiel CVSS 9.1 mit Label „medium“. Lege fest, wonach sortiert und gefiltert wird, und zeige den Widerspruch in der Oberfläche so, dass niemand ihn übersieht.

### Nicht verlangt

Kein Backend, kein Login, kein pixelgenaues Design. Eine Umsetzung für 50.000 Findings musst du nicht bauen. Beschreibe in der `DECISIONS.md` in wenigen Sätzen, was du dafür ändern würdest.

## Teil 2: Code-Review einer bestehenden Komponente

In `src/components/AssetFindings.vue` liegt eine Komponente, die ein Kollege als Merge Request eingereicht hat. Sie zeigt die Findings eines Assets und lässt markierte Einträge als erledigt markieren. Unter `/review` ist sie im Dev-Server eingebunden.

Schreibe in der `REVIEW.md` deine Anmerkungen so, wie du sie in einem Merge Request formulieren würdest. Sortiere sie nach Schwere und begründe die Reihenfolge. Behebe danach die drei Punkte, die du für am schwersten hältst, in einem eigenen Commit.

## Teil 3: Entscheidungen und KI-Nutzung offenlegen

Fülle die `DECISIONS.md` auf höchstens zwei Seiten. Sie beantwortet diese Fragen:

1. Wie hast du den Konflikt zwischen voller Spaltenansicht und Smartphone-Bereitschaft gelöst, und was gibst du dabei auf?
2. Wonach sortierst und filterst du bei widersprüchlichem CVSS-Wert und Severity-Label?
3. Wie gehst du mit Dubletten, fehlenden Hostnamen und gemischten Zeitstempeln um, und an welcher Stelle im Code passiert das?
4. Was würdest du für 50.000 Findings ändern?
5. Was ist offen geblieben? Liste die nächsten ToDos nach Priorität, jeweils mit einem Satz Begründung und einer groben Schätzung in Stunden.

Ergänze einen Abschnitt zur KI-Nutzung. Nenne die Werkzeuge, wofür du sie eingesetzt hast und mindestens eine Stelle, an der du einen Vorschlag verworfen oder korrigiert hast. Prompt-Verläufe brauchen wir nicht. Die Angaben fließen nicht negativ in die Bewertung ein.

## Rahmen und Abgabe

Arbeite höchstens vier Stunden an der Aufgabe. In dieser Zeit wird nicht alles fertig, und das erwarten wir auch nicht. Ein nachvollziehbarer Ausblick auf die offenen ToDos zählt für uns mehr als eine vollständige, fehlerfreie Umsetzung. Notiere in der `DECISIONS.md`, wie lange du gebraucht hast.

Abgabe innerhalb von sieben Kalendertagen nach Erhalt als privates Git-Repository auf GitHub oder GitLab. Der erste Commit enthält den unveränderten Starter-Stand, die Befehle dafür stehen in der `README.md`. Den Benutzernamen für die Leserechte findest du in der Mail, mit der du die Aufgabe erhalten hast. Wir lesen die Commit-Historie mit, ein einzelner Abschluss-Commit nach dem Starter-Stand ist trotzdem kein Ausschlussgrund.

Im Folgegespräch zeigst du deine Lösung. Danach sprechen wir über die Decisions.md, bei denen du deine Entscheidungen zur Realisierung oder auch Nichtrealisierung einzelner Teilaufgaben einbringen kannst. 
