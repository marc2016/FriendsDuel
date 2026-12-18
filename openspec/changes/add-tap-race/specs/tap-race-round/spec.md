# Spec Delta

## Purpose

Das Tipp-Rennen ist ein kurzes Minispiel der Stufe Anfänger, in dem alle in mehreren kurzen Läufen so schnell wie möglich auf ihr Handy tippen und jeder Tipp die eigene Pixel-Figur näher ans Ziel bringt. Die Spec legt Einstellungen, Läufe, das Zählen und Begrenzen der Tipps, Plätze, Rennpunkte, die Team-Staffel, die Wertung und die Sichten in beiden Spielmodi fest.

Begriffe in dieser Spec: Eine Runde Tipp-Rennen besteht aus mehreren **Läufen**. Ein Lauf beginnt mit dem **Countdown** (3, 2, 1, je eine Sekunde), danach läuft das **Rennen**. Jeder Spieler oder jedes Team hat eine **Bahn**; die **Strecke** einer Bahn misst man in Tipps. Ein **Tipp** zählt erst, wenn der Server ihn angerechnet hat. Wer die volle Strecke erreicht hat, ist **im Ziel**. Nach dem Rennen steht kurz das **Ergebnis des Laufs**, nach dem letzten Lauf das **Endergebnis**. **Rennpunkte** sind die Punkte eines Spielers innerhalb der Runde; sie entscheiden, welches Team die **Punkte der Runde** bekommt. Als Beispiel dienen Team Rot mit Anna und Ben und Team Blau mit Carla und Dirk, in dieser Reihenfolge der Runde.

## ADDED Requirements

### Requirement: Tipp-Rennen in der Auswahl
Das System SHALL den Rundentyp „Tipp-Rennen“ in der Auswahl der Rundentypen immer anbieten, mit der Stufe Anfänger, sobald Rundentypen eine Stufe tragen. Ein neuer Eintrag SHALL mit den Standardeinstellungen beginnen.

#### Scenario: Tipp-Rennen aufnehmen
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin „Tipp-Rennen“ zur Playlist hinzufügt
- **THEN** steht am Ende der Playlist ein Eintrag „Tipp-Rennen“ mit dem Ablauf „Jeder für sich“, 3 Läufen und 20 Punkten für den Sieg

#### Scenario: Stufe Anfänger
- **GIVEN** Rundentypen tragen eine Stufe
- **WHEN** jemand den Rundentyp „Tipp-Rennen“ im Katalog oder in der Playlist sieht
- **THEN** trägt er die Stufe Anfänger

### Requirement: Einstellungen des Tipp-Rennens
Das System SHALL je Playlist-Eintrag des Tipp-Rennens diese Einstellungen führen, Standard in Klammern: Ablauf („Jeder für sich“, sonst „Team-Staffel“), Zahl der Läufe (3, erlaubt 1 bis 5) und Punkte für den Sieg (20, erlaubt 1 bis 100). Ungültige Werte SHALL mit einer Meldung abgelehnt werden, die den Grund nennt. Die Kurzbeschreibung des Eintrags SHALL alle drei Werte nennen.

#### Scenario: Einstellungen ändern
- **GIVEN** die Playlist enthält einen Eintrag „Tipp-Rennen“ mit Standardeinstellungen
- **WHEN** der Raum-Admin „Team-Staffel“, 2 Läufe und 30 Punkte einstellt
- **THEN** zeigen alle Teilnehmer in der Kurzbeschreibung des Eintrags „2 Läufe · Team-Staffel · 30 Punkte“
- **AND** die Runde dieses Eintrags hat 2 Läufe als Staffel, und der Sieger bekommt 30 Punkte

#### Scenario: Ein einzelner Lauf
- **GIVEN** ein Eintrag „Tipp-Rennen“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 1 Lauf einstellt
- **THEN** zeigt die Kurzbeschreibung „1 Lauf · Jeder für sich · 20 Punkte“

