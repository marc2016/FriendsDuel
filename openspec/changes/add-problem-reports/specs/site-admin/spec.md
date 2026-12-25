## ADDED Requirements

### Requirement: Bereich Meldungen
Der Admin-Bereich SHALL angemeldeten Hauptadmins die Meldungen der Spieler zeigen, getrennt nach offen und erledigt und jeweils die neuesten 200, die neuesten zuerst. Die Zahl der offenen Meldungen SHALL in jedem Bereich am Menüpunkt stehen.

#### Scenario: Neue Meldung
- **GIVEN** der Hauptadmin hat die Übersicht offen
- **WHEN** Ben eine falsche Frage meldet
- **THEN** steht kurz darauf „Meldungen (1)“ im Menü
- **AND** der Bereich zeigt Art, Text, Spiel, Spitzname, Raum, Zeitpunkt, Gerät und Version

#### Scenario: Ohne Anmeldung
- **GIVEN** jemand ist nicht als Hauptadmin angemeldet
- **WHEN** er die Meldungen abfragt
- **THEN** erhält er keine

### Requirement: Gemeldete Frage bleibt während der Runde verdeckt
Der Admin-Bereich MUST NOT die Einträge einer Meldung zeigen, solange die Runde läuft, aus der sie stammt.

#### Scenario: Runde läuft noch
- **GIVEN** Ben hat eine Frage der laufenden Runde gemeldet
- **WHEN** der Hauptadmin die Meldung ansieht
- **THEN** steht dort, dass die Frage nach der Runde gezeigt wird

#### Scenario: Runde ist vorbei
- **GIVEN** die Runde ist vorbei
- **WHEN** der Hauptadmin die Meldung ansieht
- **THEN** sieht er die Frage und ihre Nummer im Katalog

### Requirement: Von der Meldung zum Eintrag
Zu jedem gezeigten Eintrag, der im Katalog des Servers steht, SHALL der Hauptadmin aus der Meldung heraus die Bearbeitung öffnen können.

#### Scenario: Frage korrigieren
- **GIVEN** Ben hat eine Frage gemeldet, und ihre Runde ist vorbei
- **WHEN** der Hauptadmin bei der Meldung „Eintrag bearbeiten“ drückt
- **THEN** öffnet sich genau diese Frage unter „Inhalte“

#### Scenario: Film von TMDB
- **GIVEN** eine Meldung nennt einen Film aus der Runde „Filmplakate“
- **THEN** gibt es dort kein „Eintrag bearbeiten“

### Requirement: Meldung erledigen
Der Hauptadmin SHALL eine Meldung als erledigt markieren und wieder öffnen können. Beides SHALL im Protokoll stehen. Erledigte Meldungen SHALL nach 90 Tagen gelöscht werden, sobald die nächste Meldung ankommt oder ein Hauptadmin die Meldungen ansieht; offene bleiben.

#### Scenario: Erledigt
- **WHEN** der Hauptadmin eine offene Meldung als erledigt markiert
- **THEN** steht sie unter „Erledigt“ mit Zeitpunkt und Name
- **AND** die Zahl der offenen Meldungen sinkt
- **AND** das Protokoll nennt, wer sie erledigt hat

#### Scenario: Wieder geöffnet
- **WHEN** der Hauptadmin eine erledigte Meldung wieder öffnet
- **THEN** steht sie wieder unter den offenen

#### Scenario: Alte Meldungen
- **GIVEN** eine Meldung wurde vor mehr als 90 Tagen erledigt, eine andere ist seit mehr als 90 Tagen offen
- **WHEN** der Hauptadmin die Meldungen ansieht
- **THEN** gibt es die erledigte nicht mehr
- **AND** die offene steht weiter da

## MODIFIED Requirements

### Requirement: Bereiche des Admin-Bereichs
Das System SHALL den Admin-Bereich in Übersicht, Meldungen, Statistik, Konten, Spiele, Inhalte, Server, Einstellungen und Protokoll aufteilen. Auf einem großen Bildschirm SHALL er ein Menü am linken Rand haben und die Breite nutzen, auf einem Handy mit 360 Pixeln Breite ohne seitliches Scrollen bedienbar sein.

#### Scenario: PC
- **WHEN** der Hauptadmin den Admin-Bereich in einem 1440 Pixel breiten Fenster öffnet
- **THEN** steht das Menü links neben dem Inhalt

#### Scenario: Handy
- **WHEN** er ihn auf einem 360 Pixel breiten Handy öffnet
- **THEN** steht das Menü über dem Inhalt
- **AND** nichts ragt seitlich hinaus
