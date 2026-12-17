# Tasks

## 1. „Raum suchen“ mit leerem Feld zeigt „Bitte gib einen Raum-Code ein.“, ohne den Server zu fragen

- [ ] 1.1 Die Startseite prüft vor der Suche, ob das Feld „Raum-Code“ leer ist oder nur Leerzeichen enthält, zeigt dann die Meldung am Formular an Stelle einer früheren und schickt nichts; die nächste Suche mit Code verhält sich wie bisher (Spec „Suche ohne Raum-Code“ – „Raum suchen mit leerem Feld“, „Raum suchen mit nur Leerzeichen“, „Leere Suche nach einem unbekannten Code“, „Danach mit Code suchen“; design.md, Entscheidung 1). Prüfbar an Komponententests von `HomePage` und an einem Test von `App`, in dem der `FakeWebSocket` nach der leeren Suche nichts gesendet hat.

## 2. Der Server lehnt eine Suche ohne Code mit „Bitte gib einen Raum-Code ein.“ ab

- [ ] 2.1 `RoomRegistry.find` lehnt `null`, leeren Text und Text aus Leerraum mit der neuen Meldung ab und unbekannte Codes wie bisher (Spec – „Server erhält eine Suche ohne Code“; design.md, Entscheidung 2). Prüfbar an Tests in `RoomRegistryTest` für beide Meldungen.

## Workflow follow-up

- Die Änderung nach bestandener Prüfung archivieren.
