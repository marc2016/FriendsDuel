# Spec Delta

## Purpose

Pixel-Schlangen ist ein kurzes Minispiel als Rundentyp, in dem alle Spieler in Echtzeit je eine Pixel-Schlange auf einem gemeinsamen Feld steuern, Münzen fressen und wachsen; das Team mit den längeren Schlangen bekommt die Punkte. Die Spec legt Einstellungen, Feld, Start, Steuerung, den Ablauf eines Schritts, Zusammenstöße, Ende und Wertung sowie die Sichten in beiden Spielmodi fest.

Begriffe in dieser Spec: Das **Feld** ist ein Gitter aus **Plätzen** mit Spalten (von links ab 1) und Reihen (von oben ab 1); außerhalb liegt die **Wand**. Eine **Schlange** besteht aus zusammenhängenden Plätzen, vorn der **Kopf**, hinten das **Schwanzende**; ihre **Länge** ist die Zahl ihrer Plätze. Ein **Schritt** bewegt alle Schlangen um einen Platz; es gibt sechs Schritte je Sekunde Spielzeit. Ein **Richtungswechsel** ist eine Eingabe „hoch“, „runter“, „links“ oder „rechts“. Ein **Zusammenstoß** ist ein Schritt, in dem der Kopf einer Schlange auf die Wand, eine Schlange oder einen anderen Kopf trifft. Als Beispiel dienen Team Rot mit Anna und Ben und Team Blau mit Carla und Dirk, in dieser Reihenfolge der Runde.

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

### Requirement: Größe des Feldes
Das System SHALL die Größe des Feldes zu Beginn der Runde nach der Zahl der Spieler der Runde wählen: bis 4 Spieler 24 Spalten × 14 Reihen, 5 bis 8 Spieler 28 × 16, 9 bis 12 Spieler 32 × 18. Die Größe SHALL bis zum Ende der Runde gleich bleiben.

#### Scenario: Vier Spieler
- **GIVEN** Anna, Ben, Carla und Dirk nehmen an der Runde teil
- **WHEN** die Runde beginnt
- **THEN** ist das Feld 24 Spalten breit und 14 Reihen hoch

#### Scenario: Voller Raum
- **GIVEN** 12 Spieler nehmen an der Runde teil
- **WHEN** die Runde beginnt
- **THEN** ist das Feld 32 Spalten breit und 18 Reihen hoch

#### Scenario: Größe bleibt nach dem Entfernen
- **GIVEN** 5 Spieler spielen auf einem Feld mit 28 × 16 Plätzen
- **WHEN** der Raum-Admin einen von ihnen entfernt
- **THEN** bleibt das Feld 28 × 16 Plätze groß

### Requirement: Startplätze
Das System SHALL zu Beginn der Runde jedem Spieler der Runde eine Schlange der Länge 3 an einem eigenen festen Startplatz geben, mit einer festen Startrichtung zur Feldmitte hin. Die 12 Startplätze SHALL eine feste Reihenfolge haben: zuerst die vier Ecken (oben links, unten rechts, oben rechts, unten links), dann weitere Plätze am Rand.

#### Scenario: Zwölf Spieler
- **GIVEN** 12 Spieler nehmen an der Runde teil
- **WHEN** die Runde beginnt
- **THEN** hat jeder eine Schlange der Länge 3 an einem eigenen Startplatz
- **AND** keine zwei Schlangen teilen einen Platz, und vor jedem Kopf liegen in Startrichtung mindestens 3 freie Plätze

### Requirement: Vergabe der Startplätze
Die Spieler SHALL die Startplätze in deren Reihenfolge abwechselnd nach Teams bekommen, jeweils in der Reihenfolge der Runde: erster Spieler von Rot, erster von Blau, zweiter von Rot, zweiter von Blau und so weiter, danach die übrigen Spieler des größeren Teams.

