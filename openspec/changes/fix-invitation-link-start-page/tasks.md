# Tasks

## 1. Ein Einladungslink zeigt bis zur Antwort des Servers „Verbinde mit Raum …“ und dann die Beitrittsseite, nie die Startseite

- [ ] 1.1 `useRoomConnection` führt `invitationPending` für Einladungsadressen und beendet es bei `roomFound`, `roomView` oder der Ablehnung der Suche; `App.tsx` zeigt solange den Wartezustand (Spec „Raum-Code und Einladungslink“ – „Wartezustand statt Startseite beim Einladungslink“, „Beitritt über den Link“; design.md, Entscheidungen 1 und 2). Prüfbar an Komponententests von `App`: vor dem Öffnen der Verbindung und vor `roomFound` steht „Verbinde mit Raum K7PQM …“ ohne Feld „Spitzname“ und ohne „Raum eröffnen“, danach die Beitrittsseite.
- [ ] 1.2 Sitzt das Gerät schon in einem Raum, folgt auf den Wartezustand direkt der Raum (Spec – „Einladungslink auf einem Gerät mit eigenem Platz“). Prüfbar an einem Komponententest, der `returnToSeat` mit `roomView` beantwortet und dabei nie die Startseite rendert.
- [ ] 1.3 Ein Browser-Test öffnet den Einladungslink eines frisch eröffneten Raums, beobachtet mit einem vor dem Laden eingesetzten `MutationObserver`, dass „Raum eröffnen“ nie erscheint, tippt den Spitznamen sofort und tritt erfolgreich bei (Spec – „Sofort getippter Spitzname geht nicht verloren“; design.md, Entscheidung 4). Prüfbar daran, dass der Test in `web/e2e/join-room.spec.ts` in zehn Wiederholungen besteht.

## 2. Ein unbekannter Einladungslink endet auf der Startseite mit Meldung, und Getipptes bleibt auch nach einem Verbindungsabriss stehen

- [ ] 2.1 Die Ablehnung der Suche beendet den Wartezustand, zeigt die Startseite mit „Diesen Raum gibt es nicht. …“ und setzt die Adresse auf `/` (Spec – „Unbekannter Code“, „Startseite nach unbekanntem Einladungslink bleibt stehen“; design.md, Entscheidungen 1 und 3). Prüfbar an Komponententests: nach `rejected` stehen Meldung und Startseite, `window.location.pathname` ist `/`, und nach Abriss und neuer Verbindung wird kein `findRoom` geschickt und eine getippte Eingabe bleibt.
- [ ] 2.2 Auf der Beitrittsseite übersteht ein getippter Spitzname eine neue Verbindung, ohne dass der Wartezustand wieder erscheint (Spec – „Getippter Spitzname übersteht eine kurz abgerissene Verbindung“; design.md, Entscheidung 3). Prüfbar an einem Komponententest, der „Marc“ tippt, die Verbindung schließt, neu öffnet, erneut `roomFound` schickt und „Marc“ im Feld findet.

## Workflow follow-up

- Die Änderung nach bestandener Prüfung archivieren.
