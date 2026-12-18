# Spec Delta

## Purpose

Der Stapelturm ist ein kurzer Rundentyp der Stufe Anfänger, in dem beide Teams gleichzeitig einen Turm aus pendelnden Steinen bauen; was übersteht, wird abgeschnitten, und der höhere Turm gewinnt. Die Spec legt Einstellungen, Ablauf, Bewegung der Steine, den fairen Tipp, Aufsetzen und Wertung sowie die Sichten in beiden Spielmodi fest.

Begriffe in dieser Spec: Das **Baufeld** eines Teams ist 100 **Einheiten** breit; Stellen werden von links in Einheiten gezählt. Jeder Turm steht auf einem **Grundstein** von 40 Einheiten Breite mit der linken Kante bei 30; der Grundstein zählt nicht als Stein. Die **Höhe** eines Turms ist die Zahl der Steine auf dem Grundstein. Der **oberste Stein** ist der zuletzt aufgesetzte Stein oder, ohne Steine, der Grundstein. Der **pendelnde Stein** ist der Stein, den ein Team gerade setzt; er ist so breit wie der oberste Stein. Der **Pendelbeginn** ist der Zeitpunkt, ab dem er sich bewegt. Die **Dauer** eines Tipps ist die Zeit vom Pendelbeginn bis zum Tipp in ganzen Millisekunden, gemessen auf dem Gerät des Spielers, das den pendelnden Stein zeigt. Die **Stelle** eines Steins ist die Lage seiner linken Kante. Die **Abweichung** ist die Stelle des fallenden Steins minus die Stelle des obersten Steins. Die **Bauzeit** ist die eingestellte Spielzeit, in der Steine fallen können. Als Beispiel dienen Team Rot mit Anna und Ben und Team Blau mit Carla und Dirk, in dieser Reihenfolge der Runde.

## ADDED Requirements

### Requirement: Stapelturm in der Auswahl
Das System SHALL den Rundentyp „Stapelturm“ in der Auswahl der Rundentypen immer anbieten, mit der Stufe Anfänger. Ein neuer Eintrag SHALL mit den Standardeinstellungen beginnen.

#### Scenario: Stapelturm aufnehmen
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin „Stapelturm“ zur Playlist hinzufügt
- **THEN** steht am Ende der Playlist ein Eintrag „Stapelturm“ mit 60 Sekunden Bauzeit, 20 Punkten für den Sieg und 5 Punkten Bonus je perfektem Stein

#### Scenario: Stufe Anfänger
- **GIVEN** die Spiele werden mit ihrer Stufe angezeigt
- **WHEN** ein Teilnehmer den Stapelturm in der Auswahl sieht
- **THEN** trägt er die Stufe „Anfänger“

### Requirement: Vorstellung des Stapelturms
Das System SHALL den Stapelturm mit einem Cover im Pixel-Look und der Kurzbeschreibung „Ein Stein pendelt über dem Turm, ein Tipp lässt ihn fallen. Was übersteht, wird abgeschnitten. Der höhere Turm gewinnt.“ vorstellen. Das Motiv des Covers SHALL einen Turm aus eckigen Steinen mit einem pendelnden Stein darüber zeigen, ohne runde Formen.

#### Scenario: Spielkarte
- **GIVEN** Spiele werden mit Cover und Kurzbeschreibung angezeigt
- **WHEN** ein Teilnehmer die Karte des Stapelturms sieht
- **THEN** zeigt sie das Cover mit Turm und pendelndem Stein und die Kurzbeschreibung

### Requirement: Einstellungen des Stapelturms
Das System SHALL je Playlist-Eintrag des Stapelturms diese Einstellungen führen, Standard in Klammern: Bauzeit in Sekunden (60, erlaubt 30 bis 180), Punkte für den Sieg (20, erlaubt 1 bis 100) und Bonus je perfektem Stein (5, erlaubt 0 bis 20; 0 heißt kein Bonus). Ungültige Werte SHALL mit einer Meldung abgelehnt werden, die den Grund nennt. Die Kurzbeschreibung des Eintrags SHALL alle drei Werte nennen.