#### Scenario: Vier Spieler in den Ecken
- **GIVEN** Anna, Ben, Carla und Dirk nehmen an der Runde teil, das Feld ist 24 × 14 groß
- **WHEN** die Runde beginnt
- **THEN** liegt Annas Schlange in Reihe 2 auf den Spalten 3 bis 5 mit dem Kopf in Spalte 5 und Richtung rechts
- **AND** Carlas Schlange in Reihe 13 auf den Spalten 20 bis 22 mit dem Kopf in Spalte 20 und Richtung links
- **AND** Bens Schlange in Reihe 2 auf den Spalten 20 bis 22 mit dem Kopf in Spalte 20 und Richtung links
- **AND** Dirks Schlange in Reihe 13 auf den Spalten 3 bis 5 mit dem Kopf in Spalte 5 und Richtung rechts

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
Vor der Spielzeit SHALL ein Countdown von 3 Sekunden laufen. Während des Countdowns SHALL das Feld mit allen Schlangen und Münzen zu sehen sein, keine Schlange sich bewegen, und Richtungswechsel SHALL schon vorgemerkt werden. Die Spieldauer SHALL erst nach dem Countdown beginnen.

#### Scenario: Richtung im Countdown wählen
- **GIVEN** der Countdown läuft, Annas Schlange hat die Richtung rechts
- **WHEN** Anna „runter“ drückt
- **THEN** bewegt sich ihre Schlange bis zum Ende des Countdowns nicht
- **AND** im ersten Schritt nach dem Countdown geht ihr Kopf eine Reihe nach unten

### Requirement: Steuern mit Richtungswechseln
Das System SHALL von jedem Spieler der Runde, dessen Schlange auf dem Feld ist, Richtungswechsel annehmen, solange Countdown oder Spielzeit laufen. Es SHALL bis zu 2 Richtungswechsel je Spieler der Reihe nach vormerken und in jedem Schritt den ersten vorgemerkten ausführen. Ein Richtungswechsel, der vor einem Schritt beim Server ankommt, SHALL in diesem Schritt gelten, sofern nichts vor ihm vorgemerkt ist.

#### Scenario: Kurve
- **GIVEN** Annas Schlange fährt nach rechts, nichts ist vorgemerkt
- **WHEN** Anna „hoch“ drückt
- **THEN** geht ihr Kopf im nächsten Schritt eine Reihe nach oben

### Requirement: Richtungswechsel ohne Wirkung
Ein Richtungswechsel SHALL ohne Wirkung bleiben, wenn er gleich der zuletzt vorgemerkten Richtung ist oder ihr genau entgegengesetzt, oder, wenn nichts vorgemerkt ist, gleich der aktuellen Richtung oder ihr entgegengesetzt. Sind schon 2 Wechsel vorgemerkt, SHALL ein weiterer ohne Wirkung bleiben.

#### Scenario: Schnelle Doppelkurve
- **GIVEN** Annas Schlange fährt nach rechts, nichts ist vorgemerkt
- **WHEN** Anna zwischen zwei Schritten „hoch“ und gleich danach „links“ drückt
- **THEN** geht ihr Kopf im nächsten Schritt nach oben und im Schritt danach nach links
- **AND** die Schlange fährt so in einer engen Kehre zurück, ohne sich selbst zu treffen

#### Scenario: Umkehren geht nicht
- **GIVEN** Annas Schlange fährt nach rechts, nichts ist vorgemerkt
- **WHEN** Anna „links“ drückt
- **THEN** bleibt das ohne Wirkung, und die Schlange fährt weiter nach rechts

#### Scenario: Doppelt gedrückt
- **GIVEN** Annas Schlange fährt nach rechts, und „hoch“ ist vorgemerkt
- **WHEN** Anna noch einmal „hoch“ drückt
- **THEN** bleibt nur ein „hoch“ vorgemerkt

