# Design

## Context

Siehe proposal.md – Why und die Spec `reaction-round` für das verlangte Verhalten. Ausgangslage:

- Rundentypen folgen dem Vertrag aus `docs/rundentypen.md`: `RoundType<S, R>` auf dem Server mit Einstellungen, unveränderlichem Zustand, `handle`, `allows`, `checkInput`, `viewFor`, `timeLimit`, `wakeUpAt` und `pointsOnceOver`, in der Oberfläche ein Eintrag in `ROUND_TYPE_BLOCKS` mit `summary`, `SettingsFields`, `PhoneView`, `SpectatorView` und optional `answerField` und `avatarCues`. Die Dateien des Vertrags ändert ein Spiel nicht.
- Jedes Ereignis trägt `at` in der Zeit der Runde, beim `PlayerActed` ist das der Moment, in dem die Aktion beim Server eintrifft. Für die Reaktionsrunde wäre das genau die unfaire Messung, die das Issue ausschließt: Sie enthält die Laufzeit über das Netz.
- Die Geräte kennen die Serverzeit heute nur grob: `useRoomConnection` setzt den Versatz bei jeder `roomView` auf `serverTime - Date.now()`. Der Fehler ist die Laufzeit der Nachricht vom Server zum Gerät, je nach Verbindung 10 bis einige 100 ms. Für Restzeiten reicht das, für ein gleichzeitiges Signal nicht.
- Ein `TimeLimit` erscheint im Rahmen als Restzeit mit Zeitbalken. Für den Moment des Signals taugt es nicht, weil es den Zeitpunkt für alle sichtbar machen würde. Der Weckzeitpunkt (`wakeUpAt`) steht in keiner Sicht und wird bei Pausen verschoben.
- Zeigt `allows` einem Spieler `BUZZ`, stellt die Plattform ihren eigenen Buzzer; der `PhoneView` kann ihn nicht ersetzen. `RoundInput` trägt nur `text` und `choice`.
- Töne spielt heute nur die Zuschaueransicht über `SoundBoard` (`web/src/sound/`), mit den Tönen `buzzer`, `roundStart`, `points` und `fanfare`.
- Die Spielmodi aus `docs/spielmodi.md`: Die Zuschaueransicht ist der Hauptbildschirm am Tisch, und jedes Handy muss die Runde online auch allein tragen. Ein Rundentyp weiß nicht, ob ein Hauptbildschirm offen ist.

## Goals / Non-Goals

**Goals:**

- Die Reaktionszeit ist fair: Sie hängt weder von der Laufzeit über das Netz noch von der Güte des Zeitabgleichs noch von der Bildverzögerung eines Fernsehers ab, solange ein Spieler auf sein eigenes Gerät reagiert.
- Das Signal erscheint auf allen Geräten nahezu gleichzeitig, damit sich die Runde am Tisch und im Videoanruf wie ein gemeinsamer Moment anfühlt.
- Die Reaktionsrunde ist ein Rundentyp wie Umfragebrett und Filmplakate; was sie zusätzlich vom Vertrag braucht, kommt als eigene, vorgezogene Änderung und ist allgemein genug für andere Rundentypen.
- Ablauf und Wertung sind reine Logik und ohne Netz und Oberfläche testbar, die Messung auf dem Gerät ist mit künstlicher Zeit testbar.

**Non-Goals:**

- Kein Schutz gegen ein manipuliertes Gerät. Wer die Nachrichten seines Geräts fälscht, kann eine beliebige Zeit schicken; die Grenze von 100 ms fängt nur grobe Fehler ab.
- Keine Messung oder Kalibrierung der Bildverzögerung eines Fernsehers.
- Kein Ton auf den Handys, keine Vibration als Signal.
- Keine Erkennung, ob ein Hauptbildschirm offen ist. Beide Modi nutzen dieselben Sichten.
- Keine Fallen mit falschem Signal.

## Decisions

### 1. Gemessen wird die Dauer auf dem Gerät, gewertet wird erst nach der Frist