#### Scenario: Ungültige Werte
- **GIVEN** ein Eintrag „Tipp-Rennen“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 0 oder 6 Läufe, 0 oder 101 Punkte oder einen unbekannten Ablauf einstellen will
- **THEN** wird die Eingabe mit einer Meldung abgelehnt, die den Grund nennt
- **AND** der Eintrag behält seine bisherigen Einstellungen

### Requirement: Läufe mit Countdown
Das System SHALL die eingestellte Zahl von Läufen nacheinander spielen. Jeder Lauf SHALL mit einem Countdown von 3 Sekunden beginnen, den alle Geräte als 3, 2, 1 zeigen, gefolgt vom Rennen; im Countdown SHALL kein Tipp zählen. Das Rennen SHALL enden, sobald alle Bahnen im Ziel sind, spätestens nach 15 Sekunden mit „Jeder für sich“ und nach 20 Sekunden mit „Team-Staffel“. Jeder Lauf SHALL für alle bei null beginnen.

#### Scenario: Ablauf eines Laufs
- **GIVEN** eine Runde Tipp-Rennen mit 3 Läufen beginnt
- **WHEN** 3 Sekunden vergehen
- **THEN** zeigen alle Geräte nacheinander 3, 2 und 1, und danach beginnt das Rennen des ersten Laufs mit allen Bahnen bei 0 Tipps

#### Scenario: Zu früh getippt
- **GIVEN** der Countdown des ersten Laufs zeigt 2
- **WHEN** Anna 10-mal tippt
- **THEN** zählt keiner dieser Tipps, und Anna startet das Rennen mit 0 Tipps

#### Scenario: Alle im Ziel
- **GIVEN** das Rennen läuft seit 11 Sekunden mit „Jeder für sich“
- **WHEN** als Letzter Dirk 120 Tipps erreicht
- **THEN** endet das Rennen sofort, und das Ergebnis des Laufs steht 5 Sekunden lang

#### Scenario: Zeit um
- **GIVEN** das Rennen läuft mit „Jeder für sich“, und Dirk hat 90 Tipps
- **WHEN** 15 Sekunden seit dem Start des Rennens vergangen sind
- **THEN** endet das Rennen, und Dirk bleibt bei 90 Tipps

### Requirement: Ergebnis des Laufs und Endergebnis
Nach jedem Rennen SHALL das Ergebnis des Laufs 5 Sekunden lang stehen, bevor der nächste Lauf mit seinem Countdown beginnt. Nach dem letzten Lauf SHALL statt dessen das Endergebnis 8 Sekunden lang stehen; danach endet die Runde.

#### Scenario: Endergebnis
- **GIVEN** das Rennen des letzten von 3 Läufen ist eben zu Ende
- **WHEN** die Runde weitergeht
- **THEN** steht 8 Sekunden lang das Endergebnis mit dem Sieger, danach endet die Runde mit den Punkten

#### Scenario: Nächster Lauf
- **GIVEN** das Ergebnis des ersten von 3 Läufen steht, und Anna hatte 120 Tipps
- **WHEN** die 5 Sekunden vergangen sind
- **THEN** beginnt der Countdown des zweiten Laufs, und Annas Bahn steht wieder bei 0 Tipps

### Requirement: Tipps zählen
Während des Rennens SHALL das System jeden Tipp eines Spielers, der laufen darf, seiner Bahn anrechnen, bis die Bahn im Ziel ist. Allein der Server SHALL entscheiden, wie viele Tipps zählen; was ein Gerät über seinen Stand behauptet, SHALL nichts gelten. Tipps über das Ziel hinaus SHALL verfallen. Wer im Ziel ist, SHALL in diesem Lauf nicht mehr tippen können.

#### Scenario: Tipps zählen
- **GIVEN** das Rennen läuft, und Anna hat 40 Tipps
- **WHEN** Anna in einer Sekunde 9-mal tippt
- **THEN** hat Anna 49 Tipps, und alle Geräte zeigen ihre Figur entsprechend weiter rechts

