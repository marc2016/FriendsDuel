# Spec Delta

## Purpose

Die Ankunft der Gäste klingt wie eine Gala: Musik, Kameras und Jubel am roten Teppich, Applaus im Studio.

## ADDED Requirements

### Requirement: Klang am roten Teppich

Das System SHALL, solange die Gäste mit der Limousine vorfahren, in der Zuschaueransicht und auf Geräten mit eingeschalteten Show-Klängen eine eigene Musik in Schleife spielen, zu jedem Kamerablitz ein Klicken und zu jedem aussteigenden Gast Jubel. Wird die Ankunft übersprungen, SHALL kein weiterer dieser Klänge beginnen. Ist der Ton stumm geschaltet, SHALL alles still bleiben.

#### Scenario: Gast steigt aus

- **GIVEN** eine Zuschaueransicht mit freigeschaltetem, nicht stumm geschaltetem Ton
- **WHEN** Anna aus der Limousine steigt
- **THEN** jubelt die Menge
- **AND** die Kameras klicken zu ihren Blitzen
- **AND** die Musik des roten Teppichs läuft

#### Scenario: Ankunft übersprungen

- **GIVEN** die Gäste fahren gerade vor
- **WHEN** der Raum-Admin die Ankunft überspringt
- **THEN** beginnt kein weiterer Jubel und kein weiteres Klicken

#### Scenario: Später geöffnet

- **GIVEN** der erste Gast ist schon ausgestiegen
- **WHEN** eine Zuschaueransicht geöffnet wird
- **THEN** holt sie den Jubel für ihn nicht nach
- **BUT** der nächste Gast wird bejubelt

### Requirement: Applaus für die Kandidaten im Studio

Das System SHALL mit Beginn der Begrüßung im Studio von der Musik des roten Teppichs zur Talkshow-Musik wechseln und jedem Kandidaten applaudieren, den der Moderator begrüßt. Der Applaus SHALL nach dem ersten Kandidaten leiser sein, damit der Moderator zu verstehen bleibt.

#### Scenario: Begrüßung

- **GIVEN** eine Zuschaueransicht mit freigeschaltetem, nicht stumm geschaltetem Ton
- **WHEN** der Moderator Ben begrüßt
- **THEN** applaudiert das Publikum
- **AND** die Talkshow-Musik läuft
