# Design

## Context

Siehe proposal.md – Why und die Spec `tap-race-round` für das verlangte Verhalten. Ausgangslage:

- Rundentypen folgen dem Vertrag aus `docs/rundentypen.md`: `RoundType<S, R>` auf dem Server mit Einstellungen, unveränderlichem Zustand, `handle`, `allows`, `checkInput`, `viewFor`, `timeLimit`, `wakeUpAt` und `pointsOnceOver`; `RoundStart` liefert Teams in der Reihenfolge der Runde, den Zeitpunkt `at` und einen `seed`. In der Oberfläche gibt es je Rundentyp einen Eintrag in `ROUND_TYPE_BLOCKS` mit `summary`, `SettingsFields`, `PhoneView`, `SpectatorView` und optional `avatarCues`.
- Eine Eingabe ist `RoundInput(text, choice)`. Die Plattform prüft jede Aktion (angehalten, Teilnahme, `allows`, Textlänge, `checkInput`), reicht sie dann als `PlayerActed(player, action, input, at)` an `handle` und arbeitet die Aktionen eines Raums nacheinander ab. `at` ist die Zeit der Runde beim Eintreffen; Pausen und Neustarts verschieben Zeitlimits und Weckzeitpunkt, der Rundentyp merkt davon nichts.
- Die Plattform speichert den Raum nach jeder Änderung (`RoomRegistry.change` → `saved`) in Postgres und schickt jedem Gerät seine Sicht. Jede angenommene Aktion kostet also einmal Speichern und je Gerät eine Sicht.
- Die Turmverteidigung (#4, PR #122) ist der bisher einzige Echtzeit-Rundentyp. Sie nutzt `SUGGEST` aus dem `PhoneView` für Spielzüge, einen Takt je Sekunde über `wakeUpAt` und hat mit `TickDurationTest` gemessen, dass ein Takt mit 12 Spielern samt allen Sichten wenige Millisekunden braucht.
- `SpectatorView` und `PhoneView` bekommen nur den `content` der Runde. Die Figuren der Spieler (`PlayerView.avatar` in `TeamView.players` der `RoomView`) zeichnet bisher nur die Plattform; kein Rundentyp zeigt sie. Für ähnliche Daten aus dem Raum gibt es schon React-Kontexte (`ShowMomentsContext`, `EntrancesContext`, `PreviousScoresContext`).
- „Die Fernseher-Ansicht“ in `docs/rundentypen.md` sagt, die Rundenansicht zeige keine Spielerlisten oder Figuren und keine Restzeit; das zeigt der Rahmen. Restzeit und Zeitbalken kommen aus `timeLimit`.
- Stufe (#80) und Cover mit Kurzbeschreibung (#10) sind noch nicht auf `main`.
- Der einzige Look ist Pixel; Grafiken sind eckig, nichts Rundes an Pixel-Figuren.

## Goals / Non-Goals

**Goals:**

- Das Tipp-Rennen ist ein Rundentyp wie die anderen und braucht keine Änderung am Vertrag des Servers.
- Der Server ist allein maßgeblich für Tipps, Grenze, Plätze und Wertung; die Logik ist rein, deterministisch und ohne Zeitgeber, Datenbank und Oberfläche testbar.
- Ein Raum mit 12 Spielern erzeugt höchstens etwa 60 Änderungen je Sekunde; Speichern und Senden bleiben dafür klein.
- Das Tippen fühlt sich auf dem Handy sofort an, auch wenn der Server erst etwas später antwortet.

**Non-Goals:**

- Keine Simulation auf den Geräten außer der eigenen, vorläufigen Tippzahl.
- Kein Ausgleich der Laufzeit im Netz (siehe Risiken), keine Erkennung von Skripten über die Grenze hinaus.
- Keine Inhalte, kein Katalog, keine neuen Tabellen.

## Decisions

### 0. Entscheidungen zu den offenen Fragen aus #105

| Frage | Entscheidung | Grund |
|---|---|---|
| Wie lang ist eine Runde? | Mehrere Läufe (Standard 3, einstellbar 1 bis 5) zu je 3 s Countdown, höchstens 15 s Rennen (Staffel 20 s) und 5 s Ergebnis, am Ende 8 s Endergebnis: höchstens etwa 77 s | Ein einzelner Lauf von 15 s wäre kürzer als die 1–2 Minuten eines Minispiels; mehrere Läufe gleichen Glück beim Start aus. |
| Welche Werte sind fest? | Strecke 120 Tipps, Rennen 15 s (Staffel 20 s), Grenze 15 Tipps/s, Rennpunkte 20/15/10/5 | Wie im Issue; einstellbar sind nur Ablauf, Läufe und Punkte, damit das Formular so einfach bleibt wie das Spiel. |
| Wie wird gewertet? | Jeder für sich: Rennpunkte je Lauf nach Platz, das Team mit dem höheren **Schnitt** je Spieler bekommt die Punkte der Runde, bei Gleichstand beide. Staffel: mehr gewonnene Läufe | Das Issue sagt „bessere Summe der Plätze“; bei ungleich großen Teams würde die Summe das größere Team bevorzugen. Bei gleich großen Teams sind Summe und Schnitt dasselbe. |
| Wie wird begrenzt? | Ein Eimer je Läufer: füllt sich mit 15 Tipps/s, fasst höchstens 15, beginnt leer beim Start des Läufers; je Meldung zählen höchstens so viele Tipps, wie im Eimer sind | Erfüllt „etwa 15 Tipps/s“ und gleicht kurze Störungen im Netz bis zu einer Sekunde aus, ohne Skripten einen Vorsprung beim Start zu geben. |
| Wie oft melden die Handys? | Gebündelt alle 200 ms die Zahl der Tipps seither, sofort beim lokalen Erreichen des Ziels oder Wechselpunkts | Das Issue schlägt etwa 100 ms vor. Weil jede Meldung einmal Speichern und 13 Sichten kostet, halbiert 200 ms die Last (12 Spieler: höchstens 60 statt 120 Änderungen je Sekunde). Das sofortige Melden am Ziel nimmt der Bündelung ihren Einfluss auf den Platz. |
| Welche Aktion? | `SUGGEST` mit `text` `tap` und `choice` = Zahl der Tipps (1 bis 30) | Kein Eingriff in den Vertrag, wie bei der Turmverteidigung. `ANSWER` würde das Antwortfeld, `BUZZ` den Buzzer der Plattform zeigen. |
| Figuren auf den Bahnen? | Ja, die Pixel-Figuren der Spieler über einen neuen, nur lesenden Kontext der Plattform (Entscheidung 6) | Die Entwürfe zeigen sie; ohne Figur wäre die Bahn ein Balken. Die Regel „keine Figuren in der Rundenansicht“ meint die Podeste des Rahmens; Läufer sind Spielfiguren der Runde. |
| Handy am Tisch und online gleich? | Ja, das Handy zeigt immer die kleinen Bahnen über dem Knopf (Entwurf `phone-rennen.png`) | Ein Rundentyp weiß nicht, ob ein Hauptbildschirm offen ist; die kleinen Bahnen stören am Tisch nicht. |

Die Entwürfe `docs/ui-vorschlaege/minispiele/tv-rennen.png` und `phone-rennen.png` (Aufruf `index.html` dort) sind Vorlage, nicht Code.

### 1. Rundentyp im Paket `de.friendsduel.round.taprace`

| Baustein | Aufgabe |
|---|---|
| `TapRaceRoundType` | `id()` `tapRace`, `name()` „Tipp-Rennen“. `offered()` bleibt bei „ja“. `settingsChoices` bietet für `mode` die Werte `solo` („Jeder für sich“) und `relay` („Team-Staffel“). Stufe Anfänger und Cover mit Kurzbeschreibung, sobald #80 und #10 den Vertrag dafür haben. |
| `TapRaceSettings` | Record `(mode, heats, points)` mit den Grenzen der Spec im Konstruktor und deutschen Meldungen („Die Zahl der Läufe muss zwischen 1 und 5 liegen.“, „Die Punkte müssen zwischen 1 und 100 liegen.“, „Diesen Ablauf gibt es nicht.“). |
| `TapRaceRules` | Feste Werte an einer Stelle: Strecke 120, Countdown 3 s, Rennen 15 s bzw. 20 s, Ergebnis 5 s, Endergebnis 8 s, Grenze 15 Tipps/s, Eimer 15, höchstens 30 Tipps je Meldung, Rennpunkte 20/15/10/5. |
| `TapRace` | Zustand: Einstellungen, Teams aus `RoundStart`, entfernte Spieler, Nummer des Laufs, Phase, die Bahnen des Laufs, Rennpunkte je Spieler oder gewonnene Läufe je Team bisher. |
| `Lane` | Record je Bahn: Besitzer (Spieler oder Team), Team, Tipps, Zeitpunkt im Ziel oder leer; in der Staffel zusätzlich die Läufer der Abschnitte, Nummer des aktuellen Abschnitts und dessen Start. |
| `Bucket` | Record je Läufer: Füllstand (als Bruch in Tausendsteln, damit JSON exakt bleibt) und Zeitpunkt der letzten Füllung. Reine Funktion `take(requested, at)` → (angerechnet, neuer Eimer). |
| `TapRacePhase` | Versiegelt: `Countdown(timeLimit, shown)` mit der gezeigten Zahl 3, 2, 1; `Running(timeLimit)`; `HeatResult(timeLimit, places)`; `FinalResult(timeLimit, winners)`; `Over(winners)`. JSON-Namen `countdown`, `running`, `heatResult`, `finalResult`, `over`. |
| `Placing` | Reine Funktion: aus den Bahnen eines Laufs die Plätze mit geteilten Plätzen und die Rennpunkte, in der Staffel den Sieger des Laufs. |
| `Relay` | Reine Funktion: aus Teams, Entfernten und Nummer des Laufs die Abschnittslänge (120 / Zahl der Spieler im größeren Team) und die Läufer je Abschnitt, im Kreis ab dem n-ten Spieler. |
| `TapRaceView`, `TapRaceEffect` | Sicht und Effekte, siehe Entscheidungen 3 und 4. |

Ablauf in `handle`:

| Ereignis | Phase vorher | Ergebnis |
|---|---|---|
| `WakeUp` | `Countdown` mit 3 oder 2 | gezeigte Zahl eins kleiner, nächster Weckzeitpunkt eine Sekunde später |
| `TimeUp` | `Countdown` | `Running` mit 15 s (Staffel 20 s) ab `at`; alle Eimer leer mit Füllzeit `at` |
| `PlayerActed` `SUGGEST` | `Running` | Tipps über den Eimer des Läufers anrechnen, höchstens bis zum Ziel bzw. Wechselpunkt; im Ziel `at` merken, Effekt `finished`; am Wechselpunkt nächsten Läufer setzen, sein Eimer leer ab `at`, Effekt `handedOver`; sind alle Bahnen im Ziel: `HeatResult` ab `at`, Effekt `heatOver` |
| `TimeUp` | `Running` | `HeatResult` 5 s ab `at` mit Plätzen aus `Placing`, Rennpunkte bzw. gewonnene Läufe fortschreiben, Effekt `heatOver` |
| `TimeUp` | `HeatResult` | weitere Läufe: nächster `Countdown` mit 3 s, neue Bahnen bei 0; sonst `FinalResult` 8 s mit Siegern, Effekt `raceOver` |
| `TimeUp` | `FinalResult` | `Over` |
| `PlayerLeft` | nicht `Over` | Spieler als entfernt merken; mit „Jeder für sich“ Bahn streichen; in der Staffel aus der Reihenfolge streichen und, wenn er lief, sofort den nächsten Spieler des Teams an derselben Stelle setzen; in `Running` danach prüfen, ob alle übrigen Bahnen im Ziel sind |
| jedes | `Over` | keine Änderung |

Zeitlimits: `timeLimit` liefert das `TimeLimit` jeder Phase außer `Over`; so zeigt der Rahmen Restzeit und Zeitbalken, und Pausen verschieben alles. `wakeUpAt` liefert nur im `Countdown` die nächste volle Sekunde, sonst nichts; die gezeigte Zahl steht so im Zustand und braucht auf den Geräten keine Uhr. `pointsOnceOver` liefert in `Over` die eingestellten Punkte für die Sieger.

Wertung mit „Jeder für sich“: Schnitt je Team = Summe der Rennpunkte seiner nicht entfernten Spieler / deren Zahl; ein Team ohne solche Spieler hat keinen Schnitt und gewinnt nicht. Verglichen wird als Bruch (Summe_A · n_B gegen Summe_B · n_A), damit keine Rundung entscheidet.

### 2. Tipps melden über `SUGGEST`

`allows(SUGGEST)` gilt nur in `Running` für Teilnehmer, die nicht entfernt sind, deren Bahn nicht im Ziel ist und die gerade laufen (in der Staffel nur der aktuelle Läufer). `checkInput` lehnt mit „Diesen Spielzug gibt es nicht.“ ab, wenn `text` nicht `tap` ist oder `choice` fehlt oder nicht zwischen 1 und 30 liegt. Was über den Eimer geht, verfällt ohne Ablehnung, damit das Handy keine Meldung zeigt und ein Skript nichts erfährt.

Weil die Plattform Aktionen eines Raums nacheinander abarbeitet und jedes `at` die Zeit beim Eintreffen ist, ist die Reihenfolge im Ziel die Reihenfolge der Ankunft auf dem Server. Gleiches `at` ergibt einen geteilten Platz.

Das Handy zählt jeden `pointerdown` auf dem Knopf (mehrere Finger zugleich erlaubt) in einen Zähler „unterwegs“, schickt ihn alle 200 ms per `act('SUGGEST', { text: 'tap', choice: n })`, wenn er größer als 0 ist, und sofort, wenn die angezeigte Zahl das Ziel oder den Wechselpunkt erreicht. Mehr als 30 je Meldung teilt es auf. Angezeigt wird Stand der Sicht + noch nicht bestätigte Tipps, höchstens bis zum Ziel; mit jeder neuen Sicht gilt wieder der Stand des Servers. Der Knopf hat `touch-action: none`, `user-select: none` und unterdrückt das Kontextmenü, damit schnelles Tippen weder vergrößert noch markiert. Er ist nur bedienbar, solange `allowedActions` `SUGGEST` enthält; Tipps aus dem Countdown kommen gar nicht erst in den Zähler.

Die Plattform zählt jeden, dem `SUGGEST` erlaubt ist, als „am Zug“: Mit „Jeder für sich“ sind das im Rennen alle Läufer, `everyoneAtTurn` ist wahr; in der Staffel stehen die beiden aktuellen Läufer im Scheinwerfer. Im Countdown und im Ergebnis ist niemand am Zug, und der Fuß zeigt „Gleich geht es weiter“ mit Restzeit.

### 3. Sichten

Nichts ist verdeckt. `viewFor` baut für alle dieselbe `TapRaceView`, für `Viewer.Player` ergänzt um den eigenen Spitznamen:

| Feld | Inhalt |
|---|---|
| `phase` | `countdown`, `running`, `heatResult`, `finalResult` |
| `mode` | `solo` oder `relay` |
| `heat`, `heats` | Nummer des Laufs und Zahl der Läufe |
| `countdown` | die gezeigte Zahl im `countdown`, sonst leer |
| `distance`, `legLength` | 120 und die Länge eines Abschnitts (in `solo` gleich 120) |
| `lanes` | je Bahn: Besitzer (Spitzname oder Team), Team, Tipps, aktueller Platz nach Tipps, im Ziel ja/nein; in der Staffel der aktuelle Läufer und der nächste |
| `places` | ab `heatResult`: Plätze des Laufs mit Rennpunkten bzw. Sieger des Laufs |
| `standings` | Rennpunkte je Spieler und Schnitt je Team bisher, bzw. gewonnene Läufe je Team |
| `winners` | erst in `finalResult` |
| `me` | eigener Spitzname, nur für `Viewer.Player` |

Größe: höchstens 12 Bahnen mit wenigen Feldern, deutlich unter einem Kilobyte je Sicht.

### 4. Effekte und Figuren

| Effekt | Inhalt | Wer |
|---|---|---|
| `finished` | Spitzname, Platz | alle |
| `handedOver` | Team, vom Läufer, zum Läufer | alle |
| `heatOver` | Nummer des Laufs, Plätze bzw. Sieger | alle |
| `raceOver` | Sieger-Teams | alle |

Die Oberfläche lässt beim Effekt `finished` das Zielbanner der Bahn aufblitzen und den Platz aufspringen, bei `handedOver` den Stab übergeben (neue Figur springt auf die Bahn), bei `heatOver` die Tafel des Laufs aufspringen. `avatarCues` macht bei `raceOver` die Figuren eines Teams ohne Sieg traurig. Die Sicht ist ohne Effekte vollständig.

### 5. Oberfläche in `web/src/rounds/tapRace/`

Im Pixel-Look nach den Entwürfen, nur mit Look-Variablen und Bausteinen aus `web/src/index.css`, Text in VT323 wie die übrige Pixel-Schrift, Größen in Container-Einheiten.

| Baustein | Inhalt |
|---|---|
| `summary` | „3 Läufe · Jeder für sich · 20 Punkte“, Einzahl „1 Lauf“ |
| `SettingsFields` | Auswahl „Ablauf“ (Jeder für sich, Team-Staffel), Zahlenfeld „Läufe“, Zahlenfeld „Punkte für den Sieg“ |
| `Lanes` | Bahnen untereinander mit Spitzname in Teamfarbe, gestrichelter Linie, Spur aus eckigen Punkten hinter dem Läufer und kariertem Zielbanner rechts; in der Staffel ein Strich am Wechselpunkt. Größe `large` mit Pixel-Figuren (`AvatarFigure`), `small` mit einem eckigen Punkt je Läufer in einer festen Farbe je Spieler. Die Position ist Tipps / Strecke der Bahnbreite. |
| `TapButton` | Der große Knopf „TIPP!“ in Pink, nimmt `pointerdown`, bündelt und schickt wie in Entscheidung 2. |
| `PhoneView` | Oben `Lanes` `small`, darunter „Tipps 85/120“ und „Platz 2.“, darunter `TapButton` und der Hinweis „Mit beiden Daumen abwechselnd geht's am schnellsten“. Im Countdown die Zahl groß an Stelle des Knopfs; im Ziel „Im Ziel!“ mit Platz; in der Staffel ohne Abschnitt „Anna läuft – du bist als Nächster dran“ bzw. „… du bist danach dran“; im Ergebnis die Tafel des Laufs, am Ende das Endergebnis. |
| `SpectatorView` | `Lanes` `large` über die ganze Rundenansicht, darunter der Hinweis „Tippen, so schnell du kannst · Ziel bei 120 Tipps“ und in der Staffel „Rot: jetzt Anna, dann Ben“; im Countdown die Zahl groß über den Bahnen; im Ergebnis die Tafel mit Plätzen und Rennpunkten oder dem Sieger des Laufs und dem Stand bisher. 12 Bahnen teilen sich die Höhe der Rundenansicht (etwa 55 Pixel je Bahn bei 1920 × 1080). |

### 6. Figuren der Spieler in der Rundenansicht

Die Plattform stellt um `PhoneView` und `SpectatorView` einen nur lesenden `RoomPlayersContext` bereit (Spitzname → Team und `Avatar`, aus `RoomView.teams[].players`), mit dem Hook `useRoomPlayer(nickname)` wie `useLatestShowMoment`. Das ist eine reine Ergänzung der Oberfläche: Bestehende Rundentypen ändern sich nicht, der Vertrag des Servers bleibt gleich. Fehlt ein Spieler im Raum (etwa nach dem Entfernen), zeigt die Bahn eine schlichte Pixel-Figur in Teamfarbe. `docs/rundentypen.md` beschreibt den Kontext und präzisiert die Regel „keine Figuren“: Die Rundenansicht wiederholt nicht die Podeste, darf aber Figuren als Spielfiguren der Runde zeigen.

### 7. Last durch Meldungen

Jede Meldung ist eine Änderung des Raums: einmal Speichern, 13 Sichten. Mit 12 Spielern und 200 ms sind das höchstens 60 Änderungen je Sekunde für bis zu 15 s je Lauf. Der Zustand bleibt klein (keine Verläufe, nur Zähler je Bahn und Eimer), damit Speichern und Sicht billig sind. Die Turmverteidigung hat gezeigt, dass Zustand und 13 Sichten in wenigen Millisekunden gebaut sind; Speichern in Postgres ist der teure Teil und wird gemessen (Task 5.3).

### 8. Tests

| Ebene | Gegenstand | Infrastruktur |
|---|---|---|
| Unit | `Bucket` (Start leer, Füllen mit 15/s, Deckel 15, Skript, kurze Lücke, Bruchteile), `Placing` (Ziel nach Zeit, Rest nach Tipps, geteilte Plätze, 0 Tipps → 0 Rennpunkte, Staffel-Sieger, Gleichstand), `Relay` (gleiche und ungleiche Teams, Kreis, Beginn mit dem n-ten Spieler, nach dem Entfernen) | keine |
| Unit | `TapRaceRoundType`: Ablauf über `handle` mit festen Zeitpunkten (Countdown 3-2-1, Rennen, früheres Ende, Ergebnis, nächster Lauf, Endergebnis), `allows`, `checkInput`, `viewFor`, `wakeUpAt`, Punkte bei Sieg und Gleichstand, Speichern und Lesen des Zustands mit Jackson | keine |
| Raum | Eine Runde im Raum mit Anhalten, Entfernen (auch des Läufers in der Staffel), spätem Beitritt und Neustart | bestehende Raum-Tests als Vorbild |
| Oberfläche | `Lanes` groß und klein, `TapButton` (Bündeln mit falschen Zeitgebern, sofort am Ziel, Aufteilen über 30, vorläufige Anzeige), `PhoneView` in allen Phasen und als wartender Staffelläufer, `SpectatorView` mit 2 und 12 Bahnen | Vitest mit Testing Library |
| Browser | Eine Runde mit 1 Lauf, zwei Handys und Zuschaueransicht: Countdown, Tippen bis ins Ziel, Platz, Punkte; dazu Staffel mit Wechsel | Playwright wie `tower-defense.spec.ts` |

## Risks / Trade-offs

- [Jede Meldung speichert den Raum; 12 Spieler erzeugen bis zu 60 Änderungen je Sekunde] → Zustand klein halten, die Dauer im Raum-Test mit 12 Spielern messen (Task 5.3). Reicht das nicht, ist seltenes Speichern während des Rennens eine eigene Änderung der Plattform; als Notlösung im Spiel lässt sich das Intervall in `TapRaceRules` auf 300 ms anheben.
- [Laufzeit im Netz: Wer eine langsamere Verbindung hat, erfährt den Start später und meldet später] → Für einen Abend unter Freunden im selben WLAN oder ähnlichem Netz klein (typisch unter 100 ms gegen 8 bis 15 s Rennen). Ein Ausgleich wäre eine spätere Erweiterung.
- [Ein Skript mit genau 15 Tipps/s ist so schnell wie der schnellste erlaubte Mensch] → Bewusst: Die Grenze nimmt jedem Skript den Vorsprung; mehr Schutz steht in den Non-Goals.
- [Die Bündelung kostet bis zu 200 ms beim Platz] → Das Handy meldet am Ziel und am Wechselpunkt sofort.
- [Die Figuren brauchen einen neuen Kontext der Plattform] → Nur lesend und rein ergänzend; ohne ihn zeigt die Bahn schlichte Figuren in Teamfarbe.
- [Ungleich große Teams in der Staffel: Spieler des kleineren Teams laufen öfter] → Gewollt einfach; der Beginn mit dem n-ten Spieler verteilt die Mehrarbeit über die Läufe.
- [Feste Werte sind geschätzt] → Alle in `TapRaceRules`; ein Probespiel (Task 2.6) prüft sie.

## Migration Plan

1. Keine Datenbankänderung. Mit der neuen Version steht „Tipp-Rennen“ in der Auswahl der Rundentypen.
2. Rückweg: die Vorversion starten. Ein Raum mit einem Eintrag „Tipp-Rennen“ lässt sich dort nicht wiederherstellen, weil der Rundentyp fehlt; wer zurückgeht, entfernt solche Einträge vorher.
