# Spec Delta

## Purpose

Die Blind-Stoppuhr ist ein kurzer Rundentyp, in dem alle Spieler beider Teams eine Stoppuhr, die nach 3 Sekunden blind wird, möglichst genau beim Ziel stoppen und das Team des besten Spielers die Punkte bekommt. Die Spec legt Angebot, Einstellungen, Ablauf, faire Zeitmessung, Wertung, Sichten in beiden Spielmodi und das Verbergen der Zeiten fest.

Begriffe in dieser Spec: Ein **Durchgang** ist ein Start der Uhr mit einem Ziel; eine Runde besteht aus mehreren Durchgängen. Das **Ziel** ist die Zeit in ganzen Sekunden, bei der ein Spieler stoppen soll. Der **Start** ist der gemeinsame Moment, in dem die Uhr eines Durchgangs bei 0,00 losläuft. Die **Zeit** eines Spielers ist die Dauer vom Start bis zu seinem STOPP, gemessen auf seinem eigenen Gerät und auf Hundertstelsekunden gerundet (ab 5 Tausendsteln aufgerundet). Ihr **Abstand** ist der Betrag des Unterschieds zum Ziel, zu früh und zu spät gleich. Die **Frist** eines Durchgangs endet 5 Sekunden nach dem Ziel. Die **Auflösung** ist der Abschnitt nach einem Durchgang, in dem alle Zeiten zu sehen sind. Als Beispiel dienen Team Rot mit Anna und Ben und Team Blau mit Carla und Dirk.

Voraussetzung ist die Vertragsänderung #125 (Zeitabgleich zwischen Gerät und Server, vom Server gesetzter Startzeitpunkt, auf dem Gerät gemessene Dauer im Druck, eigener Knopf), spezifiziert in der Änderung `add-reaction-round`. Diese Spec nutzt sie und legt sie nicht neu fest.

## ADDED Requirements

### Requirement: Blind-Stoppuhr in der Auswahl
Das System SHALL den Rundentyp „Blind-Stoppuhr“ immer in der Auswahl der Rundentypen anbieten, mit der Stufe „Anfänger“, einem Cover im Pixel-Look und einer Kurzbeschreibung. Ein neuer Eintrag SHALL mit den Standardeinstellungen beginnen.

#### Scenario: Blind-Stoppuhr aufnehmen
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin „Blind-Stoppuhr“ zur Playlist hinzufügt
- **THEN** steht am Ende der Playlist ein Eintrag „Blind-Stoppuhr“ mit 3 Durchgängen, Ziel 10 Sekunden und 15 Punkten je Durchgang

#### Scenario: Stufe, Cover und Beschreibung
- **GIVEN** der Raum-Admin öffnet die Auswahl der Rundentypen
- **WHEN** er die Karte „Blind-Stoppuhr“ ansieht
- **THEN** zeigt sie das Abzeichen „Anfänger“, das Cover und die Kurzbeschreibung „Die Uhr wird nach 3 Sekunden blind. Stoppe so nah wie möglich am Ziel.“

### Requirement: Einstellungen der Blind-Stoppuhr
Das System SHALL je Playlist-Eintrag der Blind-Stoppuhr diese Einstellungen führen, Standard in Klammern: Zahl der Durchgänge (3, erlaubt 1 bis 5), Ziel („10 Sekunden“ oder „wechselnd“; Standard „10 Sekunden“) und Punkte je Durchgang (15, erlaubt 1 bis 100). Ungültige Werte SHALL mit einer Meldung abgelehnt werden, die den Grund nennt.

#### Scenario: Einstellungen ändern
- **GIVEN** die Playlist enthält einen Eintrag „Blind-Stoppuhr“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 5 Durchgänge, Ziel „wechselnd“ und 20 Punkte einstellt
- **THEN** zeigen alle Teilnehmer in der Kurzbeschreibung des Eintrags „5 Durchgänge · Ziel wechselnd · 20 Punkte“
- **AND** die Runde dieses Eintrags wird genau so gespielt

#### Scenario: Ungültige Werte
- **GIVEN** ein Eintrag „Blind-Stoppuhr“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 0 oder 6 Durchgänge oder 0 oder 101 Punkte einstellen will
- **THEN** wird die Eingabe mit einer Meldung abgelehnt, die den Grund nennt
- **AND** der Eintrag behält seine bisherigen Einstellungen

