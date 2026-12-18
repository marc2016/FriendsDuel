## ADDED Requirements

### Requirement: Die Bühne ist ein Fernsehstudio
Das System SHALL hinter allen Bildschirmen eines Raums (Beitrittsseite, Lobby, Runden, Rundenpause, Ergebnis, Raum-Menü und Zuschaueransicht) dasselbe Fernsehstudio als Bühnenbild zeigen. Das Studio SHALL erkennbar zeigen: Scheinwerfer mit Lichtkegeln, eine LED-Wand in der Mitte mit dem Sendelogo (VS-Medaille in Rot, Gold und Blau), mindestens eine Kamera mit leuchtendem roten Aufnahmelicht und ein leuchtendes „On Air“-Schild. Der Boden SHALL links Team Rot, in der Mitte Gold und rechts Team Blau zeigen. Auf einem Bildschirm im Querformat SHALL die breite Fassung, im Hochformat die hohe Fassung erscheinen. Alle Spiele SHALL dasselbe Studio zeigen. Himmel, Sonne und Stadt der bisherigen Bühne SHALL nicht mehr erscheinen. Das gilt für den Look Pixel, seit #85 der einzige Look.

#### Scenario: Studio auf dem Fernseher
- **GIVEN** ein Raum, dessen Zuschaueransicht auf einem Bildschirm im Querformat offen ist
- **WHEN** die Lobby angezeigt wird
- **THEN** steht hinter der Lobby das Fernsehstudio in der breiten Fassung
- **AND** es zeigt Scheinwerfer, LED-Wand mit Sendelogo, Kamera mit rotem Licht und „On Air“-Schild
- **BUT** es zeigt keinen Himmel, keine Sonne und keine Stadt

#### Scenario: Studio auf dem Handy
- **GIVEN** ein Spieler hat den Raum auf einem Handy im Hochformat offen
- **WHEN** eine Runde läuft
- **THEN** steht hinter seiner Spielansicht das Fernsehstudio in der hohen Fassung

#### Scenario: Gleiches Studio in jedem Spiel
- **GIVEN** ein Abend mit den Runden Schätzduell und Wer bin ich?
- **WHEN** nacheinander beide Runden laufen
- **THEN** zeigen beide Runden dasselbe Fernsehstudio

#### Scenario: Teamseiten auf dem Boden
- **GIVEN** das Fernsehstudio wird in der breiten Fassung gezeigt
- **WHEN** man den Boden betrachtet
- **THEN** ist die linke Seite rot, die Mitte gold und die rechte Seite blau

#### Scenario: Text bleibt lesbar
- **GIVEN** eine Frage steht in einer Runde vor dem Fernsehstudio
- **WHEN** der Kontrast des Textes zu seinem Hintergrund gemessen wird
- **THEN** beträgt er mindestens 4,5 zu 1
