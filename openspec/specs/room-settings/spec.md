# room-settings Specification

## Purpose

Das Einstellungsmenü bündelt alles, was der Raum-Admin an seinem Raum einstellt und während eines Abends eingreift, an einem Ort mit festen Abschnitten, in die sich auch die Einstellungen jedes Rundentyps einhängen.

## Requirements

### Requirement: Einstellungsmenü nur für den Raum-Admin
Das System SHALL dem Raum-Admin ein Einstellungsmenü anbieten, das er in der Lobby, in einer Runde, in der Rundenpause und beim Ergebnis öffnen kann. Anderen Spielern und Zuschaueransichten SHALL es weder angeboten noch zugänglich sein. Geht die Rolle Raum-Admin über, SHALL der neue Inhaber das Menü erhalten und der frühere es verlieren.

#### Scenario: Raum-Admin öffnet das Menü in der Lobby
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin das Einstellungsmenü öffnet
- **THEN** sieht er die Abschnitte Raum, Playlist, Spiele, Spieler und Punkte

#### Scenario: Menü während des Abends
- **GIVEN** in einem Raum läuft eine Runde
- **WHEN** der Raum-Admin das Einstellungsmenü öffnet
- **THEN** sieht er dieselben fünf Abschnitte
- **AND** die Runde läuft für alle anderen unverändert weiter

#### Scenario: Gewöhnlicher Spieler
- **GIVEN** ein Spieler ohne die Rolle Raum-Admin sitzt in einem Raum
- **WHEN** er Lobby, Runde, Rundenpause oder Ergebnis ansieht
- **THEN** wird ihm kein Einstellungsmenü angeboten

#### Scenario: Zuschaueransicht
- **GIVEN** eine Zuschaueransicht ist mit einem Raum verbunden
- **WHEN** sie den Raum in irgendeiner Phase zeigt
- **THEN** bietet sie kein Einstellungsmenü an

#### Scenario: Rolle geht über
- **GIVEN** der Raum-Admin hat das Einstellungsmenü geöffnet
- **WHEN** die Rolle Raum-Admin an einen anderen Spieler übergeht
- **THEN** schließt sich das Menü beim früheren Raum-Admin und wird ihm nicht mehr angeboten
- **AND** dem neuen Raum-Admin wird das Menü angeboten

### Requirement: Abschnitt Raum
Das System SHALL im Abschnitt Raum den Raum-Code, den Einladungslink, die Zahl der Spielerplätze mit der Möglichkeit, sie zu ändern, und das Schließen des Raums anbieten. Raumweite Zeitlimits SHALL es dort nicht geben, solange die Plattform keine führt; Zeitlimits gehören zu den Einstellungen der Rundentypen.

#### Scenario: Inhalt des Abschnitts Raum
- **GIVEN** ein Raum mit dem Code „K7QM“ ist in der Lobby
- **WHEN** der Raum-Admin den Abschnitt Raum ansieht
- **THEN** sieht er den Code „K7QM“, den Einladungslink, die aktuelle Zahl der Spielerplätze und die Möglichkeit, den Raum zu schließen

#### Scenario: Raum schließen verlangt eine Rückfrage
- **GIVEN** der Raum-Admin sieht den Abschnitt Raum
- **WHEN** er den Raum schließen will
- **THEN** muss er das erst in einer Rückfrage bestätigen, bevor der Raum geschlossen wird

### Requirement: Abschnitt Playlist
Das System SHALL im Abschnitt Playlist die Runden der Playlist mit Rundentyp, Kurzbeschreibung ihrer Einstellungen und Multiplikator zeigen und in der Lobby das Hinzufügen, Entfernen, Umsortieren und das Ändern des Multiplikators anbieten. Die Lobby SHALL die Playlist allen Teilnehmern weiterhin zeigen, aber ohne Bedienelemente.

#### Scenario: Runde über das Menü hinzufügen
- **GIVEN** ein Raum ist in der Lobby und der Raum-Admin sieht den Abschnitt Playlist
- **WHEN** er einen Rundentyp auswählt und hinzufügt
- **THEN** erscheint die Runde am Ende der Playlist mit den Standardeinstellungen ihres Rundentyps
- **AND** alle Teilnehmer sehen sie in der Playlist der Lobby

#### Scenario: Lobby zeigt die Playlist ohne Bedienelemente
- **GIVEN** ein Raum ist in der Lobby und die Playlist hat Einträge
- **WHEN** ein Teilnehmer, auch der Raum-Admin, die Lobby ansieht
- **THEN** sieht er die Playlist mit Rundentyp und Multiplikator
- **BUT** die Lobby bietet dort keine Bedienelemente zum Ändern der Playlist an

### Requirement: Abschnitt Spiele
Das System SHALL im Abschnitt Spiele für jeden Playlist-Eintrag das Einstellungsformular seines Rundentyps zeigen, ausgefüllt mit den aktuellen Einstellungen dieses Eintrags. Jeder Rundentyp SHALL sein Formular selbst mitbringen, sodass ein neuer Rundentyp hier ohne Änderung am Menü erscheint. Mehrere Einträge desselben Rundentyps SHALL getrennt einstellbar sein.