#### Scenario: Schon zwei vorgemerkt
- **GIVEN** Annas Schlange fährt nach rechts, und „hoch“ und „links“ sind vorgemerkt
- **WHEN** Anna „runter“ drückt
- **THEN** bleiben „hoch“ und „links“ vorgemerkt, und „runter“ bleibt ohne Wirkung

### Requirement: Begrenzung der Eingaben
Das System SHALL je Spieler zwischen zwei Schritten höchstens 3 Richtungswechsel berücksichtigen; jeder weitere SHALL ohne Wirkung bleiben und nichts am Spiel ändern. So bringt schnelleres Senden, als ein Mensch tippen kann, keinen Vorteil. Eine Eingabe ohne Wirkung SHALL ohne Meldung bleiben. Eine Eingabe, die keine der vier Richtungen ist, SHALL mit „Diese Richtung gibt es nicht.“ abgelehnt werden.

#### Scenario: Zu viele Eingaben
- **GIVEN** Annas Schlange fährt nach rechts
- **WHEN** Annas Gerät zwischen zwei Schritten zehn Richtungswechsel schickt
- **THEN** werden höchstens die ersten 3 berücksichtigt, und höchstens 2 davon sind vorgemerkt
- **AND** Anna sieht keine Fehlermeldung

#### Scenario: Unbekannte Richtung
- **GIVEN** die Spielzeit läuft
- **WHEN** Annas Gerät „schräg“ als Richtung schickt
- **THEN** wird das mit „Diese Richtung gibt es nicht.“ abgelehnt
- **AND** Annas Schlange fährt unverändert weiter

### Requirement: Ablauf eines Schritts
Das System SHALL während der Spielzeit sechs Schritte je Sekunde ausführen, jeden in dieser Reihenfolge: (1) Richtungswechsel übernehmen; (2) jeder Kopf rückt einen Platz in seine Richtung; (3) Zusammenstöße bestimmen; (4) Schlangen ohne Zusammenstoß rücken nach, auf einer Münze wachsen sie um 1, sonst geben sie ihr Schwanzende frei; (5) wartende Schlangen erscheinen wieder; (6) fehlende Münzen werden ergänzt. Das Ergebnis SHALL nicht von der Reihenfolge der Spieler abhängen.

#### Scenario: Geradeaus
- **GIVEN** Annas Schlange hat Länge 3 mit dem Kopf in Spalte 5, Reihe 2, Richtung rechts, und Spalte 6, Reihe 2 ist frei
- **WHEN** ein Schritt läuft
- **THEN** liegt Annas Schlange auf den Spalten 4 bis 6 von Reihe 2 mit dem Kopf in Spalte 6

#### Scenario: Münze fressen
- **GIVEN** Annas Schlange hat Länge 3, ihr Kopf fährt nach rechts, und auf dem Platz rechts davon liegt eine Münze
- **WHEN** ein Schritt läuft
- **THEN** hat Annas Schlange Länge 4, und die Münze ist weg
- **AND** am Ende des Schritts liegt an einem anderen freien Platz eine neue Münze

### Requirement: Münzen
Auf dem Feld SHALL während Countdown und Spielzeit immer so viele Münzen liegen, wie Spieler an der Runde teilnehmen, plus 2. Jede neue Münze SHALL auf einem zufälligen freien Platz erscheinen, auf dem weder eine Schlange noch eine Münze liegt. Wird ein Spieler entfernt, SHALL die Zahl ab dem nächsten Schritt um 1 sinken, ohne dass liegende Münzen verschwinden.

#### Scenario: Münzen zu Beginn
- **GIVEN** vier Spieler nehmen an der Runde teil
- **WHEN** der Countdown beginnt
- **THEN** liegen 6 Münzen auf freien Plätzen des Feldes

