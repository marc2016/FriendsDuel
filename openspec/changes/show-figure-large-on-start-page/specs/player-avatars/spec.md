# Spec Delta

## MODIFIED Requirements

### Requirement: Figur bauen
Das System SHALL beim Eröffnen eines Raums und beim Beitritt die Figur als Knopf „Figur bearbeiten“ zeigen, der einen Dialog „Figur“ mit dem Baukasten öffnet. Eine Vorschau im Dialog SHALL jede Wahl sofort zeigen. Der Baukasten SHALL diese Teile anbieten: vier Stufen der Figur (schmal, mittel, kräftig, rund), Hautfarben realistisch und als Fantasiefarben, etwa 12 Frisuren und Kopfbedeckungen mit Haarfarbe, etwa 6 Oberteile mit Farbe sowie die Extras Brille, Sonnenbrille, Bart und Sommersprossen.

#### Scenario: Figur beim Eröffnen bauen
- **GIVEN** ein Besucher ist auf der Startseite
- **WHEN** er die große Figur antippt
- **THEN** öffnet sich der Dialog „Figur“ mit dem Baukasten und einer Vorschau

#### Scenario: Figur beim Beitritt bauen
- **GIVEN** ein Besucher hat auf der Beitrittsseite eines Raums den Dialog „Figur“ geöffnet
- **WHEN** er eine Frisur, eine Haarfarbe und ein Oberteil wählt
- **THEN** zeigt die Vorschau sofort die Figur mit dieser Frisur, dieser Haarfarbe und diesem Oberteil

#### Scenario: Stufe der Figur
- **GIVEN** die Vorschau zeigt eine Figur in der Stufe „schmal“
- **WHEN** der Besucher die Stufe „rund“ wählt
- **THEN** zeigt die Vorschau einen breiteren Körper
- **AND** Oberteil und Arme sind mit dem Körper breiter geworden

#### Scenario: Extras kombinieren
- **GIVEN** der Besucher hat die Extras Brille und Bart gewählt
- **WHEN** er zusätzlich die Sonnenbrille wählt
- **THEN** trägt die Figur Sonnenbrille und Bart
- **BUT** keine Brille mehr

#### Scenario: Baukasten auf kleinem Handy
- **GIVEN** ein Handy mit 360 × 640 Bildpunkten
- **WHEN** der Besucher auf der Beitrittsseite den Dialog mit dem Baukasten öffnet
- **THEN** sind alle Teile des Baukastens erreichbar, ohne dass die Seite waagerecht scrollt

## ADDED Requirements

### Requirement: Nur die Figur auf Start- und Beitrittsseite
Das System SHALL auf der Startseite im Formular „Raum eröffnen“ und auf der Beitrittsseite im Formular „Beitreten“ die Figur groß und als erstes Element zeigen, über dem Spitznamen und mindestens 128 Bildpunkte breit, mit einem sichtbaren Bearbeiten-Zeichen an der Figur. Neben der Figur SHALL kein Teil des Baukastens, kein Auswahlfeld und kein weiterer Knopf zur Figur stehen. Spitzname und Team SHALL auf der Seite bleiben und nicht in den Dialog „Figur“ wandern.

#### Scenario: Startseite zeigt nur die Figur
- **GIVEN** ein Besucher öffnet die Startseite
- **WHEN** er das Formular „Raum eröffnen“ ansieht
- **THEN** steht seine Figur groß über dem Spitznamen
- **AND** die Figur ist ein Knopf „Figur bearbeiten“ mit einem Bearbeiten-Zeichen
- **BUT** kein Teil des Baukastens, kein Auswahlfeld der Figur und kein weiterer Knopf zur Figur ist zu sehen

#### Scenario: Beitrittsseite sieht gleich aus
- **GIVEN** ein Besucher öffnet die Beitrittsseite eines Raums
- **WHEN** er das Formular „Beitreten“ ansieht
- **THEN** steht seine Figur groß über dem Spitznamen als Knopf „Figur bearbeiten“, wie auf der Startseite
- **BUT** kein Teil des Baukastens ist zu sehen