#### Scenario: Über das Ziel hinaus
- **GIVEN** Anna hat 118 Tipps
- **WHEN** Anna noch 5-mal tippt
- **THEN** hat Anna 120 Tipps und ist im Ziel
- **AND** weitere Tipps von Anna zählen in diesem Lauf nicht

#### Scenario: Falsche Meldung eines Geräts
- **GIVEN** das Rennen läuft seit 2 Sekunden, und Anna hat 20 Tipps
- **WHEN** Annas Gerät eine Meldung schickt, die keine gültige Zahl von Tipps nennt
- **THEN** wird die Meldung abgelehnt, und Anna hat weiter 20 Tipps

### Requirement: Grenze von 15 Tipps je Sekunde
Das System SHALL jedem Läufer bis t Sekunden nach seinem Start höchstens 15 · t Tipps anrechnen. Ungenutzte Tipps SHALL er höchstens eine Sekunde lang nachholen können, also nie mehr als 15 auf einmal. Was über die Grenze geht, SHALL ohne Meldung verfallen. Sein Start ist der Start des Rennens, in der Team-Staffel der Moment, in dem er übernimmt.

#### Scenario: Skript gegen Grenze
- **GIVEN** das Rennen hat eben begonnen
- **WHEN** ein Gerät in der ersten halben Sekunde 50 Tipps für Anna meldet
- **THEN** hat Anna nach dieser halben Sekunde höchstens 7 Tipps

#### Scenario: Niemand vor 8 Sekunden im Ziel
- **GIVEN** das Rennen läuft mit „Jeder für sich“
- **WHEN** ein Gerät ununterbrochen 100 Tipps je Sekunde für Ben meldet
- **THEN** ist Ben frühestens 8 Sekunden nach dem Start des Rennens im Ziel

#### Scenario: Schneller Mensch
- **GIVEN** das Rennen läuft
- **WHEN** Carla gleichmäßig 12-mal je Sekunde tippt
- **THEN** zählt jeder ihrer Tipps

#### Scenario: Kurze Lücke nachholen
- **GIVEN** Carla hat 2 Sekunden nach dem Start des Rennens 30 Tipps
- **WHEN** ihre nächsten 30 Tipps wegen einer kurzen Verbindungsstörung erst 3 Sekunden nach dem Start gesammelt ankommen
- **THEN** zählen davon 15, und Carla hat 45 Tipps

### Requirement: Zieleinlauf und Plätze
Mit „Jeder für sich“ SHALL das System die Spieler eines Laufs nach dem Moment ordnen, in dem der Server ihren letzten nötigen Tipp angerechnet hat. Wer nicht ins Ziel kommt, SHALL dahinter stehen, geordnet nach Tipps. Gleich schnelle oder gleich weite Spieler SHALL sich den Platz teilen, und der nächste Platz entfällt. Während des Rennens SHALL jeder seinen aktuellen Platz nach Tipps sehen.

#### Scenario: Plätze nach Zieleinlauf
- **GIVEN** das Rennen läuft mit „Jeder für sich“
- **WHEN** Ben nach 9,1 Sekunden, Anna nach 9,6 Sekunden und Carla nach 12 Sekunden im Ziel ist und Dirk bei Zeitablauf 100 Tipps hat
- **THEN** ist Ben Erster, Anna Zweite, Carla Dritte und Dirk Vierter

#### Scenario: Gleich weit ohne Ziel
- **GIVEN** das Rennen läuft mit „Jeder für sich“, und niemand kommt ins Ziel
- **WHEN** die Zeit um ist, und Anna und Carla haben je 110 Tipps, Ben 105 und Dirk 90
- **THEN** sind Anna und Carla gemeinsam Erste, Ben ist Dritter und Dirk Vierter

