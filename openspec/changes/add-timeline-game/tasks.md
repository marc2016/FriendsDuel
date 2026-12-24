# Tasks

## 1. Karten

- [x] 1.1 600 Karten in acht Paketen (`inhaltspakete/`), Jahre gegen die genannten Artikel geprüft, Inhaltsregeln beachtet.
- [x] 1.2 Migrationen, Katalog, Regeln und Austeilen mit Abstand. Prüfbar an `PostgresTimelineCatalogTest`, `TimelineCardRulesTest` und `TimelineDealerTest`.

## 2. Eine Runde

- [x] 2.1 Einordnen, Klauen, Wertung und Weggehen. Prüfbar an `TimelineRoundTypeTest`.
- [x] 2.2 Geheimhaltung und Neustart des Servers. Prüfbar an `TimelineAcceptanceTest`.
- [x] 2.3 Bots nach Regeln und denkende Bots. Prüfbar an `TimelineBotTest`.
- [x] 2.4 Fernseher, Rechner und Handy zeigen jede Phase. Prüfbar an `timeline.test.tsx` und am Browser-Test `timeline.spec.ts`.

## 3. Vorstellung

- [x] 3.1 Cover, Icon, Kurzbeschreibung, Beispiel, Einstellungen und Kartenbilder.
- [ ] 3.2 Stufe „Mittel“, sobald #80 auf `main` ist.

## 4. Testspiel

- [ ] 4.1 Testspiel mit mindestens vier Spielern für Zeiten, Punkte und Schwierigkeit der Karten.

## Workflow follow-up

- Vor dem Mergen die Migrationen über die höchste Nummer auf `main` setzen.
- Die Änderung nach bestandener Prüfung archivieren.
