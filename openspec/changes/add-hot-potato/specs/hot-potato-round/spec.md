# Spec Delta

## Purpose

Die heiße Kartoffel ist ein kurzes Minispiel als Rundentyp: Eine Kartoffel wandert zwischen den Spielern der beiden Teams hin und her und platzt nach einer geheimen Zeit; wer sie dann hält, bringt dem anderen Team Punkte. Die Spec legt Einstellungen, Durchgänge, Zündschnur, Abkühlen, Werfen, Platzen, Wertung, das Selbstspringen und die Sichten in beiden Spielmodi fest.

Begriffe in dieser Spec: Der **Halter** ist der Spieler, der die Kartoffel gerade hat. Ein **Durchgang** beginnt, wenn die Kartoffel bei einem Spieler erscheint, und endet, wenn sie **platzt**. Die **Zündschnur** ist die Zeit vom Beginn eines Durchgangs bis zum Platzen. **Abkühlen** heißt, dass der Halter 8-mal auf seinen Tippknopf tippt; erst danach darf er **werfen**, also die Kartoffel einem Spieler des anderen Teams geben. Ein **Platzer** ist ein Durchgang, der beim Halter geplatzt ist; er zählt gegen das Team des Halters. Als Beispiel dienen Team Rot mit Anna und Ben und Team Blau mit Carla und Dirk, in dieser Reihenfolge der Runde.

## ADDED Requirements

### Requirement: Heiße Kartoffel in der Auswahl
Das System SHALL den Rundentyp „Heiße Kartoffel“ in der Auswahl der Rundentypen immer anbieten, mit der Stufe Anfänger. Ein neuer Eintrag SHALL mit den Standardeinstellungen beginnen.

#### Scenario: Heiße Kartoffel aufnehmen
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin „Heiße Kartoffel“ zur Playlist hinzufügt
- **THEN** steht am Ende der Playlist ein Eintrag „Heiße Kartoffel“ mit 3 Durchgängen und 20 Punkten je Platzer

### Requirement: Einstellungen der heißen Kartoffel
Das System SHALL je Playlist-Eintrag diese Einstellungen führen, Standard in Klammern: Zahl der Durchgänge (3, erlaubt 1 bis 5) und Punkte je Platzer (20, erlaubt 1 bis 100). Ungültige Werte SHALL mit einer Meldung abgelehnt werden, die den Grund nennt. Die Kurzbeschreibung des Eintrags SHALL beide Werte nennen. Zündschnur, Zahl der Tipper und die Zeit bis zum Selbstspringen SHALL fest sein.

#### Scenario: Einstellungen ändern
- **GIVEN** die Playlist enthält einen Eintrag „Heiße Kartoffel“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 5 Durchgänge und 10 Punkte einstellt
- **THEN** zeigen alle Teilnehmer in der Kurzbeschreibung des Eintrags „5 Durchgänge · 10 Punkte je Platzer“

#### Scenario: Ungültige Werte
- **GIVEN** ein Eintrag „Heiße Kartoffel“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 0 oder 6 Durchgänge oder 0 oder 101 Punkte einstellen will
- **THEN** wird die Eingabe mit einer Meldung abgelehnt, die den Grund nennt
- **AND** der Eintrag behält seine bisherigen Einstellungen

### Requirement: Spieler in beiden Teams nötig
Die Runde SHALL nur stattfinden, wenn beide Teams zu Beginn mindestens einen Spieler in der Runde haben. Sonst SHALL sie sofort ohne Punkte enden.

#### Scenario: Ein Team ist leer
- **GIVEN** in der Runde spielt nur Team Rot mit Anna und Ben
- **WHEN** die Runde „Heiße Kartoffel“ beginnt
- **THEN** endet sie sofort, und kein Team bekommt Punkte

### Requirement: Beginn eines Durchgangs
Zu Beginn jedes Durchgangs SHALL das System die Kartoffel einem zufällig ausgelosten Spieler der Runde geben und die Zündschnur zufällig zwischen 20 und 45 Sekunden auslosen, für jeden Durchgang neu. Der erste Durchgang SHALL mit der Runde beginnen, jeder weitere 4 Sekunden nach dem Platzen des vorigen.