#### Scenario: Einstellungen ändern
- **GIVEN** die Playlist enthält einen Eintrag „Stapelturm“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 90 Sekunden, 30 Punkte und 0 Bonus einstellt
- **THEN** zeigen alle Teilnehmer in der Kurzbeschreibung des Eintrags „1:30 Min · 30 Punkte · ohne Bonus“
- **AND** die Bauzeit dieser Runde ist 90 Sekunden, und der Sieger bekommt 30 Punkte

#### Scenario: Standard in der Kurzbeschreibung
- **GIVEN** ein Eintrag „Stapelturm“ mit Standardeinstellungen
- **WHEN** ein Teilnehmer die Playlist ansieht
- **THEN** steht dort „1:00 Min · 20 Punkte · Bonus 5“

#### Scenario: Ungültige Werte
- **GIVEN** ein Eintrag „Stapelturm“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 29 oder 181 Sekunden, 0 oder 101 Punkte oder einen Bonus von 21 einstellen will
- **THEN** wird die Eingabe mit einer Meldung abgelehnt, die den Grund nennt
- **AND** der Eintrag behält seine bisherigen Einstellungen

### Requirement: Countdown und Bauzeit
Das System SHALL eine Runde mit einem Countdown von 3 Sekunden beginnen, in dem jedes Team seinen Turm mit Grundstein sieht und noch kein Stein pendelt. Danach SHALL die Bauzeit beginnen, mit dem ersten pendelnden Stein beider Teams zum selben Zeitpunkt. Alle Teilnehmer SHALL während der Bauzeit die Restzeit sehen.

#### Scenario: Start der Runde
- **GIVEN** Team Rot spielt mit Anna und Ben, Team Blau mit Carla und Dirk
- **WHEN** die Runde beginnt
- **THEN** zeigen alle Geräte 3 Sekunden lang beide Türme mit Grundstein und einen Countdown
- **AND** danach pendelt über beiden Türmen gleichzeitig der erste Stein, und die Restzeit zeigt 1:00

#### Scenario: Ein Team ohne Spieler
- **GIVEN** in der Runde hat nur Team Rot Spieler
- **WHEN** die Bauzeit beginnt
- **THEN** pendelt nur über dem Turm von Rot ein Stein
- **AND** der Turm von Blau bleibt bei Höhe 0

### Requirement: Reihum im Team
Jeder Stein eines Teams SHALL von genau einem Spieler gesetzt werden, dem Spieler **am Zug**. Der erste Stein eines Teams SHALL vom ersten Spieler des Teams in der Reihenfolge der Runde kommen, jeder weitere vom nächsten Spieler nach dem vorigen, nach dem letzten wieder vom ersten. Ein Team mit einem Spieler SHALL alle Steine von diesem Spieler bekommen. Nur der Spieler am Zug SHALL den Stein seines Teams fallen lassen können.

#### Scenario: Reihum
- **GIVEN** Team Rot spielt mit Anna und Ben
- **WHEN** Rot nacheinander drei Steine setzt
- **THEN** kommt der erste von Anna, der zweite von Ben und der dritte wieder von Anna

#### Scenario: Nicht am Zug
- **GIVEN** Anna ist bei Rot am Zug
- **WHEN** Ben „Fallen lassen“ drückt
- **THEN** wird der Tipp mit „Das ist gerade nicht erlaubt.“ abgelehnt
- **AND** der Stein von Rot pendelt weiter

#### Scenario: Teams unabhängig
- **GIVEN** Anna ist bei Rot und Carla bei Blau am Zug
- **WHEN** Anna ihren Stein fallen lässt
- **THEN** pendelt der Stein von Blau ohne Unterbrechung weiter, und Carla bleibt am Zug

### Requirement: Bewegung des pendelnden Steins
Die Stelle des pendelnden Steins SHALL allein von der Zeit seit dem Pendelbeginn, seiner Breite, der Höhe des Turms und seiner Nummer abhängen. Er SHALL sich waagerecht zwischen Stelle 0 und Stelle 100 minus seiner Breite hin und her bewegen und an jedem Rand sofort umkehren. Der Stein mit ungerader Nummer eines Teams (1., 3., …) SHALL bei Stelle 0 beginnen und nach rechts laufen, der mit gerader Nummer bei Stelle 100 minus Breite und nach links.

