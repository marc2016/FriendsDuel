# Spec Delta

## MODIFIED Requirements

### Requirement: Einladung bleibt sichtbar
Das System SHALL in der Zuschaueransicht den Raum-Code dauerhaft anzeigen und in der Lobby zusätzlich groß hervorheben, wie man beitritt.

#### Scenario: Gäste treten vom Sofa aus bei
- **GIVEN** eine Zuschaueransicht ist mit einem Raum verbunden, der in der Lobby ist
- **WHEN** jemand auf den Bildschirm schaut
- **THEN** sind Raum-Code und Adresse zum Beitreten groß lesbar
- **AND** die bereits beigetretenen Spieler stehen als Figuren mit Spitznamen auf den Podesten ihrer Teams

#### Scenario: Nachzügler während des Spiels
- **GIVEN** eine Zuschaueransicht ist mit einem Raum verbunden
- **WHEN** eine Runde läuft
- **THEN** ist der Raum-Code weiterhin sichtbar

## ADDED Requirements

### Requirement: Podeste links und rechts, Spiel in der Mitte
Das System SHALL in der Zuschaueransicht während Runde, Rundenpause und Ergebnis die Podeste beider Teams mit Figuren, Teamname und Punktestand links und rechts zeigen und den Inhalt der Runde, der Rundenpause oder des Ergebnisses dazwischen. Jeder Rundentyp SHALL seinen Inhalt in dieser Mitte zeigen, ohne die Podeste zu verdecken. Auf 1920 × 1080 SHALL alles ohne Scrollen passen, auch mit 12 Spielern.

#### Scenario: Runde am Fernseher
- **GIVEN** eine Zuschaueransicht auf einem Bildschirm mit 1920 × 1080 Bildpunkten
- **WHEN** eine Runde läuft
- **THEN** steht links das Podest von Team Rot, rechts das von Team Blau, jeweils mit Figuren und Punktestand
- **AND** der Inhalt der Runde steht in der Mitte
- **AND** nichts muss gescrollt werden

#### Scenario: Jeder Rundentyp in der Mitte
- **GIVEN** eine Playlist mit Runden verschiedener Rundentypen
- **WHEN** am Fernseher nacheinander diese Runden laufen
- **THEN** erscheint der Inhalt jeder Runde in der Mitte zwischen den Podesten
- **BUT** verdeckt keine Figur und keinen Punktestand

#### Scenario: Volle Teams am Fernseher
- **GIVEN** ein Raum mit 12 Spielern, davon 8 in Team Rot
- **WHEN** die Zuschaueransicht auf 1920 × 1080 eine Runde zeigt
- **THEN** stehen alle 8 Figuren mit Spitznamen auf dem Podest von Team Rot
- **AND** nichts muss gescrollt werden

#### Scenario: Ergebnis am Fernseher
- **GIVEN** nach der letzten Runde hat Team Blau gewonnen
- **WHEN** die Zuschaueransicht das Ergebnis zeigt
- **THEN** stehen beide Podeste links und rechts
- **AND** das Podest von Team Blau ist als Sieger hervorgehoben
- **AND** in der Mitte stehen nur der Sieger und der Endstand des Abends, nichts aus der letzten Runde

### Requirement: Wer dran ist, steht im Scheinwerfer
Das System SHALL in der Zuschaueransicht die Figuren der Spieler, die gerade an der Reihe sind, mit einem Scheinwerfer hervorheben. Sind alle an der Reihe oder ist das Spiel angehalten, SHALL keine einzelne Figur im Scheinwerfer stehen.

#### Scenario: Ein Spieler ist dran
- **GIVEN** eine laufende Runde, in der nur Marc aus Team Rot an der Reihe ist
- **WHEN** jemand auf den Fernseher schaut
- **THEN** steht die Figur von Marc im Scheinwerfer
- **AND** keine andere Figur

#### Scenario: Zwei Spieler am Pult
- **GIVEN** eine Runde, in der je ein Spieler aus beiden Teams an der Reihe ist
- **WHEN** jemand auf den Fernseher schaut
- **THEN** stehen beide Figuren im Scheinwerfer

#### Scenario: Wechsel an der Reihe
- **GIVEN** Marc steht im Scheinwerfer
- **WHEN** Lea an die Reihe kommt und Marc nicht mehr
- **THEN** steht die Figur von Lea im Scheinwerfer
- **BUT** die von Marc nicht mehr

#### Scenario: Alle sind dran
- **GIVEN** eine Runde, in der alle Spieler an der Reihe sind
- **WHEN** jemand auf den Fernseher schaut
- **THEN** steht keine einzelne Figur im Scheinwerfer

#### Scenario: Spiel angehalten
- **GIVEN** in einer laufenden Runde ist Marc an der Reihe
- **WHEN** das Spiel angehalten wird
- **THEN** steht keine Figur im Scheinwerfer, bis es weitergeht
