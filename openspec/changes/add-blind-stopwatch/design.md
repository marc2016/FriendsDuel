# Design

## Context

Siehe proposal.md – Why und die Spec `blind-stopwatch-round` für das verlangte Verhalten. Ausgangslage:

- Rundentypen folgen dem Vertrag aus `docs/rundentypen.md`: `RoundType<S, R>` auf dem Server mit `defaultSettings`, `checkSettings`, unveränderlichem Zustand, `start`, `handle`, `allows`, `checkInput`, `viewFor`, `timeLimit`, `wakeUpAt` und `pointsOnceOver`; in der Oberfläche ein Eintrag in `ROUND_TYPE_BLOCKS` mit `summary`, `SettingsFields`, `PhoneView`, `SpectatorView` und optional `avatarCues`. Vorbild für Aufbau und Tests ist das Schätzduell (`round/estimationduel/`, `web/src/rounds/estimationDuel/`): Durchgänge nacheinander, alle handeln gleichzeitig und verdeckt, Auflösung mit `TimeLimit`, Punkte am Ende.
- Jedes Ereignis trägt `at` in der Zeit der Runde; beim `PlayerActed` ist das der Moment, in dem der Druck beim Server eintrifft. Das enthält die Laufzeit über das Netz und taugt nicht für Hundertstelsekunden.
- Die faire Gerätezeit bringt die Vertragsänderung #125, spezifiziert in `openspec/changes/add-reaction-round/design.md`, Entscheidung 3 (PR #53): Zeitabgleich Gerät–Server wie bei NTP, eine optionale Methode `signalAt` des Rundentyps, die die Plattform bei Pausen verschiebt, in Serverzeit an die Geräte gibt und im angehaltenen Spiel weglässt, eine optionale gemessene Dauer in `RoundInput` und die Angabe in `ROUND_TYPE_BLOCKS`, dass ein Rundentyp den Knopf selbst stellt. Die Blind-Stoppuhr nutzt genau diese Bausteine und ändert sie nicht; Namen und Form legt #125 fest.
- Stufe (#80, `level()`) sowie Cover und Kurzbeschreibung (#10) sind noch nicht auf `main`; sie kommen als Vertragsänderungen ihrer Issues.
- Es gibt nur noch den Pixel-Look. Die Entwürfe `tv-stoppuhr.png` und `phone-stoppuhr.png` (Branch von #105, `docs/ui-vorschlaege/minispiele/`) zeigen Fernseher und Handy.

## Goals / Non-Goals

**Goals:**

- Die Zeit eines Spielers hängt nicht von Netzlaufzeit, Güte des Zeitabgleichs oder Bildverzögerung des Fernsehers ab, solange er auf sein eigenes Gerät schaut.
- Die Uhr läuft auf allen Geräten nahezu gleichzeitig los, damit sich ein Durchgang wie ein gemeinsamer Moment anfühlt.
- Bis zur Auflösung verrät kein Gerät, wer gestoppt hat; nichts gibt während der blinden Zeit einen Takt.
- Ablauf, Ziele und Wertung sind reine Logik und ohne Netz testbar; die Messung auf dem Gerät ist mit künstlicher Zeit testbar.
- Keine Änderung am Vertrag über #125, #80 und #10 hinaus.

**Non-Goals:**

- Kein Schutz gegen ein manipuliertes Gerät; die Grenzen in `checkInput` fangen nur grobe Fehler.
- Kein Wiederholen eines Durchgangs nach einer Pause: Der Rundentyp bemerkt Pausen nach dem Vertrag nicht, die Uhr steht still und läuft weiter (Entscheidung 5).
- Keine Wertung nach Summe der Abweichungen, kein frei wählbares Ziel, keine einstellbare Sichtdauer.

## Decisions

### 1. Gemessen wird auf dem Gerät, der Server nutzt den Startzeitpunkt aus #125

Gewählt wurde die Messung auf dem Gerät mit dem Startzeitpunkt aus #125 statt einer Messung beim Eintreffen am Server. Die Messung am Server wäre ohne Vertragsänderung möglich, würde aber jede Zeit um die Laufzeit über das Netz verschieben (online 20 bis 300 ms, je Spieler verschieden) und damit genau die Hundertstel verfälschen, um die es geht.

- **Start:** Der Server legt in jedem Durchgang `startAt = Beginn des Durchgangs + 3 s Countdown` fest und nennt ihn über `signalAt` aus #125. Jedes Gerät plant mit dem abgeglichenen Versatz das Bild, in dem die Uhr bei 0,00 losläuft (wie `useSignal` der Reaktionsrunde), und merkt sich dessen Zeitstempel auf seiner monotonen Uhr (`performance.now()`).
- **STOPP:** Das Gerät nimmt `event.timeStamp` des `pointerdown` (oder Leertaste/Eingabetaste) und schickt `BUZZ` mit der Dauer seit dem Startbild in ganzen Millisekunden als gemessene Dauer aus #125.
- **Server:** `checkInput` lehnt einen Druck ohne Dauer ab („Bitte drücke den Knopf der Runde.“) und eine Dauer unter 0 oder über 60.000 ms („Diese Zeit kann nicht stimmen.“). `handle` speichert die Dauer in Millisekunden; erst die Wertung rundet auf Hundertstel. Eine Dauer über `Ziel + 5 s` zählt als „kein Stopp“.
- **Frist:** `deadline = startAt + Ziel + 5 s + 2 s Nachfrist`; `wakeUpAt` liefert sie während des Laufens. Die 2 Sekunden Nachfrist decken einen Druck, der kurz vor Ende über eine langsame Verbindung kommt. Das Gerät nimmt den Knopf schon bei `Ziel + 5 s` nach seiner eigenen Uhr weg.

Weil Anfang und Ende auf derselben Uhr desselben Geräts liegen, verschiebt ein ungenauer Versatz nur, wann die Uhr auf diesem Gerät losläuft, nicht die gemessene Zeit.

### 2. Rundentyp im Paket `de.friendsduel.round.blindstopwatch`

| Baustein | Aufgabe |
|---|---|
| `BlindStopwatchRoundType` | `@Component`, `id()` `blindStopwatch`, `name()` „Blind-Stoppuhr“, immer angeboten, Stufe `BEGINNER` über `level()` aus #80, Cover und Kurzbeschreibung über #10. Kein Katalog, keine `settingsChoices`. |
| `BlindStopwatchSettings` | Record `(rounds, target, points)` mit `target` als Enum `TEN` oder `CHANGING`, Grenzen und deutsche Meldungen im Konstruktor wie `EstimationDuelSettings`, Standard `(3, TEN, 15)`. |
| `BlindStopwatch` | Zustand: Einstellungen, Teams aus `RoundStart`, die Ziele aller Durchgänge in Sekunden, Nummer des laufenden Durchgangs, Phase, die angenommenen Drücke des laufenden Durchgangs (Spitzname → Millisekunden), entfernte Spieler, Punkte je Team bisher. |
| `StopwatchPhase` | Versiegelt mit Jackson-Namen wie `EstimationPhase`: `Running(startAt, deadline)`, `Showing(timeLimit, result)`, `Over`. `Running` umfasst Countdown, sichtbare und blinde Sekunden; die Geräte leiten den Abschnitt aus `startAt` ab, der Server braucht keinen eigenen Schritt. |
| `Targets` | Reine Funktion: aus Einstellung, Startwert (`RoundStart.seed`) und Zahl der Durchgänge die Liste der Ziele; bei `CHANGING` gleich verteilt aus 7, 10, 15 ohne Wiederholung des Vorgängers. Gleiche Eingaben ergeben dieselbe Liste. |
| `StopwatchScoring` | Reine Funktion: aus Ziel, Drücken mit Team und Punkten das Ergebnis eines Durchgangs: Rundung auf Hundertstel (ab 5 Tausendsteln auf), Abstand, Rangliste, Beste, Punkte je Team mit Gleichstandsregel der Spec. |
| `BlindStopwatchView`, `BlindStopwatchEffect` | Sicht und Effekte, siehe Entscheidung 3. |

Ablauf in `handle`:

| Ereignis | Phase vorher | Ergebnis |
|---|---|---|
| `BUZZ` eines Spielers mit Dauer | `Running` | Druck merken. Haben alle teilnehmenden, nicht entfernten Spieler gedrückt: Werten. |
| `WakeUp` | `Running` | Frist erreicht: Werten mit den vorhandenen Drücken. |
| `TimeUp` | `Showing` | Nächster Durchgang ab `at`: `startAt = at + 3 s`, neue `deadline`; nach dem letzten `Over`. |
| `PlayerLeft` | `Running` | Als entfernt merken, Druck verwerfen. Fehlt danach niemand mehr: Werten. |
| `PlayerLeft` | `Showing` | Als entfernt merken; das Ergebnis bleibt. |
| jedes | `Over` | Keine Änderung. |

„Werten“ ruft `StopwatchScoring`, legt das Ergebnis in `Showing` mit `TimeLimit` von 10 Sekunden ab `at` ab, addiert die Punkte und schickt den Effekt `revealed`. `timeLimit` liefert nur in `Showing` etwas, damit während eines Durchgangs keine Restzeit im Rahmen erscheint, die die vergangene Zeit verriete. `signalAt` liefert in `Running` den `startAt`. `pointsOnceOver` liefert die Summe genau in `Over`. `start` beginnt direkt mit `Running` für den ersten Durchgang. `allows` erlaubt `BUZZ` nur in `Running` für Spieler aus `teams`, die nicht entfernt sind und noch nicht gedrückt haben; Countdown und Fristende prüft das Gerät, nicht `allows`, damit ein Gerät mit leicht vorgehender Uhr nicht scheitert.

Ein Durchgang dauert 3 s Countdown, Ziel plus Bedenkzeit (meist 10 bis 12 s) und 10 s Auflösung, eine Runde mit 3 Durchgängen also gut eine Minute, mit 5 Durchgängen und wechselndem Ziel knapp zwei.

### 3. Sichten, Verborgenes, Effekte

`viewFor` baut eine `BlindStopwatchView` je Empfänger:

| Feld | Inhalt | Wer |
|---|---|---|
| `roundNumber`, `roundCount` | „Durchgang 2 von 3“ | alle |
| `phase` | `running`, `showing` oder `over` | alle |
| `target` | Ziel des laufenden Durchgangs in Sekunden | alle |
| `players` | Spieler der Runde mit Team, ohne entfernte | alle |
| `stopped` | ob der Empfänger selbst gedrückt hat, ohne Zeit | nur `Viewer.Player` mit diesem Spitznamen |
| `roundPoints` | Punkte beider Teams in dieser Runde | alle |
| `result` | erst in `Showing`: Rangliste mit Spitzname, Team, Zeit in Hundertsteln oder „kein Stopp“, Abweichung mit Vorzeichen, Beste, Punkte je Team | alle |

Vor der Wertung enthält keine Sicht und kein Effekt einen Druck oder eine Zeit eines anderen, und auch der eigene Druck erscheint nur als `stopped`. Es gibt keinen Effekt beim Druck. Der einzige Effekt ist `revealed` (Beste mit Team) für alle; `avatarCues` macht dabei die Figuren des Teams ohne Punkte traurig. Die Sicht ist ohne Effekte vollständig. Die Ziele späterer Durchgänge stehen in keiner Sicht.

### 4. Oberfläche in `web/src/rounds/blindStopwatch/`

| Baustein | Inhalt |
|---|---|
| `summary` | „3 Durchgänge · Ziel 10 s · 15 Punkte“ bzw. „Ziel wechselnd“ |
| `SettingsFields` | Zahlenfelder für Durchgänge und Punkte, Auswahl „10 Sekunden“ / „wechselnd“ |
| `useStopwatchStart` | Plant mit `signalAt` aus #125 und Versatz das Startbild (Zeitgeber bis kurz davor, dann `requestAnimationFrame`) und liefert Abschnitt (Countdown, sichtbar, blind) und den Zeitstempel des Startbildes. Wiederverwendet den Signal-Hook der Reaktionsrunde, wenn er dort allgemein genug ist; sonst eine schmale eigene Hülle. |
| `StopwatchDisplay` | Ziel „ZIEL 10,00 S“ und die Uhr in Hundertsteln, im Countdown 3, 2, 1, ab 3 Sekunden „??,??“, gezeichnet je Bild über `requestAnimationFrame`, ohne Fortschrittsbalken. Gemeinsam für Handy und Fernseher. |
| `StopButton` | Der große rote Knopf wie im Entwurf, reagiert auf `pointerdown`, verhindert Zoom und Textauswahl; im Countdown inaktiv, nach dem Druck „Gestoppt – warte auf die anderen“, angehalten „Angehalten“. Merkt einen gemessenen, noch nicht bestätigten Druck und schickt ihn nach dem Fortsetzen erneut. Die Plattform zeigt ihren Buzzer nicht (Angabe aus #125). |
| `PhoneView` | Kopf „Durchgang x von y“ und Punkte der Runde, `StopwatchDisplay`, Hinweis „Die Uhr ist jetzt blind – zähl leise mit …“, `StopButton`; in der Auflösung `Ranking`. |
| `SpectatorView` | `StopwatchDisplay` groß links mit dem Satz zur Regel darunter, in der Auflösung rechts `Ranking`, wie `tv-stoppuhr.png`. Nur Container-Einheiten und Look-Variablen nach „Die Fernseher-Ansicht“. |
| `Ranking` | Zeilen in Teamfarbe mit Pixel-Figur, Spitzname, Zeit „9,94 s“ und Abweichung „−0,06“, die Zeile des Besten mit Abzeichen, darunter „Bester: Dirk · Team Blau +15“. |

Ton, Vibration und Ticken gibt es nicht; auch die Zuschaueransicht spielt während eines Durchgangs keinen Ton, nur der Rahmen beim Rundenstart wie bisher. Am Tisch und online laufen dieselben Bausteine; das Handy zeigt die Uhr immer selbst, weil dort gemessen wird.

### 5. Pause und Neustart: die Uhr steht still

Nach dem Vertrag verschiebt die Plattform bei einer Pause `signalAt`, Weckzeitpunkt und Zeitlimit um die Dauer der Pause und gibt im angehaltenen Spiel keinen `signalAt` mit; der Rundentyp merkt nichts. Daraus folgt ohne eigene Logik auf dem Server: Die Uhr steht still. Auf dem Gerät gilt:

| Lage | Verhalten |
|---|---|
| Sicht ohne `signalAt` (angehalten) | Knopf „Angehalten“, keine Annahme von Drücken, Uhr eingefroren |
| Fortsetzen, Spieler hat noch nicht gedrückt | Das Gerät rechnet die bisherige Dauer als `jetzt − startAt` im abgeglichenen Versatz mit dem verschobenen `startAt` und misst von dort weiter. Liegt die Dauer unter 3 s, ist die Uhr wieder sichtbar bis 3 s. |
| Neu geladen während eines Durchgangs | wie Fortsetzen: Messung ab dem verschobenen `startAt` im abgeglichenen Versatz |
| Druck vor der Pause gemessen, nicht bestätigt | wird nach dem Fortsetzen erneut geschickt |

Nur in diesen Fällen hängt die Zeit von der Güte des Zeitabgleichs ab, also um höchstens die halbe kürzeste Umlaufzeit, in der Regel wenige Millisekunden. Ein Neustart des Servers lässt den Abend angehalten zurück und ist damit derselbe Fall. Der Zustand mit Zielen, Drücken und Punkten wird wie bei allen Rundentypen mit Jackson gespeichert.

### 6. Tests

| Ebene | Gegenstand | Infrastruktur |
|---|---|---|
| Unit | `StopwatchScoring` mit allen Szenarien der Wertung (Rundung, Gleichstand, kein Stopp, niemand stoppt), `Targets` (nur 7/10/15, kein Ziel zweimal hintereinander, gleicher Startwert gleiche Liste), `BlindStopwatchSettings` | JUnit, keine |
| Unit | `BlindStopwatchRoundType`: Ablauf über `handle` mit festen Zeitpunkten, `allows`, `checkInput`, `viewFor` je Empfänger (nichts über fremde Drücke und keine eigene Zeit vor der Auflösung), `timeLimit` nur in `Showing`, `signalAt`, `wakeUpAt`, Jackson hin und zurück | JUnit, keine |
| Raum | Anhalten und Fortsetzen, Entfernen, später Beitritt, Neustart; ein Druck mit kleinerer Dauer, der später eintrifft, gewinnt | bestehende Raum- und Acceptance-Tests als Vorbild |
| Oberfläche | `useStopwatchStart`, `StopwatchDisplay` und `StopButton` mit künstlicher Zeit (`performance.now`, `requestAnimationFrame`, Zeitgeber kontrolliert): Startbild, „??,??“ ab 3 s, gemessene Dauer bis `pointerdown`, Countdown inaktiv, kein zweiter Druck, erneutes Senden; `Ranking`, `PhoneView`, `SpectatorView`, `summary`, `SettingsFields` | Vitest mit Testing Library |
| Browser | Ein Durchgang mit zwei Handys und Zuschaueransicht: Countdown, sichtbare Uhr, blind, STOPP, Rangliste, Punkte; ein Handy mit verzögerter Verbindung behält seine gemessene Zeit | Playwright wie `estimation-duel.spec.ts`, mit gesteuerter Uhr |

Der Zeitabgleich selbst wird in #125 getestet.

## Risks / Trade-offs

- [#125 verzögert sich] → Die Blind-Stoppuhr wird erst danach ausgeliefert. Wertung, Ziele, Einstellungen und Ablauf auf dem Server (Abschnitte 1 und 2 der Tasks) hängen nicht davon ab und können vorher entstehen.
- [#80 oder #10 sind noch nicht da] → Stufe, Cover und Kurzbeschreibung werden ergänzt, sobald der Vertrag sie hat; bis dahin steht das Spiel ohne sie in der Auswahl.
- [Ein Gerät schickt eine erfundene Zeit] → Bewusst hingenommen (Non-Goal).
- [Ein Spieler schaut am Tisch auf den Fernseher statt aufs Handy] → Er sieht den Start um die Bildverzögerung später; gemessen wird ab dem Startbild seines Handys. Bei Abständen von meist einigen Zehntelsekunden fällt das kaum ins Gewicht; die Uhr auf dem Handy macht das Handy zum naheliegenden Bildschirm.
- [Gleichstand auf Hundertstel ist häufiger als auf Millisekunden] → Gewollt: Gewertet wird, was alle sehen; dann bekommen beide Teams die Punkte.
- [Eine Pause stört das stille Mitzählen] → Bewusst hingenommen (Entscheidung 5); ein Wiederholen des Durchgangs bräuchte eine Pausenmeldung im Vertrag und wäre ein eigenes Issue.
- [Ein Tab im Hintergrund drosselt Zeitgeber] → Das Startbild wird beim tatsächlichen Zeichnen gemessen; wer nicht hinschaut, verliert ohnehin.

## Migration Plan

1. Keine Datenbank, kein Startbestand: Die Blind-Stoppuhr steht nach dem Update in der Auswahl.
2. Die Vertragsänderung #125 muss vorher ausgeliefert sein.
3. Rückweg: die Vorversion starten. Ein Raum mit einem Eintrag „Blind-Stoppuhr“ lässt sich dort nicht wiederherstellen; wer zurückgeht, entfernt solche Einträge vorher.
