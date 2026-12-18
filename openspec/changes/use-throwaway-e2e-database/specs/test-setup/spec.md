# Spec Delta

## Purpose

Der Testaufbau legt fest, in welcher Umgebung die automatischen Tests von FriendsDuel laufen, damit ein Testlauf weder die Daten der lokalen Entwicklung verändert noch von Rückständen früherer Läufe abhängt.

## ADDED Requirements

### Requirement: Browser-Tests nutzen nie die Entwicklungsdatenbank
Jeder Server, den die Browser-Tests (`npm run e2e`) starten, SHALL mit einer eigenen Testdatenbank verbunden sein und nie mit der Datenbank der lokalen Entwicklung (die Datenbank, die `./mvnw spring-boot:run` nutzt). Das SHALL auch gelten, wenn beim Aufruf von außen eine Datenbank vorgegeben ist. Ein Lauf der Browser-Tests SHALL an der Entwicklungsdatenbank nichts ändern, weder Konten noch Räume, Abende, Plätze oder Einstellungen.

#### Scenario: Entwicklungsdatenbank nach einem Testlauf
- **GIVEN** die Entwicklungsdatenbank enthält 2 Konten und 3 Räume
- **WHEN** `npm run e2e` vollständig durchläuft
- **THEN** enthält die Entwicklungsdatenbank weiterhin genau diese 2 Konten und 3 Räume
- **AND** die Bestenliste der lokalen Entwicklung zeigt keine Testkonten (`e2e_…`)

#### Scenario: Von außen vorgegebene Datenbank
- **GIVEN** beim Aufruf von `npm run e2e` ist über die Umgebung eine Datenbank vorgegeben
- **WHEN** die Browser-Tests ihre Server starten
- **THEN** ist jeder dieser Server mit seiner Testdatenbank verbunden
- **BUT** nicht mit der vorgegebenen Datenbank

#### Scenario: Entwicklungsserver läuft schon
- **GIVEN** der Entwicklungsserver läuft mit seiner Datenbank
- **WHEN** jemand `npm run e2e` startet
- **THEN** bricht der Lauf ab, weil Port 8080 belegt ist
- **AND** die Entwicklungsdatenbank läuft weiter und ist unverändert

### Requirement: Eigene Testdatenbank je Serverpaar
Jedes Paar aus Server und Oberfläche der Browser-Tests SHALL eine eigene Testdatenbank haben. Was Tests über das eine Paar speichern (etwa Einstellungen im Admin-Bereich), SHALL das andere Paar nicht sehen.

#### Scenario: Einstellung im Plakat-Paar
- **GIVEN** beide Paare der Browser-Tests laufen
- **WHEN** ein Test im Admin-Bereich des Plakat-Paars einen TMDB-Schlüssel speichert
- **THEN** zeigt der Admin-Bereich des ersten Paars keinen TMDB-Schlüssel
- **AND** „Filmplakate“ steht im ersten Paar nicht zur Auswahl

### Requirement: Jeder Lauf beginnt leer und hinterlässt nichts
Jede Testdatenbank SHALL zu Beginn jedes Laufs der Browser-Tests leer angelegt werden, mit Schema und Startbestand wie bei einem ersten Start des Servers. Daten, die ein Lauf schreibt, SHALL ein späterer Lauf nicht mehr vorfinden, auch wenn der frühere Lauf abgebrochen wurde. Nach einem Lauf SHALL keine Testdatenbank Daten auf der Platte des Rechners zurücklassen.

#### Scenario: Konto aus einem früheren Lauf
- **GIVEN** ein Lauf der Browser-Tests hat das Konto „e2e_abc123“ angelegt und ist beendet
- **WHEN** ein neuer Lauf beginnt
- **THEN** gibt es in keiner Testdatenbank ein Konto „e2e_abc123“
- **AND** der Admin-Bereich listet keine Räume aus dem früheren Lauf

#### Scenario: Abgebrochener Lauf
- **GIVEN** ein Lauf der Browser-Tests wurde mitten im Lauf abgebrochen, und seine Testdatenbanken laufen noch
- **WHEN** ein neuer Lauf beginnt
- **THEN** beginnt jede Testdatenbank leer
- **AND** der Fragenkatalog enthält den Startbestand

#### Scenario: Keine Rückstände nach dem Lauf
- **GIVEN** auf dem Rechner gibt es keine Daten der Testdatenbanken
- **WHEN** `npm run e2e` vollständig durchläuft
- **THEN** gibt es danach keine gespeicherten Daten der Testdatenbanken auf dem Rechner
- **BUT** ein angehaltener, leerer Container je Testdatenbank darf zurückbleiben

### Requirement: Testaufbau ist beschrieben
Das README SHALL zu `npm run e2e` nennen, dass jedes Paar eine eigene Testdatenbank hat, die zu Beginn jedes Laufs leer ist und keine Daten behält, und dass die Entwicklungsdatenbank unberührt bleibt. Es SHALL nennen, wie man Testdaten früherer Läufe aus der Entwicklungsdatenbank entfernt.

#### Scenario: Entwickler mit alten Testdaten
- **GIVEN** die Entwicklungsdatenbank eines Entwicklers enthält Testkonten aus Läufen vor dieser Änderung
- **WHEN** er im README unter „Lokal starten“ nachliest
- **THEN** findet er den Befehl, mit dem er die Entwicklungsdatenbank leert