Das Gerät misst die Reaktionszeit als Unterschied zweier Zeitstempel seiner eigenen monotonen Uhr (`performance.now()`): Beginn ist der Zeitstempel des Bildes, in dem das Gerät das Signal zeichnet (der Zeitstempel des `requestAnimationFrame`-Aufrufs, der den Wechsel auf „JETZT!“ macht), Ende ist `event.timeStamp` des `pointerdown` oder `keydown` (Leertaste, Eingabetaste). `pointerdown` statt `click`, weil `click` erst beim Loslassen kommt. Das Gerät rundet auf ganze Millisekunden und schickt die Dauer mit dem Druck. Ein Druck vor dem Signal schickt eine negative Dauer, gerechnet gegen den geplanten Signalzeitpunkt.

Weil Anfang und Ende auf derselben Uhr desselben Geräts liegen, ist die Dauer unabhängig von der Netzlaufzeit und vom Versatz der Uhren. Ein schlecht abgeglichenes Gerät zeigt das Signal etwas früher oder später als die anderen, misst die Reaktion seines Spielers aber trotzdem richtig. Das ist der Kern der Fairness; der Zeitabgleich (Entscheidung 3) dient nur der Gleichzeitigkeit.

Der Server wertet nicht beim ersten eintreffenden Druck, sondern sammelt alle Drücke und wertet, wenn alle teilnehmenden Spieler gedrückt haben oder ausgeschieden sind, spätestens 5 Sekunden nach dem Signal. Die 5 Sekunden sind die 3 Sekunden des Reaktionsfensters plus 2 Sekunden Nachfrist, in der ein Druck über eine langsame Verbindung oder von einem Gerät mit spät gezeigtem Signal noch ankommen darf.

| Gemeldete Dauer | Bedeutung |
|---|---|
| unter 100 ms, auch negativ | Frühstart, ausgeschieden |
| 100 bis 3000 ms | gültige Reaktionszeit |
| über 3000 ms | keine Zeit |
| kein Druck bis zur Frist | keine Zeit |

Die Grenzen prüft der Server in `checkInput`/`handle`, nicht das Gerät; das Gerät zeigt „Zu früh!“ nur sofort vorab an.

### 2. Rundentyp im Paket `de.friendsduel.round.reactionround`

| Baustein | Aufgabe |
|---|---|
| `ReactionRoundType` | `id()` `reactionRound`, `name()` „Reaktionsrunde“. Immer angeboten, braucht keinen Katalog. |
| `ReactionRoundSettings` | Record `(rounds, points)` mit den Grenzen der Spec im Konstruktor und deutschen Meldungen, Standard `(5, 10)`. |
| `ReactionRound` | Zustand: Nummer des laufenden Durchgangs, Zahl der Durchgänge, Phase, die Drücke des laufenden Durchgangs (Spitzname → gemeldete Dauer), die Teams aus `RoundStart`, die entfernten Spieler, die Punkte je Team bisher und der Startwert für Zufall. |
| `ReactionPhase` | Versiegelt: `Waiting(signalAt, deadline)`, `Showing(timeLimit, result)` und `Over` (JSON-Namen `waiting`, `showing`, `over`). `Waiting` umfasst Warten und Reaktionsfenster: Vor `signalAt` warten die Geräte, danach zeigen sie das Signal; der Server braucht dafür keinen eigenen Schritt. `Showing` trägt ein `TimeLimit` von 6 Sekunden, damit der Rahmen „Gleich geht es weiter“ mit Restzeit zeigt. |
| `ReactionScoring` | Reine Funktion: aus den Drücken mit Team und den Punkten das Ergebnis eines Durchgangs berechnen (Einteilung nach Entscheidung 1, Rangliste, Gewinner, Punkte je Team). |
| `WaitingTime` | Reine Funktion: aus Startwert und Nummer des Durchgangs die Wartezeit zwischen 2000 und 7000 ms, gleich verteilt auf ganze Millisekunden. Dieselben Eingaben ergeben dieselbe Wartezeit, wie es der Vertrag für Zufall verlangt. |
| `ReactionRoundView`, `ReactionRoundEffect` | Sicht und Effekte, siehe Entscheidungen 5 und 6. |

Ablauf in `handle`:

