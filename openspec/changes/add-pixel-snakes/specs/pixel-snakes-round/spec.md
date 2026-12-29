# Spec Delta

## Purpose

Pixel-Schlangen ist ein kurzes Minispiel als Rundentyp, in dem alle Spieler in Echtzeit je eine Pixel-Schlange durch eine gemeinsame große Arena steuern, Münzen fressen und wachsen; das Team mit den längeren Schlangen bekommt die Punkte. Die Spec legt Einstellungen, Arena, Start, Steuerung, den Ablauf eines Takts, Zusammenstöße, Ende und Wertung sowie die Sichten in beiden Spielmodi fest.

Begriffe in dieser Spec: Die **Arena** ist eine rechteckige Fläche mit einer **Wand** ringsum; Längen stehen in **Einheiten**, eine Schlange ist 12 Einheiten breit. Eine **Schlange** besteht aus dem **Kopf** und dem Weg, den er zuletzt gefahren ist, dem **Körper**; ihre **Länge** ist die Zahl, die zählt, je Länge ist der Körper rund 16 Einheiten lang. Ein **Takt** bewegt alle Schlangen ein kleines Stück; es gibt 20 Takte je Sekunde Spielzeit. Ein **Zusammenstoß** ist ein Takt, in dem der Kopf einer Schlange auf die Wand oder auf Körper oder Kopf einer gegnerischen Schlange trifft. Als Beispiel dienen Team Rot mit Anna und Ben und Team Blau mit Carla und Dirk, in dieser Reihenfolge der Runde.

## ADDED Requirements

### Requirement: Pixel-Schlangen in der Auswahl
Das System SHALL den Rundentyp „Pixel-Schlangen“ in der Auswahl der Rundentypen immer anbieten, mit der Stufe „Mittel“, als Spiel, bei dem alle gleichzeitig spielen, mit Cover und einer Kurzbeschreibung. Ein neuer Eintrag SHALL mit den Standardeinstellungen beginnen.

#### Scenario: Pixel-Schlangen aufnehmen
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin „Pixel-Schlangen“ zur Playlist hinzufügt
- **THEN** steht am Ende der Playlist ein Eintrag „Pixel-Schlangen“ mit 120 Sekunden Spieldauer, 20 Punkten für das längere Team und 5 Punkten Bonus für die längste Schlange
- **AND** der Eintrag zeigt die Stufe „Mittel“, sein Cover und seine Kurzbeschreibung

### Requirement: Einstellungen der Pixel-Schlangen
Das System SHALL je Playlist-Eintrag diese Einstellungen führen, Standard in Klammern: Spieldauer in Sekunden (120, erlaubt 60 bis 180), Punkte für das längere Team (20, erlaubt 1 bis 100) und Bonus für die längste Schlange (5, erlaubt 0 bis 50). Ungültige Werte SHALL mit einer Meldung abgelehnt werden, die den Grund nennt. Die Kurzbeschreibung des Eintrags SHALL alle drei Werte nennen.

#### Scenario: Einstellungen ändern
- **GIVEN** die Playlist enthält einen Eintrag „Pixel-Schlangen“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 90 Sekunden, 30 Punkte und 0 Punkte Bonus einstellt
- **THEN** zeigen alle Teilnehmer in der Kurzbeschreibung des Eintrags „1:30 Min · 30 Punkte · ohne Bonus“
- **AND** die Runde dieses Eintrags dauert 90 Sekunden, und die längste Schlange bringt keinen Bonus

#### Scenario: Ungültige Werte
- **GIVEN** ein Eintrag „Pixel-Schlangen“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 59 oder 181 Sekunden, 0 oder 101 Punkte oder 51 Punkte Bonus einstellen will
- **THEN** wird die Eingabe mit einer Meldung abgelehnt, die den Grund nennt
- **AND** der Eintrag behält seine bisherigen Einstellungen

### Requirement: Größe der Arena
Das System SHALL die Größe der Arena zu Beginn der Runde nach der Zahl der Spieler wählen: bis 4 Spieler 840 × 560 Einheiten, 5 bis 8 Spieler 1020 × 680, 9 bis 12 Spieler 1200 × 800. Die Größe SHALL bis zum Ende der Runde gleich bleiben.

#### Scenario: Vier Spieler
- **GIVEN** Anna, Ben, Carla und Dirk nehmen an der Runde teil
- **WHEN** die Runde beginnt
- **THEN** ist die Arena 840 Einheiten breit und 560 hoch

