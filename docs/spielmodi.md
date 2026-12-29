# Spielmodi: online und am Tisch

Jedes Spiel in FriendsDuel soll, wo es irgendwie geht, auf zwei Arten spielbar sein. Das gilt für jeden neuen Rundentyp und jedes neue Spiel und gehört von Anfang an in Proposal, Design und Spec.

## Die zwei Modi

**Online-Modus.** Jeder sitzt zu Hause an seinem eigenen Rechner oder Handy. Es gibt keinen gemeinsamen Bildschirm: Jeder sieht auf seinem Gerät alles, was er zum Spielen braucht, also den Inhalt der Runde und seine eigenen Bedienelemente.

**Tisch-Modus (Couch-Modus).** Alle sitzen zusammen, etwa am Küchentisch. Ein gemeinsamer Hauptbildschirm (Fernseher, Tablet, Beamer) zeigt das Spiel groß für alle; das ist die Zuschaueransicht (siehe [Rundentypen](rundentypen.md), „Die Fernseher-Ansicht“). Jeder Spieler hat sein Handy als Steuerung: Buzzer, Eingabe von Antworten, eigene Knöpfe. Auch dieser Modus läuft über den Server, alle Geräte sind online.

Beide Modi sind dasselbe Spiel im selben Raum. Ein Hauptbildschirm kommt dazu, wenn jemand die Zuschaueransicht öffnet; er ist kein Mitspieler und keine Voraussetzung.