#### Scenario: Einstellungen eines Eintrags ändern
- **GIVEN** ein Raum ist in der Lobby und die Playlist enthält eine Runde mit Standardeinstellungen
- **WHEN** der Raum-Admin im Abschnitt Spiele eine Einstellung dieser Runde ändert und übernimmt
- **THEN** gilt die neue Einstellung für diese Runde
- **AND** alle Teilnehmer sehen die geänderte Kurzbeschreibung in der Playlist

#### Scenario: Zwei Einträge desselben Rundentyps
- **GIVEN** die Playlist enthält zwei Runden desselben Rundentyps
- **WHEN** der Raum-Admin im Abschnitt Spiele nur die Einstellungen der zweiten Runde ändert
- **THEN** behält die erste Runde ihre bisherigen Einstellungen

#### Scenario: Ungültige Einstellung
- **GIVEN** ein Raum ist in der Lobby und die Playlist enthält eine Runde
- **WHEN** der Raum-Admin im Abschnitt Spiele eine Einstellung übernimmt, die der Rundentyp nicht erlaubt
- **THEN** sieht er eine verständliche Meldung, was nicht passt
- **AND** die Runde behält ihre bisherigen Einstellungen

#### Scenario: Leere Playlist
- **GIVEN** ein Raum ist in der Lobby und die Playlist ist leer
- **WHEN** der Raum-Admin den Abschnitt Spiele ansieht
- **THEN** sieht er den Hinweis, dass es noch keine Runden zum Einstellen gibt

### Requirement: Abschnitt Spieler
Das System SHALL im Abschnitt Spieler alle anderen Spieler des Raums nach Teams zeigen und für jeden das Verschieben ins andere Team, das Entfernen aus dem Raum und das Übergeben der Rolle Raum-Admin anbieten. Was davon in der aktuellen Phase nicht erlaubt ist, SHALL als nicht verfügbar erkennbar sein, mit dem Grund.

#### Scenario: Spieler über das Menü verschieben
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin im Abschnitt Spieler einen Spieler ins andere Team verschiebt
- **THEN** sehen alle Teilnehmer den Spieler im anderen Team

#### Scenario: Verschieben während einer Runde nicht verfügbar
- **GIVEN** eine Runde läuft
- **WHEN** der Raum-Admin den Abschnitt Spieler ansieht
- **THEN** ist das Verschieben nicht verfügbar
- **AND** er sieht den Hinweis, dass Spieler sich erst nach der Runde verschieben lassen
- **BUT** Entfernen und Rolle übergeben sind verfügbar

#### Scenario: Lobby ohne Bedienelemente für Spieler
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin die Team-Felder der Lobby ansieht
- **THEN** findet er dort keine Bedienelemente zum Verschieben, Entfernen oder Übergeben
- **BUT** er kann weiterhin selbst das Team wechseln

### Requirement: Abschnitt Punkte
Das System SHALL im Abschnitt Punkte während eines Abends und beim Ergebnis eine Übersicht zeigen: je gespielter Runde, wie viele Punkte jedes Team dafür bekommen hat, einschließlich Multiplikator, welche Runden übersprungen wurden, jede Korrektur mit Team und Betrag sowie den aktuellen Punktestand. Während eines laufenden Abends SHALL der Abschnitt außerdem die Korrektur des Punktestands anbieten.

#### Scenario: Übersicht nach zwei Runden
- **GIVEN** in Runde 1 mit Multiplikator 1 bekam Rot 30 Punkte, in Runde 2 mit Multiplikator 2 bekam Blau 40 Punkte vor dem Multiplikator
- **WHEN** der Raum-Admin in der folgenden Rundenpause den Abschnitt Punkte ansieht
- **THEN** sieht er für Runde 1 Rot 30 und Blau 0
- **AND** für Runde 2 Rot 0 und Blau 80 mit dem Hinweis auf den Multiplikator 2
- **AND** den Punktestand Rot 30, Blau 80

#### Scenario: Übersprungene und laufende Runde
- **GIVEN** Runde 1 wurde übersprungen und Runde 2 läuft
- **WHEN** der Raum-Admin den Abschnitt Punkte ansieht
- **THEN** ist Runde 1 als übersprungen ohne Punkte ausgewiesen
- **AND** Runde 2 als laufend ohne Punkte

#### Scenario: Korrektur erscheint in der Übersicht
- **GIVEN** ein Abend läuft und der Raum-Admin hat Rot um 20 Punkte korrigiert
- **WHEN** er den Abschnitt Punkte ansieht
- **THEN** sieht er die Korrektur „Rot +20“ mit der Runde, in der sie geschah
- **AND** der Punktestand enthält die Korrektur