### Requirement: Zusammenstoß
Ein Kopf SHALL einen Zusammenstoß haben, wenn er außerhalb des Feldes liegt, auf einem Platz einer Schlange nach dem Schritt (auch der eigenen) oder eines anderen Kopfes, oder wenn zwei Köpfe die Plätze tauschen. Ein Schwanzende, das im Schritt frei wird, SHALL nicht zählen, eines, das wegen einer gefressenen Münze stehen bleibt, schon. Wer getroffen wird, ohne selbst aufzufahren, SHALL keinen haben; ob die getroffene Schlange im selben Schritt selbst verunglückt, SHALL keine Rolle spielen.

#### Scenario: Gegen die Wand
- **GIVEN** Annas Schlange hat Länge 9, ihr Kopf liegt in Reihe 1 und fährt nach oben
- **WHEN** ein Schritt läuft
- **THEN** verschwindet Annas Schlange vom Feld, und ihre Länge ist 3
- **AND** alle sehen, dass Anna gegen die Wand gefahren ist

#### Scenario: In eine andere Schlange
- **GIVEN** Bens Kopf fährt nach rechts, und der Platz rechts davon gehört zur Mitte von Carlas Schlange
- **WHEN** ein Schritt läuft
- **THEN** hat Ben einen Zusammenstoß und schrumpft auf 3
- **BUT** Carlas Schlange bleibt unverändert und fährt weiter

#### Scenario: Kopf an Kopf
- **GIVEN** Bens und Carlas Köpfe fahren aufeinander zu, und zwischen ihnen liegt genau ein freier Platz
- **WHEN** ein Schritt läuft
- **THEN** haben beide einen Zusammenstoß

#### Scenario: Köpfe tauschen die Plätze
- **GIVEN** Bens Kopf liegt direkt links neben Carlas Kopf, Ben fährt nach rechts, Carla nach links
- **WHEN** ein Schritt läuft
- **THEN** haben beide einen Zusammenstoß

#### Scenario: Dem Schwanz hinterher
- **GIVEN** Annas Kopf fährt auf den Platz, den gerade Dirks Schwanzende belegt, und Dirk frisst in diesem Schritt keine Münze
- **WHEN** ein Schritt läuft
- **THEN** hat Anna keinen Zusammenstoß, weil Dirks Schwanzende den Platz in diesem Schritt freigibt

#### Scenario: Dem wachsenden Schwanz hinterher
- **GIVEN** Annas Kopf fährt auf den Platz, den gerade Dirks Schwanzende belegt, und Dirk frisst in diesem Schritt eine Münze
- **WHEN** ein Schritt läuft
- **THEN** hat Anna einen Zusammenstoß

#### Scenario: Zwei Unfälle in einem Schritt
- **GIVEN** Bens Kopf fährt auf die Mitte von Carlas Schlange, und Carlas Kopf fährt im selben Schritt gegen die Wand
- **WHEN** ein Schritt läuft
- **THEN** haben Ben und Carla beide einen Zusammenstoß

### Requirement: Folgen eines Zusammenstoßes
Eine Schlange mit Zusammenstoß SHALL im selben Schritt vom Feld verschwinden, auf Länge 3 schrumpfen und 2 Sekunden warten. Eine Münze auf dem Platz ihres Kopfes SHALL liegen bleiben, und ihre vorgemerkten Richtungswechsel SHALL verfallen.

#### Scenario: Auf eine Münze und zugleich zusammen
- **GIVEN** Bens und Carlas Köpfe fahren beide auf denselben Platz, auf dem eine Münze liegt
- **WHEN** ein Schritt läuft
- **THEN** haben beide einen Zusammenstoß und schrumpfen auf 3
- **AND** die Münze liegt weiter auf dem Platz

### Requirement: Neustart einer Schlange
Eine Schlange nach einem Zusammenstoß SHALL nach 2 Sekunden (12 Schritten) mit Länge 3 wieder erscheinen, an ihrem eigenen Startplatz in dessen Startrichtung, wenn dessen drei Plätze und die drei Plätze vor dem Kopf frei von Schlangen sind, sonst am ersten solchen freien Startplatz in der festen Reihenfolge, sonst im nächsten Schritt. Während sie wartet, SHALL sie nicht auf dem Feld sein, als Länge 3 zählen und Richtungswechsel ohne Wirkung lassen.

