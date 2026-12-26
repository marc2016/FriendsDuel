## ADDED Requirements

### Requirement: Ruhiges Tempo zwischen den Fragen
Das System SHALL jede Frage eines Spiels mit Fragen in dieser Reihenfolge ablaufen lassen: Lesezeit, Antworten, Spannung, Auflösung, Zwischenstand.

- **Lesezeit** (4 Sekunden): Die Frage SHALL auf allen Bildschirmen zu sehen sein, die Antwortzeit noch nicht laufen und keine Antwort und kein Buzzer angenommen werden. Das SHALL für Umfragebrett, Schätzduell, Mehrheit gewinnt, Bluffen, Wo liegt das?, Ländersache und Stadt, Land, Fluss gelten. Spiele mit eigener Einleitung (Musikquiz, Bilderzoom, Undercover) und Spiele ohne Frage zum Lesen SHALL ihren bisherigen Ablauf behalten.
- **Spannung** (höchstens 6 Sekunden, je Antwort höchstens 1,5 Sekunden): Wo Antworten, Schätzungen oder Stimmen sonst alle auf einmal erscheinen (Schätzduell, Mehrheit gewinnt, Undercover-Abstimmung), SHALL das System sie vor der Auflösung einzeln nacheinander aufdecken. Punkte, Applaus und Reaktionen SHALL erst mit der Auflösung kommen. Ohne eine einzige Antwort SHALL die Spannung entfallen.
- **Zwischenstand** (5 Sekunden): Nach der Auflösung SHALL das System den Punktestand beider Teams mit den Punkten der laufenden Runde zeigen, bevor die nächste Frage beginnt, auch nach der letzten Frage einer Runde. Führt der Raum-Admin die Show weiter, SHALL der Zwischenstand bis zu seinem „Weiter“ stehen bleiben.

Die Längen SHALL für alle diese Spiele gleich sein. Der Raum-Admin SHALL in jedem Abschnitt anhalten können.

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
- **GIVEN** die Show geht automatisch weiter
- **AND** die Auflösung einer Frage ist vorbei und Team Rot hat Punkte bekommen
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
- **THEN** beginnt die Lesezeit von vorn, weil in der Pause niemand die Frage gesehen hat
- **AND** die Antwortzeit beginnt danach in voller Länge

#### Scenario: Gleiche Längen in allen Spielen
- **GIVEN** ein Abend mit Mehrheit gewinnt und Schätzduell
- **WHEN** in beiden Spielen eine Frage abläuft
- **THEN** dauern Lesezeit und Zwischenstand in beiden Spielen gleich lang

#### Scenario: Der Raum-Admin führt weiter
- **GIVEN** die Einstellung „Automatisch weiter“ ist aus
- **WHEN** die Auflösung einer Frage vorbei ist
- **THEN** bleibt der Zwischenstand stehen, bis der Raum-Admin „Weiter“ drückt

#### Scenario: Niemand hat geantwortet
- **GIVEN** im Schätzduell hat niemand geschätzt
- **WHEN** die Antwortzeit um ist
- **THEN** folgt die Auflösung ohne Spannung