| Ereignis | Phase vorher | Ergebnis |
|---|---|---|
| Druck eines Spielers (`PlayerActed`, siehe Entscheidung 4) | `Waiting` | Druck mit gemeldeter Dauer merken. Haben alle teilnehmenden, nicht entfernten Spieler gedrückt: Werten. |
| `WakeUp` | `Waiting` | Die Frist `deadline` (Signal plus 5 s) ist erreicht: Werten mit den vorhandenen Drücken. |
| `TimeUp` | `Showing` | Nächster Durchgang ab `at`: neue Wartezeit, `signalAt = at + Wartezeit`, `deadline = signalAt + 5 s`; nach dem letzten Durchgang `Over`. |
| `PlayerLeft` | `Waiting` | Spieler als entfernt merken, seinen Druck verwerfen. Fehlt danach niemand mehr: Werten. |
| `PlayerLeft` | `Showing` | Spieler als entfernt merken; das Ergebnis des laufenden Durchgangs bleibt. |
| jedes | `Over` | Keine Änderung. |

„Werten“ ruft `ReactionScoring`, legt das Ergebnis in `Showing` ab, addiert die Punkte zu den Punkten der Runde, setzt das Zeitlimit auf 6 Sekunden ab `at` und schickt den Effekt `scored`. `wakeUpAt` liefert in `Waiting` die `deadline`, sonst nichts; `timeLimit` liefert nur in `Showing` etwas, damit während des Wartens keine Restzeit erscheint. `pointsOnceOver` liefert die Summe genau in `Over`.

`allows` erlaubt den Druck nur in `Waiting` für Spieler aus `teams`, die nicht entfernt sind und in diesem Durchgang noch nicht gedrückt haben. Ein Frühstart zählt als Druck; danach ist für diesen Spieler nichts mehr erlaubt. Andere Aktionen erlaubt die Reaktionsrunde nicht.

Der Server prüft beim Druck nicht, ob seine eigene Zeit schon nach `signalAt` liegt: Ein Gerät, dessen Uhr etwas vorgeht, zeigt das Signal einige Millisekunden vor dem Server, und ein ehrlicher Druck darf daran nicht scheitern. Die Frist in `deadline` liegt dagegen auf dem Server fest.

### 3. Vorgezogene Änderung am Vertrag: Zeitabgleich, Signalzeitpunkt, gemessene Dauer

Die Reaktionsrunde braucht drei Dinge, die nur die Plattform liefern kann. Sie kommen als eigene, vorgezogene Änderung am Vertrag (eigenes Issue, vor der Umsetzung anzulegen) und gelten für alle Rundentypen. Name und Form legt jene Änderung fest; die Reaktionsrunde nutzt sie nur. Verlangt wird:

| Baustein | Was die Plattform leistet | Wozu die Reaktionsrunde es braucht |
|---|---|---|
| Zeitabgleich | Das Gerät schickt beim Verbinden und danach alle 30 Sekunden einige Messnachrichten mit seiner Sendezeit, der Server antwortet sofort mit seiner Zeit. Aus der Messung mit der kürzesten Umlaufzeit rechnet das Gerät den Versatz wie bei NTP (Serverzeit minus Mitte aus Sende- und Empfangszeit). Der Fehler ist höchstens die halbe kürzeste Umlaufzeit. Der Versatz ersetzt den heutigen aus `serverTime` und steht allen Bausteinen zur Verfügung. | Gleichzeitiges Signal. Bei gleich schnellen Hin- und Rückwegen ist der Versatz bis auf wenige Millisekunden genau, auch bei 200 ms Umlaufzeit; so hält die Spec höchstens 50 ms Abstand ein. Nur ungleiche Hin- und Rückwege verschieben ihn, um höchstens die halbe Umlaufzeit. |
| Signalzeitpunkt | Eine optionale Methode des Rundentyps nennt einen Zeitpunkt in der Zeit der Runde. Die Plattform verschiebt ihn bei Pausen wie ein Zeitlimit, rechnet ihn in Serverzeit um und gibt ihn mit der Sicht der Runde an die Geräte, ohne ihn als Restzeit oder sonst im Rahmen anzuzeigen. Im angehaltenen Spiel gibt sie stattdessen nichts mit. | Jedes Gerät erfährt mit dem Beginn des Durchgangs, also mindestens 2 Sekunden vorher, wann es das Signal zeigen soll, und zeigt es dann ohne weitere Nachricht vom Server. Netzschwankungen im Moment des Signals spielen keine Rolle. |
| Gemessene Dauer und eigener Knopf | `RoundInput` bekommt eine optionale Dauer in ganzen Millisekunden, die das Gerät gemessen hat; `act` im `PhoneView` kann sie mitschicken. Ein Rundentyp kann in `ROUND_TYPE_BLOCKS` angeben, dass er den Buzzer selbst stellt; dann zeigt die Plattform ihren Buzzer nicht, auch wenn `allows` `BUZZ` erlaubt. | Der `PhoneView` stellt den großen Knopf und schickt `BUZZ` mit der gemessenen Dauer. |