#### Scenario: Stelle nach einer Dauer
- **GIVEN** der Turm von Rot hat Höhe 0, und der erste Stein ist 40 Einheiten breit
- **WHEN** der Stein 2500 Millisekunden pendelt
- **THEN** hat er 75 Einheiten zurückgelegt, ist bei 60 umgekehrt und steht an Stelle 45

#### Scenario: Gerader Stein beginnt rechts
- **GIVEN** der Turm von Rot hat Höhe 1, und der zweite Stein ist 10 Einheiten breit
- **WHEN** sein Pendelbeginn erreicht ist
- **THEN** steht er an Stelle 90 und läuft mit 34 Einheiten je Sekunde nach links

### Requirement: Geschwindigkeit des pendelnden Steins
Der pendelnde Stein SHALL sich mit gleichbleibender Geschwindigkeit bewegen: 30 Einheiten je Sekunde plus 4 je Stein im Turm, höchstens 90 Einheiten je Sekunde. Für die Wertung SHALL seine Stelle auf eine ganze Einheit gerundet werden, halbe Einheiten nach oben.

#### Scenario: Schneller mit der Höhe
- **GIVEN** ein Turm hat Höhe 5
- **WHEN** der nächste Stein pendelt
- **THEN** bewegt er sich mit 50 Einheiten je Sekunde

#### Scenario: Höchstgeschwindigkeit
- **GIVEN** ein Turm hat Höhe 20
- **WHEN** der nächste Stein pendelt
- **THEN** bewegt er sich mit 90 Einheiten je Sekunde

### Requirement: Fairer Tipp
Das System SHALL einen Tipp nach der Dauer werten, die das Gerät des Spielers gemessen hat, also nach der Stelle, an der der Stein auf diesem Gerät im Moment des Tipps stand. Die Zeit, die der Tipp bis zum Server braucht, SHALL das Ergebnis nicht ändern. Alle Geräte SHALL den pendelnden Stein aus derselben Bewegung zeichnen, sodass er auf allen Geräten bis auf wenige Millisekunden an derselben Stelle steht.

#### Scenario: Langsame Verbindung
- **GIVEN** der erste Stein von Rot pendelt, und Annas Verbindung braucht 400 Millisekunden bis zum Server
- **WHEN** Anna tippt, als ihr Gerät 1100 Millisekunden seit Pendelbeginn misst
- **THEN** wertet das System Stelle 33, wie bei einer Verbindung ohne Verzögerung

#### Scenario: Gleiches Bild überall
- **GIVEN** Annas Handy und die Zuschaueransicht zeigen den pendelnden Stein von Rot
- **WHEN** beide dasselbe Bild zum selben Zeitpunkt zeichnen
- **THEN** liegen die gezeigten Stellen höchstens um die Strecke auseinander, die der Stein in 50 Millisekunden zurücklegt

### Requirement: Prüfung des Tipps
Das System SHALL einen Tipp ablehnen, ohne etwas zu ändern, wenn er nicht für den Stein gilt, der gerade pendelt („Dieser Stein ist schon gefallen.“), wenn er keine Dauer mitbringt („Bitte nutze den Knopf der Runde.“), wenn die Dauer kleiner als 0 oder größer als die Bedenkzeit von 8000 Millisekunden ist oder wenn Pendelbeginn plus Dauer mehr als 1 Sekunde nach dem Eintreffen beim Server liegt („Diese Zeit kann nicht stimmen.“). Ein Stein SHALL höchstens einmal fallen.

#### Scenario: Doppelt getippt
- **GIVEN** Anna hat den fünften Stein von Rot fallen lassen, und der sechste pendelt noch nicht
- **WHEN** ein zweiter Tipp von Anna für den fünften Stein eintrifft
- **THEN** wird er mit „Dieser Stein ist schon gefallen.“ abgelehnt
- **AND** der Turm von Rot ändert sich nicht