#### Scenario: Platz während des Rennens
- **GIVEN** das Rennen läuft, Anna hat 85 Tipps, Ben 90, Carla 60 und Dirk 70
- **WHEN** Anna auf ihr Handy schaut
- **THEN** sieht sie „85/120“ und Platz 2

### Requirement: Rennpunkte und Wertung mit „Jeder für sich“
Mit „Jeder für sich“ SHALL jeder Spieler je Lauf Rennpunkte nach Platz bekommen: 20, 15, 10, ab Platz 4 je 5, ohne Tipp 0; geteilte Plätze geben beiden die Rennpunkte des Platzes. Nach dem letzten Lauf SHALL das Team mit dem höheren Schnitt an Rennpunkten je Spieler die Punkte der Runde bekommen, bei gleichem Schnitt beide. Ein Team ohne Spieler in der Runde SHALL keine Punkte bekommen.

#### Scenario: Gleich große Teams
- **GIVEN** in 3 Läufen haben Anna 55, Ben 40, Carla 45 und Dirk 30 Rennpunkte gesammelt
- **WHEN** das Endergebnis steht
- **THEN** hat Team Rot einen Schnitt von 47,5 und Team Blau von 37,5
- **AND** Team Rot bekommt die 20 Punkte der Runde

#### Scenario: Ungleich große Teams
- **GIVEN** Team Rot spielt mit Anna, Ben und Emil, Team Blau mit Carla, und nach einem Lauf haben Anna 20, Ben 10 und Emil 5 Rennpunkte, Carla 15
- **WHEN** das Endergebnis steht
- **THEN** hat Team Rot einen Schnitt von etwa 11,7 und Team Blau von 15
- **AND** Team Blau bekommt die Punkte der Runde

#### Scenario: Gleicher Schnitt
- **GIVEN** nach allen Läufen haben beide Teams denselben Schnitt an Rennpunkten
- **WHEN** das Endergebnis steht
- **THEN** bekommen Team Rot und Team Blau je die Punkte der Runde

#### Scenario: Nicht getippt
- **GIVEN** Dirk tippt im ganzen Rennen eines Laufs nicht
- **WHEN** das Ergebnis des Laufs steht
- **THEN** bekommt Dirk in diesem Lauf 0 Rennpunkte, auch wenn er auf dem letzten Platz steht

### Requirement: Team-Staffel
Mit „Team-Staffel“ SHALL jedes Team mit Spielern eine Bahn mit 120 Tipps haben, geteilt in so viele gleich lange Abschnitte, wie das größere Team Spieler hat. Die Spieler eines Teams SHALL die Abschnitte im Kreis in der Reihenfolge der Runde laufen, in Lauf n beginnend beim n-ten Spieler. Nur der aktuelle Läufer SHALL tippen können.

#### Scenario: Staffel mit gleich großen Teams
- **GIVEN** der Eintrag hat „Team-Staffel“, Team Rot spielt mit Anna und Ben, Team Blau mit Carla und Dirk
- **WHEN** das Rennen des ersten Laufs beginnt
- **THEN** gibt es zwei Bahnen, eine je Team, mit einem Wechselpunkt bei 60 Tipps
- **AND** Anna und Carla laufen zuerst, und nur ihre Tipps zählen

#### Scenario: Ungleich große Teams in der Staffel
- **GIVEN** der Eintrag hat „Team-Staffel“, Team Rot spielt mit Anna, Ben und Emil, Team Blau mit Carla und Dirk
- **WHEN** das Rennen des ersten Laufs beginnt
- **THEN** hat jede Bahn 3 Abschnitte zu je 40 Tipps
- **AND** bei Blau laufen Carla, dann Dirk, dann wieder Carla

#### Scenario: Zweiter Lauf beginnt mit dem Nächsten
- **GIVEN** der Eintrag hat „Team-Staffel“ und 2 Läufe, Team Rot spielt mit Anna und Ben
- **WHEN** der zweite Lauf beginnt
- **THEN** läuft bei Rot zuerst Ben, dann Anna

