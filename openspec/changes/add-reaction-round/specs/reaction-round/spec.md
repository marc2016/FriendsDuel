# Spec Delta

## Purpose

Die Reaktionsrunde ist ein Rundentyp, in dem alle Spieler beider Teams auf ein Signal warten und das Team des Spielers mit der kürzesten gültigen Reaktionszeit die Punkte bekommt. Sie legt Einstellungen, Ablauf, faire Messung, Wertung, Sichten in beiden Spielmodi und das Verbergen fremder Drücke fest.

Begriffe in dieser Spec: Ein **Durchgang** ist einmal Warten, Signal und Wertung. Das **Signal** ist der Moment, in dem ein Gerät von „Warten …“ auf „JETZT!“ wechselt. Die **Reaktionszeit** eines Spielers ist die Zeit zwischen dem Signal auf seinem eigenen Gerät und seinem Druck auf diesem Gerät, in ganzen Millisekunden. Ein **Frühstart** ist ein Druck vor dem Signal oder mit einer Reaktionszeit unter 100 ms. Das **Reaktionsfenster** sind die 3 Sekunden nach dem Signal, in denen ein Druck zählt. Die **Wertung** ist der Abschnitt nach einem Durchgang, in dem die Rangliste zu sehen ist. Als Beispiel spielen Team Rot mit Anna und Ben und Team Blau mit Carla und Dirk.

## ADDED Requirements

### Requirement: Reaktionsrunde in der Auswahl
Das System SHALL den Rundentyp „Reaktionsrunde“ in der Auswahl der Rundentypen anbieten. Ein neuer Eintrag SHALL mit den Standardeinstellungen beginnen.

#### Scenario: Reaktionsrunde aufnehmen
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin „Reaktionsrunde“ zur Playlist hinzufügt
- **THEN** steht am Ende der Playlist ein Eintrag „Reaktionsrunde“ mit 5 Durchgängen und 10 Punkten je Durchgang

### Requirement: Einstellungen der Reaktionsrunde
Das System SHALL je Playlist-Eintrag der Reaktionsrunde diese Einstellungen führen, Standard in Klammern: Zahl der Durchgänge (5, erlaubt 1 bis 10) und Punkte je Durchgang (10, erlaubt 1 bis 100). Ungültige Werte SHALL mit einer Meldung abgelehnt werden, die den Grund nennt.

#### Scenario: Einstellungen ändern
- **GIVEN** die Playlist enthält einen Eintrag „Reaktionsrunde“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 3 Durchgänge und 20 Punkte einstellt
- **THEN** zeigen alle Teilnehmer „3 Durchgänge · 20 Punkte“ in der Kurzbeschreibung des Eintrags
- **AND** die Runde dieses Eintrags wird mit 3 Durchgängen zu je 20 Punkten gespielt

#### Scenario: Ungültige Werte
- **GIVEN** ein Eintrag „Reaktionsrunde“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 0 oder 11 Durchgänge oder 0 oder 101 Punkte einstellen will
- **THEN** wird die Eingabe mit einer Meldung abgelehnt, die den Grund nennt
- **AND** der Eintrag behält seine bisherigen Einstellungen

### Requirement: Ablauf eines Durchgangs
Das System SHALL jeden Durchgang mit „Warten …“ beginnen und das Signal nach einer je Durchgang zufälligen Wartezeit von 2 bis 7 Sekunden geben. Jeder teilnehmende Spieler SHALL einmal drücken können. Die Wertung SHALL beginnen, sobald alle gedrückt haben, spätestens 5 Sekunden nach dem Signal, und 6 Sekunden stehen bleiben; danach SHALL der nächste Durchgang beginnen oder nach dem letzten die Runde enden.

#### Scenario: Alle drücken
- **GIVEN** ein Durchgang läuft, und das Signal ist gekommen
- **WHEN** Anna, Ben, Carla und Dirk innerhalb einer Sekunde drücken
- **THEN** beginnt die Wertung, sobald alle vier Drücke angekommen sind