#### Scenario: Punkte in der Lobby
- **GIVEN** ein Raum ist in der Lobby und hat noch keinen Abend gespielt
- **WHEN** der Raum-Admin den Abschnitt Punkte ansieht
- **THEN** sieht er den Hinweis, dass es erst mit dem Abend Punkte gibt
- **AND** es wird keine Korrektur angeboten

#### Scenario: Ergebnis ohne Korrektur
- **GIVEN** ein Raum zeigt das Ergebnis eines Abends
- **WHEN** der Raum-Admin den Abschnitt Punkte ansieht
- **THEN** sieht er die Übersicht aller Runden des Abends
- **BUT** es wird keine Korrektur angeboten

### Requirement: Während des Abends nur Spieler, Punkte und Pause
Das System SHALL nach dem Start eines Abends bis zur Rückkehr in die Lobby nur noch das Verwalten der Spieler, die Korrektur der Punkte, das Anhalten und Fortsetzen sowie das Schließen des Raums zulassen. Playlist, Einstellungen der Runden und Zahl der Spielerplätze SHALL das Menü dann nur anzeigen, mit dem Hinweis, dass sie während des Abends fest sind.

#### Scenario: Playlist und Spiele sind fest
- **GIVEN** ein Abend ist in der Rundenpause
- **WHEN** der Raum-Admin die Abschnitte Playlist und Spiele ansieht
- **THEN** sieht er alle Runden mit ihren Einstellungen und Multiplikatoren
- **AND** den Hinweis, dass sie während des Abends fest sind
- **BUT** es werden keine Bedienelemente zum Ändern angeboten

#### Scenario: Spielerplätze sind fest
- **GIVEN** in einem Raum läuft ein Abend
- **WHEN** der Raum-Admin den Abschnitt Raum ansieht
- **THEN** sieht er die Zahl der Spielerplätze ohne Möglichkeit, sie zu ändern
- **BUT** das Schließen des Raums bleibt möglich

#### Scenario: Zurück in der Lobby wieder änderbar
- **GIVEN** ein Raum zeigt das Ergebnis eines Abends
- **WHEN** der Raum-Admin einen neuen Abend vorbereitet und das Menü öffnet
- **THEN** kann er Playlist, Einstellungen der Runden und Zahl der Spielerplätze wieder ändern

### Requirement: Auswahl der Rundentypen folgt den Einstellungen sofort
Das System SHALL die Auswahl der Rundentypen im Abschnitt Playlist jedes Raums sofort anpassen, wenn der Hauptadmin einen Rundentyp ein- oder ausschaltet. Rundentypen, die gerade nicht angeboten werden, SHALL der Abschnitt Playlist in der Lobby unter „Gerade nicht verfügbar“ mit dem Grund ihres Rundentyps zeigen, damit der Raum-Admin weiß, warum ein Spiel fehlt. Das gilt auch für ein schon geöffnetes Einstellungsmenü, ohne dass jemand die Seite neu laden muss. Bestehende Einträge der Playlist SHALL davon unberührt bleiben.

#### Scenario: Rundentyp erscheint in offenem Menü
- **GIVEN** ein Raum ist in der Lobby, der Raum-Admin hat den Abschnitt Playlist geöffnet, und die Testrunde ist ausgeschaltet
- **WHEN** der Hauptadmin die Testrunde einschaltet
- **THEN** bietet die Auswahl der Rundentypen in diesem Menü die Testrunde an, ohne dass der Raum-Admin die Seite neu lädt

#### Scenario: Rundentyp verschwindet aus offenem Menü
- **GIVEN** ein Raum ist in der Lobby, der Raum-Admin hat den Abschnitt Playlist geöffnet, und die Playlist enthält eine Runde „Filmplakate“
- **WHEN** der Hauptadmin den TMDB-Schlüssel entfernt
- **THEN** bietet die Auswahl der Rundentypen „Filmplakate“ nicht mehr an
- **BUT** die Runde „Filmplakate“ steht weiter in der Playlist, auch in der Lobby aller Teilnehmer

#### Scenario: Nicht angebotener Rundentyp mit Grund
- **GIVEN** ein Raum ist in der Lobby, und kein TMDB-Schlüssel ist eingerichtet
- **WHEN** der Raum-Admin den Abschnitt Playlist ansieht
- **THEN** sieht er unter „Gerade nicht verfügbar“ den Rundentyp „Filmplakate“ mit dem Grund „Braucht einen TMDB-Schlüssel im Admin-Bereich.“
- **BUT** er kann ihn nicht zur Playlist hinzufügen

#### Scenario: Mehrere Räume
- **GIVEN** zwei Räume sind in der Lobby
- **WHEN** der Hauptadmin die Testrunde einschaltet
- **THEN** bieten beide Räume die Testrunde zur Auswahl an

#### Scenario: Änderung während des Abends
- **GIVEN** in einem Raum läuft ein Abend
- **WHEN** der Hauptadmin die Testrunde einschaltet und der Raum danach in die Lobby zurückkehrt
- **THEN** bietet die Auswahl der Rundentypen dort die Testrunde an
