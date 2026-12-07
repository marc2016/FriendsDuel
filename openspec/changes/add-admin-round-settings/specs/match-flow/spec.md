# Spec Delta

## MODIFIED Requirements

### Requirement: Testrunde zur Prüfung der Plattform
Das System SHALL eine minimale Testrunde bereitstellen, in der das Team des Spielers, der zuerst buzzert, eine feste Punktzahl erhält. Sie dient der Prüfung des Ablaufs und SHALL nur auswählbar sein, solange sie eingeschaltet ist, ob vom Hauptadmin im Admin-Bereich oder als Startwert in der Server-Konfiguration. Ein Umschalten SHALL ohne Neustart des Servers gelten.

#### Scenario: Erster Buzzer gewinnt
- **GIVEN** eine Testrunde läuft und niemand hat gebuzzert
- **WHEN** zwei Spieler verschiedener Teams kurz nacheinander buzzern
- **THEN** erhält nur das Team des ersten Spielers die Punkte
- **AND** alle Teilnehmer sehen, wer zuerst war, und die Runde endet

#### Scenario: Niemand buzzert
- **GIVEN** eine Testrunde läuft und niemand hat gebuzzert
- **WHEN** das Zeitlimit der Runde abläuft
- **THEN** endet die Runde ohne Punkte

#### Scenario: Im Normalbetrieb ausgeblendet
- **GIVEN** die Testrunde ist nicht eingeschaltet
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** erscheint die Testrunde dort nicht

#### Scenario: Im laufenden Betrieb eingeschaltet
- **GIVEN** die Testrunde ist nicht eingeschaltet
- **WHEN** der Hauptadmin sie im Admin-Bereich einschaltet
- **THEN** kann der Raum-Admin die Testrunde ohne Neustart des Servers in die Playlist aufnehmen

## ADDED Requirements

### Requirement: Nur angebotene Rundentypen kommen neu in die Playlist
Das System MUST das Hinzufügen eines Playlist-Eintrags ablehnen, wenn sein Rundentyp gerade nicht zur Auswahl angeboten wird, auch wenn die Anfrage am Formular vorbei kommt. Der Raum-Admin SHALL dann eine verständliche Meldung sehen, und die Playlist bleibt unverändert.

#### Scenario: Rundentyp wurde gerade abgeschaltet
- **GIVEN** ein Raum ist in der Lobby, und die Testrunde ist ausgeschaltet
- **WHEN** der Raum-Admin trotzdem eine Testrunde hinzufügen will, etwa aus einer veralteten Ansicht
- **THEN** wird das mit der Meldung abgelehnt, dass dieser Rundentyp gerade nicht angeboten wird
- **AND** die Playlist bleibt unverändert

### Requirement: Bestehende Einträge abgeschalteter Rundentypen bleiben
Das System SHALL Playlist-Einträge eines Rundentyps, der nach dem Hinzufügen abgeschaltet wurde, in der Playlist behalten. Sie SHALL sich wie jeder andere Eintrag entfernen, umsortieren, einstellen und mit einem Multiplikator versehen lassen und beim Abend an ihrer Stelle gespielt werden, eine Testrunde wie gewohnt.

#### Scenario: Testrunde nach dem Abschalten gespielt
- **GIVEN** die Playlist eines Raums enthält eine Testrunde
- **AND** der Hauptadmin hat die Testrunde danach ausgeschaltet
- **WHEN** der Abend gestartet wird und die Testrunde an der Reihe ist
- **THEN** wird die Testrunde wie gewohnt gespielt und vergibt ihre Punkte

#### Scenario: Eintrag bleibt bedienbar
- **GIVEN** ein Raum ist in der Lobby, und seine Playlist enthält eine Runde „Filmplakate“
- **AND** der TMDB-Schlüssel wurde danach entfernt
- **WHEN** der Raum-Admin den Eintrag an eine andere Stelle verschiebt und danach entfernt
- **THEN** wird beides wie bei jedem anderen Eintrag übernommen

#### Scenario: Abschalten während des Abends
- **GIVEN** ein Abend läuft, und eine spätere Runde der Playlist ist eine Testrunde
- **WHEN** der Hauptadmin die Testrunde ausschaltet
- **THEN** bleibt die Playlist des Abends unverändert
- **AND** die Testrunde wird an ihrer Stelle gespielt

### Requirement: Räume mit abgeschalteten Rundentypen überstehen einen Neustart
Das System SHALL einen Raum, dessen Playlist einen abgeschalteten Rundentyp enthält, nach einem Neustart des Servers wie jeden anderen Raum wiederherstellen. Sein Code SHALL gültig bleiben, und seine Spieler SHALL auf ihre Plätze zurückkehren.

#### Scenario: Neustart mit ausgeschalteter Testrunde
- **GIVEN** ein Raum hat eine Testrunde in der Playlist, und die Testrunde ist ausgeschaltet
- **WHEN** der Server neu startet
- **THEN** ist der Raum unter seinem Code erreichbar
- **AND** seine Spieler kehren auf ihre Plätze zurück
- **AND** die Testrunde steht weiter in der Playlist

#### Scenario: Neustart ohne TMDB-Schlüssel
- **GIVEN** ein Raum hat eine Runde „Filmplakate“ in der Playlist, und es ist kein TMDB-Schlüssel eingerichtet
- **WHEN** der Server neu startet
- **THEN** ist der Raum unter seinem Code erreichbar
- **AND** die Runde „Filmplakate“ steht weiter in der Playlist
