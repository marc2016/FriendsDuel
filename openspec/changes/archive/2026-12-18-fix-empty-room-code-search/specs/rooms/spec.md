# Spec Delta

## ADDED Requirements

### Requirement: Suche ohne Raum-Code
Das System SHALL bei einer Suche nach einem Raum, deren Raum-Code leer ist oder nur aus Leerzeichen besteht, die Meldung „Bitte gib einen Raum-Code ein.“ zeigen und MUST NOT melden, dass es den Raum nicht gibt. Die Startseite SHALL eine solche Suche nicht an den Server schicken.

#### Scenario: Raum suchen mit leerem Feld
- **GIVEN** ein Besucher ist auf der Startseite, und das Feld „Raum-Code“ ist leer
- **WHEN** er „Raum suchen“ drückt
- **THEN** sieht er am Feld „Bitte gib einen Raum-Code ein.“
- **AND** an den Server geht keine Suche
- **BUT** er sieht nicht „Diesen Raum gibt es nicht. Prüfe den Code oder eröffne selbst einen Raum.“

#### Scenario: Raum suchen mit nur Leerzeichen
- **GIVEN** ein Besucher ist auf der Startseite, und im Feld „Raum-Code“ stehen nur Leerzeichen
- **WHEN** er „Raum suchen“ drückt
- **THEN** sieht er am Feld „Bitte gib einen Raum-Code ein.“
- **AND** an den Server geht keine Suche

#### Scenario: Leere Suche nach einem unbekannten Code
- **GIVEN** ein Besucher hat einen Code gesucht, zu dem es keinen Raum gibt, und sieht „Diesen Raum gibt es nicht. …“
- **WHEN** er das Feld leert und „Raum suchen“ drückt
- **THEN** sieht er nur noch „Bitte gib einen Raum-Code ein.“

#### Scenario: Danach mit Code suchen
- **GIVEN** ein Besucher sieht „Bitte gib einen Raum-Code ein.“, und ein Raum mit dem Code „K7PQM“ besteht
- **WHEN** er „K7PQM“ eingibt und „Raum suchen“ drückt
- **THEN** gelangt er zur Beitrittsseite dieses Raums

#### Scenario: Server erhält eine Suche ohne Code
- **GIVEN** ein Client schickt dem Server eine Suche nach einem Raum ohne Code oder mit einem Code nur aus Leerzeichen
- **WHEN** der Server die Suche beantwortet
- **THEN** lehnt er sie mit „Bitte gib einen Raum-Code ein.“ ab
- **BUT** nicht mit „Diesen Raum gibt es nicht. Prüfe den Code oder eröffne selbst einen Raum.“