#### Scenario: Erster Durchgang
- **GIVEN** Team Rot spielt mit Anna und Ben, Team Blau mit Carla und Dirk
- **WHEN** die Runde beginnt
- **THEN** hält genau einer der vier die Kartoffel
- **AND** sie platzt frühestens 20 und spätestens 45 Sekunden später

#### Scenario: Nächster Durchgang
- **GIVEN** der Eintrag hat 3 Durchgänge, und die Kartoffel des ersten Durchgangs ist eben geplatzt
- **WHEN** 4 Sekunden vergehen
- **THEN** beginnt der zweite Durchgang mit einer neuen Kartoffel bei einem ausgelosten Spieler und einer neu ausgelosten Zündschnur

### Requirement: Geheime Zündschnur
Kein Gerät, keine Sicht und kein Effekt SHALL vor dem Platzen den Zeitpunkt des Platzens, die Länge der Zündschnur oder eine Restzeit des Durchgangs enthalten. Die Runde SHALL keine Restzeit und keinen Zeitbalken der Plattform zeigen, solange ein Durchgang läuft.

#### Scenario: Nichts verrät die Zündschnur
- **GIVEN** ein Durchgang läuft, und die Zündschnur ist 31 Sekunden lang
- **WHEN** ein Spieler, die Zuschaueransicht oder ein Gerät im Online-Modus die Sicht der Runde bekommt
- **THEN** enthält keine dieser Sichten die 31 Sekunden, den Zeitpunkt des Platzens oder eine Restzeit
- **AND** das Handy zeigt keinen Zeitbalken der Runde

### Requirement: Abkühlen durch Tippen
Nur der Halter SHALL tippen dürfen. Jeder angenommene Tipp SHALL den Zähler des Halters um eins erhöhen, bis 8. Ein Tipp, der weniger als 80 Millisekunden nach dem letzten angenommenen Tipp desselben Halters ankommt, SHALL nicht zählen, ohne Meldung. Bekommt ein Spieler die Kartoffel, SHALL sein Zähler bei 0 beginnen.

#### Scenario: Abkühlen
- **GIVEN** Ben hält die Kartoffel mit 0 Tippern
- **WHEN** Ben 8-mal im Abstand von 150 Millisekunden tippt
- **THEN** steht sein Zähler auf 8 von 8, und seine Wurfknöpfe sind bedienbar

#### Scenario: Zu schnelles Tippen zählt nicht
- **GIVEN** Ben hält die Kartoffel mit 3 Tippern
- **WHEN** zwei Tipps von Ben 30 Millisekunden nacheinander ankommen
- **THEN** zählt nur der erste, und der Zähler steht auf 4

#### Scenario: Tippen ohne Kartoffel
- **GIVEN** Ben hält die Kartoffel
- **WHEN** Carla tippt
- **THEN** ändert sich nichts, und Carlas Handy zeigt keinen Tippknopf

### Requirement: Werfen an einen gewählten Gegner
Der Halter SHALL nach dem Abkühlen die Kartoffel genau einem Spieler des anderen Teams zuwerfen, den er auf seinem Handy auswählt. Mit dem Wurf SHALL der gewählte Spieler sofort Halter sein, mit Zähler 0.

#### Scenario: Werfen
- **GIVEN** Ben hält die abgekühlte Kartoffel
- **WHEN** Ben auf seinem Handy „An Carla“ wählt
- **THEN** ist Carla Halterin mit 0 Tippern
- **AND** der Hauptbildschirm zeigt die Kartoffel von Ben zu Carla fliegen

### Requirement: Ungültige Würfe
Ein Wurf SHALL abgelehnt werden, wenn der Werfer nicht Halter ist („Du hast die Kartoffel gerade nicht.“), noch nicht abgekühlt hat („Erst abkühlen: noch 3× tippen.“ mit der fehlenden Zahl) oder das Ziel kein Spieler des anderen Teams in der Runde ist („Nur an einen Spieler des anderen Teams.“). Ein abgelehnter Wurf SHALL nichts ändern.

