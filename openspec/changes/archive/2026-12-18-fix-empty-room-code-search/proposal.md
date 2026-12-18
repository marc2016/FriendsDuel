# Proposal

Issue: #17

## Why

Wer auf der Startseite „Raum suchen“ drückt, ohne einen Raum-Code eingegeben zu haben, liest „Diesen Raum gibt es nicht. Prüfe den Code oder eröffne selbst einen Raum.“ Das klingt, als sei ein Code geprüft worden, und lässt den Besucher rätseln, welchen Code er falsch eingegeben hat. Das passiert leicht, etwa wenn man auf dem Handy aus Versehen auf die Schaltfläche tippt oder die Eingabe vor dem Absenden noch nicht übernommen ist.

## What Changes

- **Leeres Feld fragt nach dem Code:** Ist das Feld „Raum-Code“ leer oder enthält es nur Leerzeichen, zeigt die Startseite beim Drücken von „Raum suchen“ „Bitte gib einen Raum-Code ein.“ am Feld und fragt den Server nicht.
- **Meldung verschwindet mit der nächsten Suche:** Eine frühere Meldung zum Code wird durch die neue ersetzt; nach einer Suche mit Code gilt wieder die Antwort des Servers.
- **Auch der Server unterscheidet:** Kommt doch eine Suche ohne Code an, antwortet der Server mit derselben Meldung statt mit „Diesen Raum gibt es nicht.“

Nicht Teil dieser Änderung:

- Leerzeichen um einen eingegebenen Code zu ignorieren oder den Code beim Tippen zu prüfen (Länge, Zeichen).
- Die Meldung für einen Code, zu dem es keinen Raum gibt; sie bleibt, wie sie ist.
- Der Einladungslink; seine Adresse enthält immer einen Code.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `rooms`: Eine neue Anforderung „Suche ohne Raum-Code“ legt fest, was eine Suche mit leerem Feld zeigt. Die bestehende Anforderung „Raum-Code und Einladungslink“ bleibt unverändert.

## Impact

- **Oberfläche:** Startseite (`HomePage`), Formular „Mit Code beitreten“.
- **Server:** Suche nach einem Raum (`RoomRegistry.find`) mit eigener Meldung für einen leeren Code; Protokoll unverändert.
- **Spielmodi:** Die Startseite auf dem Handy dient online und am Tisch gleich (`docs/spielmodi.md`).
- **Tests:** Komponententests der Startseite und von `App`, Server-Test von `RoomRegistry`.