Der Hauptbildschirm kann den Raum auch selbst eröffnen und führen (#455): Mit ausgeschaltetem „Ich spiele selbst mit“ ist er Raum-Admin ohne Platz und Team. Er zeigt dann die Zuschaueransicht und unten die Knöpfe des Raum-Admins. Was in einem Spiel nur der Raum-Admin darf, etwa eine Antwort nachträglich gelten lassen, muss deshalb auch dort gehen.

## Was das für ein Spiel heißt

- **Hauptbildschirm:** zeigt, was alle sehen dürfen, groß und von weitem lesbar, ohne Bedienelemente außer der Leiste des Raum-Admins, der nicht mitspielt.
- **Handy im Tisch-Modus:** zeigt vor allem, was der Spieler tun kann, und was nur er oder sein Team sehen darf. Was groß auf dem Hauptbildschirm steht, darf dort kleiner sein. Bei Spielen mit Frage oder Bild fehlt es dort, solange ein Hauptbildschirm zuschaut (#224, `taskPanel.onTelevision`); ein Knopf holt es aufs Handy.
- **Gerät im Online-Modus:** muss beides allein tragen, den Inhalt der Runde und die eigene Steuerung.
- Geheimes (verdeckte Antworten, Vorschläge eines Teams) gehört nie auf den Hauptbildschirm.
- **Am Handy wird im Spiel nie gescrollt** (#287), auch nicht bei Abstimmungen und Auflösungen, mit zehn Spielern und mit offener Tastatur. Geprüft wird ab 360 × 640. Das gilt nur beim Spielen: Menüs, Lobby, Erklärungen und Listen dürfen scrollen. Dort wird nichts Wichtiges versteckt, nur damit die Seite kürzer wird; der wichtigste Knopf bleibt sichtbar, und „Raum verlassen“ steht in der Lobby offen (#462).

### Vollbild (#338)

- Der Knopf „Vollbild“ steht an der Studiowand (`StudioWall`), also in jedem Spiel und auf jedem Gerät. Teams, Studio und Raum-Code weichen dann, `main` trägt `data-full`. Ein iPhone bietet Webseiten keinen Vollbildmodus an, dort füllt die Wand das Fenster.
- Spielfelder nehmen den Platz von selbst über `--field-room` ein; Fragen vergrößert `useFitOnPhone` am PC, so weit sie passen.
- In die Breite (#344): Wo ein Spiel davon etwas hat, füllt das Feld im Vollbild auch die Seiten. Es gibt drei Wege:
  - Ein Fenster in eine größere Welt bekommt die Klasse `field-wide` und zeigt seitlich mehr davon (Versteckspiel, Nacht im Museum; `rounds/moving/zoom.ts`). Pixel-Schlangen füllt den Platz ohnehin.
  - Ein ganzes Feld bekommt die Klasse `field-spread` und wird bis 1,8-mal so breit (Alien-Alarm, Sockenjagd; `rounds/moving/spread.ts`). Nur die Orte rücken auseinander, Figuren behalten ihre Form, und der Server rechnet weiter mit dem Feld der Regeln.
  - Turmverteidigung zeichnet breitere Plätze (`towerDefense/wideFields.ts`).
  - Bilder mit fester Form bleiben, wie sie sind: Poster, Zeichnungen, Karten, Umrisse, die Rennstrecke und der Plan des ganzen Museums.
- Was ein Spiel am großen Schirm nur über den Köpfen der Figuren zeigt, fehlt im Vollbild. Die Ansicht des Spielers fragt deshalb `useFiguresShown()` und zeigt es sonst auf der Wand.

### Damit ein Spiel ohne Scrollen auf das Handy passt

- `TaskPanelMain` passt die Seite des Spielers von selbst an: Ist sie zu lang, setzt `useFitOnPhone` am `main` Schritt für Schritt `data-fit` von 1 bis 8, und die Regeln in `web/src/index.css` („Phones (issue 287)“) nehmen zuerst Schmuck, dann Punktestände weg und machen zuletzt alles kleiner. Was in einem neuen Spiel zuerst weichen soll, bekommt dort eine eigene Regel.
- Was auch so nicht passt, etwa eine Tabelle mit allen Antworten, wird mit `PhonePages` in Seiten zum Blättern geteilt.
- Die Knöpfe des Raum-Admins stehen am Handy beim Spielen im Menü hinter der Krone (`PhoneMenu`), nicht auf der Seite. In jedem dieser Menüs steht auch „Raum verlassen“ (`LeaveRoomButton`).
- Jedes neue Spiel kommt in die Liste `GAMES` in `web/e2e/phone-without-scrolling.spec.ts`. Der Test schlägt fehl, solange es fehlt.

### Handy im Querformat (#468)

- Ein quer gehaltenes Handy ist so breit wie ein Tablet, aber nur 300 bis 430 px hoch. Es zählt deshalb als Handy: `md`, `lg` und `xl` gelten erst ab 30rem Höhe, in den Klassen, in den Media Queries und in `useWideScreen`. Eine Media Query nur auf die Breite ist ein Fehler, der Test `web/breakpoints.test.ts` findet sie.
- Alles Übrige für diese Lage steht am Ende von `web/src/index.css` und in der Variante `sideways:`. Die Wand hat die ganze Höhe, daneben stehen rechts Zeit, Punkte und Eingabe.
- Steuert ein Spiel mit beiden Daumen, bekommt die Leiste in `InBar` die Klasse `thumbs`: Das erste Element steht dann links neben der Wand, das zweite rechts, ein Element mit `thumb-extra` rechts darüber.
- Braucht ein Bild oder Feld die ganze Höhe, bekommt der Behälter die Klasse `beside-the-field`: Der Text steht dann links vom Bild statt darüber. Das Bild ist ein `studio-field` oder trägt `picture-beside`. Ein Feld mit einer Zeile darunter bekommt `field-with-lines`.
- `web/e2e/phone-without-scrolling.spec.ts` prüft jedes Spiel auch quer mit 640 × 300 px, auch auf abgeschnittene Knöpfe.

## Beispiele

| Spiel                      | Hauptbildschirm                                                             | Handy                                                                                        |
| -------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Umfragebrett (Fragenduell) | Frage, Brett, Punktestand, wer am Zug ist                                   | Buzzer und Feld zum Eintippen der Antwort                                                    |
| Filmplakate                | das Plakat, Punktestand, Restzeit                                           | Buzzer und Feld zum Eintippen des Filmtitels                                                 |
| Tower Defense (#4)         | alle Spielfelder nebeneinander                                              | das eigene Spielfeld, um zu sehen, wo man baut, und die Knöpfe zum Bauen und Angreifen       |
| Tipp-Rennen (#105)         | alle Bahnen mit den Figuren der Spieler                                     | der große Knopf „TIPP!“, die eigene Tippzahl, der Platz und alle Bahnen klein                |
| Heiße Kartoffel (#106)     | alle Figuren in einer Reihe, die Kartoffel im Flug und der Puff             | der Tippknopf zum Abkühlen und je Gegner ein Wurfknopf, die Reihe klein                      |
| Stapelturm (#107)          | beide Türme groß mit pendelnden Steinen, wer am Zug ist                     | der eigene Turm groß, der andere klein und der Knopf „Fallen lassen“                         |
| Farbfolge (#108)           | die vier Felder groß mit Leuchten und Ton                                   | die vier Felder als Knöpfe zum Nachtippen, auf Wunsch mit Mitleuchten                        |
| Blind-Stoppuhr (#109)      | Ziel, Countdown und Uhr groß, danach die Rangliste                          | Ziel, Uhr und der große STOPP-Knopf, danach die Rangliste                                    |
| Pixel-Schlangen (#110)     | die ganze Arena groß, die Spieler nach Länge                                | der Joystick, der Teil der Arena um die eigene Schlange und Pfeile zu den anderen            |
| Stille Post (#275)         | wer fertig ist, danach jede Kette groß mit Pfeilen und Stimmen              | die Zeichenfläche oder das Textfeld, danach jede Kette und die Knöpfe zum Abstimmen          |
| Versteckspiel (#236)       | ein Fenster je Sucher und die Karte, nie ein Versteck                       | die Welt um die eigene Figur, der Steuerknüppel und die Kostüme oder „Erwischt!“             |
| Alien-Alarm (#237)         | das ganze Feld mit Station, Lasern und Aliens                               | das ganze Feld klein, zum Verteidigen Steuerknüppel und Laser, zum Angreifen die Aliens      |
| Sockenjagd (#279)          | der ganze Hof mit allen Socken und Fadenkreuzen                             | der Hof um das eigene Fadenkreuz, Steuerknüppel, Wurfknopf und Klammern; Antippen wirft auch |
| Schneeballschlacht (#392)  | das ganze Feld mit beiden Teams, allen Bällen, Mauern und Ballons           | das ganze Feld klein: Ziehen und Loslassen wirft; Steuerknüppel, Formknopf, Bälle, Wurfart   |
| Insel-Duell (#399)         | die ganze Insel, die Würfel und je Team Punkte und Vorrat                   | die Insel mit Bauplätzen zum Antippen, der Vorrat, Knöpfe zum Bauen und Tauschen             |
| Kartengolf (#402)          | die Bahn mit allen Bällen, Schläge und Zahl der Karten, nie die Karten      | die Bahn, die eigenen fünf Karten und die Felder zum Antippen                                |
| Gleiche Welle (#276)       | die Skala, der Hinweis und alle Zeiger, das Ziel erst am Ende               | die Skala mit Regler, für den Hinweisgeber das Ziel, für die Gegner zwei Knöpfe              |
| Konfetti-Bombe (#273)      | nur die Rückseite mit Uhr, Lampen und Fehlern, nie die Vorderseite          | an der Bombe die Vorderseite mit Bedienung, bei allen anderen ihre Seiten der Anleitung      |
| Pixel-Rennen (#277)        | die ganze Strecke mit allen Autos, Kisten und Fallen                        | der eigene Platz, das Extra und die Knöpfe zum Lenken, am PC die Strecke dazu                |
| Nacht im Museum (#274)     | das ganze Museum im Dunkeln mit allen Lichtern, nie ein Unentdeckter        | die Umgebung der eigenen Figur mit Steuerknüppel oder das Bild der eigenen Kamera            |
| Quiztorte (#400)           | die Frage mit den Antworten, beide Torten und die Themen                    | Themen wählen und eine der vier Antworten antippen                                           |
| Zeitstrahl (#278)          | die offene Karte, der ganze Strahl und die Tipps des Teams                  | der Strahl als Liste mit einem Knopf je Lücke, am Rechner der Strahl zum Anklicken           |
| Wo liegt das? (#291)       | der Ort, die Karte ohne Nadeln und wer schon fertig ist, danach alle Nadeln | die Karte zum Stecken der eigenen Nadel, danach alle Nadeln und die Rangliste                |
| Ländersache (#290)         | der Umriss groß mit den Hinweisen, am Ende Name und Flagge                  | der Umriss, das Feld für den Tipp und die eigenen falschen Tipps                             |

Lässt sich ein Modus für ein Spiel nicht sinnvoll umsetzen, steht im Proposal, welcher fehlt und warum.
