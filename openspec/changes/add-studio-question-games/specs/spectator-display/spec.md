## ADDED Requirements

### Requirement: Fragespiele auf der breiten Wand
Das System SHALL die Fragespiele auf Bildschirmen ab 1600 Pixeln Breite auf der breiten Wand über beiden Teams zeigen. Hat ein Spiel eine Zeile oder Karte je Spieler, SHALL es bei vielen Spielern auf die hohe Wand zwischen den Teams wechseln. Auf 1920 × 1080 SHALL nichts gescrollt werden müssen, auch mit 12 Spielern.

#### Scenario: Undercover mit vielen Spielern
- **GIVEN** eine Zuschaueransicht mit 1920 × 1080 Bildpunkten
- **WHEN** Undercover mit 10 Spielern läuft
- **THEN** steht die Wand zwischen den Teams
- **BUT** mit 6 Spielern hängt sie über beiden Teams

### Requirement: Bedienung der Fragespiele auf dem eigenen Bildschirm
Das System SHALL den Spielern die Fragespiele auf derselben Bühne zeigen. Am PC SHALL die Leiste am unteren Rand Antwortfeld, Buzzer und Auswahlknöpfe tragen, auf dem Handy stehen sie bei der Frage oder unter dem eigenen Pult. Nur bei Stadt, Land, Fluss SHALL auch am PC auf der Wand geschrieben werden. Mit vier Spielern SHALL auf 1366 × 768 nichts gescrollt werden müssen.

#### Scenario: Abstimmen am PC
- **GIVEN** Ben spielt „Wer bin ich?“ an einem PC
- **WHEN** Anna eine Frage stellt
- **THEN** steht die Frage auf der Wand
- **AND** „Ja“, „Nein“ und „Weiß nicht“ stehen in der Leiste am unteren Rand

#### Scenario: Stadt, Land, Fluss am PC
- **GIVEN** Anna spielt an einem PC
- **WHEN** ein Durchgang läuft
- **THEN** stehen die Felder aller Kategorien auf der Wand
- **AND** „Stopp“ steht in der Leiste

### Requirement: Lampen und Lichtband in den Fragespielen
Das System SHALL in Fragespielen, in denen alle gleichzeitig antworten oder abstimmen, neben jeder Figur eine Lampe zeigen, die angeht, sobald der Spieler fertig ist. Sind die Spieler nacheinander dran, SHALL es keine Lampen geben, und das Lichtband SHALL nennen, wer am Zug ist. Was jemand gewählt hat, SHALL die Lampe nicht verraten.

#### Scenario: Abstimmung in Undercover
- **GIVEN** eine laufende Abstimmung mit Anna und Ben
- **WHEN** Anna abstimmt
- **THEN** leuchtet Annas Lampe
- **BUT** Bens Lampe bleibt dunkel

### Requirement: Ansage auf der Studiowand
Das System SHALL vor jedem bekannten Spiel dessen Karte auf der Wand zeigen: Name, Beispiel, die drei Schritte und die Einstellungen. Darunter SHALL jedes Team an seinem Pult stehen, und eine Lampe SHALL zeigen, wer angenommen hat. Der Moderator SHALL das Spiel ansagen. Ist das nächste Spiel noch offen, SHALL der Fernseher die Talkshow-Ecke zeigen.

#### Scenario: Ben nimmt an
- **GIVEN** die Ansage von Tabu mit Anna und Ben
- **WHEN** Ben „Annehmen“ drückt
- **THEN** leuchtet an Bens Platz die Lampe
- **BUT** Annas Lampe bleibt dunkel

#### Scenario: Das Glücksrad entscheidet
- **GIVEN** ein Abend mit Glücksrad
- **WHEN** eine Runde endet und das nächste Spiel noch offen ist
- **THEN** zeigt der Fernseher die Talkshow-Ecke mit dem Glücksrad

### Requirement: Konfetti am Pult
Das System SHALL Konfetti auf die Punkteanzeige eines Teams fallen lassen, wenn sich seine Punkte ändern. Bei reduzierter Bewegung SHALL kein Konfetti fallen.

#### Scenario: Blau punktet
- **GIVEN** ein Gerät mit eingeschalteten Animationen
- **WHEN** Team Blau Punkte bekommt
- **THEN** fällt Konfetti auf das Pult von Team Blau
