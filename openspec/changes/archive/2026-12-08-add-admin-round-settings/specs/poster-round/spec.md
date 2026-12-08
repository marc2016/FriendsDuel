# Spec Delta

## MODIFIED Requirements

### Requirement: Verfügbar nur mit TMDB-Schlüssel
Das System SHALL den Rundentyp „Filmplakate“ in der Auswahl der Rundentypen nur anbieten, solange ein TMDB-API-Schlüssel eingerichtet ist, ob vom Hauptadmin im Admin-Bereich oder als Startwert in der Server-Konfiguration. Ein leerer oder fehlender Schlüssel SHALL wie kein Schlüssel gelten. Eine Änderung des Schlüssels SHALL ohne Neustart des Servers gelten. Ohne Schlüssel MUST der Server keine Verbindung zur TMDB-API aufbauen.

#### Scenario: Schlüssel eingerichtet
- **GIVEN** ein TMDB-API-Schlüssel ist eingerichtet
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** kann er „Filmplakate“ in die Playlist aufnehmen

#### Scenario: Kein Schlüssel
- **GIVEN** es ist kein TMDB-API-Schlüssel eingerichtet
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** erscheint „Filmplakate“ dort nicht
- **AND** der Server fragt die TMDB-API nicht an

#### Scenario: Leerer Schlüssel
- **GIVEN** die Umgebungsvariable für den TMDB-API-Schlüssel ist gesetzt, aber leer
- **AND** der Hauptadmin hat keinen Schlüssel gespeichert
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** erscheint „Filmplakate“ dort nicht

#### Scenario: Schlüssel im laufenden Betrieb eingetragen
- **GIVEN** es ist kein TMDB-API-Schlüssel eingerichtet
- **WHEN** der Hauptadmin einen gültigen Schlüssel speichert
- **THEN** kann der Raum-Admin „Filmplakate“ ohne Neustart des Servers in die Playlist aufnehmen
- **AND** eine danach beginnende Runde „Filmplakate“ zeigt Plakate, sobald der Server die Filme bei TMDB geladen hat

#### Scenario: Schlüssel im laufenden Betrieb entfernt
- **GIVEN** ein TMDB-API-Schlüssel ist eingerichtet
- **WHEN** der Hauptadmin den Schlüssel entfernt
- **THEN** bietet die Auswahl der Rundentypen „Filmplakate“ ohne Neustart nicht mehr an
- **AND** der Server stellt keine neuen Anfragen an die TMDB-API mehr

### Requirement: TMDB nicht erreichbar
Das System SHALL eine Runde „Filmplakate“, für die keine Filme verfügbar sind, etwa weil TMDB nicht erreichbar ist, den Schlüssel ablehnt oder kein Schlüssel mehr eingerichtet ist, nach einem für alle sichtbaren Hinweis ohne Punkte beenden. Der Abend SHALL danach wie nach jeder anderen Runde weitergehen.

#### Scenario: TMDB fällt aus
- **GIVEN** ein Abend mit einer Runde „Filmplakate“ in der Playlist
- **AND** TMDB ist nicht erreichbar
- **WHEN** diese Runde beginnt
- **THEN** sehen alle Teilnehmer den Hinweis, dass gerade keine Filmplakate geladen werden können
- **AND** die Runde endet nach wenigen Sekunden ohne Punkte für ein Team
- **AND** der Ablauf geht mit der Rundenpause oder dem Ergebnis weiter

#### Scenario: Abgelehnter Schlüssel
- **GIVEN** der Server läuft mit einem TMDB-API-Schlüssel, den TMDB ablehnt
- **WHEN** eine Runde „Filmplakate“ beginnt
- **THEN** sehen alle Teilnehmer denselben Hinweis
- **AND** die Runde endet ohne Punkte für ein Team

#### Scenario: Schlüssel entfernt, Eintrag noch in der Playlist
- **GIVEN** eine Playlist enthält eine Runde „Filmplakate“
- **AND** der Hauptadmin hat den TMDB-Schlüssel danach entfernt
- **WHEN** diese Runde beginnt
- **THEN** sehen alle Teilnehmer denselben Hinweis
- **AND** die Runde endet ohne Punkte für ein Team
- **AND** der Ablauf geht mit der Rundenpause oder dem Ergebnis weiter

## ADDED Requirements

### Requirement: Laufende Runde beim Entfernen des Schlüssels
Das System SHALL eine Runde „Filmplakate“, die beim Entfernen des TMDB-Schlüssels schon begonnen hat, mit den für sie schon gewählten Filmen zu Ende spielen. Die Bilder ihrer Plakate SHALL weiter erscheinen.

#### Scenario: Schlüssel mitten in der Runde entfernt
- **GIVEN** eine Runde „Filmplakate“ mit 5 Plakaten läuft, und das zweite Plakat wird gerade aufgedeckt
- **WHEN** der Hauptadmin den TMDB-Schlüssel entfernt
- **THEN** wird das zweite Plakat weiter aufgedeckt
- **AND** die Runde spielt alle 5 Plakate und vergibt die Punkte wie sonst
