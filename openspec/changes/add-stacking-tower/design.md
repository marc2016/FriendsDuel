# Design

## Context

Siehe proposal.md – Why und die Spec `stacking-tower-round` für das verlangte Verhalten. Ausgangslage:

- Rundentypen folgen dem Vertrag aus `docs/rundentypen.md`: `RoundType<S, R>` auf dem Server mit Einstellungen, unveränderlichem Zustand, `handle`, `allows`, `checkInput`, `viewFor`, `timeLimit`, `wakeUpAt` und `pointsOnceOver`, in der Oberfläche ein Eintrag in `ROUND_TYPE_BLOCKS` mit `summary`, `SettingsFields`, `PhoneView`, `SpectatorView` und optional `avatarCues`. Jeder Zeitpunkt liegt auf der Zeit der Runde; Pausen und Neustarts verschieben Zeitlimit und Weckzeitpunkt, ohne dass der Rundentyp es merkt.
- `PlayerActed.at` ist der Moment, in dem eine Aktion beim Server eintrifft. Würde der Stapelturm danach werten, entschiede die Netzlaufzeit über die Stelle des Steins: Bei 60 Einheiten je Sekunde sind 100 ms schon 6 Einheiten.
- Die Geräte kennen die Serverzeit heute nur grob (`useRoomConnection`, Versatz aus `serverTime` bei jeder `roomView`), mit einem Fehler von der Laufzeit einer Nachricht.
- Die Reaktionsrunde (#23, PR #53, Change `add-reaction-round`, Entscheidung 3) plant dafür eine vorgezogene Änderung am Vertrag, angelegt als Issue #125 und in Arbeit zusammen mit der Umsetzung der Reaktionsrunde: **Zeitabgleich** wie bei NTP, ein **Signalzeitpunkt**, den ein Rundentyp optional nennt und den die Plattform wie ein Zeitlimit bei Pausen verschiebt, in Serverzeit umrechnet und mit der Sicht an die Geräte gibt (im angehaltenen Spiel nicht), und eine **gemessene Dauer** als optionales Feld in `RoundInput`, die der `PhoneView` über `act` mitschickt. Name und Form legt #125 fest; dieses Design nennt sie Signalzeitpunkt und gemessene Dauer.
- Die Turmverteidigung (#4, PR #122) ist das bisher einzige Echtzeitspiel; sie schaltet mit `wakeUpAt` jede Sekunde einen Takt weiter und speichert den Raum jedes Mal.
- Stufe (#80) und Cover mit Kurzbeschreibung (#10) sind geplant, aber noch nicht im Vertrag.
- Die Spielmodi aus `docs/spielmodi.md`: Die Zuschaueransicht ist der Hauptbildschirm am Tisch, und jedes Handy muss die Runde online allein tragen. Ein Rundentyp weiß nicht, ob ein Hauptbildschirm offen ist.

## Goals / Non-Goals

**Goals:**

- Gewertet wird genau die Stelle, die der Spieler auf seinem Gerät im Moment des Tipps gesehen hat, unabhängig von Netzlaufzeit und Güte des Zeitabgleichs.
- Der Stapelturm ist ein Rundentyp wie die anderen und nutzt nur, was #125 dem Vertrag hinzufügt; er ändert den Vertrag nicht selbst.
- Bewegung, Aufsetzen und Wertung sind reine, deterministische Funktionen und ohne Netz, Zeitgeber und Oberfläche testbar.
- Der Server arbeitet nur bei Ereignissen (Tipp, verfallener Stein, Ende), nicht in einem Takt.

**Non-Goals:**

- Kein Schutz gegen ein Gerät, das eine erfundene Dauer schickt (wie in #53).
- Keine Messung der Bildverzögerung eines Fernsehers.
- Keine Simulation auf dem Server zwischen zwei Ereignissen.
- Kein eigener Zeitabgleich und keine eigene Änderung an `RoundInput`.

## Decisions

### 0. Entscheidungen zu den offenen Fragen aus #107

| Frage | Entscheidung | Grund |
|---|---|---|
| Wie wird der Moment des Tipps fair gemessen? | Die Bewegung ist eine feste Funktion der Zeit seit dem Pendelbeginn. Das Gerät zeichnet den Stein aus dieser Funktion und schickt mit dem Tipp die gemessene Dauer seit dem Pendelbeginn; der Server rechnet daraus die Stelle (Entscheidung 2) | Vorschlag aus dem Issue. Gemessen und gezeichnet wird auf derselben Uhr desselben Geräts; was der Spieler sieht, wird gewertet. |
| Wie viele Signalzeitpunkte? | Einer je Runde, der **Anker** = Beginn der Bauzeit. Jeder Pendelbeginn steht als Abstand in Millisekunden zum Anker in der Sicht | Der Signalzeitpunkt aus #125 ist ein einzelner Zeitpunkt. Mit Abständen dazu verschiebt eine Pause alle Steine beider Teams zugleich, ohne #125 zu erweitern. |
| Bewegung, Größen, Geschwindigkeit | Baufeld 100 Einheiten, Grundstein 40, Pendeln als Dreieckswelle, 30 + 4 je Stein, höchstens 90 Einheiten je Sekunde, ungerade Steine ab links, gerade ab rechts | Bei 60 Sekunden ergibt das etwa 15 bis 25 Steine je Team; abwechselnde Startseite verhindert ein festes Tipp-Raster. Werte stehen in `StackingTowerRules` und dürfen nach dem Probespiel angepasst werden. |
| Wann ist ein Stein perfekt? | Abweichung höchstens 1 Einheit; er wird dann genau aufgesetzt und behält die Breite | Wie im klassischen Stapelspiel; 1 Einheit entspricht bei 30 Einheiten je Sekunde etwa ±33 ms. |
| Was, wenn niemand tippt? | Bedenkzeit 8 s, danach verfällt der Stein, der Nächste ist dran | Ein abgelenkter Spieler darf das Team nicht blockieren; „verfällt“ wie ein Stein daneben aus dem Issue. |
| Wertung | Sieg 20 Punkte (bei Gleichstand beide), Bonus 5 je perfektem Stein, ohne Obergrenze; alle drei Werte einstellbar | Vorschlag aus dem Issue; Gleichstand wie in der Turmverteidigung. |
| Sicht im Online-Modus | Handy: eigener Turm groß, anderer Turm klein, gleich am Tisch und online | Das Issue wünscht online beide Türme; der kleine gegnerische Turm deckt das ab, ohne am Tisch zu stören. Ein Rundentyp kennt den Modus nicht. |
| Bauzeit | 60 s (30 bis 180), dazu 3 s Countdown, 1 s Nachfrist und 8 s Ergebnis | Minispiel von 1 bis 2 Minuten. |

Die Entwürfe `tv-turm.png` und `phone-turm.png` (`docs/ui-vorschlaege/minispiele/` auf dem Branch von #105) zeigen die Sichten im Pixel-Look; sie sind Vorlage, nicht Code.

### 1. Rundentyp im Paket `de.friendsduel.round.stackingtower`

| Baustein | Aufgabe |
|---|---|
| `StackingTowerRoundType` | `id()` `stackingTower`, `name()` „Stapelturm“. `offered()` bleibt bei der Vorgabe „ja“. Nennt den Signalzeitpunkt (#125) als Anker in `Building` und `Closing`, sonst nichts. Stufe `BEGINNER` und Vorstellung (Kurzbeschreibung, Steckbrief) nach dem Vertrag von #80 und #10. |
| `StackingTowerSettings` | Record `(seconds, points, perfectBonus)`, Standard `(60, 20, 5)`, mit den Grenzen der Spec im Konstruktor und deutschen Meldungen („Die Bauzeit muss zwischen 30 und 180 Sekunden liegen.“, „Die Punkte müssen zwischen 1 und 100 liegen.“, „Der Bonus muss zwischen 0 und 20 liegen.“). |
| `StackingTowerRules` | Die festen Werte an einer Stelle: Breite des Baufelds (100), Grundstein (Stelle 30, Breite 40), Grundgeschwindigkeit (30), Zuwachs je Stein (4), Höchstgeschwindigkeit (90), Toleranz für perfekt (1), Bedenkzeit (8000 ms), Nachfrist eines Tipps (1000 ms), Pause bis zum nächsten Stein (700 ms), Countdown (3 s), Nachfrist am Ende (1 s), Ergebnis (8 s). |
| `StackingTower` | Zustand: Phase, Anker, Ende der Bauzeit, die Teams aus `RoundStart`, die entfernten Spieler und je Team ein `Tower`. |
| `Tower` | Record je Team: Steine (Stelle, Breite, perfekt) von unten nach oben, Nummer des nächsten Steins, Index des Spielers am Zug in der Teamliste, der pendelnde Stein als `Swing(nummer, spieler, pendelbeginnMs)` oder leer, und das letzte Ergebnis (aufgesetzt, abgeschnitten um n, perfekt, daneben, verfallen) für die Anzeige. |
| `StackingPhase` | Versiegelt: `Countdown(timeLimit)`, `Building(timeLimit)`, `Closing(until)`, `Result(timeLimit, winners)` und `Over` (JSON-Namen `countdown`, `building`, `closing`, `result`, `over`). |
| `Swing` | Reine Funktion: Stelle des pendelnden Steins aus Dauer, Breite, Höhe und Nummer (Dreieckswelle nach der Spec), gerundet auf ganze Einheiten. Dieselbe Formel steht in der Oberfläche (`swing.ts`); ein gemeinsamer Satz von Testwerten hält beide gleich. |
| `Placement` | Reine Funktion: aus oberstem Stein und Stelle des fallenden Steins das Ergebnis (perfekt, abgeschnitten mit neuer Stelle und Breite, daneben). |
| `Turns` | Reine Funktion: nächster Spieler am Zug in der Teamliste ohne Entfernte. |
| `StackingTowerScoring` | Reine Funktion: aus beiden Türmen und Einstellungen Sieger und Punkte je Team. |
| `StackingTowerView`, `StackingTowerEffect` | Sicht und Effekte, siehe Entscheidungen 4 und 5. |

Ablauf in `handle`:

| Ereignis | Phase vorher | Ergebnis |
|---|---|---|
| `TimeUp` | `Countdown` | Anker = `at`; `Building` bis `at + seconds`; je Team mit Spielern ein `Swing` mit Nummer 1, erster Spieler, Pendelbeginn 0 ms. |
| `PlayerActed` (Tipp) | `Building`, `Closing` | Stelle aus `Swing` mit der gemessenen Dauer, `Placement`, Turm fortschreiben, nächsten Spieler und neuen `Swing` mit Pendelbeginn = (`at` − Anker) + 700 ms, wenn der vor dem Ende der Bauzeit liegt, sonst keinen. Effekt `dropped`. |
| `WakeUp` | `Building`, `Closing` | Alle `Swing`, deren Pendelbeginn + 9000 ms erreicht ist, verfallen; nächster Spieler wie beim Tipp. Effekt `expired`. Ist in `Closing` `until` erreicht: Wertung, `Result` mit 8 s ab `at`, Effekt `finished`. |
| `TimeUp` | `Building` | `Closing` bis `at + 1 s`. Neue Steine beginnen nicht mehr. |
| `TimeUp` | `Result` | `Over`. |
| `PlayerLeft` | jede außer `Over` | Spieler als entfernt merken. War er bei seinem Team am Zug, entfällt sein `Swing`, und der nächste Spieler bekommt einen neuen mit Pendelbeginn = (`at` − Anker) + 700 ms. Hat das Team niemanden mehr, kein `Swing`. |
| jedes | `Over` | Keine Änderung. |

`wakeUpAt` liefert den frühesten der Zeitpunkte „Pendelbeginn + 9000 ms“ aller Teams und in `Closing` `until`. `timeLimit` liefert in `Countdown`, `Building` und `Result` das Zeitlimit, damit der Rahmen Countdown, Restzeit und „Gleich geht es weiter“ zeigt. `pointsOnceOver` liefert die Punkte in `Over`.

Es gibt keinen Takt: Der Raum ändert sich nur bei einem Tipp, einem verfallenen Stein, einem Wechsel der Phase und beim Entfernen. Bei zwei Teams und etwa 20 Steinen je Team sind das rund 45 Speichervorgänge je Runde statt 60 Takten und mehr. Die Bewegung dazwischen rechnen die Geräte selbst.

### 2. Der Tipp: Anker, Pendelbeginn und gemessene Dauer

```
Zeit der Runde (Server)
  Anker A = Beginn der Bauzeit (Signalzeitpunkt aus #125, bei Pausen verschoben)
  Pendelbeginn eines Steins = A + p   (p in ms, steht in der Sicht)

Gerät
  serverjetzt   = Date.now() + Versatz (Zeitabgleich #125)
  lokalerBeginn = performance.now() − (serverjetzt − (A_server + p))   einmal je Stein berechnet
  Bild:  Stelle = Swing(performance.now() − lokalerBeginn)
  Tipp:  Dauer  = event.timeStamp (pointerdown) − lokalerBeginn, auf ganze ms gerundet
         act(BUZZ, { choice: Nummer des Steins, Dauer })
```

Das Gerät rechnet den Pendelbeginn eines Steins einmal in seine monotone Uhr um und nimmt diesen lokalen Beginn sowohl für jedes Bild als auch für die Dauer des Tipps. So ist die gewertete Stelle genau die gezeichnete Stelle, egal wie genau der Versatz ist und wie lange der Tipp unterwegs ist. Der Zeitabgleich aus #125 sorgt nur dafür, dass alle Geräte den Stein an derselben Stelle zeigen (Spec „Fairer Tipp“, 50 ms) und dass Bedenkzeit und Ende auf Gerät und Server zusammenpassen. Ein Fehler des Versatzes verschiebt für einen Spieler nur, wann sein Stein zu pendeln beginnt, nicht, was gewertet wird.

Die Aktion ist `BUZZ` mit der Nummer des Steins in `choice` und der gemessenen Dauer aus #125. Mit #125 gibt der Stapelturm in `ROUND_TYPE_BLOCKS` an, dass er den Knopf selbst stellt; die Plattform zeigt dann ihren Buzzer nicht. `allows(BUZZ)` gilt in `Building` und `Closing` nur für den Spieler am Zug eines Teams mit `Swing`, der nicht entfernt ist; das ergibt „Das ist gerade nicht erlaubt.“ für alle anderen. `checkInput` prüft in dieser Reihenfolge, mit den Meldungen der Spec: `choice` ist die Nummer des pendelnden Steins, die Dauer ist vorhanden, 0 ≤ Dauer ≤ 8000, Pendelbeginn + Dauer ≤ (`at` − Anker) + 1000, in `Closing` zusätzlich Pendelbeginn + Dauer < Ende der Bauzeit („Die Bauzeit ist vorbei.“). Die Nummer in `choice` verhindert, dass ein verspäteter oder doppelter Tipp eines Spielers, der allein im Team ist, den nächsten Stein trifft.

Weil `WakeUp` erst bei Pendelbeginn + 9000 ms kommt, das Gerät aber nach 8000 ms nicht mehr tippen lässt, hat ein Tipp kurz vor Schluss eine Sekunde Zeit, anzukommen. Die Plattform arbeitet Aktionen eines Raums nacheinander ab; ein Tipp und ein verfallender Stein können sich nicht überschneiden.

Im angehaltenen Spiel gibt die Plattform den Signalzeitpunkt nicht mit; das Gerät friert den Stein an der Stelle ein, an der er beim Anhalten stand (aus dem letzten Bild), und sperrt den Knopf. Nach dem Fortsetzen kommt der Anker um die Pause verschoben; das Gerät rechnet den lokalen Beginn neu, und der Stein läuft von derselben Stelle weiter. Ein Tipp während der Pause lehnt die Plattform ab („Das Spiel ist angehalten.“).

### 3. Gemeinsame Formel auf Server und Gerät

`Swing` (Java) und `swing.ts` (TypeScript) rechnen: Geschwindigkeit v = min(30 + 4 · Höhe, 90); Strecke s = v · Dauer / 1000; Spielraum R = 100 − Breite; q = s mod 2R; x = q ≤ R ? q : 2R − q; bei gerader Nummer x = R − x. Die Oberfläche zeichnet x ungerundet für flüssige Bewegung, der Server rundet für die Wertung. Ein Satz fester Testwerte (Dauer, Breite, Höhe, Nummer → Stelle) liegt einmal als JSON in den Testressourcen des Servers und wird vom Vitest-Test der Oberfläche mitgelesen, damit beide Formeln nicht auseinanderlaufen.

### 4. Sichten

Es gibt nichts Verdecktes. `viewFor` baut für alle Empfänger dieselbe `StackingTowerView`, für `Viewer.Player` ergänzt um den eigenen Spitznamen und das eigene Team:

| Feld | Inhalt |
|---|---|
| `phase` | `countdown`, `building`, `closing`, `result` |
| `towers` | je Team: Team, Steine (Stelle, Breite, perfekt), Höhe, Zahl perfekter Steine, Spieler am Zug und nächster Spieler, pendelnder Stein (Nummer, Breite, Pendelbeginn als Abstand zum Anker in ms, Höhe für die Geschwindigkeit) oder leer, letztes Ergebnis |
| `buildEndMs` | Ende der Bauzeit als Abstand zum Anker, damit das Gerät nach dem Ende nicht mehr tippen lässt |
| `rules` | Baufeld, Bedenkzeit, Toleranz und die Werte der Geschwindigkeit aus `StackingTowerRules`, damit die Oberfläche keine Werte doppelt führt |
| `winners`, `points` | erst in `result` |
| `me`, `myTeam` | nur für `Viewer.Player` |

Der Anker selbst steht nicht in der Sicht, sondern kommt als Signalzeitpunkt über den Vertrag (#125).

### 5. Effekte und Figuren

| Effekt | Inhalt | Wer |
|---|---|---|
| `dropped` | Team, Spieler, Ergebnis (perfekt, abgeschnitten mit Stelle und Breite des abgeschnittenen Stücks, daneben) | alle |
| `expired` | Team, Spieler | alle |
| `finished` | Sieger, Höhe und perfekte Steine je Team | alle |

Die Oberfläche lässt bei `dropped` den Stein fallen, ein abgeschnittenes Stück seitlich herunterfallen und bei perfekt „Perfekt!“ aufblitzen; bei daneben fällt der ganze Stein vorbei; bei `expired` steht kurz „Zu spät“ über dem Turm. Die Sicht ist ohne Effekte vollständig. `avatarCues` erschreckt bei daneben die Figur des Spielers (`shocked`) und macht bei `finished` die Figuren eines Teams ohne Sieg traurig.

### 6. Oberfläche in `web/src/rounds/stackingTower/`

Im Pixel-Look nach `tv-turm.png` und `phone-turm.png`: Steine als eckige Balken in Teamfarbe mit heller Oberkante, der pendelnde Stein gelb mit Strichmarke, keine runden Formen; nur Look-Variablen für Rahmen, Schrift und Farben.

| Baustein | Inhalt |
|---|---|
| `summary` | „1:00 Min · 20 Punkte · Bonus 5“, bei Bonus 0 „ohne Bonus“ |
| `SettingsFields` | Zahlenfelder „Bauzeit (Sekunden)“, „Punkte für den Sieg“, „Bonus je perfektem Stein“ |
| `swing.ts` | die Formel aus Entscheidung 3 |
| `useSwing` | Hook: aus Signalzeitpunkt, Versatz und Pendelbeginn den lokalen Beginn je Stein; liefert über `requestAnimationFrame` die aktuelle Stelle, friert im angehaltenen Spiel ein und stoppt nach Bedenkzeit und Ende der Bauzeit. |
| `TowerColumn` | Ein Turm: Grundstein, Steine, pendelnder Stein, fallende Stücke; verschiebt sich nach oben, sodass oberster und pendelnder Stein sichtbar bleiben; Größen `large` und `small`. Breite in Container-Einheiten. |
| `DropButton` | „Fallen lassen“ über die ganze Breite, reagiert auf `pointerdown` (und Leertaste), misst die Dauer nach Entscheidung 2, schickt höchstens einmal je Stein, ohne Doppeltipp-Zoom und Textauswahl. |
| `PhoneView` | Oben „Stapelturm · Du bist dran“ oder „Anna ist dran – danach du“, darunter der eigene Turm `large`, daneben klein der andere Turm mit Höhe, darunter der `DropButton` nur für den Spieler am Zug. In `result` das Ergebnis. |
| `SpectatorView` | Links Rot, rechts Blau als `TowerColumn` `large` mit Kopf „ROT 11 STEINE“ und Fuß „am Zug: Anna“; Mitte Restzeit, zwei Sätze Erklärung und der Hinweis „Beim Tippen aufs Handy schauen“. In `result` das Ergebnis groß über den Türmen. |

Am Tisch und online laufen dieselben Bausteine. Am Tisch zeigt der Fernseher das Bild mit eigener Verzögerung; wer beim Tippen auf den Fernseher schaut, tippt etwas zu spät. Gewertet wird trotzdem, was das Handy zeigte; deshalb der Hinweis.

### 7. Tests

| Ebene | Gegenstand | Infrastruktur |
|---|---|---|
| Unit | `Swing` mit den gemeinsamen Testwerten und allen Szenarien aus „Bewegung des pendelnden Steins“, `Placement` (perfekt an beiden Grenzen, abschneiden links und rechts, daneben an der Grenze), `Turns`, `StackingTowerScoring` | keine |
| Unit | `StackingTowerRoundType`: Ablauf über `handle` mit festen Zeitpunkten (Countdown, Tipps, Verfallen, Ende mit Nachfrist, Ergebnis), `allows`, `checkInput` mit allen Ablehnungen, `wakeUpAt`, `viewFor`, Effekte, Speichern und Lesen des Zustands mit Jackson | keine |
| Raum | Eine Runde im Raum mit Anhalten (Anker verschoben), Entfernen am Zug, spätem Beitritt und Neustart | bestehende Raum-Tests als Vorbild |
| Oberfläche | `swing.ts` mit denselben Testwerten; `useSwing` und `DropButton` mit künstlicher Zeit (`performance.now`, `requestAnimationFrame`, Versatz): gezeichnete Stelle und gemessene Dauer gehören zusammen, Einfrieren im angehaltenen Spiel, kein zweiter Tipp, kein Tipp nach Bedenkzeit; `TowerColumn`, `PhoneView`, `SpectatorView` | Vitest mit Testing Library |
| Browser | Eine Runde mit 30 Sekunden, zwei Handys und einer Zuschaueransicht: Steine setzen, ein Handy mit künstlich verzögerter Verbindung bekommt dieselbe Stelle wie ohne Verzögerung, Ergebnis und Punkte | Playwright wie `survey-board.spec.ts`, mit gesteuerter Uhr und verzögerter Verbindung wie im Browser-Test der Reaktionsrunde |

Der Zeitabgleich selbst wird in #125 getestet.

## Risks / Trade-offs

- [#125 verzögert sich oder bekommt eine andere Form] → Der Stapelturm wird erst nach #125 ausgeliefert. Abschnitt 1 der Tasks (Bewegung, Aufsetzen, Wertung, Ablauf ohne Tipp-Messung) hängt nicht davon ab und kann vorher beginnen. Ändert #125 Namen, folgen die Tasks den Namen dort.
- [Ein Gerät schickt eine erfundene Dauer und trifft immer perfekt] → Bewusst hingenommen (Non-Goal). Die Prüfung auf 0 bis 8000 ms und gegen die Ankunftszeit fängt nur grobe Fehler.
- [Formel in Java und TypeScript läuft auseinander] → gemeinsame Testwerte (Entscheidung 3). Weil der Server rundet und die Oberfläche nicht, können Gleitkommaunterschiede höchstens eine Rundung an einer halben Einheit kippen.
- [Der Browser zeichnet ein Bild später, etwa bei 30 Bildern je Sekunde] → Die Dauer kommt aus `event.timeStamp`; die gezeichnete Stelle ist um höchstens ein Bild älter als die gewertete. Bei 90 Einheiten je Sekunde sind das 3 Einheiten; für ein lockeres Minispiel hingenommen.
- [Ein Tab im Hintergrund drosselt `requestAnimationFrame`] → Wer nicht hinschaut, kann nicht tippen; der Stein verfällt nach der Bedenkzeit.
- [Der Bonus für perfekte Steine überwiegt den Sieg] → So im Issue vorgeschlagen; der Bonus ist einstellbar bis 0. Das Probespiel (Task 3.4) prüft die Werte.
- [Größere Teams setzen nicht mehr Steine, aber jeder Spieler seltener] → Gewollt: Die Zahl der Steine hängt an der Zeit, nicht an der Zahl der Spieler.
- [Die Werte für Geschwindigkeit, Toleranz und Bedenkzeit sind geschätzt] → alle in `StackingTowerRules`; Task 3.4 ist ein Probespiel, danach dürfen sie mit Anpassung der Szenarien geändert werden.

## Migration Plan

1. Keine Datenbankänderung, kein Inhaltspaket. Mit der neuen Version steht „Stapelturm“ in der Auswahl der Rundentypen.
2. Vorher müssen #125 (Zeitabgleich, Signalzeitpunkt, gemessene Dauer, eigener Knopf) und, für Stufe und Cover, #80 und #10 ausgeliefert sein.
3. Rückweg: die Vorversion starten. Ein Raum mit einem Eintrag „Stapelturm“ in der Playlist lässt sich in der Vorversion nicht wiederherstellen, weil der Rundentyp dort fehlt. Wer zurückgeht, entfernt solche Einträge vorher.