#### Scenario: Größe bleibt nach dem Entfernen
- **GIVEN** 5 Spieler spielen in einer Arena mit 1020 × 680 Einheiten
- **WHEN** der Raum-Admin einen von ihnen entfernt
- **THEN** bleibt die Arena gleich groß

### Requirement: Startplätze
Das System SHALL zu Beginn der Runde jedem Spieler der Runde eine Schlange der Länge 3 geben. Die Startplätze SHALL gleichmäßig auf einem Oval um die Mitte der Arena liegen, alle Schlangen fahren im Uhrzeigersinn an.

#### Scenario: Zwölf Spieler
- **GIVEN** 12 Spieler nehmen an der Runde teil
- **WHEN** die Runde beginnt
- **THEN** hat jeder eine Schlange der Länge 3 an einem eigenen Startplatz
- **AND** vor jedem Kopf sind mindestens 100 Einheiten frei von Wand und anderen Schlangen

### Requirement: Vergabe der Startplätze
Die Spieler SHALL die Startplätze in deren Reihenfolge abwechselnd nach Teams bekommen, jeweils in der Reihenfolge der Runde: erster Spieler von Rot, erster von Blau, zweiter von Rot, zweiter von Blau und so weiter, danach die übrigen Spieler des größeren Teams.

#### Scenario: Vier Spieler
- **GIVEN** Anna, Ben, Carla und Dirk nehmen an der Runde teil
- **WHEN** die Runde beginnt
- **THEN** starten sie auf dem Oval in der Reihenfolge Anna, Carla, Ben, Dirk

### Requirement: Farben der Schlangen
Das System SHALL zu Beginn der Runde jedem Spieler zufällig eine eigene Farbe aus einer festen Liste von 12 Farben geben, verschieden für alle Spieler der Runde und verschieden von der Farbe der Münzen. Die Farbe SHALL bis zum Ende der Runde gleich bleiben, auch nach einem Zusammenstoß.

#### Scenario: Farben verteilen
- **GIVEN** vier Spieler nehmen an der Runde teil
- **WHEN** die Runde beginnt
- **THEN** hat jede der vier Schlangen eine andere Farbe
- **AND** jeder Spieler sieht auf seinem Handy den Namen seiner Farbe

#### Scenario: Neue Runde, neue Farben
- **GIVEN** in der ersten Runde Pixel-Schlangen hatte Anna Pink
- **WHEN** eine zweite Runde Pixel-Schlangen beginnt
- **THEN** werden die Farben neu ausgelost, und Anna kann eine andere Farbe haben

### Requirement: Countdown
Vor der Spielzeit SHALL ein Countdown von 3 Sekunden laufen. Währenddessen SHALL die Arena mit Schlangen und Münzen zu sehen sein und keine Schlange sich bewegen. Eine Richtung, die beim Ende des Countdowns gehalten wird, SHALL sofort gelten. Die Spieldauer SHALL erst nach dem Countdown beginnen.

#### Scenario: Richtung im Countdown halten
- **GIVEN** der Countdown läuft, und Anna hält den Joystick nach unten
- **WHEN** der Countdown endet
- **THEN** dreht sich ihre Schlange nach unten

### Requirement: Freies Lenken
Das System SHALL von jedem Spieler, dessen Schlange in der Arena ist, eine Richtung in ganzen Grad annehmen. Die Schlange SHALL sich auf dem kürzeren Weg zu ihr hin drehen, höchstens 0,21 rad je Takt, und danach geradeaus fahren, bis eine neue Richtung kommt. Eine Richtung SHALL ab dem Takt gelten, den das Gerät nennt, höchstens 20 Takte voraus. Eine Eingabe, die keine Richtung ist, SHALL mit „Diese Richtung gibt es nicht.“ abgelehnt werden.

#### Scenario: Schräg fahren
- **GIVEN** Annas Schlange fährt nach rechts
- **WHEN** Anna den Joystick schräg nach rechts oben hält
- **THEN** fährt ihre Schlange in einem Bogen und dann schräg nach rechts oben

#### Scenario: Umkehren
- **GIVEN** Annas Schlange fährt nach rechts
- **WHEN** Anna den Joystick nach links hält
- **THEN** wendet ihre Schlange in einem engen Bogen

#### Scenario: Unbekannte Richtung
- **GIVEN** die Spielzeit läuft
- **WHEN** Annas Gerät „schräg“ als Richtung schickt
- **THEN** wird das mit „Diese Richtung gibt es nicht.“ abgelehnt
- **AND** Annas Schlange fährt unverändert weiter