Der Signalzeitpunkt verrät, wann das Signal kommt. Das gehört zum Non-Goal „kein Schutz gegen ein manipuliertes Gerät“: Die Oberfläche zeigt ihn nie an, und wer ihn aus den Nachrichten liest, könnte genauso gut eine erfundene Zeit schicken. Ohne den vorab bekannten Zeitpunkt käme das Signal je nach Verbindung unterschiedlich spät an, und die Spec „Gleichzeitiges Signal“ wäre nicht zu erfüllen.

### 4. Der Druck

Der Druck ist `BUZZ` mit der gemessenen Dauer aus Entscheidung 3. `checkInput` lehnt einen Druck ohne Dauer mit „Bitte drücke den Knopf der Runde.“ ab und eine Dauer außerhalb von −10.000 bis 60.000 ms mit „Diese Zeit kann nicht stimmen.“, damit unsinnige Werte nicht im Zustand landen. Alles andere nimmt `handle` an und teilt es nach der Tabelle aus Entscheidung 1 ein.

Auf dem Gerät gilt für den Knopf im `PhoneView`:

| Lage auf dem Gerät | Verhalten beim Drücken |
|---|---|
| Warten, Signal noch nicht gezeichnet | sofort „Zu früh!“, Druck mit negativer Dauer gegen den geplanten Signalzeitpunkt |
| Signal gezeichnet | sofort die eigene Zeit, Druck mit der gemessenen Dauer |
| schon gedrückt, oder `allowedActions` ohne `BUZZ` | nichts |
| angehalten | nichts; ein vor dem Anhalten gemessener Druck, den der Server noch nicht bestätigt hat, wird nach dem Fortsetzen erneut geschickt |
| nach dem Fortsetzen, wenn das Signal vor dem Anhalten kam und nicht gedrückt wurde | kein Knopf mehr, Hinweis „Angehalten – in diesem Durchgang keine Zeit“ |

Kommt die Sicht eines Durchgangs erst nach dem Signalzeitpunkt an, etwa nach einem Neuladen, zeichnet das Gerät das Signal sofort und misst ab diesem Bild. Die Zeit des Geräts merkt es sich, bis die Sicht den Druck bestätigt (`ownPress`); danach gilt die Sicht. Der Knopf verhindert Doppeltippen-Zoom und Textauswahl und reagiert auf `pointerdown`, damit kein Teil der Reaktionszeit im Loslassen steckt.

### 5. Sichten und Verborgenes

`viewFor` baut eine `ReactionRoundView` je Empfänger:

| Feld | Inhalt | Wer |
|---|---|---|
| `roundNumber`, `roundCount` | „Durchgang 2 von 5“ | alle |
| `phase` | `waiting`, `showing` oder `over` | alle |
| `players` | die Spieler der Runde mit Team, ohne entfernte, in der Reihenfolge von `teams` | alle |
| `ownPress` | eigene gemeldete Dauer bzw. „zu früh“ | nur `Viewer.Player` mit diesem Spitznamen |
| `roundPoints` | Punkte beider Teams in dieser Runde | alle |
| `result` | erst in `Showing`: Rangliste mit Spitzname, Team, Zeit oder „zu früh“ oder „keine Zeit“, Gewinner, Punkte des Durchgangs je Team | alle |

Vor der Wertung enthält keine Sicht und kein Effekt, wer gedrückt hat; das sichert die Spec „Fremde Drücke bleiben bis zur Wertung verborgen“. Anders als beim Schätzduell gibt es auch keine Liste „hat schon gedrückt“: Online wäre eine solche Meldung für einen Spieler, dessen Signal etwas später kommt, ein Hinweis, dass das Signal gleich da ist. Der Signalzeitpunkt steht nicht in der Sicht des Rundentyps, sondern kommt über den Vertrag (Entscheidung 3).

