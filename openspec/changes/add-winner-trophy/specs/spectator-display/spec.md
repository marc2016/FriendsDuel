# spectator-display

## ADDED Requirements

### Requirement: Pokal für das Siegerteam
Am Ende des Abends SHALL das Siegerteam auf jedem Bildschirm einen goldenen Pokal bekommen, dessen Sockel die Farbe des Teams hat. Zuerst SHALL der Moderator ihn drei Sekunden lang ankündigen, auf dem Handy die Wand. Danach SHALL jeder Spieler des Teams ihn einmal etwa zwei Sekunden lang stemmen, der Spieler in der Mitte zuerst, und beim letzten SHALL er bleiben. Konfetti und Applaus SHALL beginnen, wenn das Team den Pokal bekommt. Die Knöpfe MUST die ganze Zeit benutzbar sein. Die Szene SHALL in jedem Look des Raums gleich ablaufen. Wer die Seite erst danach lädt, SHALL gleich das Ende sehen; ohne Animationen SHALL der Spieler in der Mitte den Pokal von Anfang an halten.

#### Scenario: Rot gewinnt mit drei Spielern
- **GIVEN** Rot hat die Spieler Anna, Ben und Eva
- **WHEN** der Abend mit einem Sieg von Rot endet
- **THEN** sagt der Moderator „Der Pokal für Rot!“ und hält den Pokal
- **AND** nach drei Sekunden stemmt Ben den Pokal, und Konfetti fällt
- **AND** danach stemmt ihn Eva und zuletzt Anna, die ihn behält

#### Scenario: Ein Bildschirm kommt später dazu
- **GIVEN** auf dem Gerät sind Animationen an
- **AND** der Abend ist mit einem Sieg von Rot zu Ende
- **WHEN** ein Bildschirm die Seite neu lädt
- **THEN** hält der letzte Spieler von Rot den Pokal
- **BUT** die Übergabe läuft nicht noch einmal

#### Scenario: Bewegung reduziert
- **GIVEN** ein Gerät hat Animationen ausgeschaltet
- **WHEN** der Abend mit einem Sieg endet
- **THEN** hält der Spieler in der Mitte den Pokal von Anfang an und behält ihn

#### Scenario: Zurück in die Lobby während der Übergabe
- **GIVEN** der Moderator hält den Pokal noch
- **WHEN** der Raum-Admin „Zurück in die Lobby“ drückt
- **THEN** sind sofort alle wieder in der Lobby

### Requirement: Gemeinsamer Pokal bei Gleichstand
Endet der Abend unentschieden, SHALL ein Pokal mit einem Sockel in beiden Teamfarben zwischen den Teams stehen. Beide Teams SHALL jubeln, und Konfetti und Applaus SHALL sofort beginnen.

#### Scenario: Unentschieden
- **WHEN** der Abend unentschieden endet
- **THEN** steht der Pokal zwischen den Teams
- **AND** die Figuren beider Teams jubeln
- **BUT** kein Spieler hält den Pokal