#### Scenario: Werfen vor dem Abkühlen
- **GIVEN** Ben hält die Kartoffel mit 5 Tippern
- **WHEN** ein Wurf von Ben an Carla ankommt
- **THEN** wird er mit „Erst abkühlen: noch 3× tippen.“ abgelehnt, und Ben bleibt Halter

#### Scenario: Werfen an das eigene Team
- **GIVEN** Ben hält die abgekühlte Kartoffel
- **WHEN** ein Wurf von Ben an Anna ankommt
- **THEN** wird er mit „Nur an einen Spieler des anderen Teams.“ abgelehnt, und Ben bleibt Halter

#### Scenario: Zwei Würfe kurz nacheinander
- **GIVEN** Ben hält die abgekühlte Kartoffel
- **WHEN** zwei Würfe von Ben an Carla und an Dirk kurz nacheinander ankommen
- **THEN** gilt der zuerst angekommene, Carla ist Halterin
- **AND** der zweite wird mit „Du hast die Kartoffel gerade nicht.“ abgelehnt

### Requirement: Platzen
Ist die Zündschnur abgelaufen, SHALL die Kartoffel beim dann aktuellen Halter platzen; maßgeblich ist, was der Server bis dahin angenommen hat. Ein Tipp oder Wurf, der danach ankommt, SHALL nicht mehr zählen. Nach dem Platzen SHALL 4 Sekunden lang zu sehen sein, bei wem sie geplatzt ist und welches Team die Punkte bekommt.

#### Scenario: Platzen beim Halter
- **GIVEN** Carla hält die Kartoffel
- **WHEN** die Zündschnur abläuft
- **THEN** platzt die Kartoffel bei Carla, und der Durchgang zählt als Platzer für Team Blau
- **AND** alle Geräte zeigen „Geplatzt bei Carla! +20 für Rot“

#### Scenario: Wurf kommt zu spät
- **GIVEN** Carla hält die abgekühlte Kartoffel
- **WHEN** die Zündschnur abläuft und erst danach Carlas Wurf an Ben ankommt
- **THEN** platzt die Kartoffel bei Carla
- **AND** der Wurf zählt nicht

### Requirement: Wertung
Für jeden Platzer SHALL das andere Team als das des Halters die eingestellten Punkte je Platzer bekommen. Punkte SHALL nie abgezogen werden. Die Runde SHALL nach dem letzten Durchgang und dessen 4 Sekunden enden und die Summe der Punkte je Team vergeben.

#### Scenario: Drei Durchgänge
- **GIVEN** der Eintrag hat 3 Durchgänge und 20 Punkte je Platzer
- **WHEN** die Kartoffel bei Carla, bei Anna und bei Dirk platzt
- **THEN** bekommt Team Rot 40 Punkte und Team Blau 20 Punkte
- **AND** kein Team verliert Punkte

### Requirement: Selbstspringen bei untätigem Halter
Hat der Halter 10 Sekunden, nachdem er die Kartoffel bekommen hat, noch nicht geworfen, SHALL die Kartoffel von selbst zu einem zufällig ausgelosten Spieler des anderen Teams springen, der dann Halter mit Zähler 0 ist. Das SHALL unabhängig davon gelten, ob der Halter verbunden ist. Die Zündschnur SHALL dabei weiterlaufen.

#### Scenario: Halter reagiert nicht
- **GIVEN** Dirk bekommt die Kartoffel und tippt nicht
- **WHEN** 10 Sekunden vergehen, ohne dass sie platzt
- **THEN** springt sie zu Anna oder Ben, und alle Geräte zeigen „Zu heiß! Sie springt von selbst.“

#### Scenario: Halter hat die Verbindung verloren
- **GIVEN** Dirks Handy verliert die Verbindung, während er die Kartoffel hält
- **WHEN** 10 Sekunden vergehen, ohne dass sie platzt
- **THEN** springt sie zu einem Spieler von Team Rot, und das Spiel geht weiter