#### Scenario: Wieder da
- **GIVEN** Anna hatte gerade einen Zusammenstoß, und ihr Startplatz ist frei
- **WHEN** 12 Schritte vergehen
- **THEN** liegt Annas Schlange mit Länge 3 wieder an ihrem Startplatz und fährt in dessen Startrichtung
- **AND** Annas Handy hat in der Zwischenzeit „Neustart in 2 Sekunden“ heruntergezählt

#### Scenario: Startplatz besetzt
- **GIVEN** Annas Wartezeit ist um, aber Bens Schlange liegt quer über Annas Startplatz
- **WHEN** der Schritt läuft, in dem Anna erscheinen soll
- **THEN** erscheint Anna am ersten freien Startplatz in der festen Reihenfolge

### Requirement: Abpfiff
Mit dem Ende der Spieldauer SHALL kein Schritt mehr laufen und kein Richtungswechsel mehr angenommen werden. Das System SHALL 8 Sekunden lang das Ergebnis zeigen: die Länge jeder Schlange, die durchschnittliche Länge je Team, das Sieger-Team, die längste Schlange und die Punkte. Danach SHALL die Runde enden.

#### Scenario: Nach dem Abpfiff
- **GIVEN** die Spieldauer ist gerade abgelaufen
- **WHEN** Anna „hoch“ drückt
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
- **GIVEN** Annas Schlange hat Länge 14 und stößt im letzten Schritt gegen die Wand
- **WHEN** die Runde endet
- **THEN** zählt Annas Länge als 3

### Requirement: Für alle sichtbar
Feld, Schlangen mit ihren Farben und Längen, Münzen, wartende Schlangen mit ihrer Wartezeit, die durchschnittliche Länge je Team und die Restzeit SHALL für alle Teilnehmer und die Zuschaueransicht sichtbar sein. Vorgemerkte Richtungswechsel SHALL nur der jeweilige Spieler sehen.

#### Scenario: Neu geladen
- **GIVEN** die Spielzeit läuft, und Anna lädt ihre Seite neu
- **WHEN** die Seite wieder verbunden ist
- **THEN** sieht Anna das Feld mit allen Schlangen, Münzen, ihrer Farbe, ihrer Länge und der Restzeit wie alle anderen

### Requirement: Sicht auf dem Handy
Das Handy jedes Spielers SHALL zeigen: die eigene Farbe mit Namen, die eigene Länge, das ganze Feld klein mit allen Schlangen und Münzen, die eigene Schlange mit Rahmen und „Du“ hervorgehoben, die anderen mit ihrem Namen, und einen Joystick in der eigenen Farbe. Feld und Joystick SHALL auf 390 × 844 Bildpunkte passen, ohne Scrollen, auch beim größten Feld. Im Countdown SHALL es den Countdown zeigen und die anderen Schlangen blasser, beim Warten die Zeit bis zum Neustart, nach dem Abpfiff das Ergebnis.

#### Scenario: Online ohne Hauptbildschirm
- **GIVEN** keine Zuschaueransicht ist offen, 12 Spieler spielen, und Annas Handy hat einen Bildschirm von 390 × 844 Bildpunkten
- **WHEN** die Spielzeit läuft
- **THEN** sieht Anna ohne Scrollen das ganze Feld mit 32 × 18 Plätzen, ihre Farbe, ihre Länge und den Joystick
- **AND** sie kann mit dem Joystick ihre Schlange lenken

#### Scenario: Nach dem Zusammenstoß
- **GIVEN** Annas Schlange ist gerade gegen die Wand gefahren
- **WHEN** Anna auf ihr Handy schaut
- **THEN** sieht sie „Neustart in 2 Sekunden“, heruntergezählt bis zum Neustart
- **AND** eine Richtung, die sie dann mit dem Joystick hält, gilt ab dem Neustart

