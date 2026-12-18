# Spec Delta

## ADDED Requirements

### Requirement: Einladung kopieren und teilen
Das System SHALL in der Lobby jedem Spieler neben Raum-Code und Einladungslink einen Knopf „Link kopieren“ anbieten und, wo das Gerät Teilen anbietet, einen Knopf „Teilen“. Geht das Kopieren nicht, SHALL der Link markiert werden und ein Hinweis zum Kopieren von Hand erscheinen.

#### Scenario: Link kopieren
- **GIVEN** ein Spieler ist in der Lobby eines Raums
- **WHEN** er „Link kopieren“ wählt
- **THEN** liegt der Einladungslink dieses Raums in der Zwischenablage
- **AND** er sieht die Rückmeldung „Link kopiert“, die auch ein Screenreader ansagt

#### Scenario: Kopieren geht nicht
- **GIVEN** der Browser erlaubt der Seite keinen Zugriff auf die Zwischenablage
- **WHEN** ein Spieler in der Lobby „Link kopieren“ wählt
- **THEN** ist der Einladungslink markiert
- **AND** er sieht den Hinweis „Bitte kopiere den Link von Hand.“

#### Scenario: Link teilen auf dem Handy
- **GIVEN** ein Spieler ist in der Lobby auf einem Handy, das Teilen anbietet
- **WHEN** er „Teilen“ wählt
- **THEN** öffnet sich der Teilen-Dialog des Geräts mit dem Einladungslink und dem Raum-Code

#### Scenario: Gerät ohne Teilen
- **GIVEN** ein Spieler ist in der Lobby in einem Browser, der kein Teilen anbietet
- **WHEN** er die Einladung ansieht
- **THEN** sieht er Raum-Code, Einladungslink und „Link kopieren“
- **BUT** keinen Knopf „Teilen“

#### Scenario: Teilen abgebrochen
- **GIVEN** ein Spieler hat in der Lobby den Teilen-Dialog geöffnet
- **WHEN** er ihn ohne zu teilen schließt
- **THEN** bleibt er in der Lobby ohne Fehlermeldung

### Requirement: Spitzname und Figur in der Lobby ändern
Das System SHALL jedem Spieler erlauben, in der Lobby seinen Spitznamen und seine Figur zu ändern. Für den neuen Spitznamen SHALL dieselben Regeln gelten wie beim Beitritt; der eigene bisherige Name in anderer Schreibweise SHALL erlaubt sein. Außerhalb der Lobby SHALL eine Änderung abgelehnt werden.

#### Scenario: Gast ändert seinen Zufallsnamen
- **GIVEN** ein Gast sitzt nach einem Schnellstart als „Flinker Fuchs“ in der Lobby
- **WHEN** er bei seinem Platz „Bearbeiten“ wählt, den Spitznamen „Anna“ eingibt und speichert
- **THEN** sitzt er als „Anna“ im selben Team im Raum
- **AND** alle Teilnehmer, auch eine Zuschaueransicht, sehen „Anna“ statt „Flinker Fuchs“

#### Scenario: Figur in der Lobby ändern
- **GIVEN** ein Spieler sitzt mit einer Figur mit Mütze in der Lobby
- **WHEN** er bei seinem Platz „Bearbeiten“ wählt, im Baukasten die Mütze gegen eine Krone tauscht und speichert
- **THEN** sehen alle Teilnehmer seine Figur mit Krone
- **AND** sein Gerät merkt sich die Figur mit Krone

#### Scenario: Name vergeben
- **GIVEN** in der Lobby sitzen „Anna“ und „Ben“
- **WHEN** Ben seinen Spitznamen in „anna“ ändern will
- **THEN** wird das mit der Meldung abgelehnt, dass der Name vergeben ist
- **AND** er bleibt „Ben“ mit seiner bisherigen Figur

#### Scenario: Eigener Name in anderer Schreibweise
- **GIVEN** in der Lobby sitzt „anna“
- **WHEN** sie ihren Spitznamen in „Anna“ ändert
- **THEN** sitzt sie als „Anna“ im Raum

#### Scenario: Ungültiger Spitzname
- **GIVEN** ein Spieler sitzt in der Lobby
- **WHEN** er einen Spitznamen mit 1 Zeichen, mit mehr als 20 Zeichen oder nur aus Leerzeichen speichern will
- **THEN** wird das mit einer Meldung mit der erlaubten Länge abgelehnt
- **AND** Spitzname und Figur bleiben, wie sie waren

#### Scenario: Während des Abends
- **GIVEN** in einem Raum läuft ein Abend
- **WHEN** ein Spieler seinen Spitznamen oder seine Figur ändern will
- **THEN** wird das abgelehnt
- **AND** die Oberfläche bietet „Bearbeiten“ während des Abends nicht an

#### Scenario: Abbrechen
- **GIVEN** ein Spieler hat in der Lobby „Bearbeiten“ gewählt und einen neuen Spitznamen eingetippt
- **WHEN** er „Abbrechen“ wählt oder Escape drückt
- **THEN** schließt sich der Dialog
- **AND** Spitzname und Figur bleiben, wie sie waren

### Requirement: Platz bleibt beim Ändern erhalten
Das System SHALL beim Ändern von Spitzname und Figur in der Lobby Team, Rolle, Platz in der Reihenfolge des Teams und Kontozuordnung des Spielers erhalten, und er SHALL nach einem Verbindungsabbruch und nach einem Neustart des Servers mit dem neuen Spitznamen auf seinen Platz zurückkehren. Bei einem angemeldeten Spieler SHALL die neue Figur zur gespeicherten Figur des Kontos werden, sein gespeicherter Spitzname aber bleiben.

#### Scenario: Angemeldeter Spieler ändert seine Figur
- **GIVEN** ein angemeldeter Spieler mit dem gespeicherten Spitznamen „Marc“ sitzt als „Marc“ in der Lobby
- **WHEN** er in der Lobby den Spitznamen „Marc L“ und eine Figur mit Sonnenbrille speichert
- **THEN** sitzt er als „Marc L“ mit Sonnenbrille im Raum
- **AND** die gespeicherte Figur seines Kontos trägt ab dann die Sonnenbrille
- **BUT** sein gespeicherter Spitzname bleibt „Marc“

#### Scenario: Raum-Admin benennt sich um
- **GIVEN** „Flinker Fuchs“ ist Raum-Admin eines Raums in der Lobby
- **WHEN** er sich in „Anna“ umbenennt
- **THEN** ist „Anna“ Raum-Admin
- **AND** sie kann die Raum-Einstellungen weiter öffnen und den Abend starten

#### Scenario: Rückkehr nach Abbruch mit neuem Namen
- **GIVEN** ein Spieler hat sich in der Lobby von „Kluge Eule“ in „Ben“ umbenannt
- **WHEN** sein Browser die Verbindung verliert und wieder aufbaut, oder der Server neu startet
- **THEN** steht er als „Ben“ mit seiner Figur wieder auf seinem Platz