#### Scenario: Platzen vor dem Selbstspringen
- **GIVEN** Dirk hält die Kartoffel seit 7 Sekunden
- **WHEN** die Zündschnur jetzt abläuft
- **THEN** platzt sie bei Dirk, und sie springt nicht mehr

### Requirement: Entfernte Spieler
Ein entfernter Spieler SHALL nicht mehr Halter oder Wurfziel sein. Hält er die Kartoffel, wenn er entfernt wird, SHALL sie sofort zu einem zufällig ausgelosten Spieler seines Teams springen. Hat danach ein Team keinen Spieler mehr in der Runde, SHALL die Runde sofort enden; der laufende Durchgang zählt nicht, Punkte aus beendeten Durchgängen SHALL vergeben werden.

#### Scenario: Halter wird entfernt
- **GIVEN** Carla hält die Kartoffel, Team Blau spielt mit Carla und Dirk
- **WHEN** der Raum-Admin Carla entfernt
- **THEN** ist Dirk Halter mit 0 Tippern
- **AND** auf den Handys von Anna und Ben gibt es keinen Wurfknopf für Carla mehr

#### Scenario: Letzter Spieler eines Teams wird entfernt
- **GIVEN** Team Blau spielt nur noch mit Dirk, und der erste Durchgang ist bei Dirk geplatzt
- **WHEN** der Raum-Admin Dirk im zweiten Durchgang entfernt
- **THEN** endet die Runde sofort
- **AND** Team Rot bekommt die 20 Punkte aus dem ersten Durchgang, der zweite Durchgang zählt nicht

### Requirement: Anhalten und später Beitritt
Im angehaltenen Spiel SHALL kein Tipp und kein Wurf angenommen werden, und weder Zündschnur noch die Zeit bis zum Selbstspringen SHALL weiterlaufen. Wer während der Runde dazukommt, SHALL ab der nächsten Runde mitspielen.

#### Scenario: Anhalten
- **GIVEN** Ben hält die Kartoffel seit 4 Sekunden, und die Zündschnur hat noch 12 Sekunden
- **WHEN** der Raum-Admin das Spiel 30 Sekunden anhält und fortsetzt
- **THEN** wurden Bens Tipps in der Pause nicht angenommen
- **AND** nach dem Fortsetzen platzt die Kartoffel nach weiteren 12 Sekunden, falls niemand sie vorher wirft, und sie springt frühestens 6 Sekunden nach dem Fortsetzen von selbst

#### Scenario: Später Beitritt
- **GIVEN** eine Runde „Heiße Kartoffel“ läuft
- **WHEN** Fritz Team Rot beitritt
- **THEN** ist Fritz in dieser Runde weder Halter noch Wurfziel
- **BUT** in der nächsten Runde spielt er mit

### Requirement: Laufende Runde übersteht einen Neustart
Eine laufende Runde SHALL einen Neustart des Servers überstehen, mit Halter, Zähler, Durchgang, Platzern und dem geheimen Zeitpunkt des Platzens.

#### Scenario: Neustart während eines Durchgangs
- **GIVEN** im zweiten Durchgang hält Anna die Kartoffel mit 6 Tippern, und der erste Durchgang ist bei Carla geplatzt
- **WHEN** der Server neu startet und das Spiel fortgesetzt wird
- **THEN** hält Anna die Kartoffel mit 6 Tippern, und der Platzer von Carla zählt weiter
- **AND** die Zündschnur läuft mit der Zeit weiter, die vor dem Neustart noch übrig war

### Requirement: Sicht auf dem Hauptbildschirm
Die Zuschaueransicht SHALL den Namen des Spiels, den Durchgang („Durchgang 2 von 3“), alle Spieler der Runde als Pixel-Figuren in einer Reihe, nach Teams geordnet, die Kartoffel über dem Halter mit „Heiß!“, den Zähler des Halters, die Platzer je Team und eine Zeile mit der Regel zeigen. Sie SHALL den Wurf als Flug der Kartoffel, das Selbstspringen und das Platzen als harmlosen Pixel-Puff mit Kartoffelbrei-Konfetti zeigen. Sie SHALL keine Bedienelemente haben.

