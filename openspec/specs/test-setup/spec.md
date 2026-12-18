# test-setup Specification

## Purpose

Der Testaufbau legt fest, in welcher Umgebung die automatischen Tests von FriendsDuel laufen, damit ein Testlauf weder die Daten der lokalen Entwicklung verändert noch von Rückständen früherer Läufe abhängt.

## Requirements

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

### Requirement: Prüfungen nach dem Start einer Runde warten das Startband ab
Ein Browser-Test, der nach dem Start einer Runde Kontrast, Überlappung, Bewegung oder Lage von Inhalten auf einem Gerät prüft, SHALL vorher warten, bis das Startband dieser Runde auf jedem Gerät, das er danach prüft, erschienen und wieder verschwunden ist. Dass gerade kein Startband zu sehen ist, SHALL dafür nicht genügen. Das Warten SHALL für alle beteiligten Geräte gleichzeitig laufen.

#### Scenario: Startband erscheint verspätet
- **GIVEN** ein Abend mit zwei Runden, der Fernseher und zwei Handys sind im Raum
- **AND** die Nachricht über den Start der zweiten Runde erreicht den Fernseher erst nach den Handys
- **WHEN** der Test „Nächste Runde starten“ drückt und danach den Kontrast prüft
- **THEN** prüft er erst, nachdem das Band „RUNDE 2 von 2“ auf dem Fernseher und beiden Handys erschienen und wieder verschwunden ist
- **AND** die Kontrastprüfung meldet keinen Fehler für das Startband

#### Scenario: Startband erscheint nicht
- **GIVEN** ein Abend wurde gestartet
- **WHEN** auf einem geprüften Gerät innerhalb von 10 Sekunden kein Startband der ersten Runde erscheint
- **THEN** schlägt der Test mit der Angabe fehl, dass das Startband auf diesem Gerät nicht erschienen ist
- **BUT** er prüft dort keinen Kontrast

#### Scenario: Startband einer anderen Runde
- **GIVEN** ein Test wartet auf das Startband der zweiten Runde
- **WHEN** auf einem Gerät noch das Startband der ersten Runde steht
- **THEN** gilt das nicht als Startband der zweiten Runde
- **AND** der Test wartet weiter auf „RUNDE 2 von 2“

#### Scenario: Wiederholte Läufe
- **GIVEN** der Test „Kontrast in jeder Phase“ für jeden Look
- **WHEN** er 20-mal hintereinander läuft
- **THEN** schlägt er kein einziges Mal wegen des Startbands fehl

### Requirement: Kontrastprüfung meldet ein sichtbares Startband
Steht während einer Kontrastprüfung ein Startband auf der Seite, SHALL die Prüfung mit der Meldung fehlschlagen, dass das Startband noch sichtbar ist, statt einen Kontrastfehler für den Text des Bands zu melden.

#### Scenario: Kontrastprüfung während des Startbands
- **GIVEN** auf einem Handy steht gerade das Startband „RUNDE 1 von 1“
- **WHEN** der Test dort den Kontrast prüft
- **THEN** schlägt die Prüfung mit der Meldung fehl, dass das Startband noch sichtbar ist
- **BUT** sie meldet keinen Kontrastfehler für „RUNDE 1 von 1“

#### Scenario: Kontrastprüfung ohne Startband
- **GIVEN** das Startband ist erschienen und wieder verschwunden
- **WHEN** der Test den Kontrast prüft
- **THEN** prüft axe die Seite wie bisher

### Requirement: Prüfungen nach einer gefundenen Antwort warten das Umdrehen des Platzes ab
Ein Browser-Test, der nach einer gefundenen oder vom Raum-Admin anerkannten Antwort auf dem Umfragebrett Kontrast, Überlappung oder Bewegung auf dem Fernseher prüft, SHALL vorher warten, bis sich der Platz dieser Antwort auf dem Fernseher umgedreht hat und das Umdrehen beendet ist. Dass das Ergebnis schon angezeigt wird oder gerade keine Animation läuft, SHALL dafür nicht genügen. Auf einem Fernseher ohne Animationen SHALL der Test nicht auf das Umdrehen warten.

#### Scenario: Umdrehen beginnt nach dem Ergebnis
- **GIVEN** ein Umfragebrett in Comic-Pop auf dem Fernseher und zwei Handys
- **AND** der Raum-Admin erkennt eine Antwort als Platz 1 an
- **AND** der Fernseher zeigt „vom Raum-Admin anerkannt: Platz 1“, bevor Platz 1 sich umzudrehen beginnt
- **WHEN** der Test danach den Kontrast prüft
- **THEN** prüft er erst, nachdem sich Platz 1 auf dem Fernseher umgedreht hat und auch die Punkte eingeblendet sind
- **AND** axe misst die Platznummer „1“ mit mindestens 4,5 zu 1

#### Scenario: Platz dreht sich nicht um
- **GIVEN** auf dem Fernseher steht ein Umfragebrett
- **WHEN** sich Platz 1 innerhalb von 10 Sekunden nicht umdreht
- **THEN** schlägt der Test mit der Angabe fehl, dass sich Platz 1 auf dem Fernseher nicht umgedreht hat
- **BUT** er prüft dort keinen Kontrast

#### Scenario: Fernseher ohne Animationen
- **GIVEN** der Fernseher hat Animationen abgeschaltet
- **WHEN** der Test nach einer anerkannten Antwort auf das Umdrehen von Platz 1 wartet
- **THEN** wartet er nicht, weil sich dort nichts umdreht

#### Scenario: Wiederholte Läufe nach einer anerkannten Antwort
- **GIVEN** der Test „Kontrast in jeder Phase“ für Comic-Pop
- **WHEN** er 10-mal hintereinander läuft
- **THEN** schlägt er kein einziges Mal wegen eines Platzes fehl, der sich gerade umdreht
