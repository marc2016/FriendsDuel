# Proposal

Issue: #276

## Why

Den Spielen fehlt eines, bei dem man sich ohne Wissen und ohne Tempo in die anderen hineinversetzt. Bei „Gleiche Welle“ zählt nur, wie gut ein Team einander kennt, und über jeden Hinweis lässt sich reden.

## What Changes

- **Neuer Rundentyp „Gleiche Welle“:** Einer sieht ein Ziel auf einer Skala zwischen zwei Gegensätzen und gibt einen Hinweis. Sein Team stellt die Zeiger ein, gewertet wird ihre Mitte.
- **Das andere Team tippt mit,** ob das Ziel weiter links oder rechts liegt, und holt damit einen Punkt.
- **310 Skalen in 5 Paketen:** Essen, Alltag, Popkultur, Gefühle und Quatsch, jede mit fünf Beispielhinweisen für Bots.
- **Zu zweit oder mit einem Einzelnen im Team** spielen alle gemeinsam, beide Teams bekommen dieselben Punkte.
- **Bots** geben Hinweise, stellen Zeiger und tippen; KI-Bots fragen dafür das Sprachmodell.

Nicht Teil dieser Änderung: eigene Skalen der Spieler, ein Editor für den Katalog.

## Capabilities

### New Capabilities

- `same-wavelength-round`: der Rundentyp mit Einstellungen, Ablauf, Wertung, Bots und Sichten.
- `wavelength-catalog`: der Katalog der Skalen mit Paketen, Regeln und Auswahl.

### Modified Capabilities

Keine.

## Impact

- **Server:** neue Pakete `de.friendsduel.round.samewavelength` und `de.friendsduel.wavelength`.
- **Datenbank:** drei neue Tabellen und der Startbestand, zwei Flyway-Migrationen.
- **Oberfläche:** Bausteine unter `web/src/rounds/sameWavelength`.
- **Vertrag der Rundentypen:** keine Änderung.