#### Scenario: Ein Team mit einem Spieler
- **GIVEN** der Eintrag hat „Team-Staffel“, Team Rot spielt nur mit Anna, Team Blau nur mit Carla
- **WHEN** das Rennen beginnt
- **THEN** hat jede Bahn einen Abschnitt mit 120 Tipps, den Anna und Carla allein laufen

### Requirement: Wechsel in der Team-Staffel
Erreicht der Läufer das Ende seines Abschnitts, SHALL sofort der nächste übernehmen. Tipps des Abgebenden über den Wechselpunkt hinaus SHALL verfallen.

#### Scenario: Wechsel
- **GIVEN** in der Staffel hat Anna 58 Tipps auf der Bahn von Rot
- **WHEN** Anna noch 4-mal tippt
- **THEN** steht die Bahn von Rot bei 60 Tipps, und Ben läuft ab jetzt
- **AND** Annas Tipps zählen in diesem Lauf nicht mehr

### Requirement: Wertung der Team-Staffel
Mit „Team-Staffel“ SHALL das Team einen Lauf gewinnen, dessen Bahn zuerst im Ziel ist; ist keine Bahn bei Zeitablauf im Ziel, SHALL das Team mit mehr Tipps gewinnen. Sind beide Bahnen im selben Moment im Ziel oder bei Zeitablauf gleich weit, SHALL der Lauf unentschieden sein und für beide Teams als gewonnen zählen. Nach dem letzten Lauf SHALL das Team mit mehr gewonnenen Läufen die Punkte der Runde bekommen, bei Gleichstand beide.

#### Scenario: Staffel gewinnen
- **GIVEN** der Eintrag hat „Team-Staffel“ und 3 Läufe
- **WHEN** Rot die Läufe 1 und 3 gewinnt und Blau Lauf 2
- **THEN** bekommt Team Rot die Punkte der Runde

#### Scenario: Keiner im Ziel
- **GIVEN** in der Staffel ist nach 20 Sekunden keine Bahn im Ziel, Rot hat 110 Tipps, Blau 104
- **WHEN** die Zeit um ist
- **THEN** gewinnt Rot den Lauf

#### Scenario: Gleichstand in der Staffel
- **GIVEN** der Eintrag hat „Team-Staffel“ und 2 Läufe
- **WHEN** jedes Team einen Lauf gewinnt
- **THEN** bekommen Team Rot und Team Blau je die Punkte der Runde

### Requirement: Für alle sichtbar
Das System SHALL allen Teilnehmern und jeder Zuschaueransicht alle Bahnen mit ihren Tipps, die Plätze, in der Staffel den Läufer jeder Bahn und den nächsten, die Rennpunkte und die gewonnenen Läufe zeigen. Das Tipp-Rennen hat nichts Verdecktes.

#### Scenario: Neu geladen
- **GIVEN** das Rennen läuft, und Anna hat 70 Tipps
- **WHEN** Anna ihr Handy neu lädt
- **THEN** sieht sie 70 Tipps, ihren Platz und alle Bahnen auf dem aktuellen Stand

### Requirement: Sicht auf dem Handy
Jedes Handy SHALL einen großen Knopf „TIPP!“ zeigen, der jeden Druck sofort als Tipp nimmt, auch mit zwei Daumen, ohne Vergrößern, Markieren oder Menü, und nur bedienbar ist, solange der Spieler laufen darf. Darüber SHALL es die eigene Tippzahl („85/120“), den eigenen Platz und alle Bahnen klein zeigen, sodass die Runde ohne Hauptbildschirm spielbar ist.

#### Scenario: Online ohne Hauptbildschirm
- **GIVEN** vier Spieler spielen jeder an seinem eigenen Gerät, und keine Zuschaueransicht ist geöffnet
- **WHEN** das Rennen läuft und Anna auf ihr Gerät schaut
- **THEN** sieht sie alle vier Bahnen klein, ihre Tippzahl, ihren Platz und den Knopf „TIPP!“