#### Scenario: Dauer aus der Zukunft
- **GIVEN** der Stein von Rot pendelt seit 2 Sekunden
- **WHEN** ein Tipp mit einer Dauer von 4000 Millisekunden eintrifft
- **THEN** wird er mit „Diese Zeit kann nicht stimmen.“ abgelehnt

#### Scenario: Tipp ohne Dauer
- **GIVEN** Anna ist am Zug
- **WHEN** von Annas Gerät ein Tipp ohne Dauer eintrifft
- **THEN** wird er mit „Bitte nutze den Knopf der Runde.“ abgelehnt

### Requirement: Aufsetzen und Abschneiden
Fällt ein Stein mit einer Abweichung von höchstens 1 Einheit nach links oder rechts, ist er **perfekt** und SHALL genau auf den obersten Stein gesetzt werden und dessen Breite behalten. Ist die Abweichung größer, aber kleiner als seine Breite, SHALL der überstehende Teil abgeschnitten werden; der Stein bleibt mit der Breite minus dem Betrag der Abweichung über dem obersten Stein liegen. Jeder gesetzte Stein SHALL die Höhe um 1 erhöhen.

#### Scenario: Perfekter Stein
- **GIVEN** der Turm von Rot hat Höhe 0, und Anna ist am Zug
- **WHEN** Annas Tipp mit 1033 Millisekunden eintrifft
- **THEN** steht der Stein gerundet an Stelle 31, eine Einheit neben dem Grundstein, und gilt als perfekt
- **AND** er liegt mit 40 Einheiten Breite an Stelle 30, und der Turm hat Höhe 1

#### Scenario: Abschneiden
- **GIVEN** der Turm von Rot hat Höhe 0
- **WHEN** Annas Tipp mit 1100 Millisekunden eintrifft
- **THEN** wird ein Stück von 3 Einheiten abgeschnitten
- **AND** der Stein liegt mit 37 Einheiten Breite an Stelle 33, und der Turm hat Höhe 1

### Requirement: Stein daneben
Ist die Abweichung eines fallenden Steins mindestens so groß wie seine Breite, ist er **daneben** und SHALL wegfallen; die Höhe bleibt.

#### Scenario: Daneben
- **GIVEN** der Turm von Rot hat Höhe 1 mit einem Stein von 10 Einheiten Breite an Stelle 30, und Ben ist am Zug
- **WHEN** Bens Tipp mit 0 Millisekunden eintrifft
- **THEN** steht der Stein an Stelle 90, 60 Einheiten neben dem obersten Stein, und fällt weg
- **AND** der Turm von Rot hat weiter Höhe 1, und Anna ist mit dem nächsten Stein dran

### Requirement: Fallen für alle sichtbar
Alle Teilnehmer und die Zuschaueransicht SHALL sehen, wie ein Stein fällt, wie ein abgeschnittenes Stück herunterfällt, wie ein Stein daneben vorbeifällt und dass ein perfekter Stein als „Perfekt!“ hervorgehoben wird.

#### Scenario: Perfekt sichtbar
- **GIVEN** eine Zuschaueransicht ist geöffnet
- **WHEN** Anna einen perfekten Stein setzt
- **THEN** fällt der Stein auf Annas Handy und auf der Zuschaueransicht auf den Turm von Rot, und beide zeigen kurz „Perfekt!“

#### Scenario: Abgeschnittenes Stück
- **GIVEN** eine Zuschaueransicht ist geöffnet
- **WHEN** von Carlas Stein 3 Einheiten abgeschnitten werden
- **THEN** fällt auf allen Geräten ein Stück von 3 Einheiten Breite seitlich am Turm von Blau herunter

### Requirement: Nächster Stein
Nach jedem gefallenen oder verfallenen Stein SHALL der nächste Spieler des Teams am Zug sein und sein Stein 700 Millisekunden später zu pendeln beginnen, solange dieser Pendelbeginn vor dem Ende der Bauzeit liegt. Sonst SHALL das Team keinen Stein mehr bekommen.

#### Scenario: Pause zwischen zwei Steinen
- **GIVEN** Anna lässt den Stein von Rot fallen
- **WHEN** der Server den Tipp wertet
- **THEN** ist Ben am Zug, und sein Stein beginnt 700 Millisekunden danach zu pendeln