#### Scenario: Jemand drückt nicht
- **GIVEN** das Signal ist gekommen, und Anna, Ben und Carla haben gedrückt
- **WHEN** Dirk nicht drückt
- **THEN** beginnt die Wertung 5 Sekunden nach dem Signal
- **AND** Dirk steht in der Rangliste mit „keine Zeit“

#### Scenario: Wartezeit ist nicht vorhersehbar
- **GIVEN** eine Runde mit 10 Durchgängen
- **WHEN** sie gespielt wird
- **THEN** liegt die Wartezeit jedes Durchgangs zwischen 2 und 7 Sekunden
- **AND** nicht alle Durchgänge haben dieselbe Wartezeit

#### Scenario: Weiter zum nächsten Durchgang
- **GIVEN** die Wertung des ersten von 3 Durchgängen wird gezeigt
- **WHEN** 6 Sekunden vergangen sind
- **THEN** beginnt der zweite Durchgang mit „Warten …“

#### Scenario: Letzter Durchgang
- **GIVEN** die Wertung des letzten Durchgangs wird gezeigt
- **WHEN** 6 Sekunden vergangen sind
- **THEN** endet die Runde, und der Abend geht mit der Rundenpause oder dem Ergebnis weiter

### Requirement: Messung der Reaktionszeit auf dem Gerät
Das System SHALL die Reaktionszeit auf dem Gerät des Spielers messen, vom Signal auf diesem Gerät bis zur Berührung oder zum Tastendruck dort; ein Druck zählt beim Berühren, nicht beim Loslassen. Wann der Druck innerhalb der Frist von 5 Sekunden nach dem Signal beim Server ankommt, SHALL keine Rolle spielen. Eine Reaktionszeit über 3000 ms SHALL als „keine Zeit“ gelten.

#### Scenario: Langsame Verbindung kostet keine Zeit
- **GIVEN** Carlas Verbindung braucht 400 ms bis zum Server, Annas 20 ms
- **WHEN** Carla 230 ms nach dem Signal auf ihrem Gerät drückt und Anna 260 ms nach dem Signal auf ihrem Gerät
- **THEN** stehen in der Rangliste Carla mit 230 ms auf Platz 1 und Anna mit 260 ms auf Platz 2
- **AND** Team Blau bekommt die Punkte, obwohl Annas Druck zuerst beim Server war

#### Scenario: Druck beim Berühren
- **GIVEN** das Signal ist auf Bens Handy gekommen
- **WHEN** Ben 250 ms danach den Knopf berührt und ihn 120 ms später loslässt
- **THEN** zählt seine Reaktionszeit als 250 ms

#### Scenario: Zu langsam
- **GIVEN** das Signal ist auf Dirks Gerät gekommen
- **WHEN** Dirk 3200 ms danach drückt
- **THEN** steht Dirk in der Rangliste mit „keine Zeit“
- **AND** sein Druck bringt keine Punkte

#### Scenario: Gedrückt mit der Tastatur
- **GIVEN** Anna spielt online an einem Rechner mit Tastatur
- **WHEN** sie nach dem Signal die Leertaste drückt
- **THEN** zählt das als ihr Druck mit der Zeit vom Signal bis zum Niederdrücken der Taste

### Requirement: Frühstart
Das System SHALL einen Druck vor dem Signal und einen Druck mit einer Reaktionszeit unter 100 ms als Frühstart werten. Ein Spieler mit Frühstart SHALL für diesen Durchgang ausscheiden, keine Reaktionszeit bekommen und im selben Durchgang nicht noch einmal drücken können. Ein Frühstart SHALL keine Strafpunkte bringen; im nächsten Durchgang SHALL der Spieler wieder mitspielen.