### Requirement: Ablauf eines Takts
Das System SHALL während der Spielzeit 20 Takte je Sekunde ausführen, jeden in dieser Reihenfolge: (1) jede Schlange dreht sich und fährt 2,7 Einheiten weiter, also 54 je Sekunde; (2) Zusammenstöße bestimmen; (3) Münzen fressen; (4) wartende Schlangen erscheinen wieder; (5) fehlende Münzen werden ergänzt. Das Ergebnis SHALL nicht von der Reihenfolge der Spieler abhängen.

#### Scenario: Geradeaus
- **GIVEN** Annas Schlange fährt nach rechts
- **WHEN** eine Sekunde vergeht
- **THEN** ist ihr Kopf 54 Einheiten weiter rechts

#### Scenario: Münze fressen
- **GIVEN** Annas Schlange hat Länge 3
- **WHEN** ihr Kopf einer Münze näher als 14 Einheiten kommt
- **THEN** hat sie Länge 4, und ihr Körper wächst mit den nächsten Takten
- **AND** an einem anderen Platz liegt eine neue Münze

#### Scenario: Zwei an einer Münze
- **GIVEN** Annas und Carlas Köpfe erreichen im selben Takt eine Münze
- **WHEN** Carlas Kopf näher daran ist
- **THEN** bekommt Carla die Münze

### Requirement: Münzen
In der Arena SHALL immer so viele Münzen liegen: 2 je Spieler der Runde und 4 weitere. Neue Münzen SHALL zufällig und möglichst mit Abstand zu Schlangen, Wand und anderen Münzen erscheinen. Wird ein Spieler entfernt, SHALL keine liegende Münze verschwinden.

#### Scenario: Münzen zu Beginn
- **GIVEN** vier Spieler nehmen an der Runde teil
- **WHEN** der Countdown beginnt
- **THEN** liegen 12 Münzen in der Arena

### Requirement: Zusammenstoß
Ein Kopf SHALL einen Zusammenstoß haben, wenn er die Wand berührt oder wenn der Körper oder Kopf einer Schlange des anderen Teams näher als 9 Einheiten vor ihm liegt. Wer nur von der Seite getroffen wird, SHALL keinen haben. Den eigenen Körper und die Schlangen des eigenen Teams SHALL eine Schlange überqueren dürfen.

#### Scenario: Gegen die Wand
- **GIVEN** Annas Schlange hat Länge 9 und fährt auf die Wand zu
- **WHEN** ihr Kopf die Wand berührt
- **THEN** verschwindet ihre Schlange, und ihre Länge ist 3

#### Scenario: In eine andere Schlange
- **GIVEN** Ben fährt von der Seite auf Carlas Körper zu
- **WHEN** sein Kopf ihn berührt
- **THEN** hat Ben einen Zusammenstoß und schrumpft auf 3
- **BUT** Carlas Schlange bleibt unverändert und fährt weiter

#### Scenario: Kopf an Kopf
- **GIVEN** Bens und Carlas Köpfe fahren aufeinander zu
- **WHEN** sie sich berühren
- **THEN** haben beide einen Zusammenstoß

#### Scenario: Durch das eigene Team
- **GIVEN** Anna und Ben sind beide in Team Rot
- **WHEN** Annas Kopf auf Bens Körper oder Bens Kopf trifft
- **THEN** fahren beide unverändert weiter

#### Scenario: Über den eigenen Körper
- **GIVEN** Annas Schlange ist lang und fährt im Kreis
- **WHEN** ihr Kopf den eigenen Körper kreuzt
- **THEN** fährt sie unverändert weiter

### Requirement: Folgen eines Zusammenstoßes
Eine Schlange mit Zusammenstoß SHALL sofort aus der Arena verschwinden, auf Länge 3 schrumpfen und 2 Sekunden warten. Eine Münze an der Stelle SHALL liegen bleiben.

#### Scenario: Auf eine Münze und zugleich zusammen
- **GIVEN** Bens und Carlas Köpfe stoßen an einer Münze zusammen
- **WHEN** der Takt läuft
- **THEN** schrumpfen beide auf 3, und die Münze liegt weiter dort

### Requirement: Neustart einer Schlange
Eine Schlange nach einem Zusammenstoß SHALL nach 2 Sekunden mit Länge 3 wieder erscheinen, an dem von 12 Plätzen auf dem Startoval, der am weitesten von allen anderen Schlangen entfernt ist. Während sie wartet, SHALL sie als Länge 3 zählen.

