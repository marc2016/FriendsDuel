# Tasks

## 1. Der Kontrasttest der Looks wartet das Startband ab und läuft wiederholt grün

- [x] 1.1 Ein Helfer der Browser-Tests in `web/e2e/lobby.ts` wartet für eine Runde („RUNDE n von m“) auf allen übergebenen Geräten gleichzeitig, bis das Startband erschienen und wieder verschwunden ist, und meldet ein nicht erschienenes Band mit dem Gerät (Spec „Prüfungen nach dem Start einer Runde warten das Startband ab“; design.md, Entscheidung 1). Prüfbar an Tests in `helpers.spec.ts` mit einem echten Abend auf Handy und Fernseher und mit einer falschen Rundennummer.
- [x] 1.2 `every-look.spec.ts` nutzt den Helfer nach „Abend starten“ und nach „Nächste Runde starten“ für Fernseher und beide Handys (design.md, Entscheidung 2). Prüfbar daran, dass der Test „Kontrast in jeder Phase“ für alle Looks mit 20 Wiederholungen lokal ohne Fehler läuft; das Ergebnis steht im PR.

## 2. Eine Kontrastprüfung während des Startbands meldet das Startband

- [x] 2.1 `expectTextContrastOfAtLeast4_5` schlägt mit der Meldung zum noch sichtbaren Startband fehl, bevor axe prüft, und prüft sonst unverändert (Spec „Kontrastprüfung meldet ein sichtbares Startband“; design.md, Entscheidung 3). Prüfbar an einem Test in `helpers.spec.ts`, der während des Bands prüft, und daran, dass alle bestehenden Kontrastprüfungen grün bleiben.

## 3. Alle übrigen Browser-Tests mit Prüfungen nach dem Rundenstart warten das Startband ab

- [x] 3.1 Die Stellen in `comic-pop.spec.ts`, `same-show.spec.ts`, `spectator.spec.ts`, `poster-round.spec.ts`, `appearance.spec.ts` und `match.spec.ts`, die direkt nach dem Start einer Runde nur auf ein verschwundenes Band warten, nutzen den Helfer; wo ein Gerät das Band nicht sieht, bleibt das alte Warten mit einem Kommentar (design.md, Entscheidung 2). Prüfbar daran, dass `npm run e2e` lokal und im Schritt „Browser tests“ des PR grün ist und keine Stelle mehr ohne Kommentar nur auf ein verschwundenes Band wartet.

## 4. Prüfungen nach einer anerkannten Antwort warten das Umdrehen des Platzes ab

- [x] 4.1 Ein Helfer `boardRevealPlayed` in `web/e2e/lobby.ts` wartet auf den übergebenen Fernsehern, bis sich ein Platz des Bretts umgedreht hat und alle Animationen des Platzes (`flip-in`, `points-in`) beendet sind, meldet einen Platz, der sich nicht umdreht, mit dem Gerät und wartet bei abgeschalteten Animationen nicht; `every-look.spec.ts` ruft ihn nach „vom Raum-Admin anerkannt: Platz 1“ auf (Spec „Prüfungen nach einer gefundenen Antwort warten das Umdrehen des Platzes ab“; design.md, Entscheidung 5). Prüfbar an Tests in `helpers.spec.ts` mit einem Brett, dessen Platz sich verspätet umdreht, einem Platz, der sich nie umdreht, und abgeschalteten Animationen, und daran, dass `every-look.spec.ts` für Comic-Pop mit 10 Wiederholungen lokal ohne Fehler läuft; das Ergebnis steht im PR.

## Workflow follow-up

- Die Änderung nach bestandener Prüfung archivieren.
