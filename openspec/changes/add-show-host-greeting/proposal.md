# Proposal

Issue: #127

## Why

Der Abend soll sich wie eine Fernsehshow anfühlen. Nach dem roten Teppich (#83) beginnt heute sofort die erste Runde. Es fehlt jemand, der durch die Show führt: Marc hat am 18.12.2026 gewünscht, dass die Figuren erst im Studio ankommen und von einem Moderator begrüßt werden, bevor gespielt wird.

## What Changes

- **Moderator:** Die Show hat eine feste Moderator-Figur im Pixel-Stil der Avatare (Anzug, Fliege, Mikrofon).
- **Begrüßung im Studio:** Nach dem roten Teppich und vor der ersten Runde kommt jede Spielerin und jeder Spieler nacheinander auf die Bühne. Der Moderator begrüßt jede Person mit einem Satz in einer Sprechblase, dazu erscheint eine Bauchbinde mit Name und Team.
- **Abwechslung:** Die Begrüßungssätze kommen aus einer Sammlung, damit nicht jede Person denselben Satz hört.
- **Winken vom Handy:** Wer gerade begrüßt wird, sieht das auf dem Handy und kann die eigene Figur winken lassen.
- **Gleichzeitig und überspringbar:** Die Begrüßung läuft auf allen Geräten gleichzeitig, die erste Runde wartet, und der Raum-Admin kann sie überspringen.

Online und am Tisch (`docs/spielmodi.md`): Am Tisch läuft die Begrüßung groß auf dem Hauptbildschirm, das Handy zeigt „Du bist dran“ und den Knopf zum Winken. Online sieht jede Person die Begrüßung auf dem eigenen Bildschirm.

Nicht Teil dieser Änderung:

- Der Moderator kündigt Spiele an: das gehört zur Ankündigungskarte (#128).
- Der Moderator liest Fragen vor.

Abhängigkeit: baut auf dem roten Teppich auf (Change `add-red-carpet-intro`, #83), der in `match-flow` noch nicht archiviert ist. Was nach der Begrüßung kommt, legt #128 fest (Ankündigungskarte vor Runde 1).
- Gesprochene Sprache oder Musik zum Moderator.
- Begrüßung von Spielern, die nach dem Start dazukommen.
- Ein vom Raum wählbarer Moderator oder Name.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `match-flow`: Neue Anforderung „Der Moderator begrüßt die Gäste im Studio“.

## Impact

- **Server:** Ablauf nach dem Start des Abends, Planung der Begrüßung wie beim Intro, neue Spieleraktion Winken.
- **Protokoll:** Raumzustand sagt, dass die Begrüßung läuft, wer gerade dran ist und welcher Satz gilt; neue Nachricht zum Winken.
- **Oberfläche:** Moderator-Figur, Begrüßungsszene im Studio (#112), Handy-Ansicht „Du bist dran“.
- **Inhalte:** Sammlung von Begrüßungssätzen nach den Regeln für Spielinhalte in AGENTS.md.
- **Tests:** Server-Tests für Ablauf, Überspringen und Winken; Oberflächentests für Szene und Handy.