### Requirement: Steuern mit dem Joystick
Auf Geräten mit Touch SHALL ein Joystick steuern: Die Schlange fährt in die der vier Richtungen, in die er zeigt, solange er gehalten wird; losgelassen fährt sie geradeaus weiter. Nahe einer Diagonalen SHALL die bisherige Richtung bleiben, bis die andere deutlich überwiegt. Zeigt der Joystick genau zurück, SHALL die Schlange erst zur Seite und dann zurück fahren: zu der Seite, zu der der Joystick neigt, sonst zu einer mit freiem Platz.

#### Scenario: Umkehren mit dem Joystick
- **GIVEN** Annas Schlange fährt nach rechts, über und unter ihr ist frei
- **WHEN** Anna den Joystick nach links und etwas nach unten hält
- **THEN** geht ihr Kopf im nächsten Schritt nach unten und im Schritt danach nach links

### Requirement: Steuern am Rechner
Auf einem Rechner ohne Touch SHALL die Pfeiltasten, W, A, S, D und vier Knöpfe steuern, die schon beim Drücken auslösen und die aktuelle oder zuletzt vorgemerkte Richtung markieren.

#### Scenario: Mit der Tastatur
- **GIVEN** Carla spielt online an einem Rechner, ihre Schlange fährt nach rechts
- **WHEN** Carla die Pfeiltaste nach oben drückt
- **THEN** ist „hoch“ vorgemerkt, und der Knopf „hoch“ ist markiert

### Requirement: Gleichmäßige Bewegung
Alle Sichten SHALL die Schlangen gleichmäßig von Platz zu Platz gleiten lassen, höchstens etwa einen Schritt hinter dem Server, auch wenn Schritte etwas früher oder später ankommen.

#### Scenario: Zwischen zwei Schritten
- **GIVEN** Annas Schlange fährt nach rechts
- **WHEN** die Hälfte der Zeit zwischen zwei gezeigten Schritten vergangen ist
- **THEN** steht ihr Kopf auf halbem Weg zwischen den beiden Plätzen

### Requirement: Sicht auf dem Hauptbildschirm
Eine Zuschaueransicht SHALL das Feld groß zeigen, mit allen Schlangen in ihren Farben, an jeder der Name des Spielers, und allen Münzen, daneben die Restzeit, die durchschnittliche Länge je Team und die Spieler nach Länge geordnet, jeder mit Figur, Team, Farbe und Länge, ohne Eingabe und ohne Scrollen. Ein Zusammenstoß SHALL dort kurz sichtbar werden. Nach dem Abpfiff SHALL sie das Ergebnis groß über dem stehenden Feld zeigen.

#### Scenario: Hauptbildschirm mit vollem Raum
- **GIVEN** eine Zuschaueransicht ist auf einem Bildschirm mit 1920 × 1080 Bildpunkten geöffnet, und 12 Spieler spielen
- **WHEN** die Spielzeit läuft
- **THEN** zeigt sie das ganze Feld mit 32 × 18 Plätzen und alle 12 Spieler mit ihrer Länge ohne Scrollen

#### Scenario: Zusammenstoß am Fernseher
- **GIVEN** eine Zuschaueransicht ist geöffnet
- **WHEN** Ben in Carlas Schlange fährt
- **THEN** blitzt Bens Schlange an der Stelle des Zusammenstoßes kurz auf, bevor sie verschwindet
- **AND** Bens Figur in der Liste schaut erschrocken

### Requirement: Anhalten und später Beitritt
Im angehaltenen Spiel SHALL kein Schritt laufen, kein Richtungswechsel angenommen werden und weder Countdown, Spielzeit noch Wartezeit vergehen. Wer während der Runde dazukommt, SHALL ab der nächsten Runde mitspielen und keine Schlange bekommen.

