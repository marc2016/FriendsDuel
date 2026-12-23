# spectator-display Delta

## ADDED Requirements

### Requirement: Pause in der Talkshow-Ecke
Das System SHALL auf allen Bildschirmen zeigen, wie die Figuren aller Spieler in die Talkshow-Ecke gehen und sich auf die Sofas ihrer Teams setzen, solange der Abend angehalten ist. Der Moderator SHALL die Zeit mit wechselnden Sätzen überbrücken. Die laufende Aufgabe SHALL dabei nicht zu sehen sein; insoweit gelten die Anforderungen, die während einer Runde Inhalt und Podeste verlangen, in der Pause nicht. Auf Geräten mit reduzierter Bewegung SHALL die Szene ohne Laufen erscheinen.

#### Scenario: Raum-Admin hält an
- **GIVEN** eine Runde mit laufendem Zeitlimit
- **WHEN** der Raum-Admin den Abend anhält
- **THEN** gehen alle Figuren mit dem Moderator zu den Sofas
- **AND** alle Bildschirme zeigen „Pause“, den Punktestand und die Restzeit der Runde
- **BUT** die Aufgabe ist nicht zu sehen

#### Scenario: Moderator überbrückt
- **GIVEN** alle sitzen auf den Sofas
- **WHEN** etwa 12 Sekunden vergehen
- **THEN** sagt der Moderator auf allen Bildschirmen denselben neuen Satz

#### Scenario: Eingabe bleibt erhalten
- **GIVEN** ein Spieler hat eine Antwort getippt, aber nicht abgeschickt
- **WHEN** der Abend angehalten und fortgesetzt wird
- **THEN** steht die getippte Antwort noch im Feld

#### Scenario: Ein Team fehlt
- **GIVEN** der Abend hält an, weil bei einem Team niemand mehr verbunden ist
- **WHEN** die Figuren in der Talkshow-Ecke sind
- **THEN** nennt der Moderator das fehlende Team

#### Scenario: Handy zeigt das eigene Team
- **GIVEN** ein Spieler spielt am Handy
- **WHEN** der Abend angehalten ist
- **THEN** zeigt das Handy das Sofa seines Teams
- **AND** nur der Raum-Admin sieht den großen Knopf „Fortsetzen“