#### Scenario: Hauptbildschirm am Tisch
- **GIVEN** Ben hält die Kartoffel mit 5 Tippern
- **WHEN** jemand die Zuschaueransicht öffnet
- **THEN** stehen Anna, Ben, Carla und Dirk in einer Reihe, Rot links, Blau rechts
- **AND** die Kartoffel schwebt über Ben, und darunter steht „Ben muss 8× tippen, dann darf er sie weiterwerfen“ mit seinem Stand 5 von 8

#### Scenario: Puff
- **GIVEN** Carla hält die Kartoffel
- **WHEN** sie platzt
- **THEN** zeigt der Hauptbildschirm über Carla einen Pixel-Puff mit Kartoffelbrei-Konfetti und „Geplatzt bei Carla! +20 für Rot“
- **AND** Carlas Figur schaut erschrocken

### Requirement: Sicht auf dem Handy
Das Handy SHALL im Sofa- und im Online-Modus dieselbe Sicht zeigen: oben die Reihe der Figuren klein mit der Kartoffel über dem Halter und den Platzern je Team. Wer nicht Halter ist, SHALL sehen, wer die Kartoffel gerade hat („Ben hat sie gerade“). Nach dem Platzen SHALL jedes Handy das Ergebnis des Durchgangs zeigen.

#### Scenario: Zuschauer am Handy
- **GIVEN** Ben hält die Kartoffel
- **WHEN** Carla auf ihr Handy schaut
- **THEN** sieht sie „Ben hat sie gerade“ und die Reihe der Figuren mit der Kartoffel über Ben
- **BUT** keinen Tippknopf und keine Wurfknöpfe

#### Scenario: Online ohne Hauptbildschirm
- **GIVEN** alle spielen online, jeder an seinem Gerät, und niemand hat die Zuschaueransicht offen
- **WHEN** Ben die Kartoffel an Carla wirft
- **THEN** sieht jeder auf seinem Gerät die Kartoffel von Ben zu Carla wandern
- **AND** Carlas Gerät zeigt jetzt den Tippknopf und die Wurfknöpfe „An Anna“ und „An Ben“

### Requirement: Steuerung des Halters auf dem Handy
Für den Halter SHALL das Handy „Du hast die Kartoffel!“, einen großen Tippknopf mit dem Stand („Tipp! 5/8“) und je Spieler des anderen Teams einen Wurfknopf mit Figur und Name („An Carla“) zeigen; die Wurfknöpfe SHALL erst nach dem Abkühlen bedienbar sein. Bekommt ein Spieler die Kartoffel, SHALL sein Handy vibrieren, wo das Gerät es kann.

#### Scenario: Halter am Handy
- **GIVEN** Ben hält die Kartoffel mit 5 Tippern
- **WHEN** Ben auf sein Handy schaut
- **THEN** sieht er „Du hast die Kartoffel!“, den Knopf „Tipp! 5/8“ und die Knöpfe „An Carla“ und „An Dirk“, beide noch nicht bedienbar

#### Scenario: Abgekühlt
- **GIVEN** Ben hält die Kartoffel mit 8 Tippern
- **WHEN** Ben auf sein Handy schaut
- **THEN** sind die Knöpfe „An Carla“ und „An Dirk“ bedienbar

### Requirement: Harmlose Darstellung
Texte und Grafiken der Runde SHALL eine Kartoffel und einen Puff zeigen und SHALL weder Sprengstoff, Bomben noch Explosionen zeigen oder nennen.

#### Scenario: Texte der Runde
- **GIVEN** die Runde „Heiße Kartoffel“ mit allen ihren Texten und Grafiken
- **WHEN** jemand sie durchsieht
- **THEN** kommen die Wörter „Bombe“, „Explosion“ und „Sprengstoff“ nicht vor
