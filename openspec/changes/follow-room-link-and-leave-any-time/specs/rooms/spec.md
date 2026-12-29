# Spec Delta

## MODIFIED Requirements

### Requirement: Raum-Code und Einladungslink
Das System SHALL jedem Raum einen eindeutigen, kurzen Code geben, der sich gut abtippen lässt, und einen Einladungslink, der diesen Code enthält. Code und Link SHALL für alle Teilnehmer des Raums sichtbar sein. Der Code SHALL unabhängig von Groß- und Kleinschreibung gelten. Solange der Raum eines geöffneten Einladungslinks gesucht wird, SHALL das Gerät einen Wartezustand mit dem Code und ohne Eingabefelder zeigen und MUST NOT die Startseite zeigen. Ein Einladungslink SHALL immer in den Raum führen, den er nennt, auch wenn das Gerät einen Platz in einem anderen Raum hat.

#### Scenario: Beitritt über den Link
- **GIVEN** ein Raum besteht
- **WHEN** jemand den Einladungslink dieses Raums öffnet
- **THEN** sieht er die Beitrittsseite genau dieses Raums, ohne den Code eintippen zu müssen

#### Scenario: Wartezustand statt Startseite beim Einladungslink
- **GIVEN** ein Raum mit dem Code „K7PQM“ besteht
- **AND** die Antwort des Servers auf die Suche nach dem Raum ist noch unterwegs
- **WHEN** jemand den Einladungslink `/r/K7PQM` öffnet
- **THEN** sieht er „Verbinde mit Raum K7PQM …“ ohne Eingabefelder
- **AND** zu keinem Zeitpunkt erscheinen „Mit Code beitreten“, „Raum eröffnen“ oder das Feld „Spitzname“ der Startseite
- **AND** sobald der Server den Raum bestätigt, erscheint die Beitrittsseite des Raums mit leerem Spitznamen oder dem gespeicherten Spitznamen des angemeldeten Kontos

#### Scenario: Sofort getippter Spitzname geht nicht verloren
- **GIVEN** jemand hat den Einladungslink eines bestehenden Raums auf einem Handy mit langsamer Verbindung geöffnet
- **WHEN** er zu tippen beginnt, sobald etwas zu sehen ist, „Marc“ als Spitzname eingibt, ein Team wählt und beitritt
- **THEN** ist er als „Marc“ Spieler in diesem Raum
- **BUT** er erhält nicht die Meldung „Der Spitzname muss 2 bis 20 Zeichen lang sein.“

#### Scenario: Getippter Spitzname übersteht eine kurz abgerissene Verbindung
- **GIVEN** jemand ist über den Einladungslink auf der Beitrittsseite und hat „Marc“ als Spitznamen getippt
- **WHEN** die Verbindung abreißt und sich von selbst wieder aufbaut
- **THEN** bleibt die Beitrittsseite mit „Marc“ stehen
- **BUT** der Wartezustand erscheint nicht erneut

#### Scenario: Beitritt über den Code
- **GIVEN** ein Raum besteht
- **WHEN** jemand auf der Startseite den Code dieses Raums eingibt
- **THEN** gelangt er zur Beitrittsseite dieses Raums

#### Scenario: Code in anderer Schreibweise
- **GIVEN** ein Raum besteht, dessen Code Großbuchstaben enthält
- **WHEN** jemand denselben Code in Kleinbuchstaben eingibt
- **THEN** gelangt er zur Beitrittsseite dieses Raums

#### Scenario: Unbekannter Code
- **GIVEN** es gibt keinen Raum mit einem bestimmten Code
- **WHEN** jemand diesen Code eingibt oder einen Link mit diesem Code öffnet
- **THEN** erhält er eine verständliche Meldung, dass der Raum nicht existiert
- **AND** er kann einen anderen Code eingeben oder selbst einen Raum eröffnen

#### Scenario: Startseite nach unbekanntem Einladungslink bleibt stehen
- **GIVEN** jemand hat einen Einladungslink zu einem Code geöffnet, zu dem es keinen Raum gibt, und sieht die Startseite mit der Meldung, dass es den Raum nicht gibt
- **WHEN** er auf der Startseite zu tippen beginnt und die Verbindung kurz abreißt und sich wieder aufbaut
- **THEN** bleibt die Startseite mit seiner Eingabe stehen
- **AND** die Adresse ist die der Startseite, nicht mehr die des Einladungslinks

#### Scenario: Einladungslink auf einem Gerät mit eigenem Platz
- **GIVEN** ein Spieler sitzt in einem Raum
- **WHEN** er auf demselben Gerät den Einladungslink dieses Raums öffnet
- **THEN** sitzt er ohne erneute Eingabe wieder auf seinem Platz
- **BUT** weder Startseite noch Beitrittsseite erscheinen dazwischen

#### Scenario: Einladungslink eines anderen Raums
- **GIVEN** ein Spieler sitzt mit seinem Handy in einem schnellen Spiel
- **WHEN** er mit demselben Handy den Einladungslink eines anderen Raums öffnet, in dem er keinen Platz hat
- **THEN** sieht er die Beitrittsseite des anderen Raums
- **AND** sein Platz im schnellen Spiel bleibt, und dessen Einladungslink führt ihn dorthin zurück