#### Scenario: Tippen fühlt sich sofort an
- **GIVEN** das Rennen läuft, und Anna hat 40 Tipps
- **WHEN** Anna einmal auf „TIPP!“ drückt
- **THEN** zeigt ihr Handy sofort 41, ohne auf den Server zu warten
- **AND** sobald der Server antwortet, zeigt es den Stand des Servers zuzüglich der Tipps, die noch unterwegs sind

### Requirement: Handy außerhalb des eigenen Laufs
Im Countdown SHALL das Handy die Zahl groß zeigen, im Ziel „Im Ziel!“ mit dem Platz, in der Staffel ohne eigenen Abschnitt, wer gerade läuft und wann man selbst dran ist, und nach jedem Lauf dessen Ergebnis.

#### Scenario: Warten in der Staffel
- **GIVEN** der Eintrag hat „Team-Staffel“, und Anna läuft für Rot
- **WHEN** Ben auf sein Handy schaut
- **THEN** ist sein Knopf nicht bedienbar, und es zeigt „Anna läuft – du bist als Nächster dran“
- **AND** sobald Anna den Wechselpunkt erreicht, ist sein Knopf bedienbar

#### Scenario: Im Ziel
- **GIVEN** das Rennen läuft mit „Jeder für sich“
- **WHEN** Ben als Erster im Ziel ist
- **THEN** zeigt sein Handy „Im Ziel!“ und Platz 1, und sein Knopf ist nicht bedienbar

### Requirement: Sicht auf dem Hauptbildschirm
Eine Zuschaueransicht SHALL alle Bahnen groß untereinander zeigen, jede mit dem Spitznamen in der Teamfarbe und der Pixel-Figur des Spielers, die mit seinen Tipps zum Zielbanner rechts läuft, ohne Eingabe und ohne Scrollen, auch mit 12 Bahnen auf 1920 × 1080. Dazu SHALL sie den Hinweis „Tippen, so schnell du kannst · Ziel bei 120 Tipps“ und im Countdown die Zahl groß zeigen.

#### Scenario: Hauptbildschirm mit vollem Raum
- **GIVEN** eine Zuschaueransicht ist auf einem Bildschirm mit 1920 × 1080 Bildpunkten geöffnet, und 12 Spieler spielen „Jeder für sich“
- **WHEN** das Rennen läuft
- **THEN** zeigt sie 12 Bahnen ohne Scrollen untereinander, jede mit Spitzname und Figur

### Requirement: Hauptbildschirm in Staffel und Ergebnis
In der Staffel SHALL die Zuschaueransicht die Figur des aktuellen Läufers auf jeder Bahn zeigen und darunter, wer gerade läuft und wer als Nächstes übernimmt. Nach jedem Lauf SHALL sie das Ergebnis mit Plätzen und Rennpunkten oder dem Sieger des Laufs zeigen.

#### Scenario: Hauptbildschirm in der Staffel
- **GIVEN** eine Zuschaueransicht ist geöffnet, der Eintrag hat „Team-Staffel“, und Anna läuft für Rot, Carla für Blau
- **WHEN** das Rennen läuft
- **THEN** zeigt sie zwei Bahnen mit den Figuren von Anna und Carla und dem Wechselpunkt
- **AND** darunter „Rot: jetzt Anna, dann Ben“ und „Blau: jetzt Carla, dann Dirk“

#### Scenario: Ergebnis des Laufs
- **GIVEN** eine Zuschaueransicht ist geöffnet, und das Rennen eines Laufs mit „Jeder für sich“ ist eben zu Ende
- **WHEN** das Ergebnis des Laufs steht
- **THEN** zeigt sie die Plätze mit Rennpunkten dieses Laufs und den Schnitt beider Teams bisher

