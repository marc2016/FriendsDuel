## ADDED Requirements

### Requirement: Problem aus dem Raum melden
Jeder Spieler SHALL in Lobby, Abstimmung, Spiel, Pause und Ergebnis ein Problem melden können, ohne den Raum zu verlassen. Zur Wahl stehen „Eine Frage oder Antwort stimmt nicht“, „Etwas funktioniert nicht“ und „Etwas anderes“. Das Spiel MUST dabei weiterlaufen. Zuschaueransichten MUST NOT melden können.

#### Scenario: Meldung mitten im Spiel
- **GIVEN** Ben spielt am Handy eine Runde
- **WHEN** er im Menü „Problem melden“ wählt, „Etwas funktioniert nicht“ beschreibt und absendet
- **THEN** bestätigt das Handy, dass die Meldung angekommen ist
- **AND** Ben spielt in derselben Runde weiter

#### Scenario: Großer Bildschirm
- **GIVEN** Anna spielt am PC
- **WHEN** sie die Fahne in der unteren Leiste drückt
- **THEN** öffnet sich dasselbe Formular

#### Scenario: Zuschaueransicht
- **GIVEN** ein Fernseher zeigt den Raum als Zuschaueransicht
- **THEN** gibt es dort keinen Weg, ein Problem zu melden

#### Scenario: Beschreibung fehlt
- **GIVEN** Ben hat „Etwas anderes“ gewählt
- **WHEN** er nichts beschreibt
- **THEN** kann er die Meldung nicht absenden

#### Scenario: Zu langer Text
- **WHEN** eine Meldung mit mehr als 300 Zeichen ankommt
- **THEN** lehnt der Server sie mit einer Begründung ab

### Requirement: Die Frage hängt von selbst an
Eine Meldung zu einer Frage oder Antwort SHALL die Einträge aus dem Katalog enthalten, die beim Öffnen des Formulars im Spiel waren, und braucht keinen Text. Nach einer Runde gelten deren letzte Einträge weiter, bis die nächste beginnt. Gibt es keinen Eintrag, MUST diese Auswahl fehlen. Ging die Verbindung seit dem Öffnen verloren, gilt der Augenblick des Absendens.

#### Scenario: Die nächste Frage kommt während des Tippens
- **GIVEN** Ben öffnet das Formular bei der ersten Frage
- **AND** inzwischen läuft die zweite Frage
- **WHEN** er die Meldung absendet
- **THEN** gehört die erste Frage zur Meldung

#### Scenario: Meldung nach der Runde
- **GIVEN** eine Runde ist gerade vorbei, und die nächste hat noch nicht begonnen
- **WHEN** Ben eine falsche Frage meldet
- **THEN** gehört die letzte Frage der Runde zur Meldung

#### Scenario: Verbindung verloren
- **GIVEN** Ben hat das Formular offen, und sein Handy hat die Verbindung verloren und wiederhergestellt
- **WHEN** er die Meldung absendet
- **THEN** gehört die Frage zur Meldung, die beim Absenden im Spiel ist

#### Scenario: Spiel ohne Fragen
- **GIVEN** es läuft ein Spiel ohne Katalog
- **WHEN** Ben das Formular öffnet
- **THEN** fehlt „Eine Frage oder Antwort stimmt nicht“

### Requirement: Angaben zur Meldung
Eine Meldung SHALL Zeitpunkt, Spitzname, Raum, Spiel, Gerät und Version des Servers enthalten. Das Formular MUST den Spieler darauf hinweisen, was der Betreiber sieht.

#### Scenario: Meldung aus der Lobby
- **GIVEN** in Bens Raum läuft kein Spiel
- **WHEN** er ein Problem meldet
- **THEN** enthält die Meldung Raum, Spitzname, Gerät und Version, aber kein Spiel

#### Scenario: Hinweis im Formular
- **WHEN** Ben das Formular öffnet
- **THEN** steht dort, dass der Betreiber Spitzname, Raum, Spiel und Gerät sieht

### Requirement: Grenze für Meldungen
Der Server SHALL je Raum höchstens 20 Meldungen in einer Stunde annehmen.

#### Scenario: Zu viele Meldungen
- **GIVEN** aus dem Raum kamen in der letzten Stunde 20 Meldungen
- **WHEN** Ben noch eine schickt
- **THEN** wird sie abgelehnt
- **AND** das Formular nennt den Grund und behält Bens Text
