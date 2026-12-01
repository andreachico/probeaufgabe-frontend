# Probeaufgabe Findings-Übersicht

Starter-Repository für die Probeaufgabe Frontend Development bei Enginsight. Die Aufgabe steht in [AUFGABE.md](AUFGABE.md).

## Start

Voraussetzung ist Node.js 22 oder neuer (siehe `.nvmrc`).

Lege vor der ersten eigenen Änderung ein Git-Repository an und committe den unveränderten Stand. So sehen wir in der Historie, welcher Code von dir stammt.

```bash
git init
git add -A
git commit -m "Starter-Stand"
```

Danach installierst du die Abhängigkeiten und startest den Dev-Server:

```bash
npm install
npm run dev
```

Der Dev-Server läuft danach unter http://localhost:5173. Die Route `/` ist für Teil 1 vorgesehen, `/review` zeigt die Komponente aus Teil 2.

| Befehl | Wirkung |
| --- | --- |
| `npm run dev` | Dev-Server mit Mock-API |
| `npm test` | Tests mit Vitest einmal ausführen |
| `npm run test:watch` | Tests im Watch-Modus |
| `npm run lint` | ESLint |
| `npm run typecheck` | Typprüfung mit vue-tsc |
| `npm run build` | Produktions-Build nach `dist/` |

## Mock-API

Die Mock-API läuft als Middleware im Vite-Dev-Server (`mock/api-plugin.ts`) und liest `mock/findings.json`. Statusänderungen bleiben bis zum Neustart des Dev-Servers erhalten.

| Methode | Pfad | Antwort |
| --- | --- | --- |
| GET | `/api/findings` | alle 4.800 Findings als Array |
| GET | `/api/findings?asset=<hostname oder IP>` | Findings eines Assets |
| GET | `/api/findings/:id` | ein Finding |
| PATCH | `/api/findings/:id` | Body `{ "status": "open" \| "acknowledged" \| "resolved" }`, liefert das geänderte Finding |

Fehlerantworten haben die Form `{ "error": "<code>", "message": "<Text>" }`. Mögliche Codes: 400 bei ungültigem JSON, 404 bei unbekannter id, 422 bei ungültigem Status und 500 bei simuliertem Ausfall.

Jede Antwort kommt nach 300 bis 1.500 ms, etwa jede zehnte Anfrage liefert HTTP 500. Zum Entwickeln lässt sich die Fehlerquote abschalten:

```bash
MOCK_ERROR_RATE=0 npm run dev
```

Deine Lösung sollte mit der Standard-Fehlerquote funktionieren, denn damit testen wir.

## Struktur

```
mock/
  api-plugin.ts        Mock-API
  findings.json        Testdaten, 4.800 Findings
src/
  boot/axios.ts        Axios-Instanz api
  components/
    AssetFindings.vue  Komponente für das Review in Teil 2
  pages/
    FindingsPage.vue   Einstieg für Teil 1
    ReviewPage.vue     bindet AssetFindings unter /review ein
  types/finding.ts     Typ der Rohdaten
  main.ts, router.ts, App.vue
tests/                 Vitest-Tests
AUFGABE.md             Aufgabenbeschreibung
DECISIONS.md           Vorlage für Teil 3
REVIEW.md              Vorlage für Teil 2
```

Die Quasar-Komponenten werden über `@quasar/vite-plugin` automatisch importiert. Die Brand-Farbe primary ist auf #e91e63 gesetzt, Sprache ist Deutsch. Material Icons sind eingebunden, `q-icon name="..."` funktioniert also direkt.

Die Testdaten sind erfunden. CVE-Kennungen sind real, CVSS-Werte und Beschreibungen teils vereinfacht. Hostnamen und IP-Adressen gehören zu keinem echten Netz.
=======
# probeaufgabe-frontend
