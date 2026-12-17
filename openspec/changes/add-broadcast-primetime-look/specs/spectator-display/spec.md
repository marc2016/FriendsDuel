## MODIFIED Requirements

### Requirement: Einladung bleibt sichtbar

Das System SHALL in der Zuschaueransicht den Raum-Code dauerhaft anzeigen und in der Lobby zusätzlich groß hervorheben, wie man beitritt. Im Look Primetime SHALL in der Lobby der Raum-Code in großen Einzelzeichen auf eigenen Tafeln stehen, darüber die drei Schritte „Handy zücken“, „Seite öffnen“ und „Code eingeben“ und darunter die Adresse zum Beitreten. Im Look Comic-Pop SHALL die Lobby den Raum-Code so zeigen wie bisher.

#### Scenario: Gäste treten vom Sofa aus bei

- **GIVEN** eine Zuschaueransicht ist mit einem Raum verbunden, der in der Lobby ist
- **WHEN** jemand auf den Bildschirm schaut
- **THEN** sind Raum-Code und Adresse zum Beitreten groß lesbar
- **AND** die bereits beigetretenen Spieler stehen als Figuren mit Spitznamen auf den Podesten ihrer Teams

#### Scenario: Raum-Code in Einzelzeichen

- **GIVEN** eine Zuschaueransicht ist mit dem Raum „H9X4K“ in der Lobby verbunden
- **AND** der Raum hat den Look Primetime
- **WHEN** jemand auf den Bildschirm schaut
- **THEN** stehen H, 9, X, 4 und K jeweils auf einer eigenen Tafel
- **AND** darüber stehen die Schritte „Handy zücken“, „Seite öffnen“ und „Code eingeben“
- **AND** Bildschirmleser lesen den Raum-Code als ein Wort „H9X4K“ vor

#### Scenario: Lobby in Comic-Pop

- **GIVEN** eine Zuschaueransicht ist mit einem Raum in der Lobby verbunden
- **AND** der Raum hat den Look Comic-Pop
- **WHEN** jemand auf den Bildschirm schaut
- **THEN** sieht die Lobby aus wie vor dieser Änderung

#### Scenario: Nachzügler während des Spiels

- **GIVEN** eine Zuschaueransicht ist mit einem Raum verbunden
- **WHEN** eine Runde läuft
- **THEN** ist der Raum-Code weiterhin sichtbar

## ADDED Requirements

### Requirement: Kopfleiste am Fernseher

Im Look Primetime SHALL die Zuschaueransicht während Runde, Rundenpause und Ergebnis oben eine Kopfleiste zeigen: links das Logo, in der Mitte während einer Runde „Runde N von M“ und darunter den Namen des Rundentyps, rechts den Raum-Code. Die Kopfleiste SHALL weder Podeste noch Team-Tafeln noch den Inhalt der Mitte überdecken. Im Look Comic-Pop SHALL der Fernseher Logo, Runde und Raum-Code so zeigen wie bisher.

#### Scenario: Runde läuft

- **GIVEN** der Raum hat den Look Primetime
- **AND** der Abend hat fünf Runden und die zweite ist ein Umfragebrett
- **WHEN** der Fernseher die zweite Runde zeigt
- **THEN** steht in der Mitte der Kopfleiste „Runde 2 von 5“ und darunter „Umfragebrett“
- **AND** rechts steht der Raum-Code

#### Scenario: Andere Rundentypen

- **GIVEN** der Raum hat den Look Primetime
- **AND** eine Runde Filmplakate oder eine Testrunde läuft
- **WHEN** jemand auf den Fernseher schaut
- **THEN** zeigt die Kopfleiste „Runde N von M“ und darunter den Namen dieses Rundentyps, wie ihn die Playlist zeigt

#### Scenario: Pause und Ergebnis

- **GIVEN** der Raum hat den Look Primetime
- **AND** der Raum ist in der Rundenpause oder zeigt das Ergebnis
- **WHEN** jemand auf den Fernseher schaut
- **THEN** zeigt die Kopfleiste Logo und Raum-Code
- **BUT** keinen Rundentyp

#### Scenario: Viele Spieler

- **GIVEN** ein Raum im Look Primetime mit 12 Spielern, davon 8 in Team Rot
- **WHEN** der Fernseher auf 1920 × 1080 eine Runde zeigt
- **THEN** überdeckt die Kopfleiste keine Figur, keine Team-Tafel und keinen Inhalt der Runde
- **AND** nichts muss gescrollt werden

#### Scenario: Comic-Pop ohne Kopfleiste

- **GIVEN** der Raum hat den Look Comic-Pop
- **WHEN** der Fernseher eine Runde zeigt
- **THEN** zeigt er Logo, Runde und Raum-Code wie vor dieser Änderung