### Requirement: Anhalten und später Beitritt
Im angehaltenen Spiel SHALL kein Tipp zählen und keine Zeit des Laufs vergehen; nach dem Fortsetzen SHALL der Lauf mit derselben Restzeit und denselben Tipps weitergehen. Wer während der Runde dazukommt, SHALL ab der nächsten Runde mitspielen. Wer die Verbindung verliert, SHALL weiter teilnehmen; seine Bahn bleibt stehen, bis er zurück ist und weitertippt.

#### Scenario: Anhalten mitten im Rennen
- **GIVEN** das Rennen hat noch 8 Sekunden, und Anna hat 60 Tipps
- **WHEN** der Raum-Admin das Spiel anhält, Anna weitertippt und der Raum-Admin später fortsetzt
- **THEN** hat Anna nach dem Fortsetzen weiter 60 Tipps, und das Rennen hat noch 8 Sekunden

#### Scenario: Später Beitritt
- **GIVEN** eine Runde Tipp-Rennen läuft
- **WHEN** Fritz Team Rot beitritt
- **THEN** bekommt Fritz in dieser Runde keine Bahn und keinen Knopf
- **BUT** in der nächsten Runde spielt er mit

#### Scenario: Verbindung verloren
- **GIVEN** das Rennen läuft mit „Jeder für sich“, und Dirk hat 50 Tipps
- **WHEN** Dirks Handy die Verbindung verliert und alle anderen im Ziel sind
- **THEN** läuft das Rennen bis zum Ablauf der Zeit weiter, und Dirk bleibt bei 50 Tipps, wenn er nicht zurückkommt

### Requirement: Entfernte Spieler
Wird ein Spieler entfernt, SHALL seine Bahn mit „Jeder für sich“ verschwinden, und seine Rennpunkte SHALL nicht mehr in den Schnitt seines Teams zählen. Sind danach alle übrigen Bahnen im Ziel, SHALL das Rennen sofort enden. In der Staffel SHALL er aus der Reihenfolge seines Teams fallen; lief er gerade, SHALL sofort der nächste Spieler seines Teams an derselben Stelle der Bahn übernehmen. Hat ein Team keinen Spieler mehr, SHALL seine Bahn stehen bleiben, und die Runde SHALL weiterlaufen.

#### Scenario: Spieler wird entfernt
- **GIVEN** das Rennen läuft mit „Jeder für sich“, Anna, Ben und Carla sind im Ziel, und Dirk hat 30 Tipps
- **WHEN** der Raum-Admin Dirk entfernt
- **THEN** verschwindet Dirks Bahn, und das Rennen endet sofort

#### Scenario: Läufer wird entfernt
- **GIVEN** der Eintrag hat „Team-Staffel“, und Carla läuft für Blau bei 25 Tipps
- **WHEN** der Raum-Admin Carla entfernt
- **THEN** läuft sofort Dirk für Blau ab 25 Tipps weiter

#### Scenario: Ein Team ohne Spieler
- **GIVEN** der Eintrag hat „Team-Staffel“, und Team Blau spielt nur mit Carla
- **WHEN** der Raum-Admin Carla entfernt
- **THEN** bleibt die Bahn von Blau stehen, und Rot kann die übrigen Läufe allein gewinnen

### Requirement: Laufende Runde übersteht einen Neustart
Das System SHALL eine laufende Runde Tipp-Rennen nach einem Neustart des Servers mit demselben Lauf, denselben Tipps, Plätzen und Rennpunkten und derselben Restzeit fortsetzen, sobald der Raum-Admin den angehaltenen Abend fortsetzt.

#### Scenario: Neustart mitten im Rennen
- **GIVEN** im zweiten Lauf bleiben 6 Sekunden, Anna hat 80 Tipps, und Ben ist schon als Erster im Ziel
- **WHEN** der Server neu startet und der Raum-Admin den Abend fortsetzt
- **THEN** läuft das Rennen mit 6 Sekunden weiter, Anna hat 80 Tipps, und Ben bleibt Erster
