# Proposal

Issue: #12

## Why

Am Fernseher steht beim Umfragebrett oben rechts eine Plakette, die sagt, was gerade los ist. Nach einem gelungenen Klauen zeigt sie noch „Team Blau spielt“, also das Team, das den Topf gerade verloren hat, während daneben das Banner „Team Rot gewinnt den Topf mit 68 Punkten“ erscheint. Der Fernseher widerspricht sich damit genau im spannendsten Moment der Frage. Dasselbe gilt abgeschwächt, wenn das Klauen misslingt oder das Kontroll-Team die Frage beendet: Die Plakette sagt dann „spielt“, obwohl niemand mehr spielt, sondern der Topf vergeben ist. Der Fehler tritt in allen drei Looks (Pixel, Primetime, Comic-Pop) gleich auf, weil alle dieselbe Plakette zeigen.

## What Changes

- **Plakette nennt den Gewinner des Topfs:** Ist der Topf einer Frage vergeben, zeigt die Plakette am Fernseher während des kurzen Ergebnisses „Topf für Team Rot“ in der Farbe des Teams, das den Topf bekommt. Das gilt nach gelungenem und misslungenem Klauen, nach dem dritten Strike ohne Klauen und wenn das Kontroll-Team alle Antworten gefunden hat.
- **Die Sicht der Runde nennt den Gewinner des Topfs:** Alle Teilnehmer, auch die Zuschaueransicht, erfahren mit der Sicht der Runde, welches Team den Topf der laufenden Frage bekommen hat, sobald er vergeben ist. Bisher steht das nur im kurzen Show-Moment, der nach einem Neuladen fehlt.
- **Übrige Plaketten bleiben:** Duell, „Team Blau spielt“ im Teamspiel, „Team Rot klaut!“ und „Auflösung“ bleiben, wie sie sind.

Nicht Teil dieser Änderung:

- Ein neuer Show-Moment oder Ton. Das Banner „gewinnt den Topf“ bleibt, wie es ist.
- Änderungen an Regeln, Punkten oder Ablauf des Klauens.
- Die Plakette der Filmplakate und die Handy-Ansicht des Umfragebretts, die keine solche Plakette hat.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `survey-board-round`: Zwei neue Anforderungen: Die Sicht der Runde nennt allen das Team, das den Topf der laufenden Frage bekommen hat, und die Plakette am Fernseher nennt im Ergebnis dieses Team statt des Teams, das zuvor die Kontrolle hatte. Die bestehenden Anforderungen, auch „Sichten auf Handy und Fernseher“ und „Klauen“, bleiben unverändert.

## Impact

- **Server:** Die Sicht des Umfragebretts nennt das Team, das den Topf der laufenden Frage bekommen hat. Der gespeicherte Zustand einer laufenden Runde trägt diese Angabe mit; ältere gespeicherte Zustände ohne sie bleiben lesbar.
- **Oberfläche:** Die Plakette des Umfragebretts am Fernseher, in allen Looks.
- **Vertrag:** Die Datei der erzeugten Nachrichtentypen bekommt ein Feld dazu. `docs/rundentypen.md` ändert sich nicht.
- **Abhängigkeiten:** keine.