### Requirement: Ziel eines Durchgangs
Das System SHALL bei Ziel „10 Sekunden“ in jedem Durchgang 10 Sekunden als Ziel setzen. Bei Ziel „wechselnd“ SHALL es je Durchgang eines der Ziele 7, 10 und 15 Sekunden wählen, nie zweimal hintereinander dasselbe. Die Ziele einer Runde SHALL zu Beginn der Runde feststehen und bei einem Neustart dieselben bleiben.

#### Scenario: Festes Ziel
- **GIVEN** ein Eintrag mit 3 Durchgängen und Ziel „10 Sekunden“
- **WHEN** die Runde gespielt wird
- **THEN** ist das Ziel in allen 3 Durchgängen 10,00 Sekunden

#### Scenario: Wechselndes Ziel
- **GIVEN** ein Eintrag mit 5 Durchgängen und Ziel „wechselnd“
- **WHEN** die Runde gespielt wird
- **THEN** ist jedes Ziel 7, 10 oder 15 Sekunden
- **AND** zwei aufeinanderfolgende Durchgänge haben nie dasselbe Ziel

### Requirement: Ablauf eines Durchgangs
Das System SHALL jeden Durchgang so ablaufen lassen: Zuerst SHALL 3 Sekunden lang das Ziel groß mit einem Countdown 3, 2, 1 erscheinen. Zum Start SHALL die Uhr auf allen Geräten bei 0,00 loslaufen und 3 Sekunden lang die laufende Zeit in Hundertstelsekunden zeigen. Danach SHALL sie bis zur Auflösung nur „??,??“ zeigen, mit dem Hinweis „Die Uhr ist jetzt blind“. Die Auflösung SHALL beginnen, sobald alle teilnehmenden Spieler gestoppt haben oder die Frist abgelaufen ist.

#### Scenario: Countdown und sichtbare Sekunden
- **GIVEN** ein Durchgang mit Ziel 10 Sekunden beginnt
- **WHEN** der Countdown abgelaufen ist und 2 Sekunden seit dem Start vergangen sind
- **THEN** zeigt jedes Gerät „Ziel 10,00 s“ und die laufende Uhr bei etwa 2,00

#### Scenario: Die Uhr wird blind
- **GIVEN** seit dem Start eines Durchgangs sind 3 Sekunden vergangen
- **WHEN** ein Gerät die Uhr zeichnet
- **THEN** zeigt es „??,??“ und „Die Uhr ist jetzt blind“
- **BUT** keine Zahl, keinen Fortschrittsbalken und keine Restzeit, die die vergangene Zeit verraten

#### Scenario: Alle haben gestoppt
- **GIVEN** in einem Durchgang haben Anna, Ben und Carla gestoppt
- **WHEN** Dirk STOPP drückt
- **THEN** beginnt sofort die Auflösung, ohne auf die Frist zu warten

#### Scenario: Frist läuft ab
- **GIVEN** ein Durchgang mit Ziel 10 Sekunden, und Dirk hat nicht gestoppt
- **WHEN** 15 Sekunden seit dem Start vergangen sind
- **THEN** verschwindet auf Dirks Gerät der STOPP-Knopf
- **AND** die Auflösung beginnt, spätestens 2 Sekunden später, und Dirk steht dort mit „kein Stopp“

### Requirement: STOPP drücken
Das System SHALL jedem teilnehmenden Spieler je Durchgang genau ein STOPP erlauben, vom Start bis zum Ende der Frist. Seine Zeit SHALL auf seinem eigenen Gerät vom Start bis zum Druck gemessen werden, so dass die Laufzeit über das Netz und die Bildverzögerung eines Fernsehers sie nicht verändern. Eine Zeit über der Frist SHALL als „kein Stopp“ gelten. Ein Druck ohne gemessene Zeit oder mit einer Zeit unter 0 oder über 60 Sekunden SHALL abgelehnt werden.

