# Spec Delta

## Purpose

Der Testaufbau legt fest, in welcher Umgebung und zu welchen Zeitpunkten die automatischen Tests von FriendsDuel prüfen, damit ihr Ergebnis nicht vom Zufall der Zeitabläufe oder von Rückständen früherer Läufe abhängt.

## ADDED Requirements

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
Ein Browser-Test, der nach einer gefundenen oder vom Raum-Admin anerkannten Antwort auf dem Umfragebrett Kontrast, Überlappung oder Bewegung auf dem Fernseher prüft, SHALL vorher warten, bis sich der Platz dieser Antwort auf dem Fernseher umgedreht hat und das Umdrehen beendet ist. Dass das Ergebnis schon angezeigt wird oder gerade keine Animation läuft, SHALL dafür nicht genügen, denn die Show-Nachricht zum Aufdecken kommt nach dem Zustand mit dem Ergebnis. Auf einem Fernseher ohne Animationen SHALL der Test nicht auf das Umdrehen warten.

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
