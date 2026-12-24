# Spec Delta

## Purpose

„Stille Post“ ist ein Rundentyp, in dem Sätze abwechselnd gezeichnet und beschrieben werden und sich dabei verändern. Am Ende sehen alle jede Kette und stimmen über den lustigsten Schritt ab.

Begriffe: Eine **Kette** beginnt mit dem **Startsatz** eines Spielers, ihrem ersten **Schritt**. Jeder weitere Schritt ist ein **Bild** oder eine **Beschreibung**. In einem **Durchgang** arbeitet jeder Spieler an genau einer Kette. Als Beispiel dienen Team Rot mit Anna, Ben und Eva und Team Blau mit Carla, Dennis und Finn.

## ADDED Requirements

### Requirement: Einstellungen der Stillen Post
Das System SHALL je Playlist-Eintrag das Paket der Startsätze (Standard: alle Pakete), die Zeit zum Zeichnen (Standard 60 Sekunden, 30 bis 120), die Zeit zum Beschreiben (Standard 30 Sekunden, 15 bis 90) und die Punkte je Stimme (Standard 1, 1 bis 10) führen und andere Werte mit einer deutschen Meldung ablehnen.

#### Scenario: Zu kurze Zeit zum Zeichnen
- **WHEN** der Raum-Admin 29 Sekunden zum Zeichnen einstellen will
- **THEN** wird das mit einer Meldung abgelehnt

#### Scenario: Unbekanntes Paket
- **WHEN** ein Eintrag ein Paket nennt, das es im Katalog nicht gibt
- **THEN** wird das mit einer Meldung abgelehnt

### Requirement: Startsätze
Das System SHALL mindestens 400 durchgesehene Startsätze in mehreren Paketen mitbringen. Jeder Satz SHALL höchstens 60 Zeichen haben. Lange nicht gespielte Sätze SHALL das System zuerst anbieten. Ist kein Satz eingeschaltet, SHALL das Spiel nicht zur Auswahl stehen und den Grund nennen.

#### Scenario: Schon gespielte Sätze kommen zuletzt
- **GIVEN** ein Satz wurde gerade angeboten
- **WHEN** wieder Sätze gezogen werden
- **THEN** kommen alle noch nicht angebotenen Sätze vor diesem

#### Scenario: Kein Satz eingeschaltet
- **GIVEN** alle Startsätze sind ausgeschaltet
- **WHEN** der Raum-Admin die Auswahl der Spiele öffnet
- **THEN** steht die Stille Post unter „Gerade nicht verfügbar“ mit einem Grund

### Requirement: Mindestens vier Spieler
Das System SHALL eine Runde mit weniger als vier Spielern sofort und ohne Punkte beenden. Beim Hinzufügen SHALL das Spiel sagen, dass es ab vier Spielern geht.

#### Scenario: Zu dritt
- **GIVEN** beim Start der Runde sind drei Spieler da
- **WHEN** die Stille Post beginnt
- **THEN** endet die Runde ohne Punkte

### Requirement: Startsatz wählen
Das System SHALL jedem Spieler drei Sätze anbieten, die kein anderer angeboten bekommt, solange der Katalog reicht. Reicht er nicht, SHALL jeder trotzdem mindestens einen Satz bekommen. Jeder SHALL 20 Sekunden Zeit haben. Wer nicht wählt oder vorher den Raum verlässt, SHALL den ersten der drei bekommen; die Kette läuft auch ohne diesen Spieler. Haben alle gewählt, SHALL es sofort weitergehen.

#### Scenario: Anna wählt
- **GIVEN** Anna sieht drei Sätze
- **WHEN** Anna den zweiten wählt
- **THEN** beginnt Annas Kette mit diesem Satz

#### Scenario: Finn wählt nicht
- **WHEN** die Zeit abläuft und Finn nicht gewählt hat
- **THEN** beginnt Finns Kette mit dem ersten der drei Sätze

#### Scenario: Finn wird beim Wählen entfernt
- **WHEN** der Raum-Admin Finn entfernt, bevor Finn gewählt hat
- **THEN** beginnt Finns Kette mit dem ersten der drei Sätze, und Finn bekommt keine Aufgabe
- **AND** wer noch nicht gewählt hat, behält seine Zeit

### Requirement: Weitergeben
Das System SHALL jede Kette in jedem Durchgang an einen anderen Spieler geben. Eine Kette SHALL höchstens fünf Schritte haben, den Startsatz eingerechnet, und nicht mehr, als es Spieler gibt. Kein Spieler SHALL in einer Kette zweimal vorkommen, und kein Spieler SHALL in einem Durchgang zwei Aufgaben haben. Bei gleich großen Teams SHALL sich Rot und Blau in jeder Kette abwechseln. Wer einen Satz bekommt, SHALL ihn zeichnen; wer ein Bild bekommt, SHALL es beschreiben.