#### Scenario: Vor dem Signal gedrückt
- **GIVEN** Ben wartet auf das Signal
- **WHEN** er drückt, bevor das Signal auf seinem Gerät kommt
- **THEN** zeigt sein Gerät sofort „Zu früh!“, und er kann in diesem Durchgang nicht mehr drücken
- **AND** in der Rangliste steht Ben mit „zu früh“

#### Scenario: Unplausibel schnell
- **GIVEN** das Signal ist auf Annas Gerät gekommen
- **WHEN** Anna 80 ms danach drückt
- **THEN** zählt ihr Druck als Frühstart, und sie steht in der Rangliste mit „zu früh“

#### Scenario: Genau an der Grenze
- **GIVEN** das Signal ist auf Annas Gerät gekommen
- **WHEN** Anna genau 100 ms danach drückt
- **THEN** zählt ihre Reaktionszeit als 100 ms

#### Scenario: Wieder dabei im nächsten Durchgang
- **GIVEN** Ben hatte im ersten Durchgang einen Frühstart
- **WHEN** der zweite Durchgang beginnt
- **THEN** darf Ben wieder drücken
- **AND** der Punktestand seines Teams ist durch den Frühstart unverändert

### Requirement: Wertung eines Durchgangs
Das System SHALL nach jedem Durchgang die gültigen Reaktionszeiten vergleichen. Das Team des Spielers mit der kürzesten gültigen Reaktionszeit SHALL die eingestellten Punkte des Durchgangs bekommen. Haben Spieler beider Teams dieselbe kürzeste Reaktionszeit in Millisekunden, SHALL jedes der beiden Teams die Punkte bekommen. Ein Team SHALL je Durchgang die Punkte höchstens einmal bekommen. Hat niemand eine gültige Reaktionszeit, SHALL kein Team Punkte bekommen.

#### Scenario: Schnellster gewinnt
- **GIVEN** im Durchgang haben Anna 312 ms, Ben 287 ms, Carla 241 ms und Dirk 305 ms
- **WHEN** der Durchgang gewertet wird
- **THEN** ist Carla die Schnellste
- **AND** Team Blau bekommt 10 Punkte, Team Rot 0

#### Scenario: Gleichstand zwischen den Teams
- **GIVEN** im Durchgang haben Ben und Carla je 250 ms, Anna und Dirk sind langsamer
- **WHEN** der Durchgang gewertet wird
- **THEN** bekommen Team Rot und Team Blau je 10 Punkte

#### Scenario: Schnellste im selben Team
- **GIVEN** im Durchgang haben Anna 230 ms und Ben 240 ms, Carla und Dirk sind langsamer
- **WHEN** der Durchgang gewertet wird
- **THEN** bekommt Team Rot 10 Punkte, nicht 20

#### Scenario: Frühstart des Schnellsten
- **GIVEN** im Durchgang hat Carla einen Frühstart, Anna hat 290 ms, Ben 310 ms, Dirk 330 ms
- **WHEN** der Durchgang gewertet wird
- **THEN** ist Anna die Schnellste, und Team Rot bekommt 10 Punkte

#### Scenario: Alle zu früh oder ohne Druck
- **GIVEN** im Durchgang haben Anna und Carla einen Frühstart, und Ben und Dirk haben nicht gedrückt
- **WHEN** der Durchgang gewertet wird
- **THEN** bekommt kein Team Punkte

### Requirement: Rangliste eines Durchgangs
Das System SHALL in der Wertung allen Teilnehmern gleichzeitig eine Rangliste zeigen: alle Spieler der Runde mit Name, Team und Reaktionszeit in ganzen Millisekunden, aufsteigend nach Zeit, darunter die Spieler mit „zu früh“ und zuletzt die mit „keine Zeit“. Die Schnellsten SHALL als Gewinner des Durchgangs markiert sein, zusammen mit den Punkten, die ihr Team bekommt.

