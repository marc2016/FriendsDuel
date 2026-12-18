# Design

## Context

Siehe proposal.md – Why und das Spec-Delta zu `match-flow` für das verlangte Verhalten. Ausgangslage:

- Ein Rundentyp gibt in der Oberfläche optional `answerField` an, heute `AnswerFieldSettings = { placeholder, maxLength }` in `web/src/rounds/roundTypes.ts`; ohne Angabe gilt `DEFAULT_ANSWER_FIELD` („Antwort eingeben“, 200). `MatchPage` reicht die Angabe unverändert als Props an den Baustein `AnswerField` (`web/src/components/AnswerField.tsx`) weiter, sobald `allowedActions` `ANSWER` enthält.
- `AnswerField` führt den getippten Text als State `text`, schickt ihn mit `onSubmit(text)`, leert sich mit der nächsten Sicht nach dem Absenden und holt den gesendeten Text nach einer späten Ablehnung zurück. Das Eingabeelement ist `Input` aus `components/ui/input.tsx`, ein schlichtes `<input>` ohne `type`.
- Ein `PhoneView` darf `AnswerField` für eigene Eingaben wiederverwenden (Umfragebrett: Vorschläge mit `maxLength={140}`).
- Der Server bekommt jede Antwort als Text über `actInRound`; die Plattform kürzt, prüft leer und 200 Zeichen, danach prüft der Rundentyp in `checkInput`. Daran ändert sich nichts.
- Typen, Antwortfeld und Bausteine gehören laut `docs/rundentypen.md` („Was die Spiele nicht ändern“) der Plattform. Diese Änderung ist die vorgezogene Erweiterung des Vertrags, die das Schätzduell (#24, Change `add-estimation-duel`, Entscheidung 2) erwartet: Zahlenfeld, Zifferntastatur, Tausendertrennung beim Tippen, Platzhalter vom Rundentyp, geschickt ohne Trennzeichen. Name und Form der Angabe legt diese Änderung fest.
- Spielmodi (`docs/spielmodi.md`): Das Antwortfeld steht nur auf dem Handy, im Online- und im Tisch-Modus gleich. Die Zuschaueransicht hat keine Eingabe.

## Goals / Non-Goals

**Goals:**

- Ein Rundentyp bekommt das Zahlenfeld mit einer einzigen zusätzlichen Angabe in `answerField`, ohne eigenes Eingabefeld.
- Ablehnen, Leeren und Zurückholen des Texts verhalten sich im Zahlenfeld genau wie im Textfeld, weil es derselbe Baustein ist.
- Formatieren und Zurückrechnen der Zahl sind reine Funktionen und ohne Oberfläche testbar.
- Bestehende Rundentypen ändern sich nicht.

**Non-Goals:**

- Keine Prüfung der Zahl durch die Plattform auf dem Server und keine neue Meldung der Plattform. Größe und Bereich prüft der Rundentyp in `checkInput`.
- Keine Kommazahlen, negativen Zahlen, Einheiten im Feld und keine Trennung nach Spracheinstellung des Geräts.
- Kein Zahlenfeld in Formularen der Einstellungen; die bleiben, wie sie sind.

## Decisions

### 1. Die Angabe: `kind` im Antwortfeld

`AnswerFieldSettings` bekommt ein optionales Feld `kind: 'text' | 'number'`; fehlt es, gilt `'text'`. `DEFAULT_ANSWER_FIELD` bleibt unverändert, die Angaben von Umfragebrett und Filmplakaten auch. Das Schätzduell gibt `{ placeholder: 'Deine Schätzung', maxLength: …, kind: 'number' }` an.

| Feld | Textfeld (`'text'`, Vorgabe) | Zahlenfeld (`'number'`) |
|---|---|---|
| `placeholder` | wie heute | wie heute, vom Rundentyp |
| `maxLength` | Zeichen, über das Attribut `maxLength` des Eingabeelements | Ziffern ohne Trennpunkte, vom Baustein selbst durchgesetzt; das Attribut `maxLength` fällt weg, weil es die Punkte mitzählen würde |
| Tastatur | Standard | Zifferntastatur |
| Anzeige | getippter Text | Ziffern mit Punkt in Dreiergruppen |
| geschickt | getippter Text | nur die Ziffern |

Ein eigenes Feld statt eines Platzhalters oder Musters im Text hält die Angabe lesbar und lässt Platz für weitere Arten, ohne sie heute anzulegen. `kind` ist ein Wort für die Art des Felds, keine Kopie eines HTML-Attributs, damit die Rundentypen nicht von der Umsetzung abhängen.

### 2. Baustein `AnswerField` mit Prop `kind`

`AnswerField` bekommt die Prop `kind` (Vorgabe `'text'`). `MatchPage` reicht sie über die bestehende Weitergabe der Angabe mit; ein `PhoneView`, der `AnswerField` selbst nutzt, setzt sie direkt. Es gibt keinen zweiten Baustein: Senden, Ablehnung, Leeren und Zurückholen bleiben eine einzige Logik.

Im Zahlenfeld hält der State `text` nur die Ziffern („2400000“). Angezeigt wird `groupDigits(text)`, geschickt wird `text`. Weil die bestehende Logik zum Leeren und Zurückholen nur den State `text` setzt, erscheint ein zurückgeholter Text von selbst wieder mit Trennung.

Das Eingabeelement im Zahlenfeld:

| Attribut | Wert | Grund |
|---|---|---|
| `type` | `text` | `type="number"` kann keine Trennpunkte zeigen, ändert den Wert beim Scrollen und nimmt je nach Browser Buchstaben oder `e` an |
| `inputMode` | `numeric` | Zifferntastatur auf Android und iOS |
| `autoComplete` | `off` | wie das Textfeld |
| `aria-label` | `label`, Vorgabe „Antwort“ | wie das Textfeld |

### 3. Zahlentext als reine Funktionen in `web/src/components/numberText.ts`

| Funktion | Aufgabe |
|---|---|
| `groupDigits(digits)` | „2400000“ → „2.400.000“, „2400“ → „2.400“, „240“ → „240“, „“ → „“ |
| `digitsFromInput(raw)` | Ergebnis einer Eingabe: die Ziffern ohne Punkte und Leerzeichen (auch geschützte und schmale Leerzeichen), führende Nullen bis auf eine entfernt; oder „abgelehnt“, wenn der Rohtext ein anderes Zeichen enthält |
| `caretAfterDigits(formatted, count)` | Stelle im angezeigten Text direkt hinter der `count`-ten Ziffer, für den Cursor nach dem Neuformatieren |

Der Trennpunkt ist immer „.“, unabhängig von der Spracheinstellung des Geräts. Keine Bibliothek: `Intl.NumberFormat` würde die Zahl als `number` brauchen und ist bei 12 Stellen noch genau, hilft aber weder beim Zurückrechnen aus dem Rohtext noch beim Cursor; die drei Funktionen sind wenige Zeilen.

### 4. Ablauf einer Eingabe im Zahlenfeld

| Eingabe | Rohtext im Element | Ergebnis |
|---|---|---|
| Ziffer tippen | „2.4005“ | Ziffern „24005“, Anzeige „24.005“, Cursor hinter der getippten Ziffer |
| anderes Zeichen tippen (Buchstabe, „-“, „,“) | enthält das Zeichen | abgelehnt, Feld und Cursor unverändert |
| Punkt oder Leerzeichen tippen | Ziffern unverändert | Anzeige unverändert |
| einfügen „2 400“ oder „2.400“ | nur Ziffern, Punkte, Leerzeichen | Ziffern „2400“, Anzeige „2.400“ |
| einfügen „2,5“, „-3“, „etwa 2000“ | enthält andere Zeichen | abgelehnt, Feld unverändert |
| eine Ziffer über `maxLength` | mehr Ziffern als erlaubt | abgelehnt, Feld unverändert (wie das Attribut `maxLength` beim Textfeld) |
| „0“, dann „7“ | „07“ | Ziffern „7“ |
| Rücktaste direkt hinter einem Trennpunkt | – | löscht die Ziffer vor dem Punkt; `onKeyDown` setzt dafür den Cursor vor den Punkt, bevor der Browser löscht. Entsprechend `Entf` direkt vor einem Punkt |

`onChange` wendet `digitsFromInput` auf den Rohtext an. Für den Cursor zählt der Baustein die Ziffern links vom Cursor im Rohtext und setzt ihn nach dem Rendern mit `caretAfterDigits` in einem Layout-Effekt, nur solange das Feld den Fokus hat. Bei abgelehnter Eingabe stellt er den alten Cursor wieder her.

Das Absenden mit leerem Feld schickt einen leeren Text; die Plattform lehnt ihn wie heute mit „Bitte gib eine Antwort ein.“ ab. Es gibt im Zahlenfeld keine eigene Meldung.

### 5. Server und Prüfung bleiben, wie sie sind

Die Plattform prüft weiter nur leer und 200 Zeichen. Ein Rundentyp mit Zahlenfeld prüft den Text in `checkInput` trotzdem selbst, denn eine Nachricht `actInRound` kann von jedem Gerät kommen, auch ohne Zahlenfeld. `docs/rundentypen.md` sagt das ausdrücklich. Das Schätzduell tut das schon (`EstimateText`).

Zur Höchstlänge: Beim Zahlenfeld begrenzt `maxLength` die Ziffern. Ein Rundentyp mit eigener Meldung für zu große Zahlen wählt `maxLength` so, dass seine Meldung erreichbar bleibt, wenn er sie zeigen will (beim Schätzduell mit Grenze 999.999.999.999 also 13 statt 12 Ziffern). Das ist seine Entscheidung.

### 6. Vertrag in `docs/rundentypen.md`

- Tabelle der Bausteine: `answerField` wird zu `{ placeholder, maxLength, kind? }`, mit dem Satz, dass `kind: 'number'` ein Zahlenfeld mit Zifferntastatur und Tausendertrennung ergibt, `maxLength` dann Ziffern zählt und die Ziffern ohne Trennzeichen geschickt werden.
- Abschnitt zum Baustein `AnswerField`: Prop `kind` mit derselben Bedeutung.
- Abschnitt „Eingaben“: Ein Rundentyp mit Zahlenfeld prüft den Text dennoch in `checkInput`.

Die Testrunde bleibt ohne Antwortfeld; das Beispiel im Dokument bleibt die Testrunde.

### 7. Tests

| Ebene | Gegenstand | Infrastruktur |
|---|---|---|
| Unit | `groupDigits`, `digitsFromInput`, `caretAfterDigits` mit leeren, kurzen, langen Zahlen, führenden Nullen, Leerzeichenarten und abgelehnten Zeichen | Vitest |
| Komponente | `AnswerField` mit `kind="number"`: Attribut `inputmode`, Anzeige beim Tippen, Ziffern beim Absenden, Ablehnen fremder Zeichen und Einfügen, Cursor in der Mitte, Rücktaste am Trennpunkt, Ziffernlimit, Platzhalter, Leeren nach der nächsten Sicht und Zurückholen mit Trennung nach Ablehnung; die bestehenden Tests des Textfelds bestehen unverändert | Vitest mit Testing Library und `user-event` wie `AnswerField.test.tsx` |
| Komponente | `MatchPage` mit einem Test-Rundentyp, dessen `answerField` `kind: 'number'` angibt: Zahlenfeld erscheint, wenn `ANSWER` erlaubt ist, und `onAct` bekommt die Ziffern | Vitest wie `MatchPage.test.tsx` |

Ein Browser-Test mit Playwright kommt mit dem ersten Rundentyp, der das Zahlenfeld nutzt (Schätzduell, #24); vorher gibt es in der App keinen Weg dorthin. Ob das Handy wirklich die Zifferntastatur zeigt, ist ein Verhalten des Betriebssystems; geprüft wird das Attribut, das es auslöst.

## Risks / Trade-offs

- [Die iOS-Zifferntastatur von `inputMode="numeric"` hat keine Eingabetaste] → Abgeschickt wird über den Knopf „Abschicken“ neben dem Feld, der immer da ist.
- [Das Neuformatieren während des Tippens kann den Cursor springen lassen, etwa beim Einfügen mitten in die Zahl] → Der Cursor wird über die Zahl der Ziffern links von ihm wiederhergestellt, nicht über die Zeichenposition; die Komponententests decken Tippen, Löschen und Einfügen in der Mitte ab.
- [Eingabehilfen wie Diktat oder Autokorrektur schreiben Text mit anderen Zeichen] → Solche Eingaben werden als Ganzes abgelehnt, das Feld bleibt beim alten Wert; der Spieler tippt die Zahl.
- [Ein Rundentyp verlässt sich auf das Zahlenfeld und prüft nicht selbst] → Der Vertrag verlangt die Prüfung in `checkInput`; das Zahlenfeld ist Bequemlichkeit, kein Schutz.
- [Diese Änderung und das Schätzduell ändern `docs/rundentypen.md` zur selben Zeit] → Das Schätzduell ändert die Vertragsabschnitte nicht; nur diese Änderung schreibt dort.

## Migration Plan

Reine Oberflächenänderung ohne Daten und ohne Protokolländerung. Nach dem Ausliefern bekommen Rundentypen ohne `kind` das bisherige Textfeld. Rückweg: die Vorversion ausliefern; solange kein Rundentyp `kind: 'number'` angibt, ändert sich für Spieler nichts.