#### Scenario: Einmal stoppen
- **GIVEN** ein Durchgang läuft seit 6 Sekunden, und Anna hat noch nicht gestoppt
- **WHEN** Anna STOPP drückt
- **THEN** ist ihr Druck angenommen, und ihr Knopf zeigt „Gestoppt – warte auf die anderen“
- **AND** ein zweiter Druck von Anna in diesem Durchgang ändert nichts

#### Scenario: Langsame Verbindung verfälscht nichts
- **GIVEN** Annas Verbindung braucht 400 ms länger zum Server als Carlas
- **WHEN** beide nach ihrer eigenen Uhr bei 9,97 Sekunden stoppen
- **THEN** haben beide in der Auflösung die Zeit 9,97 s

#### Scenario: Während des Countdowns
- **GIVEN** der Countdown eines Durchgangs läuft
- **WHEN** Ben auf den Knopf tippt
- **THEN** passiert nichts, und Ben kann nach dem Start noch stoppen

#### Scenario: Unsinnige Zeit
- **GIVEN** ein Durchgang läuft
- **WHEN** ein Druck von Ben ohne Zeit oder mit 75 Sekunden ankommt
- **THEN** wird er abgelehnt, und Ben hat in diesem Durchgang noch nicht gestoppt

#### Scenario: Wer nicht mitspielt
- **GIVEN** Fritz ist der Runde nicht als Spieler zugeteilt
- **WHEN** ein Durchgang läuft
- **THEN** sieht Fritz keinen STOPP-Knopf und kann nicht stoppen

### Requirement: Zeiten bleiben bis zur Auflösung verborgen
Das System SHALL vor der Auflösung eines Durchgangs keinem Gerät, auch nicht dem Hauptbildschirm und dem Spieler selbst, eine Zeit zeigen oder schicken und keinem Gerät verraten, wer schon gestoppt hat. Jeder Spieler SHALL nur sehen, dass er selbst gestoppt hat.

#### Scenario: Mitspieler stoppt
- **GIVEN** ein Durchgang läuft im blinden Teil
- **WHEN** Carla STOPP drückt
- **THEN** ändert sich auf den Geräten von Anna, Ben und Dirk und auf dem Hauptbildschirm nichts
- **AND** keine Nachricht an diese Geräte enthält, dass Carla gestoppt hat, oder ihre Zeit

#### Scenario: Eigene Zeit erst in der Auflösung
- **GIVEN** Anna hat gestoppt, die anderen noch nicht
- **WHEN** Anna auf ihr Handy schaut
- **THEN** sieht sie „Gestoppt – warte auf die anderen“
- **BUT** nicht ihre Zeit

### Requirement: Wertung eines Durchgangs
Das System SHALL in jedem Durchgang den Spieler mit dem geringsten Abstand zum Ziel als Besten werten. Das Team des Besten SHALL die Punkte des Durchgangs bekommen. Haben Spieler beider Teams denselben geringsten Abstand, SHALL jedes der beiden Teams die Punkte bekommen. Spieler mit „kein Stopp“ SHALL nicht gewertet werden; stoppt niemand, SHALL kein Team Punkte bekommen.

#### Scenario: Am nächsten dran gewinnt
- **GIVEN** Ziel 10 Sekunden, Anna 10,12 s, Ben 10,31 s, Carla 11,05 s, Dirk 9,94 s
- **WHEN** der Durchgang gewertet wird
- **THEN** ist Dirk mit 0,06 s Abstand der Beste
- **AND** Team Blau bekommt 15 Punkte, Team Rot keine

#### Scenario: Zu früh zählt wie zu spät
- **GIVEN** Ziel 10 Sekunden, Anna 9,80 s und Carla 10,20 s, Ben und Dirk weiter weg
- **WHEN** der Durchgang gewertet wird
- **THEN** bekommen Team Rot und Team Blau je 15 Punkte

#### Scenario: Gleichstand im selben Team
- **GIVEN** Ziel 10 Sekunden, Anna 10,05 s und Ben 9,95 s, Carla und Dirk weiter weg
- **WHEN** der Durchgang gewertet wird
- **THEN** bekommt Team Rot einmal 15 Punkte