#### Scenario: Was die Rangliste zeigt
- **GIVEN** im Durchgang haben Anna 312 ms, Carla 241 ms, Ben einen Frühstart, und Dirk hat nicht gedrückt
- **WHEN** der Durchgang gewertet wird
- **THEN** sehen alle Teilnehmer die Reihenfolge Carla „241 ms“, Anna „312 ms“, Ben „zu früh“, Dirk „keine Zeit“
- **AND** Carla ist als Gewinnerin markiert, mit „+10“ für Team Blau

### Requirement: Fremde Drücke bleiben bis zur Wertung verborgen
Das System MUST vor der Wertung eines Durchgangs keinem Teilnehmer übermitteln, ob oder wann ein anderer Spieler gedrückt hat oder ob er einen Frühstart hatte, auch nicht dem Raum-Admin, dem eigenen Team oder einer Zuschaueransicht. Ein Spieler SHALL seinen eigenen Druck mit seiner Reaktionszeit oder „Zu früh!“ sofort auf seinem Gerät sehen. Kein Gerät SHALL vor dem Signal anzeigen, wann das Signal kommt, auch nicht als Restzeit oder Zeitbalken.

#### Scenario: Daten der Mitspieler
- **GIVEN** das Signal ist gekommen, Anna hat mit 230 ms gedrückt, und die Wertung hat noch nicht begonnen
- **WHEN** Ben, Carla, der Raum-Admin oder eine Zuschaueransicht die Daten untersuchen, die ihr Gerät empfängt
- **THEN** finden sie darin weder Annas Zeit noch den Hinweis, dass Anna gedrückt hat

#### Scenario: Eigene Zeit sofort
- **GIVEN** das Signal ist gekommen
- **WHEN** Anna 230 ms danach drückt
- **THEN** zeigt ihr Gerät sofort „230 ms“
- **AND** nach der Wertung steht dieselbe Zeit in der Rangliste

#### Scenario: Keine Restzeit beim Warten
- **GIVEN** ein Durchgang wartet auf das Signal
- **WHEN** jemand auf sein Handy oder die Zuschaueransicht schaut
- **THEN** sieht er „Warten …“ ohne Restzeit und ohne Zeitbalken

### Requirement: Gleichzeitiges Signal auf allen Geräten
Das System SHALL den Zeitpunkt des Signals auf dem Server festlegen und allen Geräten, Handys wie Zuschaueransichten, vorab so mitteilen, dass sie es gleichzeitig zeigen: Zwei Geräte mit in beide Richtungen gleich schnellen Verbindungen bis 200 ms Umlaufzeit SHALL es höchstens 50 ms auseinander zeigen, wie auch immer ihre Uhren gehen. Die Güte dieses Abgleichs SHALL die gemessene Reaktionszeit nicht verändern.

#### Scenario: Gleichzeitig trotz unterschiedlicher Verbindung
- **GIVEN** Annas Handy hat 20 ms, Dirks Handy 180 ms Umlaufzeit zum Server, beide Verbindungen sind in beide Richtungen gleich schnell, und ihre Geräteuhren gehen um 3 Sekunden verschieden
- **WHEN** das Signal eines Durchgangs kommt
- **THEN** wechseln beide Handys höchstens 50 ms auseinander auf „JETZT!“

#### Scenario: Gerät erfährt den Durchgang zu spät
- **GIVEN** Dirks Handy verbindet sich erst neu, als das Signal des laufenden Durchgangs schon gekommen ist
- **WHEN** es die Sicht des Durchgangs bekommt
- **THEN** zeigt es das Signal sofort
- **AND** Dirks Reaktionszeit zählt ab dem Moment, in dem sein Handy das Signal zeigt