### 6. Effekte und Figuren

| Effekt | Inhalt | Wer |
|---|---|---|
| `scored` | Gewinner mit Team, Spitznamen mit Frühstart | alle |

Es gibt keinen Effekt beim Druck, aus demselben Grund wie in Entscheidung 5. Das Signal selbst ist kein Effekt: Die Geräte zeigen es nach dem Signalzeitpunkt, nicht nach einer Nachricht. Beim Effekt `scored` springt die Rangliste von oben nach unten auf. `avatarCues` erschreckt bei `scored` die Figuren der Spieler mit Frühstart (`shocked`) und macht die Figuren eines Teams ohne Punkte traurig. Die Sicht ist ohne Effekte vollständig.

### 7. Oberfläche in `web/src/rounds/reactionRound/`

| Baustein | Inhalt |
|---|---|
| `summary` | „5 Durchgänge · 10 Punkte“ |
| `SettingsFields` | Zahlenfelder für Durchgänge und Punkte |
| `useSignal` | Gemeinsamer Hook für Handy und Fernseher: plant mit Signalzeitpunkt und Versatz das Bild, in dem das Signal erscheint (Zeitgeber bis kurz vorher, dann `requestAnimationFrame`), und liefert, ob das Signal gezeichnet ist und den Zeitstempel dieses Bildes. |
| `ReactionButton` | Der Knopf über den ganzen Bereich der Runde auf dem Handy, mit der Messung nach Entscheidung 1 und dem Verhalten nach Entscheidung 4. Ruhig in `--panel-quiet` mit „Warten …“, beim Signal Wechsel in die Signalfarbe des Looks mit „JETZT!“. |
| `PhoneView` | Während des Durchgangs nur der `ReactionButton` mit „Durchgang x von y“ und den Punkten der Runde. In der Wertung die Rangliste mit Zeiten, Gewinnern und Punkten. |
| `SpectatorView` | „Warten …“ groß, beim Signal „JETZT!“ im Farbwechsel über die ganze Rundenansicht, dann die Rangliste mit Spitznamen in Teamfarbe. Nur Container-Einheiten und Look-Variablen nach „Die Fernseher-Ansicht“. Hinweis am unteren Rand: „Das Signal kommt auch auf eurem Handy.“ |
| `Ranking` | Gemeinsamer Baustein für Handy und Fernseher: Zeilen nach der Spec „Rangliste eines Durchgangs“. |

Der Ton `signal` kommt als kurzer, heller Ton in `SoundBoard` dazu und wird auf der Zuschaueransicht im Bild des Signals gestartet. Auf den Handys gibt es keinen Ton. Am Tisch und online laufen dieselben Bausteine: Das Handy zeigt immer das Signal selbst, weil es online allein tragen muss und weil am Tisch dort gemessen wird.

Am Tisch zeigt der Fernseher das Bild mit einer eigenen Verzögerung von typisch 20 bis 100 ms, die kein Browser messen kann. Wer auf den Fernseher schaut, reagiert um diese Verzögerung später als auf das Handy; da alle am selben Fernseher dieselbe Verzögerung haben, ändert das die Reihenfolge unter ihnen nicht. Wer aufs Handy schaut, hat keinen Nachteil. Den Hinweis auf dem Fernseher gibt es, damit niemand aus Unwissen auf den langsameren Bildschirm schaut.

### 8. Tests

