# Tasks

## 1. Auf Start- und Beitrittsseite steht nur die große Figur, und ein Tipp auf sie öffnet den Dialog „Figur“

- [ ] 1.1 `web/src/components/FigureField.tsx` zeigt die Figur 160 px breit und mittig als Knopf „Figur bearbeiten“ mit eckigem Stift-Zeichen und Fokusring, ohne den bisherigen Textknopf; die Figur darin heißt weiter „Deine Figur“, und der Dialog „Figur“ mit Entwurf, „Abbrechen“ und „Fertig“ bleibt unverändert (Spec „Figur bauen“, „Figur im Dialog übernehmen oder verwerfen“, „Dialog der Figur mit Tastatur und Screenreader“; design.md, Entscheidung 1). Prüfbar an `FigureField.test.tsx`: genau ein Knopf zur Figur, kein Teil des Baukastens vor dem Öffnen, Öffnen per Klick, Enter und Leertaste, „Fertig“ übernimmt, „Abbrechen“ und Escape verwerfen, Fokus nach dem Schließen auf der Figur.
- [ ] 1.2 `web/src/components/SeatForm.tsx` stellt die Figur an den Anfang des Formulars über den Spitznamen; Spitzname, Team, Meldung und Knopf bleiben gleich (Spec „Nur die Figur auf Start- und Beitrittsseite“; design.md, Entscheidung 2). Prüfbar an `HomePage.test.tsx` und `JoinPage.test.tsx`: die Figur steht vor dem Feld „Spitzname“, vor dem Öffnen ist kein Radio des Baukastens im Dokument, und der Dialog enthält weder Spitzname noch Team.
- [ ] 1.3 Die Profilseite zeigt dieselbe große Figur an ihrer bisherigen Stelle, und Speichern übernimmt die im Dialog gewählte Figur (design.md, Entscheidung 3). Prüfbar daran, dass `ProfilePage.test.tsx` und die Konto-Tests in `web/e2e/accounts.spec.ts` unverändert bestehen.

## 2. Die im Dialog gewählte Figur wird beim Eröffnen und Beitreten verwendet und ist überall bedienbar

- [ ] 2.1 Eine nach „Fertig“ gewählte Figur geht beim Eröffnen mit `onOpenRoom` und beim Beitreten mit `onJoin` hinaus und wird auf dem Gerät gemerkt; nach „Abbrechen“ geht die vorherige Figur hinaus (Spec „Figur im Dialog übernehmen oder verwerfen“; design.md, Entscheidung 4). Prüfbar an Seitentests von `HomePage` und `JoinPage` und an Browser-Tests in `web/e2e/open-room.spec.ts` und `join-room.spec.ts`, in denen die Lobby auf allen Geräten die geänderte Figur zeigt.
- [ ] 2.2 Start- und Beitrittsseite sind nur mit der Tastatur bedienbar, Axe meldet keine Verstöße, und bei 360 × 640 ist die große Figur ganz zu sehen, ohne waagerechtes Scrollen (Spec „Dialog der Figur mit Tastatur und Screenreader“, „Nur die Figur auf Start- und Beitrittsseite“ – Große Figur auf kleinem Handy, „Figur bauen“ – Baukasten auf kleinem Handy; design.md, Entscheidung 5). Prüfbar an Browser-Tests in `web/e2e/appearance.spec.ts` mit der Hilfe `openFigureDialog`.

## Workflow follow-up

- Die Änderung nach bestandener Prüfung archivieren.