### Requirement: Sichten in beiden Spielmodi
Das System SHALL die Runde ohne gemeinsamen Bildschirm spielbar machen: Jedes Handy SHALL über den ganzen Bereich der Runde einen Knopf zeigen, der selbst „Warten …“ und das Signal anzeigt, danach die eigene Zeit oder „Zu früh!“ und in der Wertung die vollständige Rangliste. Eine Zuschaueransicht SHALL dasselbe Spielgeschehen groß und ohne Eingabe zeigen: „Warten …“, das Signal mit Ton und die Rangliste. Gemessen SHALL in beiden Modi am Signal des Handys werden.

#### Scenario: Handy als großer Knopf
- **GIVEN** ein Durchgang wartet auf das Signal
- **WHEN** Anna auf ihr Handy schaut
- **THEN** füllt der Knopf mit „Warten …“ den Bereich der Runde
- **AND** beim Signal wechselt derselbe Knopf die Farbe und zeigt „JETZT!“

#### Scenario: Online ohne Hauptbildschirm
- **GIVEN** vier Spieler spielen jeder an seinem eigenen Gerät, und keine Zuschaueransicht ist geöffnet
- **WHEN** ein Durchgang gespielt und gewertet wird
- **THEN** zeigt jedes Gerät Warten, Signal, Knopf und danach die Rangliste mit allen Zeiten und den Gewinnern

#### Scenario: Hauptbildschirm am Tisch
- **GIVEN** eine Zuschaueransicht ist auf einem Bildschirm mit 1920 × 1080 Bildpunkten geöffnet, und ihr Ton ist eingeschaltet
- **WHEN** ein Durchgang gespielt und gewertet wird
- **THEN** zeigt sie ohne Scrollen erst „Warten …“, beim Signal groß „JETZT!“ im Farbwechsel mit Ton, dann die Rangliste
- **BUT** keinen Knopf

#### Scenario: Fernseher mit Bildverzögerung
- **GIVEN** am Tisch zeigt der Fernseher das Bild 80 ms später, als die Zuschaueransicht es zeichnet
- **WHEN** Anna und Ben beide auf den Fernseher schauen und je 250 ms nach dem Signal auf dem Fernseher drücken
- **THEN** bekommen beide dieselbe Reaktionszeit
- **AND** ihre Reihenfolge in der Rangliste hängt nicht von der Verzögerung des Fernsehers ab

#### Scenario: Neu geladen
- **GIVEN** Anna hat im laufenden Durchgang mit 230 ms gedrückt, und die Wertung hat noch nicht begonnen
- **WHEN** Anna ihr Handy neu lädt
- **THEN** sieht sie ihre Zeit 230 ms und kann nicht noch einmal drücken

### Requirement: Punkte der Runde
Das System SHALL je Team die Punkte aller Durchgänge der Runde zusammenzählen und am Ende der Runde als Punkte der Runde an den Abend geben, wo sie mit dem Multiplikator des Eintrags gutgeschrieben werden. Während der Runde SHALL die Sicht der Runde die bisherigen Punkte beider Teams in dieser Runde und „Durchgang x von y“ zeigen.

#### Scenario: Summe der Durchgänge
- **GIVEN** eine Runde mit 3 Durchgängen zu 10 Punkten und Multiplikator 2, beide Teams stehen bei 0 Punkten
- **WHEN** Team Rot den ersten Durchgang gewinnt, Team Blau den zweiten und beide Teams den dritten gleich schnell
- **THEN** stehen nach der Runde Team Rot bei 40 und Team Blau bei 40 Punkten

#### Scenario: Punktestand erst am Ende der Runde
- **GIVEN** eine Runde mit 3 Durchgängen läuft, und Team Rot hat den ersten gewonnen
- **WHEN** der zweite Durchgang beginnt
- **THEN** zeigt der Punktestand des Abends noch den Stand vor der Runde
- **AND** die Sicht der Runde zeigt „Durchgang 2 von 3“ und Team Rot mit 10 Punkten in dieser Runde

