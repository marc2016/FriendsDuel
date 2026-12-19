## MODIFIED Requirements

### Requirement: Abend starten
Das System SHALL dem Raum-Admin erlauben, den Abend aus der Lobby zu starten, sobald die Playlist mindestens einen Eintrag enthält und die Mindestbesetzung der Teams erfüllt ist. Mit dem Start stehen beide Teams bei 0 Punkten. Nach dem Start SHALL der Abend in dieser Reihenfolge ablaufen: Intro des roten Teppichs und Begrüßung durch den Moderator, soweit sie laufen, dann die Ankündigungskarte der ersten Runde, dann die erste Runde mit ihrem Start-Band.

#### Scenario: Erfolgreicher Start
- **GIVEN** ein Raum in der Lobby mit mindestens einem Playlist-Eintrag und mindestens einem verbundenen Spieler je Team
- **WHEN** der Raum-Admin den Abend startet
- **THEN** sehen alle Teilnehmer zuerst Intro und Begrüßung, danach die Ankündigungskarte der ersten Runde der Playlist
- **AND** beide Teams stehen bei 0 Punkten

#### Scenario: Start ohne Intro
- **GIVEN** ein Raum, in dem Intro und Begrüßung abgeschaltet sind
- **WHEN** der Raum-Admin den Abend startet
- **THEN** sehen alle Teilnehmer sofort die Ankündigungskarte der ersten Runde

#### Scenario: Leere Playlist
- **GIVEN** ein Raum in der Lobby mit leerer Playlist
- **WHEN** der Raum-Admin den Abend starten will
- **THEN** startet der Abend nicht
- **AND** er sieht den Hinweis, dass mindestens eine Runde nötig ist

#### Scenario: Start durch Nicht-Admin
- **GIVEN** ein Raum in der Lobby, der alle Startbedingungen erfüllt
- **WHEN** ein Spieler ohne die Rolle Raum-Admin den Abend starten will
- **THEN** wird der Start abgelehnt

### Requirement: Rundenpause
Das System SHALL vor jeder Runde eine Rundenpause ohne Zeitlimit einlegen, die die nächste Runde mit der Ankündigungskarte vorstellt: vor der ersten Runde nach dem Start des Abends (und nach Intro und Begrüßung, falls diese laufen), danach nach jeder Runde außer der letzten. Die nächste Runde beginnt, sobald alle verbundenen Spieler die Karte angenommen haben oder der Raum-Admin sie startet.

#### Scenario: Alle sind bereit
- **GIVEN** ein Abend ist in der Rundenpause und alle verbundenen Spieler bis auf einen haben angenommen
- **WHEN** dieser letzte Spieler „Annehmen“ drückt
- **THEN** beginnt die nächste Runde

#### Scenario: Raum-Admin wartet nicht
- **GIVEN** ein Abend ist in der Rundenpause und nicht alle verbundenen Spieler haben angenommen
- **WHEN** der Raum-Admin die nächste Runde startet
- **THEN** beginnt die nächste Runde sofort

#### Scenario: Abwesende halten nicht auf
- **GIVEN** ein Abend ist in der Rundenpause und ein Spieler ist getrennt
- **WHEN** alle verbundenen Spieler angenommen haben
- **THEN** beginnt die nächste Runde, ohne auf den getrennten Spieler zu warten

#### Scenario: Pause vor der ersten Runde
- **GIVEN** ein Raum in der Lobby, der alle Startbedingungen erfüllt
- **WHEN** der Raum-Admin den Abend startet und Intro und Begrüßung vorbei sind
- **THEN** ist der Abend in der Rundenpause vor Runde 1
- **AND** die erste Runde zeigt noch keine ablaufende Zeit

#### Scenario: Fortsetzen überspringt die Karte nicht
- **GIVEN** das Intro des roten Teppichs läuft
- **WHEN** der Raum-Admin „Fortsetzen“ wählt
- **THEN** erscheint die Ankündigungskarte der ersten Runde
- **BUT** die erste Runde beginnt noch nicht

#### Scenario: Start-Band erst nach der Karte
- **GIVEN** die Ankündigungskarte vor Runde 1 ist offen
- **WHEN** alle verbundenen Spieler angenommen haben
- **THEN** zeigen alle Bildschirme das Start-Band der Runde
- **AND** die Zuschaueransicht spielt erst jetzt den Klang für den Rundenstart

### Requirement: Anhalten und Fortsetzen
Das System SHALL dem Raum-Admin erlauben, einen laufenden Abend anzuhalten und fortzusetzen, in einer Runde ebenso wie in der Rundenpause. Solange das Spiel angehalten ist, stehen alle Zeitlimits still, und kein Spieler kann eine Spielaktion ausführen oder die Ankündigungskarte annehmen.

