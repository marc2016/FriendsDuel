## ADDED Requirements

### Requirement: Fragespiele in 3D

Im 3D-Studio SHALL das System Mehrheit gewinnt, Schätzduell, Stadt Land Fluss, Quiztorte, Musikquiz und Bluff-Quiz von der ersten Frage bis zum Ende in 3D auf der Wand zeigen, mit allem, was die Zuschaueransicht dieser Spiele in Trickfilm zeigt. Alles Gezeigte SHALL Screenreadern weiter als Text vorliegen. Was im Spiel noch geheim ist, SHALL auch das 3D-Bild nicht zeigen.

#### Scenario: Fernseher zeigt ein Fragespiel

- **GIVEN** ein Raum hat den Look 3D-Show
- **AND** ein Fernseher zeigt die Zuschaueransicht
- **WHEN** eines der sechs Spiele läuft
- **THEN** zeigt die Wand Frage, Stand und Auflösung in 3D

#### Scenario: Lied bleibt geheim

- **GIVEN** im Musikquiz läuft ein Ausschnitt
- **WHEN** ein Team falsch geraten hat
- **THEN** zeigt die Wand den falschen Tipp
- **BUT** Titel, Interpret und Cover erst bei der Auflösung

#### Scenario: Spiel ohne Inhalte

- **GIVEN** der Katalog hatte nichts für die Runde
- **WHEN** die Runde beginnt
- **THEN** sagt die Wand, warum nichts zu spielen ist

### Requirement: Auflösungen in 3D

Die Auflösung eines Fragespiels SHALL ihr Ergebnis als Bild zeigen: bei Mehrheit gewinnt ein Turm je Antwort mit den Namen darauf und eine Krone auf der Mehrheit, beim Schätzduell alle Schätzungen und die richtige Zahl auf einem Zahlenstrahl oder, wenn sich dort Namen überdecken würden, als Liste, bei Stadt Land Fluss die Tabelle aller Wörter mit Punkten, bei der Quiztorte die Torten beider Teams mit ihren Stücken, beim Musikquiz Platte und Cover, beim Bluff-Quiz nacheinander Stimmen, Erfinder und Wahrheit. Alle Namen SHALL auch mit zwölf Spielern auf der Wand Platz finden.

#### Scenario: Team gewinnt ein Tortenstück

- **GIVEN** Team Rot spielt um das Stück eines Themas
- **WHEN** Team Rot richtig antwortet
- **THEN** kommt das Stück in der Farbe des Themas auf die Torte von Team Rot

#### Scenario: Schätzungen liegen zu dicht beieinander

- **GIVEN** so viele Schätzungen liegen nebeneinander, dass ihre Namen sich auf dem Zahlenstrahl überdecken würden
- **WHEN** die Auflösung kommt
- **THEN** zeigt die Wand die Schätzungen als Liste mit ihrem Abstand

#### Scenario: Antworten werden nacheinander aufgedeckt

- **GIVEN** alle haben bei Mehrheit gewinnt oder im Schätzduell geantwortet
- **WHEN** die Spannung vor der Auflösung läuft
- **THEN** öffnet sich eine Antwort nach der anderen
- **BUT** die noch geschlossenen Antworten sind nicht lesbar

### Requirement: Bedienung im 3D-Bild am eigenen Computer

Spielt jemand an PC oder Tablet mit, SHALL jeder Knopf auf der Wand genau dort bedienbar sein, wo das 3D-Bild ihn zeigt, mit Maus, Finger und Tastatur. Die eigene Wahl SHALL im 3D-Bild zu erkennen sein. Textfelder und die Prüfung der Wörter bei Stadt Land Fluss SHALL das System in ihrer gewohnten Zeichnung auf der Wand zeigen.

#### Scenario: Antwort am PC wählen

- **GIVEN** eine Mitspielerin sitzt mit dem Look 3D-Show am PC
- **AND** die Quiztorte zeigt eine Frage mit vier Antworten
- **WHEN** sie auf eine gezeigte Antwort klickt
- **THEN** ist diese Antwort gewählt und im 3D-Bild hervorgehoben

#### Scenario: Wörter am PC schreiben

- **GIVEN** ein Mitspieler sitzt mit dem Look 3D-Show am PC
- **WHEN** bei Stadt Land Fluss die Schreibzeit läuft
- **THEN** stehen seine Textfelder lesbar auf der Wand
- **BUT** kein 3D-Bild liegt darüber

### Requirement: Ruhige Fragespiele

Bei reduzierter Bewegung SHALL jede Änderung in den Fragespielen ohne Bewegung erscheinen. Die Schritte des Spiels, etwa Stimmen, Erfinder und Wahrheit im Bluff-Quiz, SHALL auch dann nacheinander kommen. Nach dem Neuladen SHALL der aktuelle Stand sofort dastehen, ohne dass vergangene Effekte noch einmal laufen.

#### Scenario: Reduzierte Bewegung

- **GIVEN** ein Gerät verlangt reduzierte Bewegung
- **WHEN** die Auflösung eines Fragespiels kommt
- **THEN** steht jeder ihrer Schritte sofort vollständig da
- **AND** nichts dreht sich, fliegt oder pulsiert

#### Scenario: Neuladen während der Auflösung

- **GIVEN** die Wand zeigt die Auflösung eines Fragespiels
- **WHEN** der Bildschirm neu geladen wird
- **THEN** steht das Ergebnis sofort da, ohne Einflug
