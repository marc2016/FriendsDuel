# Spec Delta

## MODIFIED Requirements

### Requirement: Raum-Code und Einladungslink
Das System SHALL jedem Raum einen eindeutigen, kurzen Code geben, der sich gut abtippen lässt, und einen Einladungslink, der diesen Code enthält. Code und Link SHALL für alle Teilnehmer des Raums sichtbar sein. Der Code SHALL unabhängig von Groß- und Kleinschreibung gelten. Solange der Raum eines geöffneten Einladungslinks gesucht wird, SHALL das Gerät einen Wartezustand mit dem Code und ohne Eingabefelder zeigen und MUST NOT die Startseite zeigen.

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