#### Scenario: Wieder da
- **GIVEN** Anna hatte gerade einen Zusammenstoß
- **WHEN** 2 Sekunden vergehen
- **THEN** fährt Annas Schlange mit Länge 3 weit weg von den anderen wieder los
- **AND** Annas Handy hat in der Zwischenzeit „Neustart in 2 Sekunden“ heruntergezählt

### Requirement: Abpfiff
Mit dem Ende der Spieldauer SHALL kein Takt mehr laufen und keine Richtung mehr wirken. Das System SHALL 8 Sekunden lang das Ergebnis zeigen: die Länge jeder Schlange, die durchschnittliche Länge je Team, das Sieger-Team, die längste Schlange und die Punkte. Danach SHALL die Runde enden.

#### Scenario: Nach dem Abpfiff
- **GIVEN** die Spieldauer ist gerade abgelaufen
- **WHEN** Anna den Joystick nach oben hält
- **THEN** bewegt sich keine Schlange mehr, und Annas Eingabe bleibt ohne Wirkung
- **AND** alle Geräte zeigen das Ergebnis

### Requirement: Wertung
Jede Schlange SHALL mit ihrer Länge beim Abpfiff zählen, eine wartende mit 3. Je Team SHALL die durchschnittliche Länge seiner nicht entfernten Spieler gelten. Das Team mit dem größeren Durchschnitt SHALL die eingestellten Punkte bekommen, bei Gleichstand beide; hat ein Team keinen Spieler mehr, das andere. Das Team der längsten Schlange SHALL den Bonus bekommen; sind die längsten gleich lang und aus beiden Teams, jedes Team einmal.

#### Scenario: Längeres Team mit längster Schlange
- **GIVEN** beim Abpfiff hat Anna Länge 12, Ben 8, Carla 9 und Dirk 9, mit Standardeinstellungen
- **WHEN** die Runde endet
- **THEN** hat Rot im Durchschnitt 10, Blau 9
- **AND** Rot bekommt 20 Punkte und 5 Punkte Bonus, Blau keine

#### Scenario: Bonus für das andere Team
- **GIVEN** beim Abpfiff hat Anna Länge 15, Ben 3, Carla 10 und Dirk 10, mit Standardeinstellungen
- **WHEN** die Runde endet
- **THEN** bekommt Blau 20 Punkte für den größeren Durchschnitt
- **AND** Rot bekommt 5 Punkte Bonus für Annas längste Schlange

#### Scenario: Ungleich große Teams
- **GIVEN** Team Rot spielt mit Anna, Ben und Emil, die beim Abpfiff je Länge 10 haben, Team Blau mit Carla mit Länge 12
- **WHEN** die Runde endet
- **THEN** hat Rot im Durchschnitt 10 und Blau 12
- **AND** Blau bekommt 20 Punkte und 5 Punkte Bonus

#### Scenario: Gleichstand
- **GIVEN** beim Abpfiff hat Anna Länge 11, Ben 7, Carla 11 und Dirk 7, mit Standardeinstellungen
- **WHEN** die Runde endet
- **THEN** bekommen beide Teams 20 Punkte für den gleichen Durchschnitt
- **AND** beide Teams bekommen 5 Punkte Bonus, weil die längsten Schlangen gleich lang sind

#### Scenario: Unfall kurz vor Schluss
- **GIVEN** Annas Schlange hat Länge 14 und stößt im letzten Takt gegen die Wand
- **WHEN** die Runde endet
- **THEN** zählt Annas Länge als 3

### Requirement: Für alle sichtbar
Schlangen mit ihren Farben und Längen, Münzen, wartende Schlangen mit ihrer Wartezeit, die durchschnittliche Länge je Team und die Restzeit SHALL für alle Teilnehmer und die Zuschaueransicht sichtbar sein.

#### Scenario: Neu geladen
- **GIVEN** die Spielzeit läuft, und Anna lädt ihre Seite neu
- **WHEN** die Seite wieder verbunden ist
- **THEN** sieht Anna die Arena mit allen Schlangen in voller Länge, Münzen, ihrer Farbe, ihrer Länge und der Restzeit wie alle anderen