#### Scenario: Kurz vor Schluss
- **GIVEN** die Bauzeit endet in 500 Millisekunden
- **WHEN** Anna den Stein von Rot fallen lässt
- **THEN** beginnt bei Rot kein neuer Stein mehr

### Requirement: Bedenkzeit je Stein
Ein Stein SHALL höchstens 8 Sekunden ab Pendelbeginn pendeln. Das Gerät des Spielers am Zug SHALL nach 8 Sekunden nicht mehr tippen lassen. Hat der Server bis 9 Sekunden nach dem Pendelbeginn keinen gültigen Tipp, SHALL der Stein **verfallen**: Er fällt nicht, die Höhe bleibt, und der nächste Spieler ist am Zug.

#### Scenario: Zu lange gezögert
- **GIVEN** Bens Stein pendelt bei Rot, und Ben tippt nicht
- **WHEN** 9 Sekunden seit dem Pendelbeginn vergangen sind
- **THEN** verfällt Bens Stein, alle sehen „Zu spät“ beim Turm von Rot
- **AND** Anna ist am Zug

#### Scenario: Tipp kurz vor der Bedenkzeit
- **GIVEN** Bens Stein pendelt bei Rot
- **WHEN** Ben bei 7900 Millisekunden tippt und der Tipp 8600 Millisekunden nach dem Pendelbeginn beim Server eintrifft
- **THEN** zählt der Tipp mit 7900 Millisekunden

### Requirement: Ende der Bauzeit
Mit dem Ende der Bauzeit SHALL kein Stein mehr zu pendeln beginnen, und die Geräte SHALL nicht mehr tippen lassen. Ein Tipp, der danach, aber höchstens 1 Sekunde nach dem Ende eintrifft, SHALL noch zählen, wenn Pendelbeginn plus Dauer vor dem Ende liegt. Danach SHALL das Ergebnis 8 Sekunden lang erscheinen und die Runde enden.

#### Scenario: Tipp in letzter Sekunde
- **GIVEN** Carlas Stein pendelt bei Blau
- **WHEN** Carla 100 Millisekunden vor dem Ende der Bauzeit tippt und der Tipp 300 Millisekunden nach dem Ende eintrifft
- **THEN** fällt Carlas Stein und zählt für den Turm von Blau

#### Scenario: Tipp nach dem Ende
- **GIVEN** Carlas Stein pendelt bei Blau
- **WHEN** ein Tipp eintrifft, dessen Pendelbeginn plus Dauer 200 Millisekunden nach dem Ende der Bauzeit liegt
- **THEN** wird er mit „Die Bauzeit ist vorbei.“ abgelehnt

#### Scenario: Ergebnis
- **GIVEN** die Bauzeit ist vorbei, und die Nachfrist von 1 Sekunde ist abgelaufen
- **WHEN** das Ergebnis erscheint
- **THEN** zeigen alle Geräte 8 Sekunden lang beide Türme mit Höhe, perfekten Steinen und dem Sieger
- **AND** danach endet die Runde

### Requirement: Wertung
Das Team mit dem höheren Turm SHALL die eingestellten Punkte für den Sieg bekommen; bei gleicher Höhe SHALL jedes Team sie bekommen. Zusätzlich SHALL jedes Team für jeden perfekten Stein in seinem Turm den eingestellten Bonus bekommen.

#### Scenario: Höherer Turm gewinnt
- **GIVEN** Standardeinstellungen, Rot hat am Ende Höhe 11 mit 2 perfekten Steinen, Blau Höhe 9 mit 1 perfekten Stein
- **WHEN** die Runde endet
- **THEN** bekommt Rot 30 Punkte und Blau 5 Punkte

#### Scenario: Gleich hoch
- **GIVEN** Standardeinstellungen, beide Türme haben am Ende Höhe 7 ohne perfekte Steine
- **WHEN** die Runde endet
- **THEN** bekommen Rot und Blau je 20 Punkte