#### Scenario: Nur auf Hundertstel
- **GIVEN** Ziel 10 Sekunden, Annas Gerät misst 10,004 s und Carlas 9,996 s
- **WHEN** der Durchgang gewertet wird
- **THEN** haben beide die Zeit 10,00 s und den Abstand 0,00 s
- **AND** beide Teams bekommen die Punkte

#### Scenario: Niemand stoppt
- **GIVEN** in einem Durchgang hat bis zum Ende der Frist niemand gestoppt
- **WHEN** der Durchgang gewertet wird
- **THEN** bekommt kein Team Punkte, und alle stehen mit „kein Stopp“ in der Auflösung

### Requirement: Auflösung eines Durchgangs
Das System SHALL in der Auflösung allen Teilnehmern das Ziel und alle Spieler mit Spitznamen, Teamfarbe, Zeit und Abweichung mit Vorzeichen zeigen, sortiert nach Abstand, Spieler mit „kein Stopp“ am Ende. Der Beste SHALL markiert sein, darunter SHALL stehen, wer der Beste ist und welches Team wie viele Punkte bekommt. Nach 10 Sekunden SHALL der nächste Durchgang beginnen, nach dem letzten SHALL die Runde enden.

#### Scenario: Was die Auflösung zeigt
- **GIVEN** der Durchgang aus „Am nächsten dran gewinnt“
- **WHEN** die Auflösung beginnt
- **THEN** stehen dort der Reihe nach Dirk 9,94 s −0,06, Anna 10,12 s +0,12, Ben 10,31 s +0,31 und Carla 11,05 s +1,05
- **AND** Dirk ist markiert, und darunter steht „Bester: Dirk · Team Blau +15“

#### Scenario: Weiter zum nächsten Durchgang
- **GIVEN** die Auflösung des ersten von 3 Durchgängen läuft seit 10 Sekunden
- **WHEN** die Zeit abläuft
- **THEN** beginnt der zweite Durchgang mit dem Countdown

#### Scenario: Letzter Durchgang
- **GIVEN** die Auflösung des letzten Durchgangs läuft seit 10 Sekunden
- **WHEN** die Zeit abläuft
- **THEN** endet die Runde

### Requirement: Punkte der Runde
Das System SHALL am Ende der Runde jedem Team die Summe seiner Punkte aus allen Durchgängen als Punkte der Runde geben. Während der Runde SHALL die Sicht die bisherigen Punkte der Runde je Team zeigen, ohne den Punktestand des Abends zu ändern.

#### Scenario: Summe der Durchgänge
- **GIVEN** in 3 Durchgängen gewinnt Team Blau zweimal und Team Rot einmal, je 15 Punkte
- **WHEN** die Runde endet
- **THEN** bekommt Team Blau 30 und Team Rot 15 Punkte der Runde

#### Scenario: Punktestand erst am Ende der Runde
- **GIVEN** Team Rot hat den ersten Durchgang gewonnen
- **WHEN** der zweite Durchgang läuft
- **THEN** ist der Punktestand des Abends noch unverändert
- **AND** die Sicht der Runde zeigt Team Rot mit 15 Punkten in dieser Runde

### Requirement: Sichten in beiden Spielmodi
Das System SHALL die Blind-Stoppuhr online und am Tisch spielbar machen. Das Handy jedes Spielers SHALL „Durchgang x von y“, Ziel, Uhr und den großen STOPP-Knopf zeigen, in der Auflösung die Rangliste, und die Runde so ohne Hauptbildschirm allein tragen. Der Hauptbildschirm SHALL ohne Bedienelemente Ziel, Countdown, Uhr, eine Ein-Satz-Erklärung und die Auflösung groß zeigen. Ton, Vibration oder Takt während der blinden Zeit SHALL es nicht geben.

#### Scenario: Handy während des Durchgangs
- **GIVEN** ein Durchgang mit Ziel 10 Sekunden ist im blinden Teil
- **WHEN** Anna auf ihr Handy schaut
- **THEN** sieht sie „Ziel 10,00 s“, „??,??“, „Die Uhr ist jetzt blind“ und den STOPP-Knopf über den größten Teil des Bildschirms

