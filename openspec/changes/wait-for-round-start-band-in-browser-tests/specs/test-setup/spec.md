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
