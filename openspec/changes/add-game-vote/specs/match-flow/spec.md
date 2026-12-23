## ADDED Requirements

### Requirement: Abstimmung über die Spiele
Stimmen die Spieler ab, SHALL vor dem Abend eine Abstimmung über alle angebotenen Spiele laufen. Jeder verbundene Spieler SHALL auf dem eigenen Gerät abstimmen und seine Stimmen bis zum Ende ändern können; Bots und Zuschauer SHALL nicht abstimmen. Beim Wunschzettel und bei der Mehrheit SHALL jeder eine Stimme haben, sonst die eingestellte Zahl, auch mehrere für ein Spiel. Die Abstimmung SHALL enden, wenn alle verbundenen Spieler fertig sind, die Zeit um ist oder der Raum-Admin sie beendet. Alle Geräte SHALL den Stand laufend zeigen, außer bei „Überraschung“.

#### Scenario: Alle sind fertig
- **GIVEN** Anna und Ben stimmen ab
- **WHEN** beide „Fertig“ drücken
- **THEN** endet die Abstimmung vor Ablauf der Zeit

#### Scenario: Zu viele Stimmen
- **GIVEN** jeder hat 3 Stimmen und Ben hat alle vergeben
- **WHEN** Ben eine vierte Stimme abgeben will
- **THEN** lehnt das System ab

#### Scenario: Ein Spieler geht
- **GIVEN** alle außer Cleo sind fertig
- **WHEN** Cleos Verbindung abbricht
- **THEN** endet die Abstimmung und Cleos Stimmen zählen

#### Scenario: Abbrechen
- **WHEN** der Raum-Admin die Abstimmung abbricht
- **THEN** ist der Raum wieder in der Lobby und die Playlist unverändert

#### Scenario: Überraschung
- **GIVEN** die Vorschau steht auf „Überraschung“
- **WHEN** Ben abstimmt
- **THEN** sieht niemand den Stand
- **AND** die Gewinner sieht nur der Raum-Admin

### Requirement: Vom Ergebnis der Abstimmung zum Abend
Nach der Abstimmung SHALL das System die gewählten Spiele zeigen und hinter die Spiele der Playlist setzen: beim Wunschzettel jedes gewünschte Spiel einmal, bei „Mehrheit“ und „Stimmen verteilen“ höchstens die eingestellte Zahl mit den meisten Stimmen, beim Lostopf so viele gezogene Spiele, wobei jede Stimme ein Los ist. Bei Gleichstand und ganz ohne Stimmen SHALL das Los entscheiden. Ist „Automatisch weiter“ an und sind beide Teams da, SHALL der Abend nach kurzer Zeit von selbst beginnen, sonst auf Knopfdruck des Raum-Admins. Für den nächsten Abend SHALL die Playlist nur noch die Spiele des Raum-Admins enthalten.

#### Scenario: Mehrheit
- **GIVEN** es wird 1 Spiel gewählt, Stapelturm hat 2 Stimmen und Tabu 1
- **WHEN** die Abstimmung endet
- **THEN** wird Stapelturm gespielt

#### Scenario: Wunschzettel
- **GIVEN** Anna wünscht sich Tabu, Ben und Cleo wünschen sich Bildzoom
- **WHEN** die Abstimmung endet
- **THEN** kommen Bildzoom und Tabu auf die Playlist, jedes einmal

#### Scenario: Niemand stimmt ab
- **GIVEN** niemand hat eine Stimme abgegeben
- **WHEN** die Zeit um ist
- **THEN** zieht das Los die eingestellte Zahl an Spielen

#### Scenario: Nächster Abend
- **GIVEN** ein gesetztes Spiel und ein gewähltes wurden gespielt
- **WHEN** der Raum-Admin einen neuen Abend vorbereitet
- **THEN** steht nur das gesetzte Spiel auf der Playlist
