# Tasks

## 1. Ein Lauf von `npm run e2e` lässt die Entwicklungsdatenbank unberührt

- [x] 1.1 Der erste Server der Browser-Tests startet seine Datenbank aus einer eigenen Compose-Datei `web/e2e/compose.db.yaml` (Projekt `friendsduel-e2e-db`) mit eingeschaltetem Docker Compose, wie der Plakat-Server, auch bei von außen vorgegebener Datenbank (Spec „Browser-Tests nutzen nie die Entwicklungsdatenbank“, „Eigene Testdatenbank je Serverpaar“; design.md, Entscheidung 1). Prüfbar daran, dass nach einem Lauf die Zahl der Konten und Räume in `friendsduel-dev-db-1` unverändert ist und ein im Plakat-Paar gespeicherter TMDB-Schlüssel im ersten Paar fehlt.
- [x] 1.2 Ein Test der Konfiguration sichert, dass jeder Spring-Server in `playwright.config.ts` eine eigene Compose-Datei unter `web/e2e/` mit Projektnamen `friendsduel-e2e-…` nutzt und keiner auf `server/compose.yaml` zeigt (design.md, Entscheidung 3). Prüfbar daran, dass der Test fehlschlägt, wenn man die Angaben am ersten Server entfernt, und mit ihnen besteht.

## 2. Jeder Lauf beginnt mit leeren Testdatenbanken und hinterlässt keine Daten

- [x] 2.1 Beide e2e-Compose-Dateien legen das Datenverzeichnis von Postgres im Speicher an, und jeder e2e-Server entfernt vor seinem Start den Container seines Projekts, sodass auch nach einem abgebrochenen Lauf jede Testdatenbank leer mit Startbestand beginnt (Spec „Jeder Lauf beginnt leer und hinterlässt nichts“; design.md, Entscheidung 2). Prüfbar daran, dass ein Konto aus einem Lauf im nächsten fehlt, auch wenn der erste mit Strg+C abgebrochen wurde, und dass `docker volume ls` nach dem Lauf kein neues Volume zeigt.
- [x] 2.2 Der Test der Konfiguration aus 1.2 prüft auch das Datenverzeichnis im Speicher und das Entfernen vor dem Start (design.md, Entscheidung 3). Prüfbar wie 1.2.
- [x] 2.3 Alle bestehenden Browser-Tests laufen gegen die leeren Testdatenbanken grün, lokal und im Workflow `build.yml` (design.md, Entscheidung 4). Prüfbar am grünen Schritt „Browser tests“ des PR.

## 3. Das README beschreibt die Testdatenbanken

- [x] 3.1 Die Zeile zu `npm run e2e` nennt beide Testdatenbanken mit ihren Compose-Projekten, dass sie zu Beginn jedes Laufs leer sind und nichts behalten und dass die Entwicklungsdatenbank unberührt bleibt; „Lokal starten“ nennt, wie man alte Testdaten aus der Entwicklungsdatenbank entfernt (Spec „Testaufbau ist beschrieben“; design.md, Entscheidung 5). Prüfbar am README im PR.

## Workflow follow-up

- Die Änderung nach bestandener Prüfung archivieren.