### Requirement: Eigene Sicht der Spieler
Das Gerät jedes Spielers SHALL den Teil der Arena um die eigene Schlange zeigen. Er SHALL die ganze verfügbare Fläche füllen, auch wenn sich deren Größe ändert, mit der eigenen Schlange mitwandern und an der Wand nicht weiter als bis kurz dahinter reichen. Darüber SHALL die eigene Farbe mit Namen und die Länge stehen. Die eigene Schlange SHALL einen weißen Rahmen und „Du“ haben, die anderen ihren Namen. Auf dem Handy SHALL alles ohne Scrollen passen. Beim Warten SHALL die Zeit bis zum Neustart stehen, nach dem Abpfiff das Ergebnis. Wer nicht mitspielt, SHALL die ganze Arena sehen.

#### Scenario: Online ohne Hauptbildschirm
- **GIVEN** keine Zuschaueransicht ist offen, und 12 Spieler spielen
- **WHEN** die Spielzeit läuft
- **THEN** sieht Anna auf dem Handy ohne Scrollen die Arena um ihre Schlange, ihre Farbe, ihre Länge und den Joystick

#### Scenario: Nach dem Zusammenstoß
- **GIVEN** Annas Schlange ist gerade gegen die Wand gefahren
- **WHEN** Anna auf ihr Handy schaut
- **THEN** sieht sie „Neustart in 2 Sekunden“, heruntergezählt bis zum Neustart
- **AND** eine Richtung, die sie dann mit dem Joystick hält, gilt ab dem Neustart

### Requirement: Pfeile zu den anderen
Für jede Schlange, deren Kopf außerhalb des gezeigten Teils liegt, SHALL am Rand ein Pfeil in ihrer Farbe in ihre Richtung zeigen, umso größer, je näher sie ist. Die nächsten vier SHALL dort auch ihren Namen haben. Eine wartende Schlange SHALL keinen Pfeil haben.

#### Scenario: Ben ist weit weg
- **GIVEN** Bens Schlange ist rechts außerhalb von Annas Bild
- **WHEN** Anna auf ihr Handy schaut
- **THEN** zeigt am rechten Rand ein Pfeil in Bens Farbe nach rechts, daneben steht „Ben“
- **AND** sobald Bens Kopf im Bild ist, ist der Pfeil weg

### Requirement: Steuern mit dem Joystick
Auf Geräten mit Touch SHALL ein Joystick in der eigenen Farbe steuern: Die Schlange fährt genau dorthin, wohin er zeigt; losgelassen fährt sie in der letzten Richtung weiter.

#### Scenario: Joystick drehen
- **GIVEN** Anna hält den Joystick nach rechts
- **WHEN** sie ihn langsam im Kreis dreht
- **THEN** fährt ihre Schlange einen gleichmäßigen Kreis

### Requirement: Steuern am Rechner
Auf einem Rechner ohne Touch SHALL die Pfeiltasten und W, A, S, D steuern; zwei Tasten zugleich ergeben eine schräge Richtung.

#### Scenario: Mit der Tastatur
- **GIVEN** Carla spielt online an einem Rechner
- **WHEN** Carla die Pfeiltasten nach oben und nach rechts zugleich hält
- **THEN** fährt ihre Schlange schräg nach rechts oben

### Requirement: Gleichmäßige Bewegung
Alle Geräte SHALL die Schlangen zwischen zwei Bildern des Servers nach denselben Regeln selbst weiterbewegen, sodass sie gleichmäßig gleiten, auch wenn Bilder etwas früher oder später ankommen. Das eigene Lenken SHALL sofort zu sehen sein. Kleine Abweichungen vom Server SHALL ohne Sprung ausgeglichen werden.

#### Scenario: Ungleichmäßiges Netz
- **GIVEN** Annas Schlange fährt eine Kurve, und die Bilder kommen bis zu 30 Millisekunden verspätet
- **WHEN** Anna auf ihr Handy schaut
- **THEN** bewegt sich ihre Schlange in jedem gezeigten Bild ungefähr gleich weit

### Requirement: Sicht auf dem Hauptbildschirm
Eine Zuschaueransicht SHALL die ganze Arena so groß wie möglich zeigen, mit allen Schlangen, ihren Namen und allen Münzen, dazu die durchschnittliche Länge je Team und die Spieler nach Länge geordnet: auf einer breiten Wand daneben, sonst darunter. Alles SHALL ohne Scrollen passen. Pfeile SHALL sie nicht zeigen. Eine verunglückte Schlange SHALL rot aufblitzen und verblassen. Nach dem Abpfiff SHALL sie das Ergebnis groß zeigen.

