## ADDED Requirements

### Requirement: Lobby im Studio am Fernseher
Das System SHALL in der Lobby am Fernseher die Spiele des Abends auf der LED-Wand zeigen, Team Rot links und Team Blau rechts an ihren Pulten und auf einem Schild die Schritte zum Mitmachen, den Raum-Code und die Adresse. Verdeckte Spiele SHALL verdeckt bleiben. Auf 1920 × 1080 SHALL nichts gescrollt werden müssen. Bei mehr als zwölf Spielen SHALL die letzte Zeile nennen, wie viele noch folgen.

#### Scenario: Lange Playlist
- **GIVEN** eine Playlist mit 15 Spielen
- **WHEN** der Fernseher die Lobby zeigt
- **THEN** stehen elf Spiele auf der Wand
- **AND** die letzte Zeile sagt „… und 4 weitere“

### Requirement: Freie Plätze in der Lobby
Das System SHALL in der Lobby bei einem Team, das weniger Spieler hat als das andere oder keinen, freie Plätze als Schattenfiguren am Pult zeigen, höchstens drei.

#### Scenario: Ein Platz ist frei
- **GIVEN** Team Rot mit Anna, Ben und Eva, Team Blau mit Carla und Dennis
- **WHEN** die Lobby offen ist
- **THEN** steht am Pult von Team Blau eine Schattenfigur
- **AND** der Moderator sagt, dass bei Blau noch ein Platz frei ist

### Requirement: Lobby im Studio auf dem eigenen Bildschirm
Das System SHALL den Spielern in der Lobby dieselbe Bühne zeigen, Rot immer links und Blau immer rechts. Am PC SHALL die Leiste am unteren Rand links die Knöpfe und rechts Einladungslink und Raum-Code tragen, und die Seite SHALL nicht scrollen; eine lange Playlist scrollt in der Wand. Auf dem Handy SHALL der Raum-Code auf einem Schild unter der Wand stehen und die Knöpfe unter den Teams.

#### Scenario: Lobby am PC
- **GIVEN** Anna ist Raum-Admin an einem PC mit 1600 × 900 Bildpunkten
- **WHEN** die Lobby offen ist
- **THEN** stehen unten links „Abend starten“, „Einstellungen“, „Zu Blau wechseln“ und „Raum verlassen“
- **AND** unten rechts stehen Einladungslink und Raum-Code
- **AND** nichts muss gescrollt werden

#### Scenario: Neuer Spieler
- **GIVEN** ein Gerät mit eingeschalteten Animationen zeigt die Lobby
- **WHEN** Cleo Team Rot beitritt
- **THEN** läuft Cleos Figur von links an ihren Platz
- **BUT** bei reduzierter Bewegung steht sie sofort dort