#### Scenario: Anhalten hält die Zeit an
- **GIVEN** in einer Runde läuft ein Zeitlimit mit 12 verbleibenden Sekunden
- **WHEN** der Raum-Admin das Spiel anhält und später fortsetzt
- **THEN** läuft das Zeitlimit mit 12 Sekunden weiter

#### Scenario: Aktion bei angehaltenem Spiel
- **GIVEN** der Raum-Admin hat den Abend angehalten
- **WHEN** ein Spieler buzzert oder eine Antwort abschickt
- **THEN** wird die Aktion nicht gewertet
- **AND** er sieht, dass das Spiel angehalten ist

#### Scenario: Fortsetzen durch Nicht-Admin
- **GIVEN** der Abend ist angehalten
- **WHEN** ein Spieler ohne die Rolle Raum-Admin fortsetzen will
- **THEN** wird das abgelehnt
- **AND** das Spiel bleibt angehalten

## ADDED Requirements

### Requirement: Ankündigungskarte vor jedem Spiel
Das System SHALL in jeder Rundenpause eine Ankündigungskarte der nächsten Runde zeigen. Die Karte SHALL enthalten: „Runde n von m“, den Namen des Spiels, einen Beispielclip, die Kurzbeschreibung des Spiels, drei Schritte „So geht's“, die Einstellungen der Runde und, wer schon angenommen hat. Auf dem großen Bildschirm SHALL der Moderator neben der Karte stehen und das Spiel mit einem Satz ansagen, der den Namen des Spiels nennt. Der Beispielclip SHALL sich wiederholen und sichtbar als Beispiel gekennzeichnet sein. Spieler SHALL auf ihrem Gerät einen Knopf „Annehmen“ sehen, bis sie angenommen haben; die Zuschaueransicht SHALL keinen solchen Knopf haben.

#### Scenario: Karte auf dem Fernseher
- **GIVEN** ein Abend mit fünf Runden, als zweites Spiel Schätzduell mit 5 Fragen und 30 Sekunden je Frage
- **WHEN** die Rundenpause vor Runde 2 beginnt
- **THEN** zeigt die Zuschaueransicht eine Karte mit „Runde 2 von 5“, „Schätzduell“, dem Beispielclip, der Kurzbeschreibung, drei Schritten „So geht's“ und „5 Fragen · 30 s je Frage“
- **AND** der Beispielclip ist als Beispiel gekennzeichnet
- **AND** der Moderator steht neben der Karte mit einem Satz, der „Schätzduell“ nennt
- **BUT** die Zuschaueransicht hat keinen Knopf „Annehmen“

#### Scenario: Karte auf dem Handy
- **GIVEN** die Rundenpause vor Runde 2 läuft und Anna hat noch nicht angenommen
- **WHEN** Anna auf ihr Handy schaut
- **THEN** sieht sie dieselbe Karte kompakt und einen Knopf „Annehmen“

#### Scenario: Stand der Zusagen
- **GIVEN** die Rundenpause läuft mit Anna, Ben, Carla und Dennis
- **WHEN** Anna, Ben und Carla angenommen haben
- **THEN** zeigt die Karte auf allen Bildschirmen Anna, Ben und Carla als bereit und Dennis als ausstehend

#### Scenario: Nach dem Annehmen
- **GIVEN** Anna hat in der Rundenpause angenommen
- **WHEN** sie auf ihr Handy schaut
- **THEN** sieht sie die Karte ohne Knopf „Annehmen“ und einen Hinweis, dass auf die anderen gewartet wird

#### Scenario: Annehmen außerhalb der Rundenpause
- **GIVEN** eine Runde läuft
- **WHEN** ein Spieler eine Nachricht zum Annehmen schickt
- **THEN** lehnt der Server das ab

### Requirement: Jedes Spiel bringt seine Ankündigung mit
Das System SHALL für jeden angebotenen Rundentyp drei Schritte „So geht's“ und einen Beispielclip haben, zusätzlich zu Name, Kurzbeschreibung und Cover. Eine automatische Prüfung SHALL fehlschlagen, wenn einem registrierten Rundentyp Schritte oder Beispielclip fehlen.

#### Scenario: Alle Spiele vollständig
- **GIVEN** alle registrierten Rundentypen
- **WHEN** die Prüfung läuft
- **THEN** hat jeder Rundentyp drei Schritte „So geht's“ und einen Beispielclip

#### Scenario: Neues Spiel ohne Clip
- **GIVEN** ein neuer Rundentyp ohne Beispielclip
- **WHEN** die Prüfung läuft
- **THEN** schlägt sie fehl und nennt den Rundentyp
