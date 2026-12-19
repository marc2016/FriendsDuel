# Spec Delta

## MODIFIED Requirements

### Requirement: Vertrag für Rundentypen
Das System SHALL Rundentypen über einen einheitlichen Vertrag einbinden, sodass ein neuer Rundentyp ohne Änderung am Ablauf des Abends und am Einstellungsmenü spielbar wird. Ein Rundentyp bestimmt, wer handeln darf, was jeder Empfänger sieht, welche Einstellungen er hat und wie viele Punkte jedes Team erhält, und bringt Kurzbeschreibung, Steckbrief und Cover mit (`game-presentation`). Punktestand, Multiplikator, Zeitüberwachung und Reihenfolge der Runden SHALL allein die Plattform führen.

#### Scenario: Neuer Rundentyp erscheint in der Auswahl
- **GIVEN** ein weiterer Rundentyp wurde bereitgestellt
- **WHEN** der Raum-Admin im Einstellungsmenü die Auswahl der Rundentypen öffnet
- **THEN** kann er den neuen Rundentyp in die Playlist aufnehmen
- **AND** im Abschnitt Spiele erscheint für diesen Eintrag das Formular des neuen Rundentyps

#### Scenario: Neuer Rundentyp stellt sich vor
- **GIVEN** ein weiterer Rundentyp wurde mit Kurzbeschreibung, Steckbrief und Cover bereitgestellt
- **WHEN** der Raum-Admin im Einstellungsmenü die Auswahl der Rundentypen öffnet
- **THEN** sieht er den neuen Rundentyp mit seinem Cover, seiner Kurzbeschreibung und seinem Steckbrief, ohne dass sich am Einstellungsmenü etwas geändert hat

#### Scenario: Gemischte Playlist
- **GIVEN** eine Playlist mit Runden zweier verschiedener Rundentypen
- **WHEN** der Abend gespielt wird
- **THEN** zählen die Punkte aller Runden in denselben Punktestand der beiden Teams

#### Scenario: Nur erlaubte Spieler handeln
- **GIVEN** in einer Runde erlaubt der Rundentyp einem bestimmten Spieler gerade keine Aktion
- **WHEN** dieser Spieler dennoch eine Aktion ausführt
- **THEN** wird die Aktion nicht gewertet
