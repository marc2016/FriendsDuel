# Spec Delta

## ADDED Requirements

### Requirement: Auswahl der Rundentypen folgt den Einstellungen sofort
Das System SHALL die Auswahl der Rundentypen im Abschnitt Playlist jedes Raums sofort anpassen, wenn der Hauptadmin einen Rundentyp ein- oder ausschaltet. Das gilt auch für ein schon geöffnetes Einstellungsmenü, ohne dass jemand die Seite neu laden muss. Bestehende Einträge der Playlist SHALL davon unberührt bleiben.

#### Scenario: Rundentyp erscheint in offenem Menü
- **GIVEN** ein Raum ist in der Lobby, der Raum-Admin hat den Abschnitt Playlist geöffnet, und die Testrunde ist ausgeschaltet
- **WHEN** der Hauptadmin die Testrunde einschaltet
- **THEN** bietet die Auswahl der Rundentypen in diesem Menü die Testrunde an, ohne dass der Raum-Admin die Seite neu lädt

#### Scenario: Rundentyp verschwindet aus offenem Menü
- **GIVEN** ein Raum ist in der Lobby, der Raum-Admin hat den Abschnitt Playlist geöffnet, und die Playlist enthält eine Runde „Filmplakate“
- **WHEN** der Hauptadmin den TMDB-Schlüssel entfernt
- **THEN** bietet die Auswahl der Rundentypen „Filmplakate“ nicht mehr an
- **BUT** die Runde „Filmplakate“ steht weiter in der Playlist, auch in der Lobby aller Teilnehmer

#### Scenario: Mehrere Räume
- **GIVEN** zwei Räume sind in der Lobby
- **WHEN** der Hauptadmin die Testrunde einschaltet
- **THEN** bieten beide Räume die Testrunde zur Auswahl an

#### Scenario: Änderung während des Abends
- **GIVEN** in einem Raum läuft ein Abend
- **WHEN** der Hauptadmin die Testrunde einschaltet und der Raum danach in die Lobby zurückkehrt
- **THEN** bietet die Auswahl der Rundentypen dort die Testrunde an