#### Scenario: Ohne Bonus
- **GIVEN** der Bonus ist 0, Rot hat am Ende Höhe 4 mit 3 perfekten Steinen, Blau Höhe 5
- **WHEN** die Runde endet
- **THEN** bekommt Blau 20 Punkte und Rot keine

### Requirement: Für alle sichtbar
Der Stapelturm SHALL nichts verbergen. Alle Teilnehmer und die Zuschaueransicht SHALL beide Türme mit allen Steinen, die pendelnden Steine, Höhe, perfekte Steine, wer am Zug ist und die Restzeit sehen können.

#### Scenario: Zuschaueransicht sieht alles
- **GIVEN** eine Zuschaueransicht ist geöffnet
- **WHEN** die Bauzeit läuft
- **THEN** zeigt sie beide Türme mit allen Steinen und pendelnden Steinen, die Höhe beider Teams, wer bei jedem Team am Zug ist und die Restzeit

### Requirement: Sicht auf dem Handy
Das Handy eines Spielers SHALL den Turm seines Teams groß mit pendelndem Stein zeigen, dazu den Turm des anderen Teams klein mit Höhe, die Restzeit und wer im eigenen Team am Zug und als Nächstes dran ist. Damit SHALL das Handy die Runde online allein tragen und am Tisch als Steuerung dienen.

#### Scenario: Am Zug
- **GIVEN** Anna ist bei Rot am Zug, und ihr Stein pendelt
- **WHEN** Anna auf ihr Handy schaut
- **THEN** sieht sie den Turm von Rot groß mit dem pendelnden Stein, „Du bist dran“ und den Knopf „Fallen lassen“
- **AND** klein den Turm von Blau mit seiner Höhe und die Restzeit

#### Scenario: Nicht am Zug
- **GIVEN** Anna ist bei Rot am Zug
- **WHEN** Ben auf sein Handy schaut
- **THEN** sieht er den Turm von Rot groß mit dem pendelnden Stein und „Anna ist dran – danach du“
- **BUT** keinen Knopf „Fallen lassen“

#### Scenario: Später Beitritt
- **GIVEN** die Bauzeit läuft
- **WHEN** Fritz Team Rot beitritt
- **THEN** sieht Fritz beide Türme, ist aber in dieser Runde nie am Zug
- **BUT** in der nächsten Runde spielt er mit

### Requirement: Knopf „Fallen lassen“
Ist ein Spieler am Zug und pendelt sein Stein, SHALL sein Handy groß den Knopf „Fallen lassen“ zeigen und oben „Du bist dran“. Der Knopf SHALL auf das erste Berühren reagieren, nicht erst auf das Loslassen, und je Stein höchstens einen Tipp schicken. Nach der Bedenkzeit, nach dem Ende der Bauzeit und im angehaltenen Spiel SHALL er nicht bedienbar sein. Ist der Spieler nicht am Zug, SHALL statt des Knopfes stehen, wer dran ist.

#### Scenario: Tipp beim Berühren
- **GIVEN** Anna ist am Zug, und ihr Stein pendelt
- **WHEN** Anna den Knopf berührt und den Finger eine halbe Sekunde später hebt
- **THEN** zählt der Moment des Berührens

#### Scenario: Doppeltipp
- **GIVEN** Anna ist am Zug, und ihr Stein pendelt
- **WHEN** Anna den Knopf zweimal schnell hintereinander berührt
- **THEN** schickt ihr Handy einen Tipp für diesen Stein

#### Scenario: Bedenkzeit vorbei
- **GIVEN** Annas Stein pendelt seit 8 Sekunden
- **WHEN** Anna den Knopf berührt
- **THEN** geschieht nichts

### Requirement: Sicht auf dem Hauptbildschirm
Die Zuschaueransicht SHALL beide Türme groß nebeneinander zeigen, Rot links und Blau rechts, je mit Teamname, Höhe als „11 Steine“, pendelndem Stein und „am Zug“ mit Spitznamen, in der Mitte die Restzeit, eine Erklärung in zwei Sätzen und den Hinweis „Beim Tippen aufs Handy schauen“. Ein hoher Turm SHALL so verschoben werden, dass der oberste Stein und der pendelnde Stein immer zu sehen sind. Alles SHALL im Pixel-Look ohne runde Formen gezeichnet sein.