#### Scenario: Hauptbildschirm mit vollem Raum
- **GIVEN** eine Zuschaueransicht ist auf einem Bildschirm mit 1920 × 1080 Bildpunkten geöffnet, und 12 Spieler spielen
- **WHEN** die Spielzeit läuft
- **THEN** zeigt sie die ganze Arena und alle 12 Spieler mit ihrer Länge ohne Scrollen

### Requirement: Anhalten und später Beitritt
Im angehaltenen Spiel SHALL kein Takt laufen, keine Richtung angenommen werden und weder Countdown, Spielzeit noch Wartezeit vergehen. Wer beim Start der Runde nicht verbunden war und während Countdown oder Spielzeit zurückkommt, oder wer in dieser Zeit neu beitritt, SHALL sofort eine Schlange der Länge 3 in einer eigenen Farbe bekommen, an dem freiesten der 12 Plätze auf dem Startoval, und mitspielen. Nach dem Abpfiff SHALL niemand mehr dazukommen.

#### Scenario: Anhalten
- **GIVEN** die Spielzeit hat noch 50 Sekunden
- **WHEN** der Raum-Admin das Spiel anhält und später fortsetzt
- **THEN** liegen alle Schlangen noch dort, wo sie waren, und es bleiben 50 Sekunden

#### Scenario: Später Beitritt
- **GIVEN** eine Runde Pixel-Schlangen läuft
- **WHEN** Fritz Team Rot beitritt
- **THEN** fährt seine Schlange mit Länge 3 los, und Fritz kann sie steuern
- **AND** seine Länge zählt beim Abpfiff für Team Rot

#### Scenario: Handy beim Start gesperrt
- **GIVEN** Annas Handy war gesperrt, als die Runde begann
- **WHEN** Anna es während der Spielzeit entsperrt und es wieder verbunden ist
- **THEN** sieht sie den Joystick und die Arena um ihre eigene Schlange

### Requirement: Verbindungsverlust und Entfernen
Wer die Verbindung verliert, SHALL weiter teilnehmen; seine Schlange SHALL in ihrer Richtung weiterfahren und seine Länge zählen. Wird ein Spieler entfernt, SHALL seine Schlange sofort aus der Arena verschwinden und bei der Wertung nicht zählen. Hat ein Team keinen Spieler mehr, SHALL die Runde bis zum Ende der Spieldauer weiterlaufen.

#### Scenario: Verbindung verloren
- **GIVEN** Carlas Schlange fährt nach links auf die Wand zu
- **WHEN** Carlas Handy die Verbindung verliert
- **THEN** fährt ihre Schlange geradeaus weiter, bis sie an die Wand stößt
- **AND** sie erscheint nach 2 Sekunden neu, und Carla kann nach dem Wiederverbinden weiterlenken

#### Scenario: Spieler wird entfernt
- **GIVEN** Carla hat Länge 15, Dirk 5, Anna 8, Ben 8
- **WHEN** der Raum-Admin Carla entfernt und die Runde danach endet
- **THEN** ist Carlas Schlange sofort verschwunden
- **AND** Blau hat im Durchschnitt 5, Rot 8, und Rot bekommt die Punkte und den Bonus

### Requirement: Laufende Runde übersteht einen Neustart
Das System SHALL eine laufende Runde nach einem Neustart des Servers mit denselben Schlangen samt Farben, Richtungen und Längen, denselben Münzen, wartenden Schlangen und derselben Restzeit fortsetzen, sobald der Raum-Admin den angehaltenen Abend fortsetzt.

#### Scenario: Neustart mitten im Spiel
- **GIVEN** es bleiben 40 Sekunden, Annas Schlange hat Länge 7 und fährt nach unten
- **WHEN** der Server neu startet und der Raum-Admin den Abend fortsetzt
- **THEN** läuft die Runde mit 40 Sekunden weiter
- **AND** Annas Schlange hat Länge 7 und fährt weiter nach unten

### Requirement: Takte in Echtzeit
Ein Takt SHALL als leichter Schritt laufen: Er schickt nur die Köpfe aller Schlangen und geänderte Münzen, keine Sichten, und speichert den Raum nicht sofort. Die Abstände zwischen zwei Takten SHALL sich nicht aufsummieren: Takt n ist zum Beginn der Spielzeit plus n Zwanzigstelsekunden fällig.

#### Scenario: Volle Runde
- **GIVEN** 12 Spieler spielen eine Runde von 120 Sekunden
- **WHEN** die Spielzeit abläuft
- **THEN** sind 2399 Takte gelaufen, der letzte eine Zwanzigstelsekunde vor dem Abpfiff
