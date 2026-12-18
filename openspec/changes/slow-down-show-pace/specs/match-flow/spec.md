## ADDED Requirements

### Requirement: Ruhiges Tempo zwischen den Fragen
Das System SHALL jede Frage eines Spiels mit Fragen in dieser Reihenfolge ablaufen lassen: Lesezeit, Antworten, Spannung (nur wo mehrere Antworten aufgedeckt werden), Auflösung, Zwischenstand. Während der Lesezeit (etwa 4 Sekunden) SHALL die Frage auf allen Bildschirmen zu sehen sein, die Antwortzeit noch nicht laufen und keine Antwort und kein Buzzer angenommen werden. Während der Spannung (etwa 6 Sekunden) SHALL das System die Antworten einzeln nacheinander aufdecken. Der Zwischenstand (etwa 5 Sekunden) SHALL den Punktestand beider Teams zeigen, bevor die nächste Frage beginnt. Auch nach der letzten Frage einer Runde SHALL der Zwischenstand laufen, bevor die Rundenpause oder das Ergebnis des Abends beginnt. Die Längen SHALL für alle Spiele mit Fragen gleich sein. Hält der Raum-Admin an, SHALL jeder dieser Abschnitte wie heute stillstehen.

#### Scenario: Lesezeit vor der Antwortzeit
- **GIVEN** ein Schätzduell mit 30 Sekunden je Frage
- **WHEN** eine neue Frage beginnt
- **THEN** sehen alle Teilnehmer die Frage
- **AND** die 30 Sekunden beginnen erst nach etwa 4 Sekunden zu laufen

#### Scenario: Antwort während der Lesezeit
- **GIVEN** eine Frage ist in der Lesezeit
- **WHEN** ein Spieler eine Antwort abschickt
- **THEN** lehnt der Server die Antwort ab
- **AND** das Handy zeigt, dass gleich geantwortet werden kann

#### Scenario: Schätzungen einzeln aufdecken
- **GIVEN** im Schätzduell haben vier Spieler geschätzt und die Antwortzeit ist um
- **WHEN** die Spannung beginnt
- **THEN** erscheinen die vier Schätzungen nacheinander, nicht gleichzeitig
- **AND** erst danach folgt die Auflösung mit der richtigen Zahl

#### Scenario: Eine einzelne Antwort ohne Spannung
- **GIVEN** im Umfragebrett hat ein Spieler nach dem Buzzer eine Antwort gegeben
- **WHEN** die Antwort bewertet ist
- **THEN** folgt die Auflösung ohne Abschnitt Spannung

#### Scenario: Zwischenstand vor der nächsten Frage
- **GIVEN** die Auflösung einer Frage ist vorbei und Team Rot hat Punkte bekommen
- **WHEN** der Zwischenstand beginnt
- **THEN** sehen alle Teilnehmer den Punktestand beider Teams
- **AND** die nächste Frage beginnt erst nach etwa 5 Sekunden

#### Scenario: Buzzer während der Lesezeit
- **GIVEN** im Umfragebrett ist eine Frage in der Lesezeit
- **WHEN** ein Spieler buzzert
- **THEN** lehnt der Server den Buzzer ab

#### Scenario: Zwischenstand nach der letzten Frage
- **GIVEN** die Auflösung der letzten Frage einer Runde ist vorbei
- **WHEN** der Zwischenstand vorbei ist
- **THEN** beginnt erst jetzt die Rundenpause

#### Scenario: Anhalten in der Lesezeit
- **GIVEN** eine Frage ist in der Lesezeit
- **WHEN** der Raum-Admin anhält und nach einer Minute fortsetzt
- **THEN** läuft die Lesezeit mit der verbleibenden Zeit weiter
- **AND** die Antwortzeit beginnt danach in voller Länge

#### Scenario: Gleiche Längen in allen Spielen
- **GIVEN** ein Abend mit Mehrheit gewinnt und Wer bin ich?
- **WHEN** in beiden Spielen eine Frage abläuft
- **THEN** dauern Lesezeit und Zwischenstand in beiden Spielen gleich lang
