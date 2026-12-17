# Tasks

## 1. Der Kontrasttest der Looks wartet das Startband ab und läuft wiederholt grün

- [ ] 1.1 Ein Helfer der Browser-Tests in `web/e2e/lobby.ts` wartet für eine Runde („RUNDE n von m“) auf allen übergebenen Geräten gleichzeitig, bis das Startband erschienen und wieder verschwunden ist, und meldet ein nicht erschienenes Band mit dem Gerät (Spec „Prüfungen nach dem Start einer Runde warten das Startband ab“; design.md, Entscheidung 1). Prüfbar an Tests in `helpers.spec.ts` mit einem echten Abend auf Handy und Fernseher und mit einer falschen Rundennummer.
- [ ] 1.2 `every-look.spec.ts` nutzt den Helfer nach „Abend starten“ und nach „Nächste Runde starten“ für Fernseher und beide Handys (design.md, Entscheidung 2). Prüfbar daran, dass der Test „Kontrast in jeder Phase“ für alle Looks mit 20 Wiederholungen lokal ohne Fehler läuft; das Ergebnis steht im PR.

## 2. Eine Kontrastprüfung während des Startbands meldet das Startband

- [ ] 2.1 `expectTextContrastOfAtLeast4_5` schlägt mit der Meldung zum noch sichtbaren Startband fehl, bevor axe prüft, und prüft sonst unverändert (Spec „Kontrastprüfung meldet ein sichtbares Startband“; design.md, Entscheidung 3). Prüfbar an einem Test in `helpers.spec.ts`, der während des Bands prüft, und daran, dass alle bestehenden Kontrastprüfungen grün bleiben.

## 3. Alle übrigen Browser-Tests mit Prüfungen nach dem Rundenstart warten das Startband ab

- [ ] 3.1 Die Stellen in `comic-pop.spec.ts`, `same-show.spec.ts`, `spectator.spec.ts`, `poster-round.spec.ts`, `appearance.spec.ts` und `match.spec.ts`, die direkt nach dem Start einer Runde nur auf ein verschwundenes Band warten, nutzen den Helfer; wo ein Gerät das Band nicht sieht, bleibt das alte Warten mit einem Kommentar (design.md, Entscheidung 2). Prüfbar daran, dass `npm run e2e` lokal und im Schritt „Browser tests“ des PR grün ist und keine Stelle mehr ohne Kommentar nur auf ein verschwundenes Band wartet.

## Workflow follow-up

- Die Änderung nach bestandener Prüfung archivieren.
