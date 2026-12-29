## ADDED Requirements

### Requirement: Eigene Räume sehen
Das System SHALL einem angemeldeten Spieler auf der Startseite und im Profil alle offenen Räume zeigen, in denen sein Konto einen Platz hat oder die es als Raum-Admin führt, ohne mitzuspielen, den zuletzt benutzten zuerst. Zu jedem Raum SHALL es den Raum-Code, den Stand, die Mitspieler und die letzte Aktivität zeigen, aber keine verdeckten Inhalte. Die Übersicht SHALL sich von selbst aktualisieren.

#### Scenario: Zwei offene Räume
- **GIVEN** Marc ist angemeldet und hat einen Platz in der Lobby von Raum „K7PQM“ und in Raum „B4XYZ“, in dem Tabu läuft
- **AND** in „B4XYZ“ ist zuletzt etwas passiert
- **WHEN** er auf einem anderen Gerät die Startseite öffnet, auf dem er angemeldet ist
- **THEN** sieht er unter „Meine Räume“ zuerst „B4XYZ“ mit dem Spiel Tabu und dann „K7PQM“ mit dem Stand Lobby

#### Scenario: Neuer Mitspieler
- **GIVEN** Marc hat die Übersicht mit dem Raum „K7PQM“ offen
- **WHEN** Ben dem Raum „K7PQM“ beitritt
- **THEN** steht Ben kurz darauf in der Übersicht, ohne dass Marc die Seite neu lädt

#### Scenario: Keine offenen Räume
- **GIVEN** Marc ist angemeldet und hat in keinem Raum einen Platz
- **WHEN** er die Startseite öffnet
- **THEN** gibt es dort keinen Bereich „Meine Räume“
- **AND** im Profil steht, dass er gerade keine offenen Räume hat

#### Scenario: Raum am Fernseher
- **GIVEN** Marc hat am Fernseher angemeldet einen Raum eröffnet, ohne selbst mitzuspielen
- **WHEN** er auf seinem Handy die Startseite öffnet, auf dem er angemeldet ist
- **THEN** steht der Raum unter „Meine Räume“
- **AND** er kann ihn dort weiterführen oder schließen

#### Scenario: Am Fernseher führen und am Handy spielen
- **GIVEN** Marc führt einen Raum am Fernseher und spielt darin mit demselben Konto am Handy
- **WHEN** er an einem Laptop auf „Reinspringen“ tippt
- **THEN** steht der Raum nur einmal in der Übersicht
- **AND** Marc kommt auf den Platz, auf dem er spielt
- **AND** der Fernseher führt den Raum weiter

#### Scenario: Fremde Räume
- **GIVEN** Anna hat einen Raum eröffnet, in dem Marc keinen Platz hat
- **WHEN** Marc seine Übersicht öffnet
- **THEN** kommt Annas Raum darin nicht vor

#### Scenario: Gast
- **WHEN** ein Besucher ohne Anmeldung die Startseite öffnet
- **THEN** sieht er keine Übersicht von Räumen

### Requirement: In einen eigenen Raum springen
Das System SHALL einen angemeldeten Spieler aus der Übersicht ohne weitere Eingaben auf seinen Platz im gewählten Raum bringen, mit seinem Team, seiner Figur und der Rolle, die der Platz gerade hat. Sitzt er dort gerade auf einem anderen Gerät, SHALL der Platz auf das neue Gerät umziehen.

#### Scenario: Weiter auf einem anderen Gerät
- **GIVEN** Marc sitzt auf seinem Handy als Raum-Admin in Team Rot im Raum „K7PQM“
- **WHEN** er am Laptop bei „K7PQM“ auf „Reinspringen“ tippt
- **THEN** sitzt er am Laptop als Raum-Admin in Team Rot
- **AND** sein Handy meldet, dass der Platz umgezogen ist

#### Scenario: Aus dem Profil
- **GIVEN** Marc hat sein Profil geöffnet
- **WHEN** er dort bei „K7PQM“ auf „Reinspringen“ tippt
- **THEN** sieht er den Raum „K7PQM“ von seinem Platz aus

#### Scenario: Platz inzwischen weg
- **GIVEN** Marc sieht den Raum „K7PQM“ noch in seiner Übersicht
- **AND** der Raum ist inzwischen geschlossen oder Marc wurde daraus entfernt
- **WHEN** er auf „Reinspringen“ tippt
- **THEN** wird das mit dem Hinweis abgelehnt, dass er dort keinen Platz mehr hat
- **AND** der Hinweis verrät nicht, ob es den Raum noch gibt

### Requirement: Eigenen Raum aus der Übersicht schließen
Das System SHALL dem Raum-Admin erlauben, seinen Raum aus der Übersicht zu schließen, nachdem er eine Rückfrage bestätigt hat. Alle Spieler und Zuschaueransichten des Raums SHALL dann auf der Startseite landen. Wer in dem Raum nicht Raum-Admin ist, MUST NOT ihn schließen können.

#### Scenario: Raum schließen
- **GIVEN** Marc ist Raum-Admin im Raum „K7PQM“, und Ben spielt dort mit
- **WHEN** Marc in der Übersicht bei „K7PQM“ auf „Schließen“ tippt und die Rückfrage bestätigt
- **THEN** gibt es den Raum nicht mehr, und er verschwindet aus Marcs Übersicht
- **AND** Ben sieht die Startseite mit dem Hinweis, dass der Raum geschlossen wurde

#### Scenario: Rückfrage abgebrochen
- **GIVEN** Marc ist Raum-Admin im Raum „K7PQM“
- **WHEN** er auf „Schließen“ tippt und die Rückfrage abbricht
- **THEN** bleibt der Raum offen

#### Scenario: Nur Mitspieler
- **GIVEN** Marc hat einen Platz im Raum von Anna, die dort Raum-Admin ist
- **WHEN** er seine Übersicht öffnet
- **THEN** kann er in den Raum springen
- **BUT** er kann ihn nicht schließen
