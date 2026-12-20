## ADDED Requirements

### Requirement: Studio als Raum am Fernseher
Das System SHALL in der Zuschaueransicht hinter der Oberfläche ein animiertes Pixel-Studio zeigen, das breiter ist als der Bildschirm: eine Talkshow-Ecke mit Sofas und Fenster, einen Spielbereich mit LED-Wand und Team-Pulten und vorne eine Reihe Publikum. Die Kamera SHALL in Lobby, Rundenpause und Ergebnis die Talkshow-Ecke zeigen und während einer Runde den Spielbereich. Wechselt die Phase, SHALL die Kamera in etwa 2,5 Sekunden hinüberfahren. Bei reduzierter Bewegung SHALL sie ohne Fahrt wechseln, und alles im Studio SHALL stillstehen. Die Ansichten der Spieler SHALL ihr bisheriges Bühnenbild behalten.

#### Scenario: Runde beginnt
- **GIVEN** eine Zuschaueransicht in der Rundenpause, die Kamera zeigt die Talkshow-Ecke
- **WHEN** die nächste Runde beginnt
- **THEN** fährt die Kamera zum Spielbereich
- **AND** steht nach etwa 2,5 Sekunden dort still

#### Scenario: Reduzierte Bewegung
- **GIVEN** eine Zuschaueransicht in einem Browser mit reduzierter Bewegung
- **WHEN** die Runde beginnt
- **THEN** zeigt das Studio sofort den Spielbereich
- **BUT** nichts im Studio bewegt sich

#### Scenario: Handy behält sein Bild
- **GIVEN** ein Spieler hat den Raum auf seinem Handy offen
- **WHEN** eine Runde läuft
- **THEN** zeigt das Handy sein bisheriges Bühnenbild und kein animiertes Studio

### Requirement: Talkshow-Ecke in der Rundenpause
Das System SHALL in der Zuschaueransicht während der Rundenpause die Figuren aller Spieler auf dem Sofa ihres Teams in der Talkshow-Ecke zeigen, Team Rot links und Team Blau rechts vom Tisch. Die Punktestände beider Teams SHALL auf Tafeln lesbar bleiben, und die Ankündigungskarte und die Ansage des Moderators SHALL wie bisher zu sehen sein. Auf 1920 × 1080 SHALL alles ohne Scrollen passen, auch mit 12 Spielern.

#### Scenario: Pause am Fernseher
- **GIVEN** eine Zuschaueransicht auf 1920 × 1080, Team Rot mit Anna und Ben, Team Blau mit Carla
- **WHEN** die Rundenpause beginnt
- **THEN** sitzen Anna und Ben auf dem roten Sofa, Carla auf dem blauen
- **AND** die Punktestände beider Teams stehen auf Tafeln
- **AND** die Ankündigungskarte und der Moderator sind zu sehen
- **AND** nichts muss gescrollt werden

#### Scenario: Volles Sofa
- **GIVEN** ein Raum mit 12 Spielern, davon 8 in Team Rot
- **WHEN** die Zuschaueransicht die Rundenpause zeigt
- **THEN** sitzen alle 8 Figuren von Team Rot auf ihrem Sofa
- **AND** nichts muss gescrollt werden

### Requirement: Musik in der Rundenpause
Das System SHALL am Fernseher während der Rundenpause leise Talkshow-Musik in einer Schleife spielen und sie beim Beginn der Runde ausblenden. Fährt die Kamera, SHALL ein leises Rauschen zu hören sein. Ist der Ton stumm geschaltet oder nicht freigeschaltet, SHALL nichts davon zu hören sein. Die Handys SHALL stumm bleiben.

#### Scenario: Musik in der Pause
- **GIVEN** eine Zuschaueransicht mit freigeschaltetem Ton
- **WHEN** die Rundenpause beginnt
- **THEN** spielt die Talkshow-Musik leise
- **AND** blendet aus, sobald die Runde beginnt

#### Scenario: Stumm
- **GIVEN** eine Zuschaueransicht mit stumm geschaltetem Ton
- **WHEN** die Rundenpause beginnt
- **THEN** spielt keine Musik

## MODIFIED Requirements

### Requirement: Podeste links und rechts, Spiel in der Mitte
Das System SHALL in der Zuschaueransicht während Runde und Ergebnis die Podeste beider Teams mit Figuren, Teamname und Punktestand links und rechts zeigen und den Inhalt der Runde oder des Ergebnisses dazwischen. In der Rundenpause sitzen die Figuren in der Talkshow-Ecke (siehe „Talkshow-Ecke in der Rundenpause“). Jeder Rundentyp SHALL seinen Inhalt in dieser Mitte zeigen, ohne die Podeste zu verdecken. Auf 1920 × 1080 SHALL alles ohne Scrollen passen, auch mit 12 Spielern. Kennzeichen unter einer Figur SHALL nie gekürzt erscheinen.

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

#### Scenario: Raum-Admin am Tablet
- **GIVEN** eine Zuschaueransicht auf einem Bildschirm mit 1024 × 768 Bildpunkten, und Team Rot besteht aus Anna, die Raum-Admin ist, und Ben
- **WHEN** eine Runde läuft
- **THEN** steht unter Annas Figur „Raum-Admin“ ganz oder eine Krone mit dem zugänglichen Namen „Raum-Admin“
- **BUT** nicht „Raum-Adm…“