#### Scenario: Anhalten
- **GIVEN** die Spielzeit hat noch 50 Sekunden, Annas Kopf liegt in Spalte 10, Reihe 5
- **WHEN** der Raum-Admin das Spiel anhält, Anna „hoch“ drückt und der Raum-Admin später fortsetzt
- **THEN** liegt Annas Kopf nach dem Fortsetzen noch in Spalte 10, Reihe 5, und „hoch“ ist nicht vorgemerkt
- **AND** es bleiben 50 Sekunden

#### Scenario: Später Beitritt
- **GIVEN** eine Runde Pixel-Schlangen läuft
- **WHEN** Fritz Team Rot beitritt
- **THEN** hat Fritz in dieser Runde keine Schlange und kann nicht steuern
- **BUT** in der nächsten Runde spielt er mit

### Requirement: Verbindungsverlust und Entfernen
Wer die Verbindung verliert, SHALL weiter teilnehmen; seine Schlange SHALL in ihrer Richtung weiterfahren und seine Länge zählen. Wird ein Spieler entfernt, SHALL seine Schlange sofort vom Feld verschwinden und bei der Wertung nicht zählen. Hat ein Team keinen Spieler mehr, SHALL die Runde bis zum Ende der Spieldauer weiterlaufen.

#### Scenario: Verbindung verloren
- **GIVEN** Carlas Schlange fährt nach links, und vor ihr liegen 10 freie Plätze bis zur Wand
- **WHEN** Carlas Handy die Verbindung verliert
- **THEN** fährt ihre Schlange geradeaus weiter, bis sie an die Wand stößt
- **AND** sie erscheint nach 2 Sekunden neu, und Carla kann nach dem Wiederverbinden weiterlenken

#### Scenario: Spieler wird entfernt
- **GIVEN** Carla hat Länge 15, Dirk 5, Anna 8, Ben 8
- **WHEN** der Raum-Admin Carla entfernt und die Runde danach endet
- **THEN** ist Carlas Schlange sofort vom Feld verschwunden
- **AND** Blau hat im Durchschnitt 5, Rot 8, und Rot bekommt die Punkte und den Bonus

### Requirement: Laufende Runde übersteht einen Neustart
Das System SHALL eine laufende Runde nach einem Neustart des Servers mit denselben Schlangen samt Farben, Richtungen und Längen, denselben Münzen, wartenden Schlangen und derselben Restzeit fortsetzen, sobald der Raum-Admin den angehaltenen Abend fortsetzt.

#### Scenario: Neustart mitten im Spiel
- **GIVEN** es bleiben 40 Sekunden, Annas Schlange hat Länge 7 mit dem Kopf in Spalte 8, Reihe 6 und Richtung runter
- **WHEN** der Server neu startet und der Raum-Admin den Abend fortsetzt
- **THEN** läuft die Runde mit 40 Sekunden weiter
- **AND** Annas Schlange hat Länge 7, und ihr Kopf geht im nächsten Schritt auf Reihe 7

### Requirement: Schritte in Echtzeit
Ein Schritt SHALL samt Speichern und Senden an alle Geräte auf dem Server in einem Raum mit 12 Spielern und offener Zuschaueransicht im Mittel unter 20 Millisekunden und höchstens 80 Millisekunden dauern, damit sechs Schritte je Sekunde ohne Verzug laufen. Die Abstände zwischen zwei Schritten SHALL sich über die Spielzeit nicht aufsummieren: Der Schritt mit der Nummer n SHALL zum Zeitpunkt Beginn der Spielzeit plus n Sechstelsekunden fällig sein.

#### Scenario: Volle Runde
- **GIVEN** 12 Spieler spielen eine Runde von 120 Sekunden, und eine Zuschaueransicht ist offen
- **WHEN** die Spielzeit abläuft
- **THEN** sind 720 Schritte gelaufen
- **AND** kein Schritt hat samt Speichern und Senden länger als 80 Millisekunden gedauert
