# Design

## Neufassung mit freier Arena (#337)

Marc wollte eine größere Arena mit Phaser, freie statt gerasterter Bewegung, etwas weniger Tempo und Pfeile zu den anderen. Das ersetzt die Entscheidungen unten zu Raster, Schritten, vorgemerkten Richtungswechseln, Gleiten und Darstellung als SVG. Es gilt:

- **Freie Bewegung auf dem Server:** 20 Takte je Sekunde als leichte Schritte, wie beim Pixel-Rennen. Der Körper ist der gefahrene Weg des Kopfes, ein Punkt je Takt. Werte stehen in `PixelSnakesRules`.
- **Bilder statt Sichten:** `snakesMoved` nennt nur Köpfe und geänderte Münzen; die Geräte setzen die Körper selbst fort. Die Sicht enthält die ganzen Körper, für den Einstieg mitten in der Runde.
- **Vorausberechnung:** Die Geräte rechnen mit denselben Regeln weiter (`Snake.moved` und `arena/moves.ts` müssen gleich rechnen), das eigene ein wenig voraus.
- **Eigener Körper zählt nicht als Hindernis:** Beim freien Lenken wäre der enge Bogen sonst ständig ein Unfall.
- **Fernseher zeigt die ganze Arena:** Er gehört allen, eine Kamera könnte nur einer Schlange folgen. Den nahen Blick mit Pfeilen hat jeder auf dem eigenen Gerät.
- **Wendekreis kleiner als Reichweite zur Münze:** 12,9 gegen 14 Einheiten, damit niemand endlos um eine Münze kreist.

## Context

Siehe proposal.md – Why und die Spec `pixel-snakes-round` für das verlangte Verhalten. Ausgangslage:

- Rundentypen folgen dem Vertrag aus `docs/rundentypen.md`: `RoundType<S, R>` auf dem Server mit Einstellungen, unveränderlichem Zustand, `handle`, `allows`, `checkInput`, `viewFor`, `timeLimit`, `wakeUpAt` und `pointsOnceOver`, in der Oberfläche ein Eintrag in `ROUND_TYPE_BLOCKS` mit `summary`, `SettingsFields`, `PhoneView`, `SpectatorView` und optional `avatarCues`. `RoundStart` liefert die Teams in der Reihenfolge der Runde, den Startzeitpunkt und einen `seed` für Zufall.
- Eine Aktion kommt als `actInRound` mit `RoundInput(text, choice)`. Die Plattform lehnt sie im angehaltenen Spiel und ohne `allows` ab („Das ist gerade nicht erlaubt.“), ruft sonst `checkInput` und gibt sie als `PlayerActed` an `handle`. Danach speichert sie den Raum (`RoomRegistry`) und schickt jedem Gerät seine Sicht (`Participants.showToEveryoneIn`), auch wenn sich nichts geändert hat. Jede Sicht enthält die Serverzeit.
- `wakeUpAt` und `WakeUp` lassen einen Rundentyp von selbst weiterschalten; `Match` verschiebt den Weckzeitpunkt um Pausen, `RoomSocketHandler` plant ihn mit einem Zeitgeber und arbeitet alle Ereignisse eines Raums nacheinander ab.
- Die Turmverteidigung (#4, PR #122, `de.friendsduel.round.towerdefense`) nutzt genau das mit einem Takt je Sekunde: reine Funktionen für Wege und Takt, feste Werte in `TowerDefenseRules`, Farben mit `seed` ausgelost, Spielzüge über `SUGGEST` aus dem `PhoneView`, Phasen `Playing`, `FinalWhistle`, `Over`. Ihr `TickDurationTest` misst einen Takt mit 12 vollen Feldern samt Speichern als JSON und 13 Sichten mit im Schnitt 7,5 ms, höchstens 16 ms.
- Die Plattform kennt zwei Teams und höchstens 12 Spieler je Raum.
- Stufe (#80, geplant `level()` im Vertrag) und Vorstellung mit Cover (#10, PR #58, `presentation()` mit `RoundTypePresentation` und `web/src/rounds/<id>/cover/`) sind noch nicht auf `main`.
- Die Entwürfe `tv-schlangen.png` und `phone-schlangen.png` (`docs/ui-vorschlaege/minispiele/` auf dem Branch von #105) zeigen beide Sichten im Pixel-Look.

## Goals / Non-Goals

**Goals:**

- Pixel-Schlangen ist ein Rundentyp ohne Änderung am Vertrag und folgt dem Muster der Turmverteidigung.
- Ein Schritt ist eine reine, deterministische Funktion; Zufall (Münzen) hängt nur von `seed` und Schrittnummer ab. So sind Schritte ohne Zeitgeber testbar und überstehen einen Neustart gleich.
- Der Server entscheidet allein. Die Geräte senden nur Richtungen und zeigen, was der Server schickt.
- Eingaben verursachen so wenig Speichern und Senden wie möglich.

**Non-Goals:**

- Keine Vorausberechnung der Bewegung auf den Geräten. (Das Gleiten zwischen Schritten kam mit #294 dazu, siehe Entscheidung 8.)
- Kein eigener Übertragungsweg neben den Sichten.
- Keine Erkennung, ob ein Hauptbildschirm offen ist; beide Modi nutzen dieselben Sichten.
- Keine Inhalte, keine Tabellen, keine Migration.

## Decisions

### 0. Entscheidungen zu offenen Punkten aus #110

| Frage | Entscheidung | Grund |
|---|---|---|
| Takt | 6 Schritte je Sekunde über `wakeUpAt`, wie im Issue vorgeschlagen | Schnell genug für Schlangen-Gefühl, langsam genug für Netzverzögerung von 50–150 ms und für 6 Speichervorgänge je Sekunde |
| Eingaben bei Verzögerung | Bis zu 2 Richtungswechsel vormerken, je Schritt einer | Klassische Schlangen-Lösung: eine schnelle Doppelkurve geht nicht verloren, wenn beide Tipps zwischen zwei Schritten ankommen |
| Begrenzung | Höchstens 3 Eingaben je Spieler und Schritt zählen (18 je Sekunde), weitere ohne Wirkung und ohne Meldung | Mehr schafft kein Mensch; Spam bringt keinen Vorteil und wenig Last |
| Startplätze bei mehr als 4 Spielern | Ecken zuerst, dann feste Plätze am Rand, abwechselnd nach Teams vergeben | Das Issue nennt Ecken; bei bis zu 12 Spielern braucht es mehr Plätze. Abwechselnd verhindert, dass ein Team alle Ecken bekommt |
| Feldgröße | Nach Spielerzahl: 24 × 14, 28 × 16, 32 × 18 | Online muss das Feld aufs Handy passen (32 Spalten × 11 Bildpunkte bei 390 Bildpunkten Breite); mit wenigen Spielern soll das Feld nicht leer wirken |
| Countdown | 3 Sekunden, in denen man schon lenken kann | Alle sehen ihre Schlange und Farbe, bevor es losgeht; Verzögerung beim Laden der Runde trifft niemanden |
| Wertung | Durchschnittslänge je Team statt Summe, Bonus für die längste Schlange | Bei gleich großen Teams gleich wie im Issue; bei ungleichen Teams sonst unfair |
| Aktion | `SUGGEST` mit `text` `up`, `down`, `left`, `right` aus dem `PhoneView` | Wie bei der Turmverteidigung; `ANSWER` würde das Antwortfeld einblenden |
| Stufe, Vorstellung | Stufe „Mittel“, Besetzung „alle gleichzeitig“, Dauer 3 Minuten, Cover im Pixel-Look | Vorgabe aus #110 und Muster aus #80 und #10 |

### 1. Rundentyp im Paket `de.friendsduel.round.pixelsnakes`

| Baustein | Aufgabe |
|---|---|
| `PixelSnakesRoundType` | `id()` `pixelSnakes`, `name()` „Pixel-Schlangen“, `offered()` bleibt „ja“. Sobald #10 und #80 auf `main` sind: `presentation()` mit Kurzbeschreibung „Alle steuern gleichzeitig eine Pixel-Schlange auf einem Feld. Münzen machen länger, ein Zusammenstoß lässt schrumpfen. Nach zwei Minuten gewinnt das Team mit den längeren Schlangen.“, `Lineup.EVERYONE`, 3 Minuten, und `level()` `INTERMEDIATE`. |
| `PixelSnakesSettings` | Record `(seconds, points, bonus)` mit den Grenzen der Spec und deutschen Meldungen („Die Spieldauer muss zwischen 60 und 180 Sekunden liegen.“, „Die Punkte müssen zwischen 1 und 100 liegen.“, „Der Bonus muss zwischen 0 und 50 liegen.“). |
| `PixelSnakesRules` | Alle festen Werte an einer Stelle: Feldgrößen je Spielerzahl, Startlänge 3, `STEPS_PER_SECOND` 6, Wartezeit 12 Schritte, höchstens 2 vorgemerkte Wechsel, höchstens 3 Eingaben je Schritt, Münzen = Spieler + 2, Countdown 3 s, Abpfiff 8 s, die 12 Farben. |
| `Direction` | `UP`, `DOWN`, `LEFT`, `RIGHT` mit JSON-Namen `up` …, Gegenrichtung und Versatz; `Direction.of(text)` lehnt Unbekanntes mit „Diese Richtung gibt es nicht.“ ab. |
| `StartPlaces` | Reine Funktion: aus Breite und Höhe die 12 Startplätze in fester Reihenfolge (Tabelle unten) und die Vergabe an die Spieler abwechselnd nach Teams. |
| `Snake` | Record: Spieler, Plätze vom Kopf zum Schwanzende (Platznummern), Richtung, vorgemerkte Wechsel (höchstens 2), Eingaben seit dem letzten Schritt, eigener Startplatz, verbleibende Warteschritte (0 = auf dem Feld). |
| `PixelSnakes` | Zustand: Einstellungen, Teams aus `RoundStart`, `seed`, Farbe je Spieler, Breite, Höhe, Schlangen, Münzen, Schrittnummer, Beginn der Spielzeit, entfernte Spieler, Phase. |
| `PixelSnakesPhase` | Versiegelt: `Countdown(timeLimit)`, `Playing(timeLimit)`, `FinalWhistle(timeLimit, result)`, `Over(result)`. |
| `Step` | Reine Funktion: Zustand → Zustand nach einem Schritt plus Liste der Zusammenstöße (Spieler, Ursache `wall`, `snake`, `head`, Platz). Reihenfolge wie in der Spec „Ablauf eines Schritts“. |
| `Coins` | Reine Funktion: fehlende Münzen auf freie Plätze legen, Zufall `new Random(seed * 31 + Schrittnummer)` über die freien Plätze in Platzreihenfolge. |
| `Scoring` | Reine Funktion: Längen beim Abpfiff → Durchschnitt je Team, Sieger, längste Schlangen, Punkte je Team. |
| `PixelSnakesView`, `PixelSnakesEffect` | Sicht und Effekte, Entscheidungen 4 und 5. |

Plätze sind ab 0 nummeriert, zeilenweise von oben links: Platz = (Reihe − 1) · Breite + (Spalte − 1).

Startplätze für Breite B und Höhe H (Kopf zuerst genannt, Länge 3, Körper hinter dem Kopf entgegen der Richtung):

| Nr. | Lage | Kopf (Spalte, Reihe) | Richtung |
|---|---|---|---|
| 1 | oben links | (5, 2) | rechts |
| 2 | unten rechts | (B − 4, H − 1) | links |
| 3 | oben rechts | (B − 4, 2) | links |
| 4 | unten links | (5, H − 1) | rechts |
| 5 | oben Mitte | (B/2, 4) | runter |
| 6 | unten Mitte | (B/2 + 1, H − 3) | hoch |
| 7 | links Mitte | (4, H/2) | rechts |
| 8 | rechts Mitte | (B − 3, H/2 + 1) | links |
| 9 | oben Viertel | (B/4 + 3, 4) | runter |
| 10 | unten Dreiviertel | (3B/4 − 2, H − 3) | hoch |
| 11 | oben Dreiviertel | (3B/4 − 2, 4) | runter |
| 12 | unten Viertel | (B/4 + 3, H − 3) | hoch |

Ein Test prüft für alle drei Feldgrößen, dass sich keine Startplätze überschneiden und vor jedem Kopf 3 Plätze frei sind. Die Plätze 9 bis 12 liegen bei der Umsetzung je 2 Spalten weiter innen als zuerst geplant, weil sie sonst die Körper der Ecken berührten.

Ablauf in `handle`:

| Ereignis | Phase vorher | Ergebnis |
|---|---|---|
| `PlayerActed` mit `SUGGEST` | `Countdown`, `Playing` | Eingabe zählen; ist sie wirksam (Spec „Richtungswechsel ohne Wirkung“, „Begrenzung der Eingaben“), Richtung vormerken. Keine Effekte. |
| `WakeUp` | `Playing` | `Step` ausführen, Schrittnummer + 1; je Zusammenstoß Effekt `snakeCrash`. |
| `TimeUp` | `Countdown` | `Playing` mit `TimeLimit(at, at + seconds)`, Beginn der Spielzeit = `at`. |
| `TimeUp` | `Playing` | Abpfiff: `Scoring`, Phase `FinalWhistle` mit 8 s, Effekt `finalWhistle`. |
| `TimeUp` | `FinalWhistle` | `Over`. |
| `PlayerLeft` | nicht `Over` | Spieler als entfernt merken, Schlange streichen. |
| jedes | `Over` | Keine Änderung. |

`start` legt Feld, Startplätze, Farben (gemischt mit `seed` wie bei der Turmverteidigung) und die ersten Münzen an, Phase `Countdown` mit 3 s. `wakeUpAt` liefert in `Playing` den Zeitpunkt des nächsten Schritts, solange er nicht nach dem Ende liegt: Schritt n ist fällig bei Beginn + n · 10⁹ / 6 Nanosekunden, gerundet auf Millisekunden. So summieren sich Abstände nicht auf, und Pausen verschiebt `Match` wie bei der Turmverteidigung. Sind Schritt und Ende zugleich fällig, kommt nach dem Vertrag erst `WakeUp`, dann `TimeUp`.

`allows(SUGGEST)` gilt in `Countdown` und `Playing` für alle nicht entfernten Spieler der Runde, auch während ihre Schlange wartet; die Eingabe bleibt dann in `handle` ohne Wirkung. So sieht niemand „Das ist gerade nicht erlaubt.“, wenn er kurz nach einem Zusammenstoß noch tippt. `checkInput` prüft nur, ob der Text eine Richtung ist. Alle anderen Aktionen sind nicht erlaubt, daher zeigt die Plattform weder Buzzer noch Antwortfeld. Weil alle handeln dürfen, ist `everyoneAtTurn` wahr.

`pointsOnceOver` liefert in `Over` die Punkte aus `Scoring`: Punkte für das Sieger-Team (bei Gleichstand beide) plus Bonus je Team der längsten Schlange.

### 2. Ablauf eines Schritts in `Step`

1. Jede Schlange auf dem Feld nimmt ihren ersten vorgemerkten Wechsel als Richtung; der Eingabezähler aller Schlangen geht auf 0.
2. Neuer Kopf je Schlange = Kopf + Versatz der Richtung.
3. Wächst die Schlange? Ja, wenn auf dem neuen Kopf eine Münze liegt.
4. Belegte Plätze nach dem Schritt: für jede Schlange auf dem Feld alle Plätze außer dem Schwanzende, wenn sie nicht wächst, plus alle neuen Köpfe. Ein Kopf hat einen Zusammenstoß, wenn er außerhalb liegt, auf einem Körperplatz dieser Menge, auf dem neuen Kopf einer anderen Schlange, oder wenn er mit einem anderen Kopf die Plätze tauscht. Alle Prüfungen laufen gegen dieselbe Menge, unabhängig davon, wer sonst verunglückt; so hängt nichts von der Reihenfolge ab.
5. Schlangen mit Zusammenstoß: vom Feld, Länge 3, 12 Warteschritte, Vorgemerktes leer. Die übrigen rücken nach und fressen ihre Münze.
6. Wartende zählen herunter; bei 0 erscheinen sie am eigenen oder ersten freien Startplatz (`StartPlaces`), sonst warten sie einen Schritt länger.
7. `Coins` ergänzt Münzen bis zur Zielzahl.

Mit 12 Schlangen auf höchstens 576 Plätzen ist das eine Rechnung über wenige hundert Plätze, vernachlässigbar neben Speichern und Senden.

### 3. Eingaben, Last und Verzögerung

Jede angenommene Aktion lässt die Plattform heute den Raum speichern und allen Geräten ihre Sicht schicken. Bei 12 Spielern mit je etwa 2 Richtungswechseln je Sekunde kämen zu den 6 Schritten rund 24 weitere Sendungen je Sekunde an 13 Geräte. Dagegen:

- **Nur geänderte Sichten senden (kleine Änderung der Plattform):** `Participants` merkt sich je Verbindung die zuletzt gesendete Sicht ohne Serverzeit und schickt eine neue nur, wenn sie sich davon unterscheidet. Da vorgemerkte Wechsel nur in der Sicht des eigenen Spielers stehen, geht eine Eingabe nur an diesen einen Spieler; eine Eingabe ohne Wirkung an niemanden. Das gilt für alle Rundentypen und ändert für sie nichts Sichtbares; Effekte werden weiter immer gesendet.
- **Speichern:** Es bleibt bei jedem Ereignis. Der Zustand ist klein (Platznummern, keine Verläufe). Die Messung (Task 5.4) zeigt, ob das reicht.
- **Verzögerung:** Das Steuerkreuz löst bei `pointerdown` aus und markiert die gedrückte Richtung sofort, bis die nächste Sicht die vorgemerkte oder aktuelle Richtung bestätigt. Die Schlange selbst bewegt sich nur nach Sichten des Servers. Durch das Vormerken gilt eine Eingabe, die vor dem Schritt ankommt, in diesem Schritt; bei 167 ms je Schritt und typisch 30–100 ms Netz verliert man höchstens einen Schritt.

### 4. Sicht

Alles außer den vorgemerkten Wechseln ist für alle gleich:

| Feld | Inhalt |
|---|---|
| `phase` | `countdown`, `playing`, `finalWhistle` |
| `width`, `height` | Feldgröße |
| `snakes` | je Spieler: Spitzname, Team, Farbe, Plätze vom Kopf an, Richtung, Länge, Warteschritte |
| `coins` | Plätze der Münzen |
| `averages` | Durchschnittslänge je Team, eine Nachkommastelle |
| `result` | erst in `finalWhistle`: Längen, Durchschnitte, Sieger, längste Schlangen, Punkte je Team |
| `me`, `planned` | nur für `Viewer.Player`: eigener Spitzname und vorgemerkte Wechsel |
| `rules` | Schritte je Sekunde und Wartezeit, damit die Oberfläche „Neustart in …“ rechnet |

Größe: höchstens 576 Platznummern plus Kopfdaten, unter 5 KB je Sicht.

### 5. Effekte und Figuren

| Effekt | Inhalt | Wer |
|---|---|---|
| `snakeCrash` | Spieler, Ursache (`wall`, `snake`, `head`), Platz | alle |
| `finalWhistle` | Sieger, Durchschnitte, längste Schlangen | alle |

Die Oberfläche lässt bei `snakeCrash` die Schlange an der Stelle kurz aufblitzen; `avatarCues` macht die Figur des Spielers erschrocken (`shocked`) und beim `finalWhistle` die Figuren eines Teams ohne Sieg traurig. Gefressene Münzen sind kein Effekt (zu häufig); die Länge springt mit der Sicht.

### 6. Oberfläche in `web/src/rounds/pixelSnakes/`

Nur Pixel-Look: eckige Plätze, nichts Rundes, `shape-rendering: crispEdges`. Die Farben kommen aus einer Palette im Look wie `towerDefensePalette.ts`; die 12 Schlangenfarben übernehmen die der Turmverteidigung, wobei Gelb durch Grün ersetzt ist, weil Münzen gelb sind.

| Baustein | Inhalt |
|---|---|
| `summary` | „2:00 Min · 20 Punkte · Bonus 5“, mit Bonus 0 „… · ohne Bonus“ |
| `SettingsFields` | Zahlenfelder „Spieldauer (Sekunden)“, „Punkte für das längere Team“, „Bonus für die längste Schlange“ |
| `SnakeField` | Das Feld als ein SVG mit einem `rect` je Platz einer Schlange und je Münze, schachbrettartig gedämpfter Hintergrund, Kopf mit Pixel-Augen in Fahrtrichtung, eigener Kopf mit Rahmen. Größe aus Container-Einheiten, Plätze immer quadratisch. Aufblitzen bei `snakeCrash`. |
| `DirectionPad` | Vier große Knöpfe im Kreuz nach dem Entwurf, `pointerdown` schickt `act('SUGGEST', { text })`, markiert die Richtung; Tastatur-Listener für Pfeile und W, A, S, D, solange die Sicht da ist. Nicht bedienbar, solange die eigene Schlange wartet. |
| `PhoneView` | Oben „Deine Farbe“ mit Name in der Farbe und „Länge“, darunter `SnakeField` in voller Breite, darunter `DirectionPad`, unten der Hinweis „Auf dem Sofa schaust du auf den Fernseher; das kleine Feld ist für online“. Im Countdown große Zahl über dem Feld, beim Warten „Neustart in n Sekunden“, nach dem Abpfiff das Ergebnis statt des Kreuzes. |
| `SpectatorView` | Links `SnakeField` groß, rechts Restzeit, Durchschnitt je Team und die Spieler nach Länge mit Figur, Teamfarbe, Schlangenfarbe und Länge, darunter die Kurzregel. Nach dem Abpfiff das Ergebnis groß über dem Feld. |

### 7. Tests

| Ebene | Gegenstand | Infrastruktur |
|---|---|---|
| Unit | `StartPlaces` (keine Überschneidung, 3 freie Plätze, Vergabe abwechselnd), `Step` mit allen Szenarien aus „Ablauf eines Schritts“, „Zusammenstoß“, „Folgen eines Zusammenstoßes“, „Neustart einer Schlange“, `Coins` mit festem `seed`, `Scoring` mit allen Szenarien aus „Wertung“, `Direction` | JUnit, keine |
| Unit | `PixelSnakesRoundType`: Ablauf über `handle` mit festen Zeitpunkten (Countdown, Schritte, Abpfiff, Ende), Vormerken und Begrenzung, `allows`, `checkInput`, `viewFor`, `wakeUpAt` ohne Aufsummieren, Speichern und Lesen mit Jackson | JUnit |
| Raum | Anhalten, Entfernen, später Beitritt, Neustart; Messung eines Schritts mit 12 Spielern samt Speichern und 13 Sichten | Raum-Tests der Plattform, `TickDurationTest` als Vorbild |
| Plattform | `Participants` sendet eine unveränderte Sicht nicht noch einmal, eine geänderte schon, Effekte immer | bestehende Tests der Verbindung |
| Oberfläche | `SnakeField`, `DirectionPad` (Berühren, Tastatur, Markierung, gesperrt beim Warten), `PhoneView` bei 390 × 844 mit 32 × 18, `SpectatorView` mit 12 Spielern | Vitest mit Testing Library |
| Browser | Runde von 60 Sekunden mit zwei Spielern und einer Zuschaueransicht: Countdown, lenken mit Tastatur, gegen die Wand fahren, Neustart, Abpfiff, Punkte | Playwright wie `tower-defense.spec.ts` |

### 8. Joystick, Gleiten und Namen (#294)

Nach dem ersten Spielen: Das Steuerkreuz war fummelig, die Bewegung ruckelte, und niemand sah, wer wer ist. Der Server bleibt unverändert, alles geschieht auf den Geräten.

- **Joystick (`SnakeStick`, `stickSteering`):** Er ersetzt auf Geräten mit Touch das Kreuz. Aus der gehaltenen Richtung wird nach jeder neuen Sicht der noch fehlende Wechsel; so geht nichts verloren, wenn schon zwei vorgemerkt sind oder die Schlange gerade wartet. Die vier Richtungen bleiben, weil Zusammenstöße und Münzen am Gitter hängen.
- **Gleiten (`Glide`):** Das Gerät zeigt den Weg vom vorletzten zum letzten Schritt, also etwa 170 ms hinter dem Server. Kommen Schritte ungleichmäßig, wächst der Abstand um bis zu ein Drittel Schritt und gleicht das aus; bei mehr als 3 Schritten Rückstand springt das Bild vor.
- **Namen:** An jedem Kopf steht der Name, nie vor dem Kopf in Fahrtrichtung. Auf dem eigenen Handy heißt die eigene Schlange „Du“ und hat einen weißen Rahmen.

## Risks / Trade-offs

- [6 Schritte je Sekunde: 720 Speichervorgänge und Sendungen je Runde von 2 Minuten] → Zustand klein; Messung in Task 5.4 mit dem Ziel aus der Spec. Reicht es nicht, ist seltener Speichern während einer Echtzeitrunde eine eigene Änderung der Plattform.
- [Viele Eingaben lösen viele Sendungen aus] → Nur geänderte Sichten senden (Entscheidung 3) und Begrenzung auf 3 Eingaben je Schritt.
- [Nur geänderte Sichten senden betrifft alle Rundentypen] → Die Sicht wird ohne Serverzeit verglichen; eine Sicht, die sich nur in der Serverzeit unterscheidet, braucht kein Gerät neu, weil Restzeiten aus Beginn und Ende kommen. Bestehende Browser-Tests aller Rundentypen laufen mit.
- [Ruckeln, weil Schlangen springen] → Seit #294 gleiten sie, siehe Entscheidung 8.
- [Hohe Netzverzögerung online (über 200 ms)] → Eingaben kommen einen Schritt später an; das Vormerken verhindert verlorene Kurven. Kein Ausgleich der Verzögerung zwischen Spielern; das wäre Vorausberechnung und ist ausgeschlossen.
- [Nach dem Fortsetzen einer Pause geht es ohne Vorwarnung weiter] → Wie bei der Turmverteidigung; ein Countdown nach Pausen wäre eine Änderung der Plattform und kommt, wenn sie stört, als eigenes Issue.
- [Wer die Verbindung verliert, fährt gegen die Wand] → Gewollt einfach; nach 2 Sekunden ist er wieder da.
- [Feste Werte (Tempo, Münzen, Felder) sind geschätzt] → Alle in `PixelSnakesRules`; Probespiel in Task 2.6.
- [#10 und #80 sind noch nicht auf `main`] → Vorstellung und Stufe werden ergänzt, sobald sie da sind; der Rest hängt nicht davon ab.

## Migration Plan

1. Keine Datenbankänderung. Mit der neuen Version steht „Pixel-Schlangen“ in der Auswahl der Rundentypen.
2. Rückweg: die Vorversion starten. Ein Raum mit einem Eintrag „Pixel-Schlangen“ lässt sich dort nicht wiederherstellen, weil der Rundentyp fehlt; wer zurückgeht, entfernt solche Einträge vorher.