#### Scenario: Hauptbildschirm während der Bauzeit
- **GIVEN** eine Zuschaueransicht ist geöffnet, Rot hat Höhe 11 mit Anna am Zug, Blau Höhe 9 mit Dirk am Zug
- **WHEN** die Bauzeit läuft
- **THEN** zeigt sie links „Rot 11 Steine“, rechts „Blau 9 Steine“, unter den Türmen „am Zug: Anna“ und „am Zug: Dirk“ und in der Mitte die Restzeit

#### Scenario: Hoher Turm
- **GIVEN** der Turm von Rot hat Höhe 30
- **WHEN** die Zuschaueransicht ihn zeigt
- **THEN** sind der oberste Stein und der pendelnde Stein zu sehen, und der Turm reicht nach unten aus dem Bild

### Requirement: Anhalten
Im angehaltenen Spiel SHALL kein Stein pendeln, kein Tipp angenommen werden, kein Stein verfallen und keine Bauzeit vergehen. Nach dem Fortsetzen SHALL jeder pendelnde Stein an der Stelle weiterlaufen, an der er beim Anhalten stand, mit derselben verbleibenden Bedenkzeit.

#### Scenario: Anhalten und Fortsetzen
- **GIVEN** Annas Stein pendelt seit 2 Sekunden, und die Bauzeit hat noch 40 Sekunden
- **WHEN** der Raum-Admin das Spiel anhält, Anna „Fallen lassen“ drückt und der Raum-Admin nach einer Minute fortsetzt
- **THEN** stand Annas Stein während der Pause still auf allen Geräten, und ihr Tipp wurde nicht angenommen
- **AND** nach dem Fortsetzen pendelt der Stein von derselben Stelle weiter, Anna hat noch 6 Sekunden Bedenkzeit, und die Bauzeit hat noch 40 Sekunden

### Requirement: Entfernte Spieler
Wird ein Spieler entfernt, SHALL er nicht mehr am Zug sein. War er am Zug, SHALL sein pendelnder Stein entfallen und der nächste Spieler des Teams nach der Regel aus „Nächster Stein“ am Zug sein. Der Turm SHALL mit allen Steinen bleiben. Hat ein Team keinen Spieler mehr, SHALL es keinen Stein mehr bekommen, sein Turm aber in der Wertung zählen.

#### Scenario: Spieler am Zug wird entfernt
- **GIVEN** Ben ist bei Rot am Zug, Rot hat Höhe 6
- **WHEN** der Raum-Admin Ben entfernt
- **THEN** ist Anna am Zug, und ihr Stein beginnt 700 Millisekunden später zu pendeln
- **AND** Rot hat weiter Höhe 6, und ab jetzt setzt Anna alle Steine von Rot

#### Scenario: Letzter Spieler eines Teams wird entfernt
- **GIVEN** Team Blau spielt nur mit Carla, Blau hat Höhe 8
- **WHEN** der Raum-Admin Carla entfernt
- **THEN** bekommt Blau keinen Stein mehr, und die Runde läuft bis zum Ende der Bauzeit weiter
- **AND** in der Wertung zählt der Turm von Blau mit Höhe 8

### Requirement: Laufende Runde übersteht einen Neustart
Das System SHALL eine laufende Runde Stapelturm nach einem Neustart des Servers mit denselben Türmen, perfekten Steinen, demselben Spieler am Zug, derselben Stelle der pendelnden Steine und derselben Restzeit fortsetzen, sobald der Raum-Admin den angehaltenen Abend fortsetzt.

#### Scenario: Neustart mitten im Spiel
- **GIVEN** es bleiben 25 Sekunden, Rot hat Höhe 7 mit Ben am Zug, und Bens Stein pendelt seit 3 Sekunden
- **WHEN** der Server neu startet und der Raum-Admin den Abend fortsetzt
- **THEN** läuft die Runde mit 25 Sekunden weiter, Rot hat Höhe 7, und Bens Stein pendelt von derselben Stelle weiter mit noch 5 Sekunden Bedenkzeit