#### Scenario: Spitzname und Team bleiben auf der Seite
- **GIVEN** ein Besucher ist auf der Startseite
- **WHEN** er die Figur antippt und der Dialog „Figur“ offen ist
- **THEN** enthält der Dialog nur den Baukasten mit Vorschau, „Abbrechen“ und „Fertig“
- **BUT** Spitzname und Team stehen nicht im Dialog, sondern weiter im Formular der Seite

#### Scenario: Große Figur auf kleinem Handy
- **GIVEN** ein Handy mit 360 × 640 Bildpunkten
- **WHEN** der Besucher die Startseite oder die Beitrittsseite öffnet
- **THEN** ist die große Figur vollständig zu sehen
- **AND** die Seite scrollt nicht waagerecht

### Requirement: Figur im Dialog übernehmen oder verwerfen
Das System SHALL mit „Fertig“ den Dialog „Figur“ schließen und die Wahl übernehmen, sodass die große Figur sie sofort zeigt und der Raum mit ihr eröffnet oder betreten wird. „Abbrechen“ und Escape SHALL den Dialog schließen und die Figur wiederherstellen, mit der er geöffnet wurde.

#### Scenario: Fertig übernimmt die Figur und sie wird verwendet
- **GIVEN** ein Besucher hat auf der Startseite im Dialog „Figur“ eine Krone gewählt
- **WHEN** er „Fertig“ drückt
- **THEN** schließt sich der Dialog
- **AND** die große Figur auf der Startseite trägt die Krone
- **AND** wenn er danach mit Spitzname und Team den Raum eröffnet, sitzt er mit der Figur mit Krone in der Lobby

#### Scenario: Geänderte Figur beim Beitritt verwendet
- **GIVEN** ein Besucher hat auf der Beitrittsseite im Dialog „Figur“ eine Sonnenbrille gewählt und „Fertig“ gedrückt
- **WHEN** er mit Spitzname und Team beitritt
- **THEN** sehen alle Teilnehmer seine Figur mit Sonnenbrille

#### Scenario: Abbrechen verwirft die Änderung
- **GIVEN** die große Figur trägt eine Mütze, und der Besucher hat im Dialog „Figur“ die Krone gewählt
- **WHEN** er „Abbrechen“ drückt
- **THEN** schließt sich der Dialog
- **AND** die große Figur trägt wieder die Mütze

#### Scenario: Escape schließt den Dialog
- **GIVEN** der Dialog „Figur“ ist offen, und der Besucher hat eine andere Frisur gewählt
- **WHEN** er Escape drückt
- **THEN** schließt sich der Dialog
- **AND** die große Figur zeigt die Frisur von vor dem Öffnen
- **AND** der Fokus steht wieder auf der Figur

### Requirement: Dialog der Figur mit Tastatur und Screenreader
Das System SHALL den Knopf „Figur bearbeiten“ mit der Tastatur erreichbar und mit Enter und Leertaste auslösbar machen. Solange der Dialog „Figur“ offen ist, SHALL der Fokus im Dialog bleiben; nach dem Schließen SHALL er wieder auf der Figur stehen. Knopf und Dialog SHALL für Screenreader mit ihren Namen benannt sein.

#### Scenario: Bedienung mit der Tastatur
- **GIVEN** ein Besucher bedient die Startseite nur mit der Tastatur
- **WHEN** er mit Tab zur Figur geht und Enter oder Leertaste drückt
- **THEN** öffnet sich der Dialog „Figur“, und der Fokus steht in ihm
- **AND** mit Tab erreicht er nur Bedienelemente des Dialogs, solange er offen ist

#### Scenario: Screenreader
- **GIVEN** ein Besucher nutzt einen Screenreader auf der Startseite
- **WHEN** er die Figur erreicht
- **THEN** wird sie als Knopf „Figur bearbeiten“ angesagt
- **AND** der geöffnete Dialog wird als Dialog „Figur“ angesagt