#### Scenario: Sechs Spieler
- **WHEN** Anna, Ben, Eva, Carla, Dennis und Finn eine Runde spielen
- **THEN** gibt es sechs Ketten mit je fünf Schritten von fünf verschiedenen Spielern
- **AND** auf jeden Schritt von Rot folgt einer von Blau und umgekehrt

#### Scenario: Vier Spieler
- **WHEN** vier Spieler eine Runde spielen
- **THEN** hat jede der vier Ketten vier Schritte

### Requirement: Nur der letzte Schritt
Solange noch weitergegeben wird, SHALL das System einem Spieler nur den letzten Schritt der Kette zeigen, an der dieser gerade arbeitet, dazu, wessen Kette es ist und der wievielte Schritt. Die Zuschaueransicht SHALL dann nur zeigen, wer fertig ist, und keinen Satz und kein Bild.

#### Scenario: Ben beschreibt ein Bild
- **GIVEN** Carla hat Annas Satz „Ein Pinguin bestellt Pizza“ gezeichnet
- **WHEN** Ben an der Reihe ist
- **THEN** sieht Ben Carlas Bild
- **AND** kein anderer Spieler als Anna und Carla hat den Satz „Ein Pinguin bestellt Pizza“ bekommen, auch nicht in den Daten

#### Scenario: Fernseher beim Zeichnen
- **WHEN** alle zeichnen und Carla fertig ist
- **THEN** zeigt der Fernseher, dass Carla fertig ist, und weder Bild noch Satz

### Requirement: Zeichnen
Das System SHALL zum Zeichnen eine weiße Fläche mit den Farben von „Zeichnen & Raten“, Radierer, „Zurück“ und „Fertig“ anbieten. „Zurück“ SHALL den letzten Strich entfernen. Wer fertig ist, SHALL nichts mehr ändern können.

#### Scenario: Letzten Strich zurücknehmen
- **GIVEN** Carla hat zwei Striche gezeichnet
- **WHEN** Carla auf „Zurück“ tippt
- **THEN** bleibt nur der erste Strich, auch nach dem Neuladen der Seite

#### Scenario: Leeres Bild
- **GIVEN** Carla hat noch keinen Strich gezeichnet
- **WHEN** Carla fertig sein will
- **THEN** wird das mit einer Meldung abgelehnt

### Requirement: Beschreiben
Das System SHALL zum Beschreiben ein Textfeld für höchstens 80 Zeichen und „Fertig“ anbieten.

#### Scenario: Zu lange Beschreibung
- **WHEN** Ben 81 Zeichen abschickt
- **THEN** wird das mit einer Meldung abgelehnt

### Requirement: Ende eines Durchgangs
Ein Durchgang SHALL enden, sobald alle fertig sind oder die Zeit um ist. Zeichnen in einem Durchgang manche und beschreiben andere, SHALL für alle die längere der beiden Zeiten gelten, sonst die Zeit für die gemeinsame Aufgabe. Läuft die Zeit ab, SHALL zählen, was da ist, auch ein unfertiges Bild und ein getippter, nicht abgeschickter Text. Wer nichts hat oder den Raum verlassen hat, SHALL übersprungen werden; der Nächste bekommt dann den letzten vorhandenen Schritt der Kette.

#### Scenario: Unfertiges Bild
- **GIVEN** Carla hat einen Strich gezeichnet und nicht auf „Fertig“ getippt
- **WHEN** die Zeit abläuft
- **THEN** beschreibt Ben Carlas Bild mit diesem Strich

#### Scenario: Getippter Text
- **GIVEN** Ben hat „Ein Kellner“ getippt und nicht abgeschickt
- **WHEN** die Zeit abläuft
- **THEN** zeichnet Dennis „Ein Kellner“

#### Scenario: Gelöschter Text
- **GIVEN** Ben hat „Ein Kellner“ getippt und wieder gelöscht
- **WHEN** die Zeit abläuft
- **THEN** wird Ben übersprungen

#### Scenario: Manche zeichnen, andere beschreiben
- **GIVEN** in einem Durchgang zeichnet Ben, und Eva beschreibt
- **WHEN** der Durchgang mit den Standardzeiten beginnt
- **THEN** haben alle 60 Sekunden

#### Scenario: Carla zeichnet nichts
- **GIVEN** Carla hat Annas Satz bekommen und nichts gezeichnet
- **WHEN** die Zeit abläuft
- **THEN** bekommt Ben Annas Satz und zeichnet ihn

