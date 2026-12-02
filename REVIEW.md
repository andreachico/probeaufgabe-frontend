# Review: src/components/AssetFindings.vue

Anmerkungen nach Schwere sortiert, die schwerste zuerst.

## Kritisch

### XSS-Risiko durch unbereinigtes Scanner-HTML

`props.row.description` wird direkt über `v-html` gerendert. Die API-Daten enthalten HTML aus dem Scanner und können Skript-Tags oder gefährliche Links enthalten. Das führt zu einem potenziellen Cross-Site-Scripting-Risiko.

**Empfehlung:** Scanner-HTML vor dem Rendering sanitizen. Unerlaubte Elemente wie `script`, `iframe`, `object` und Event-Handler müssen entfernt werden; gefährliche Link-Protokolle dürfen nicht zugelassen werden.

## Hoch

### Mehrfachaktion meldet Erfolg trotz partieller Fehler

In `resolveSelected()` wird `f.status = 'resolved'` gesetzt, bevor der PATCH erfolgreich ist. Danach werden alle Einträge über eine serielle Schleife aktualisiert. Bei einem 500-Antwortfehler wird trotzdem „Erledigt“ gemeldet und die Markierung wird nicht zuverlässig wiederhergestellt.

**Empfehlung:** Lokale Daten erst nach einer erfolgreichen Antwort ändern. Mehrere Änderungen parallel mit `Promise.allSettled()` verarbeiten und einen Partial-Success-Hinweis anzeigen.

### Fehler- und Ladezustände fehlen

`load()` setzt `loading` nur eingeschränkt und behandelt keine HTTP-Fehler. Beim Ausfall der API wird die Tabelle mit einem veralteten oder leeren Zustand weitergeführt, ohne dem Nutzenden eine sichtbare Möglichkeit zum Retry zu geben.

**Empfehlung:** Einen `error`-Ref und einen sichtbaren Fehlerbanner mit Retry-Aktion ergänzen.

## Mittel

### Polling wird nicht bereinigt

`setInterval(load, 30000)` wird beim Verlassen der Seite oder beim Wechsel zur Komponente nicht gestoppt. Das erzeugt weiterhin Netzwerkrequests für nicht mehr benötigte Komponenten.

**Empfehlung:** Das Intervall in `onBeforeUnmount()` über `clearInterval()` entfernen.

### Computed Property sortiert die Datenquelle in-place

Die Methode `.sort()` verändert `findings.value` innerhalb einer computed Property. Das ist schwer vorhersehbar und kann unbeabsichtigte Seiteneffekte auslösen.

**Empfehlung:** Die Sortierung auf eine Kopie anwenden, beispielsweise `[...findings.value].sort(...)`.

### `row-key="title"` ist nicht eindeutig

Mehrere Findings können denselben Titel haben. Deshalb können Quasar-Selektion, Rendering und Statusaktualisierung Einträge falsch zuordnen.

**Empfehlung:** `row-key="id"` verwenden, da die ID in den Rohdaten eindeutig ist.

## Niedrig

### Severity-Vergleich ist zu streng und uneinheitlich

Der Vergleich `f.severity == props.severity` ist case-sensitive. Da die API sowohl `critical`, `High`, `MEDIUM` und weitere Schreibweisen liefert, können gültige Findings nicht angezeigt werden.

**Empfehlung:** Die gemeinsame Severity-Normalisierung verwenden und einmalig lower-case vergleichen.

### Keine Stale-Response-Prüfung

Bei einem schnellen Wechsel von `assetId` können ältere und neuere API-Antworten in falscher Reihenfolge eintreffen.

**Empfehlung:** Die aktuelle Asset-ID vor dem Übernehmen einer Antwort prüfen oder einen Request-Abbruchmechanismus verwenden.

## Behobene Punkte

Die drei schwersten Punkte wurden in `AssetFindings.vue` behoben:

- Scanner-HTML wird vor `v-html` über `sanitizeScannerHtml()` bereinigt.
- Laden und HTTP-Fehler werden sichtbar behandelt; der Fehlerbanner bietet einen Retry.
- Mehrfachaktionen laufen parallel mit `Promise.allSettled()` und aktualisieren lokale Daten nur bei erfolgreichen Antworten.
- Zusätzlich wurden Polling-Cleanup, eindeutiger `row-key="id"`, Severity-Normalisierung und stale-Response-Schutz bereinigt.

Commit: [`15ada99b852c260cc727795238e58efdb9c9999f`](https://github.com/andreachico/probeaufgabe-frontend/commit/15ada99b852c260cc727795238e58efdb9c9999f)