### Requirement: Reaktionsrunde im Ablauf des Abends
Das System SHALL die Reaktionsrunde den Regeln des Abends unterwerfen: Wer während der Runde dazukommt, SHALL ab der nächsten Runde mitspielen. Wird ein Spieler entfernt, SHALL sein Druck im laufenden Durchgang nicht mehr zählen, und die Runde SHALL nicht mehr auf ihn warten.

#### Scenario: Letzter fehlender Spieler wird entfernt
- **GIVEN** das Signal ist gekommen, und alle außer Dirk haben gedrückt
- **WHEN** der Raum-Admin Dirk aus dem Raum entfernt
- **THEN** beginnt sofort die Wertung ohne Dirk

#### Scenario: Schnellster wird entfernt
- **GIVEN** Dirk hat mit 210 ms am schnellsten gedrückt, und die Wertung hat noch nicht begonnen
- **WHEN** der Raum-Admin Dirk entfernt
- **THEN** zählt Dirks Zeit nicht, und der Schnellste der übrigen Spieler gewinnt den Durchgang

#### Scenario: Später Beitritt
- **GIVEN** eine Reaktionsrunde läuft
- **WHEN** Fritz Team Rot beitritt
- **THEN** kann Fritz in dieser Runde nicht drücken und steht in keiner Rangliste dieser Runde
- **BUT** in der nächsten Runde spielt er mit

### Requirement: Anhalten während eines Durchgangs
Im angehaltenen Spiel SHALL niemand drücken können, und weder Wartezeit noch Frist SHALL weiterlaufen. Wird angehalten, bevor das Signal kam, SHALL das Signal nach dem Fortsetzen nach der restlichen Wartezeit kommen. Wird angehalten, nachdem das Signal kam, SHALL jeder Druck zählen, der vor dem Anhalten auf dem Gerät gemessen wurde, auch wenn er erst nach dem Fortsetzen beim Server ankommt; wer bis zum Anhalten nicht gedrückt hat, SHALL in diesem Durchgang „keine Zeit“ bekommen.

#### Scenario: Anhalten vor dem Signal
- **GIVEN** ein Durchgang wartet, und das Signal kommt in 3 Sekunden
- **WHEN** der Raum-Admin das Spiel anhält und nach einer Minute fortsetzt
- **THEN** zeigt kein Gerät während der Pause das Signal, und ein Druck während der Pause wird nicht angenommen
- **AND** das Signal kommt 3 Sekunden nach dem Fortsetzen

#### Scenario: Anhalten nach dem Signal
- **GIVEN** das Signal ist gekommen, Carla hat mit 240 ms gedrückt, und ihr Druck ist noch nicht beim Server angekommen
- **WHEN** der Raum-Admin das Spiel anhält, bevor Anna, Ben und Dirk gedrückt haben, und später fortsetzt
- **THEN** zählt Carlas Zeit von 240 ms
- **AND** Anna, Ben und Dirk stehen in der Rangliste mit „keine Zeit“

### Requirement: Laufende Runde übersteht einen Neustart
Das System SHALL eine laufende Reaktionsrunde nach einem Neustart des Servers mit demselben Durchgang, denselben angenommenen Drücken und Frühstarts, derselben restlichen Wartezeit oder Frist und denselben bisherigen Punkten der Runde fortsetzen, sobald der Raum-Admin den angehaltenen Abend fortsetzt. Für einen Neustart nach dem Signal SHALL dieselbe Regel gelten wie für ein Anhalten nach dem Signal.

#### Scenario: Neustart während des Wartens
- **GIVEN** im zweiten Durchgang kommt das Signal in 4 Sekunden, und Team Rot hat den ersten Durchgang gewonnen
- **WHEN** der Server neu startet und der Raum-Admin den Abend fortsetzt
- **THEN** kommt das Signal 4 Sekunden nach dem Fortsetzen
- **AND** die Sicht der Runde zeigt Team Rot mit 10 Punkten in dieser Runde
