## ADDED Requirements

### Requirement: Spiel auf der LED-Wand
Das System SHALL in der Zuschaueransicht während einer Runde das Spiel auf einer LED-Wand im Studio zeigen. In ihrem Kopf SHALL die Nummer der Runde, der Name des Spiels und der Multiplikator stehen. Unter der Wand SHALL ein Lichtband zeigen, wie viel Zeit bleibt. Logo und Raum-Code SHALL neben oder über der Wand zu sehen sein, ohne etwas zu verdecken.

#### Scenario: Zweite Runde am Fernseher
- **GIVEN** eine Zuschaueransicht mit 1920 × 1080 Bildpunkten
- **WHEN** die zweite von fünf Runden läuft, ein Umfragebrett
- **THEN** stehen im Kopf der Wand „Runde 2 von 5“ und „Umfragebrett“
- **AND** der Raum-Code steht neben der Wand

### Requirement: Kamera nach Rundentyp
Das System SHALL ein Spiel aus einer von zwei Kameras zeigen, die der Rundentyp wählt. Von weitem SHALL die Wand breit über beiden Teams hängen, die an Pulten mit ihren Punkten stehen, dazwischen der Moderator. Von nahem SHALL die Wand zwischen den Teams stehen und die Punkte auf Schildern über ihnen. Ohne Angabe und auf Bildschirmen unter 1600 Pixeln Breite SHALL die nahe Kamera gelten. Auf 1920 × 1080 SHALL alles ohne Scrollen passen, auch mit 12 Spielern.

#### Scenario: Schätzduell von weitem
- **GIVEN** eine Zuschaueransicht mit 1920 × 1080 Bildpunkten
- **WHEN** ein Schätzduell läuft
- **THEN** hängt die Wand über beiden Teams
- **AND** auf den Pulten stehen die Punkte

#### Scenario: Stapelturm von nahem
- **GIVEN** eine Zuschaueransicht mit 1920 × 1080 Bildpunkten
- **WHEN** ein Stapelturm läuft
- **THEN** steht die Wand zwischen den Teams
- **AND** die Punkte hängen auf Schildern über den Teams

### Requirement: Lampe am Pult
Das System SHALL im Schätzduell neben jeder Figur am Pult eine Lampe zeigen, die angeht, sobald der Spieler geschätzt hat. Screenreader SHALL denselben Stand als Text bekommen. Was jemand geschätzt hat, SHALL die Lampe nicht verraten.

#### Scenario: Anna ist fertig
- **GIVEN** ein laufendes Schätzduell mit Anna und Ben
- **WHEN** Anna ihre Schätzung abschickt
- **THEN** leuchtet Annas Lampe
- **BUT** Bens Lampe bleibt dunkel

### Requirement: Kleine Animationen im Studio
Das System SHALL im Studio die Figuren eines Teams jubeln und seine Punkteanzeige kurz aufleuchten lassen, wenn es punktet. In den letzten 5 Sekunden SHALL das Lichtband blinken. Bei reduzierter Bewegung SHALL davon nichts in Bewegung sein.

#### Scenario: Rot punktet
- **GIVEN** eine Zuschaueransicht während einer Runde
- **WHEN** Team Rot Punkte bekommt
- **THEN** jubeln die Figuren von Team Rot
- **AND** die Punkteanzeige von Team Rot leuchtet kurz auf

### Requirement: Eigener Bildschirm im Studio
Das System SHALL im Schätzduell den Spielern dieselbe Bühne zeigen: die Wand mit der Frage oben, darunter das Lichtband und die Teams an ihren Pulten. Am PC SHALL das Eingabefeld in der Leiste am unteren Rand stehen, auf dem Handy unter dem eigenen Pult. Auf 1366 × 768 SHALL nichts gescrollt werden müssen.

#### Scenario: Eingabe am Laptop
- **GIVEN** Anna spielt an einem Laptop mit 1366 × 768 Bildpunkten
- **WHEN** eine Frage im Schätzduell läuft
- **THEN** stehen beide Teams auf einer Höhe unter der Wand
- **AND** das Eingabefeld steht in der Leiste am unteren Rand
- **AND** nichts muss gescrollt werden

#### Scenario: Tippen auf dem Handy
- **GIVEN** Ben spielt auf einem Handy
- **WHEN** Ben in das Eingabefeld tippt
- **THEN** weichen die Teams der Frage und dem Feld