| Ebene | Gegenstand | Infrastruktur |
|---|---|---|
| Unit | `ReactionScoring` mit allen Szenarien der Wertung und Rangliste, `WaitingTime` (Grenzen, gleicher Startwert ergibt dieselbe Folge) | keine |
| Unit | `ReactionRoundType`: Ablauf über `handle` mit festen Zeitpunkten, `allows`, `checkInput`, `viewFor` je Empfänger (nichts über fremde Drücke vor der Wertung), `timeLimit` nur in `Showing`, `wakeUpAt`, Effekte, Speichern und Lesen des Zustands mit Jackson | keine |
| Raum | Eine Runde im Raum mit Anhalten vor und nach dem Signal, Entfernen, spätem Beitritt und Neustart; ein Druck mit kleiner Dauer, der nach einem mit größerer Dauer eintrifft, gewinnt | bestehende Raum-Tests der Plattform als Vorbild |
| Oberfläche | `useSignal` und `ReactionButton` mit künstlicher Zeit (`performance.now`, `requestAnimationFrame` und Zeitgeber kontrolliert): Signal im richtigen Bild, gemessene Dauer vom Bild bis `pointerdown`, Frühstart, kein zweiter Druck, erneutes Senden nach der Pause; `Ranking`, `PhoneView`, `SpectatorView` | Vitest mit Testing Library |
| Browser | Eine Runde mit zwei Handys und einer Zuschaueransicht: Warten, Signal, Druck, Rangliste, Punkte; ein Handy mit künstlich verzögerter Verbindung gewinnt mit der kürzeren gemessenen Zeit; beide Handys zeigen das Signal innerhalb von 50 ms | Playwright wie `survey-board.spec.ts`, mit gesteuerter Uhr und verzögerter Verbindung für ein Handy |

Der Zeitabgleich selbst wird in der vorgezogenen Vertragsänderung getestet; hier zählt nur, dass die Reaktionsrunde den Versatz benutzt.

## Risks / Trade-offs

- [Ein Gerät schickt eine erfundene Zeit oder liest den Signalzeitpunkt aus den Nachrichten] → Bewusst hingenommen (Non-Goal). Die Grenze von 100 ms fängt grobe Fehler; ein Spiel unter Freunden braucht keinen Betrugsschutz.
- [Der Browser zeichnet das Signal ein Bild später als geplant, etwa bei 30 Bildern je Sekunde] → Die Messung beginnt beim tatsächlich gezeichneten Bild, nicht beim geplanten Zeitpunkt; die Reaktionszeit bleibt richtig, nur die Gleichzeitigkeit leidet um bis zu ein Bild.
- [Die Berührung braucht auf manchen Handys länger, bis sie als Ereignis ankommt] → `event.timeStamp` stammt aus dem Moment der Eingabe, nicht aus dem der Verarbeitung; was die Hardware vorher verzögert, ist je Gerät klein und wird hingenommen.
- [Ein Tab im Hintergrund drosselt Zeitgeber] → Wer nicht hinschaut, kann ohnehin nicht reagieren; das Gerät misst ab dem tatsächlich gezeichneten Bild.
- [Asymmetrische Leitungen verfälschen den Zeitabgleich] → Das betrifft nur, wie gleichzeitig das Signal erscheint, nie die gemessene Zeit (Entscheidung 1).
- [Ein Druck kommt nach der Nachfrist an] → Die Nachfrist von 2 Sekunden deckt übliche Verbindungen; wer später ankommt, steht mit „keine Zeit“ in der Rangliste, wie jemand ohne Druck.
- [Am Tisch schauen einige aufs Handy, andere auf den Fernseher] → Die aufs Handy schauen, sind um die Verzögerung des Fernsehers im Vorteil; der Hinweis auf dem Fernseher und das Signal auf dem Handy machen das Handy zum naheliegenden Bildschirm.
- [Größere Teams haben mehr Spieler und damit bessere Chancen auf den Schnellsten] → So gewollt und wie bei den anderen Rundentypen; die Punkte bekommt ein Team je Durchgang höchstens einmal.
- [Die vorgezogene Änderung am Vertrag verzögert sich] → Die Reaktionsrunde wird erst danach ausgeliefert. Ablauf, Wertung und Wartezeit (Abschnitt 1 der Tasks) hängen nicht davon ab und können vorher beginnen.

## Migration Plan

1. Keine Datenbank und kein Startbestand: Die Reaktionsrunde steht nach dem Update in der Auswahl der Rundentypen.
2. Die vorgezogene Änderung am Vertrag muss vorher ausgeliefert sein, sonst fehlen Zeitabgleich, Signalzeitpunkt und gemessene Dauer.
3. Rückweg: die Vorversion starten. Ein Raum mit einem Eintrag „Reaktionsrunde“ in der Playlist lässt sich in der Vorversion nicht wiederherstellen, weil der Rundentyp dort fehlt. Wer zurückgeht, entfernt solche Einträge vorher.