#### Scenario: Carla wird entfernt
- **GIVEN** nur Carla ist im laufenden Durchgang noch nicht fertig
- **WHEN** der Raum-Admin Carla entfernt
- **THEN** beginnt sofort der nächste Durchgang

### Requirement: Ketten zeigen
Das System SHALL nach dem letzten Durchgang alle Ketten nacheinander zeigen, auf jedem Gerät zugleich. Die Schritte einer Kette SHALL es von selbst nacheinander aufdecken, jeden mit Spieler und Team, und noch nicht aufgedeckte Schritte in keiner Sicht mitschicken. Nach dem Ergebnis der Abstimmung SHALL der Raum-Admin zur nächsten Kette weiterschalten, außer „Automatisch weiter“ ist an.

#### Scenario: Eine Kette läuft ab
- **WHEN** Annas Kette gezeigt wird
- **THEN** erscheinen Annas Satz, Carlas Bild, Bens Beschreibung, Dennis' Bild und Evas Beschreibung nacheinander und bleiben stehen
- **AND** vorher ist der nächste Schritt in keiner Sicht enthalten

#### Scenario: Der Raum-Admin schaltet weiter
- **GIVEN** „Automatisch weiter“ ist aus und das Ergebnis der ersten Kette steht da
- **WHEN** die Zeit für das Ergebnis um ist
- **THEN** beginnt die zweite Kette erst, wenn der Raum-Admin weiterschaltet

### Requirement: Abstimmen
Nach jeder Kette SHALL jeder Spieler 20 Sekunden lang genau einen Schritt wählen können, aber weder den eigenen noch den Startsatz. Haben alle gewählt, die wählen können, SHALL die Abstimmung enden. Bis dahin SHALL niemand fremde Stimmen sehen. Kann in einer Kette niemand wählen, etwa weil es nur den Startsatz gibt, SHALL die Abstimmung entfallen und gleich das Ergebnis ohne Stimmen erscheinen.

#### Scenario: Eigener Schritt
- **WHEN** Carla den eigenen Schritt wählen will
- **THEN** wird das mit einer Meldung abgelehnt

#### Scenario: Startsatz
- **WHEN** Carla den Startsatz wählen will
- **THEN** wird das mit einer Meldung abgelehnt

#### Scenario: Alle haben gewählt
- **WHEN** der letzte Spieler gewählt hat
- **THEN** zeigen alle Geräte sofort, welcher Schritt wie viele Stimmen hat

### Requirement: Wertung
Jede Stimme SHALL dem Team des gewählten Spielers die eingestellten Punkte bringen, aber nur, wenn sie aus dem anderen Team kommt. Bei ungleich großen Teams SHALL das System die Stimmen eines Teams mit der Größe des größeren Teams geteilt durch die Größe des Teams malnehmen, das für es stimmen kann. Gerundet SHALL erst am Ende der Runde werden, kaufmännisch. Es zählt die Teamgröße beim Start der Runde. Hat das andere Team keinen Spieler, SHALL es keine Punkte geben.

#### Scenario: Gleich große Teams
- **GIVEN** zwei Teams mit je drei Spielern und 1 Punkt je Stimme
- **WHEN** Carla zwei Stimmen von Rot und eine von Blau bekommt
- **THEN** bekommt Blau 2 Punkte

#### Scenario: Ungleiche Teams
- **GIVEN** Rot hat drei Spieler, Blau hat zwei, und es gibt 1 Punkt je Stimme
- **WHEN** Rot in der ganzen Runde vier Stimmen von Blau und Blau vier Stimmen von Rot bekommt
- **THEN** bekommt Rot 6 Punkte und Blau 4

### Requirement: Online und am Tisch
Das eigene Gerät SHALL allein zum Spielen reichen: am Handy mit dem Finger, am PC mit der Maus auf der Studiowand. Der Fernseher SHALL die Ketten groß mit Pfeilen von Schritt zu Schritt zeigen, fünf Schritte zugleich lesbar.

#### Scenario: Ohne Fernseher
- **GIVEN** niemand hat die Zuschaueransicht geöffnet
- **WHEN** vier Spieler am Handy und PC eine Runde spielen
- **THEN** sehen alle jede Kette und können abstimmen

### Requirement: Bots setzen aus
Bots SHALL in der Stillen Post nicht mitspielen und nicht zu den vier nötigen Spielern zählen.

#### Scenario: Bot im Raum
- **GIVEN** vier Menschen und ein Bot sind im Raum
- **WHEN** die Runde beginnt
- **THEN** gibt es vier Ketten, und der Bot setzt aus