#### Scenario: Zwei Räume in zwei Tabs
- **GIVEN** ein Browser zeigt in einem Tab den einen und in einem zweiten Tab einen anderen Raum
- **WHEN** die Verbindung des ersten Tabs abreißt und sich wieder aufbaut
- **THEN** zeigt er weiter seinen eigenen Raum

### Requirement: Raum verlassen
Das System SHALL jedem Spieler, auch dem Raum-Admin, in jeder Phase erlauben, den Raum zu verlassen. Sein Platz wird dabei frei. Außerhalb der Lobby SHALL das System vorher nachfragen, und der Abend SHALL danach so weitergehen, als hätte der Raum-Admin den Spieler entfernt. Am Handy SHALL „Raum verlassen“ in der Lobby ohne Öffnen eines Menüs sichtbar sein. Wer das Spiel nur schließt, gilt als getrennt und behält seinen Platz.

#### Scenario: Spieler verlässt die Lobby
- **GIVEN** ein Spieler sitzt in einem Raum, der in der Lobby ist
- **WHEN** er den Raum verlässt
- **THEN** verschwindet er für alle aus dem Raum
- **AND** sein Spitzname ist wieder frei

#### Scenario: Spiel schließen während des Abends
- **GIVEN** in einem Raum läuft ein Abend
- **WHEN** ein Spieler das Spiel auf seinem Gerät schließt
- **THEN** sehen ihn die anderen als abwesend
- **AND** sein Platz, sein Team und seine Stelle in der Reihenfolge bleiben erhalten

#### Scenario: Spieler verlässt eine laufende Runde
- **GIVEN** in einem Raum läuft eine Runde
- **WHEN** ein Spieler „Raum verlassen“ wählt und die Rückfrage bestätigt
- **THEN** landet er außerhalb des Raums und sein Platz ist frei
- **AND** die anderen spielen weiter

#### Scenario: Raum-Admin verlässt eine laufende Runde
- **GIVEN** in einem Raum läuft eine Runde, und ein weiterer Spieler ist verbunden
- **WHEN** der Raum-Admin den Raum verlässt
- **THEN** geht die Rolle sofort an den verbundenen Spieler, der am längsten im Raum ist

### Requirement: Übergang der Raum-Admin-Rolle
Das System SHALL die Rolle Raum-Admin an den verbundenen Spieler weitergeben, der am längsten im Raum ist, sobald der bisherige Raum-Admin den Raum verlässt oder 2 Minuten ununterbrochen getrennt ist. Ist dann kein anderer Spieler verbunden, geht die Rolle an den ersten Spieler, der sich danach verbindet oder beitritt. Es MUST zu jeder Zeit höchstens einen Raum-Admin je Raum geben.

#### Scenario: Raum-Admin bleibt kurz weg
- **GIVEN** der Raum-Admin hat die Verbindung verloren
- **WHEN** er innerhalb von 2 Minuten zurückkehrt
- **THEN** behält er die Rolle

#### Scenario: Raum-Admin bleibt lange weg
- **GIVEN** der Raum-Admin ist getrennt und mindestens ein anderer Spieler ist verbunden
- **WHEN** der Raum-Admin 2 Minuten ununterbrochen getrennt war
- **THEN** geht die Rolle an den verbundenen Spieler, der am längsten im Raum ist
- **AND** alle Teilnehmer sehen, wer jetzt Raum-Admin ist

#### Scenario: Raum-Admin verlässt die Lobby
- **GIVEN** ein Raum in der Lobby mit einem Raum-Admin und einem weiteren verbundenen Spieler
- **WHEN** der Raum-Admin den Raum verlässt
- **THEN** geht die Rolle sofort an den verbundenen Spieler, der am längsten im Raum ist

#### Scenario: Niemand sonst ist verbunden
- **GIVEN** der Raum-Admin ist seit mehr als 2 Minuten getrennt und kein anderer Spieler ist verbunden
- **WHEN** ein anderer Spieler sich verbindet oder dem Raum beitritt
- **THEN** erhält dieser Spieler die Rolle Raum-Admin

#### Scenario: Raum-Admin kehrt als Erster zurück
- **GIVEN** der Raum-Admin ist seit mehr als 2 Minuten getrennt und kein anderer Spieler war seither verbunden
- **WHEN** der Raum-Admin sich wieder verbindet
- **THEN** behält er die Rolle

#### Scenario: Raum-Admin verlässt die Lobby als Einziger
- **GIVEN** ein Raum in der Lobby, in dem der Raum-Admin der einzige Spieler ist
- **WHEN** er den Raum verlässt
- **THEN** hat der Raum keinen Raum-Admin
- **AND** der nächste Spieler, der beitritt, erhält die Rolle

#### Scenario: Früherer Raum-Admin kehrt später zurück
- **GIVEN** die Rolle Raum-Admin ist wegen langer Abwesenheit an einen anderen Spieler übergegangen
- **WHEN** der frühere Raum-Admin zurückkehrt
- **THEN** sitzt er wieder auf seinem Platz als gewöhnlicher Spieler
- **BUT** die Rolle Raum-Admin bleibt beim neuen Inhaber