#### Scenario: Online ohne Hauptbildschirm
- **GIVEN** vier Spieler spielen online, niemand hat die Zuschaueransicht geöffnet
- **WHEN** ein Durchgang gespielt und aufgelöst wird
- **THEN** sieht jeder auf seinem Gerät Ziel, Countdown, Uhr, STOPP-Knopf und die Rangliste der Auflösung

#### Scenario: Hauptbildschirm am Tisch
- **GIVEN** die Zuschaueransicht ist auf dem Fernseher geöffnet
- **WHEN** ein Durchgang läuft und aufgelöst wird
- **THEN** zeigt sie Ziel und Uhr groß, ohne Knopf und ohne Hinweis, wer gestoppt hat
- **AND** darunter „Die Uhr läuft 3 Sekunden sichtbar, dann blind. Drücke STOPP genau bei 10,00 Sekunden.“
- **AND** in der Auflösung die Rangliste mit Figuren in Teamfarbe, lesbar ohne Scrollen bei 1920 × 1080

#### Scenario: Neu geladen
- **GIVEN** Ben lädt sein Handy im blinden Teil eines Durchgangs neu, ohne gestoppt zu haben
- **WHEN** die Sicht wieder da ist
- **THEN** zeigt sie „??,??“ und den STOPP-Knopf, und Ben kann noch stoppen

### Requirement: Blind-Stoppuhr im Ablauf des Abends
Das System SHALL die Blind-Stoppuhr den Regeln des Abends unterwerfen: Im angehaltenen Spiel SHALL niemand stoppen können, und die Uhr des Durchgangs SHALL stillstehen; nach dem Fortsetzen läuft sie weiter, die Pause zählt nicht zur Zeit. Wer während der Runde dazukommt, SHALL ab der nächsten Runde mitspielen. Wird ein Spieler entfernt, SHALL seine Zeit im laufenden Durchgang nicht mehr zählen, und der Durchgang SHALL nicht mehr auf ihn warten.

#### Scenario: Anhalten während eines Durchgangs
- **GIVEN** ein Durchgang läuft seit 6 Sekunden, Ben hat nicht gestoppt
- **WHEN** der Raum-Admin das Spiel 30 Sekunden anhält, Ben in der Pause tippt und der Raum-Admin fortsetzt
- **THEN** zeigt Bens Knopf in der Pause „Angehalten“ und nimmt keinen Druck an
- **AND** drückt Ben 4 Sekunden nach dem Fortsetzen, ist seine Zeit etwa 10,00 s

#### Scenario: Letzter fehlender Spieler wird entfernt
- **GIVEN** in einem Durchgang haben alle außer Dirk gestoppt
- **WHEN** der Raum-Admin Dirk entfernt
- **THEN** beginnt sofort die Auflösung

#### Scenario: Spieler mit Zeit wird entfernt
- **GIVEN** Dirk hat mit 9,94 s am nächsten gestoppt, und der Durchgang läuft noch
- **WHEN** der Raum-Admin Dirk entfernt und der Durchgang danach aufgelöst wird
- **THEN** zählt Dirks Zeit nicht, und der Beste der übrigen gewinnt

#### Scenario: Später Beitritt
- **GIVEN** eine Runde Blind-Stoppuhr läuft
- **WHEN** Fritz Team Rot beitritt
- **THEN** kann Fritz in dieser Runde nicht stoppen
- **BUT** in der nächsten Runde spielt er mit

### Requirement: Laufende Runde übersteht einen Neustart
Das System SHALL eine laufende Runde Blind-Stoppuhr nach einem Neustart des Servers mit demselben Durchgang, denselben Zielen, denselben angenommenen Drücken und denselben bisherigen Punkten der Runde fortsetzen, sobald der Raum-Admin den angehaltenen Abend fortsetzt, mit derselben Regel für die stillstehende Uhr wie beim Anhalten.

#### Scenario: Neustart während eines Durchgangs
- **GIVEN** im zweiten von 3 Durchgängen haben Anna und Carla gestoppt, Team Rot hat 15 Punkte der Runde
- **WHEN** der Server neu startet und der Raum-Admin den Abend fortsetzt
- **THEN** läuft der zweite Durchgang mit demselben Ziel weiter
- **AND** Anna und Carla haben schon gestoppt, Ben und Dirk können noch stoppen, und Team Rot hat weiter 15 Punkte der Runde
