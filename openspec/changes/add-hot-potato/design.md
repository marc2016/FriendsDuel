# Design

## Context

Siehe proposal.md – Why und die Spec `hot-potato-round` für das verlangte Verhalten. Ausgangslage:

- Rundentypen folgen dem Vertrag aus `docs/rundentypen.md`: `RoundType<S, R>` auf dem Server mit `defaultSettings`, `checkSettings`, `settingsChoices`, `start(settings, RoundStart)`, `handle`, `allows`, `checkInput`, `viewFor`, `timeLimit`, `wakeUpAt` und `pointsOnceOver`; in der Oberfläche ein Eintrag in `ROUND_TYPE_BLOCKS` (`web/src/rounds/roundTypes.ts`) mit `summary`, `SettingsFields`, `PhoneView`, `SpectatorView` und optional `avatarCues`. Die Dateien des Vertrags ändert ein Spiel nicht.
- Eingaben kommen als `RoundEvent.PlayerActed(player, action, RoundInput(text, choice), at)`. Die Plattform zeigt den Buzzer bei erlaubtem `BUZZ` und ihr Antwortfeld bei `ANSWER`; `SUGGEST` schickt nur der `PhoneView` über `act`. Die Plattform arbeitet die Aktionen eines Raums nacheinander ab und speichert den Raum nach jeder Änderung.
- `RoundStart(teams, at, seed)` liefert die Spieler je Team in der Reihenfolge der Runde und einen Startwert für den Zufall; Rundentypen losen mit `SplittableRandom(seed …)` (etwa `SpyDraw`), damit ein Neustart nichts neu auslost.
- `wakeUpAt` lässt einen Rundentyp ohne Aktion weiterschalten (`WakeUp`). Pausen verschieben `wakeUpAt` und `timeLimit` über `Pauses.shifted`; der Zustand selbst bleibt in Rundenzeit. Fehlt einem Team jeder verbundene Spieler, hält die Plattform das Spiel selbst an (`missingTeams`).
- Ein Rundentyp erfährt nicht, ob ein Gerät verbunden ist; er bekommt nur `PlayerLeft`, wenn ein Spieler entfernt wird.
- Undercover endet bei zu wenigen Spielern sofort in `Over` ohne Punkte; das ist das Vorbild für ein leeres Team.
- Die Turmverteidigung (#4, PR #122) ist der erste Rundentyp mit Echtzeit über `wakeUpAt`. Die heiße Kartoffel braucht viel weniger Weckzeitpunkte: einen je Platzen, Selbstsprung und Beginn eines Durchgangs.
- Stufe (#80, `level()` im Vertrag) und Cover mit Kurzbeschreibung (#10, `presentation()` und `rounds/<id>/cover/`) sind geplant, aber noch nicht auf `main`.
- Entwürfe: `tv-kartoffel.png` und `phone-kartoffel.png` in `docs/ui-vorschlaege/minispiele/` auf dem Branch von #105.

## Goals / Non-Goals

**Goals:**

- Die heiße Kartoffel ist ein Rundentyp ohne Änderung am Vertrag und ohne Änderung an der Plattform.
- Der Zeitpunkt des Platzens existiert nur im Serverzustand; keine Sicht, kein Effekt und kein Zeitbalken lässt ihn erschließen.
- Der Server entscheidet allein und in der Reihenfolge der Ankunft, wer die Kartoffel hält; die Geräte zeigen nur an.
- Die Spiellogik ist eine reine Funktion über Zustand und Zeitpunkt, ohne Zeitgeber testbar.

**Non-Goals:**

- Keine Simulation und keine Uhr auf den Geräten; kein Ausgleich von Laufzeiten im Netz.
- Keine Erkennung verbundener Geräte im Rundentyp; das Selbstspringen deckt untätige und getrennte Halter gemeinsam ab.
- Keine Inhalte, kein Katalog, keine neuen Tabellen.

## Decisions

### 0. Entscheidungen zu den offenen Fragen aus #106

| Frage | Entscheidung | Grund |
|---|---|---|
| Abzug oder Punkte für das andere Team? | Das andere Team bekommt die Punkte je Platzer (Standard 20); nie Abzüge | Alle Rundentypen vergeben über `pointsOnceOver` nur Punkte; ein Abzug wäre neu für die Plattform und für Spieler verwirrend. |
| Wie lang ist die Zündschnur? | Je Durchgang zufällig 20,0 bis 45,0 Sekunden in Schritten von 0,1 Sekunden, aus dem `seed` | Wie im Issue. Mit 3 Durchgängen und je 4 Sekunden Ergebnis dauert die Runde etwa 1¼ bis 2½ Minuten. |
| Wer beginnt einen Durchgang? | Ein ausgeloster Spieler der Runde, je Durchgang neu | Einfach und fair; niemand kann sich auf den Anfang einstellen. |
| Wie wird gewählt, wem man sie zuwirft? | Je Spieler des anderen Teams ein eigener Knopf mit Figur und Name, erst nach dem Abkühlen bedienbar; kein Wischen, kein Zufall | Der Wurf ist die einzige Entscheidung im Spiel und muss auch in der Hektik eindeutig sein (Entwurf `phone-kartoffel.png`). |
| Zählt der Flug? | Nein. Mit dem angenommenen Wurf ist das Ziel sofort Halter und darf sofort tippen; der Flug ist nur Animation (etwa 0,6 Sekunden) | Kein Zwischenzustand, in dem unklar ist, bei wem sie platzt. |
| Untätiger oder getrennter Halter? | Nach 10 Sekunden ohne Wurf springt die Kartoffel von selbst zu einem ausgelosten Spieler des anderen Teams | Der Rundentyp sieht Verbindungen nicht; eine feste Haltezeit löst beide Fälle gleich. 10 Sekunden sind deutlich länger als Abkühlen und Werfen (etwa 2 Sekunden), sodass Untätigkeit nie belohnt wird. |
| Halter wird entfernt? | Sofort zu einem ausgelosten Spieler seines Teams; ist das Team leer, endet die Runde, der laufende Durchgang zählt nicht | Entfernen soll dem Team keinen Vorteil bringen. |
| Wie schnell darf man tippen? | Ein Tipp zählt nur, wenn er mindestens 80 Millisekunden nach dem letzten gezählten Tipp desselben Halters ankommt (höchstens 12,5 je Sekunde); schnellere zählen stumm nicht | Menschliches Tempo; Skripte und Mehrfach-Touch bringen nichts. Ohne Meldung, damit das Handy nicht flackert. |
| Online-Modus? | Dieselbe Sicht auf jedem Gerät; maßgeblich ist die Ankunft beim Server | Siehe Entscheidung 5. |
| Stufe, Cover | Stufe Anfänger und ein Cover „Kartoffel mit Dampfwölkchen“ (16 × 16 Pixel), sobald #80 und #10 auf `main` sind | Wie im Issue; die Bausteine kommen mit jenen Änderungen. |

### 1. Rundentyp im Paket `de.friendsduel.round.hotpotato`

| Baustein | Aufgabe |
|---|---|
| `HotPotatoRoundType` | `id()` `hotPotato`, `name()` „Heiße Kartoffel“. `offered()` bleibt bei der Vorgabe „ja“; `level()` `BEGINNER`, sobald #80 da ist. Keine `settingsChoices`. |
| `HotPotatoSettings` | Record `(passes, points)` mit Grenzen im Konstruktor und deutschen Meldungen („Die Zahl der Durchgänge muss zwischen 1 und 5 liegen.“, „Die Punkte müssen zwischen 1 und 100 liegen.“). Standard `(3, 20)`. |
| `HotPotatoRules` | Feste Werte an einer Stelle: Zündschnur 20 bis 45 Sekunden, 8 Tipper, 80 Millisekunden Mindestabstand, 10 Sekunden bis zum Selbstsprung, 4 Sekunden Ergebnis. |
| `HotPotato` | Zustand: Einstellungen, Teams aus `RoundStart`, `seed`, entfernte Spieler, Nummer des Durchgangs, Phase, Platzer bisheriger Durchgänge (Halter und Team je Durchgang). |
| `HotPotatoPhase` | Versiegelt: `Holding(holder, taps, lastTapAt, heldSince, popsAt, jumps)`, `Popped(holder, team, nextAt)`, `Over` (JSON-Namen `holding`, `popped`, `over`). `popsAt` steht nur hier. `jumps` zählt die Würfe und Sprünge des Durchgangs, damit jedes Auslosen einen eigenen Zufall bekommt. |
| `PotatoDraw` | Reine Funktion: aus `seed`, Nummer des Durchgangs und Zähler einen `SplittableRandom` ableiten und daraus Startspieler, Zündschnur und Sprungziele losen. |
| `HotPotatoEffect` | Effekte, siehe Entscheidung 4. |
| `HotPotatoView` | Sicht, siehe Entscheidung 3. |

Ablauf in `handle`:

| Ereignis | Phase vorher | Ergebnis |
|---|---|---|
| (Start) | – | Fehlt einem Team ein Spieler: `Over` ohne Punkte. Sonst Durchgang 1: `Holding` mit geloster Halterin, `popsAt = at + Zündschnur`. |
| `PlayerActed` `SUGGEST` `tap` | `Holding`, vom Halter | Zählt bis 8, wenn `at − lastTapAt ≥ 80 ms`; sonst unverändert. Kein Effekt. |
| `PlayerActed` `SUGGEST` `throw` | `Holding`, geprüft | Halter wird das Ziel, `taps = 0`, `heldSince = at`, `jumps + 1`. Effekt `thrown(from, to)`. |
| `WakeUp` mit `at ≥ popsAt` | `Holding` | Phase `Popped(holder, team, at + 4 s)`, Platzer merken. Effekt `popped(holder, team, points)`. |
| `WakeUp` mit `at ≥ heldSince + 10 s` | `Holding` | Ausgelostes Ziel im anderen Team wird Halter. Effekt `jumped(from, to)`. |
| `WakeUp` mit `at ≥ nextAt` | `Popped` | Weiterer Durchgang: neue `Holding` mit neu gelostem Halter und Zündschnur; oder `Over` nach dem letzten. |
| `PlayerLeft` | `Holding` | Spieler als entfernt merken. War er Halter: Sprung zu ausgelostem Mitspieler, Effekt `jumped`. Team leer: `Over`, nur bisherige Platzer zählen. |
| `PlayerLeft` | `Popped` | Entfernt merken; Team leer: `Over`. |
| jedes | `Over` | Keine Änderung. |

`wakeUpAt` liefert in `Holding` das Frühere von `popsAt` und `heldSince + 10 s`, in `Popped` `nextAt`, in `Over` nichts. Sind beide zugleich fällig, platzt sie (Platzen vor Springen). `timeLimit` liefert immer leer: Ein Zeitbalken würde in `Holding` die Zündschnur verraten. `pointsOnceOver` liefert in `Over` je Team `points ×` Zahl der Platzer des anderen Teams.

### 2. Tippen und Werfen über `SUGGEST` aus dem `PhoneView`

`text` ist `tap` oder `throw`; beim Wurf ist `choice` die Stelle des Ziels in der Liste `players` der Sicht (fest für die Runde, Rot dann Blau). `allows(SUGGEST)` gilt nur in `Holding` für den Halter; so zeigt die Plattform weder Buzzer noch Antwortfeld, und alle anderen sind nicht „am Zug“. `checkInput` lehnt in dieser Reihenfolge ab: unbekannter Text („Diesen Spielzug gibt es nicht.“), nicht Halter („Du hast die Kartoffel gerade nicht.“), Wurf vor dem Abkühlen („Erst abkühlen: noch n× tippen.“), Ziel kein nicht entfernter Spieler des anderen Teams („Nur an einen Spieler des anderen Teams.“). Weil die Plattform Aktionen nacheinander abarbeitet, gilt bei zwei Würfen kurz nacheinander der erste, und der zweite trifft auf einen anderen Halter.

Jeder Tipp ist eine Aktion, die den Raum speichert und an alle sendet; bei höchstens 12,5 gezählten Tippen je Sekunde und nur einem tippenden Spieler ist das weniger Last als ein Takt der Turmverteidigung. Zu schnelle Tipps lehnt `checkInput` nicht ab (keine Meldung), `handle` lässt sie ohne Wirkung.

### 3. Sichten

Nichts ist verdeckt außer `popsAt`. `viewFor` baut für alle dieselbe `HotPotatoView`, für `Viewer.Player` ergänzt um den eigenen Spitznamen:

| Feld | Inhalt |
|---|---|
| `phase` | `holding`, `popped` |
| `pass`, `passes` | Nummer des Durchgangs und Zahl der Durchgänge |
| `players` | je Spieler der Runde: Spitzname, Team, entfernt ja/nein; Rot zuerst |
| `holder`, `taps`, `tapsNeeded` | Halter und sein Zähler (`tapsNeeded` = 8) |
| `pops` | Platzer je Team bisher |
| `lastPop` | in `popped`: Halter, Team, Punkte für das andere Team |
| `points` | Punkte je Platzer |
| `me` | eigener Spitzname, nur für Spieler |

Die Sicht enthält weder `popsAt` noch `heldSince` noch eine Dauer des Durchgangs. Ein Test serialisiert jede Sicht in jeder Phase und prüft, dass kein Zeitpunkt darin vorkommt.

### 4. Effekte und Figuren

| Effekt | Inhalt | Wirkung in der Oberfläche |
|---|---|---|
| `thrown` | `from`, `to` | Flug der Kartoffel im Bogen von Figur zu Figur (etwa 0,6 Sekunden); Handy des Ziels vibriert (`navigator.vibrate`, wo vorhanden) |
| `jumped` | `from`, `to` | wie `thrown`, dazu „Zu heiß! Sie springt von selbst.“ |
| `popped` | `holder`, `team`, `points` | Pixel-Puff mit Kartoffelbrei-Konfetti über dem Halter, „Geplatzt bei Carla! +20 für Rot“ |

`avatarCues`: bei `popped` schaut die Figur des Halters `shocked`. Die Sicht ist ohne Effekte vollständig: Wer später hinschaut, sieht die Kartoffel über dem Halter ohne Flug.

### 5. Online und am Tisch

Beide Modi nutzen dieselben Bausteine; der Rundentyp weiß nicht, ob ein Hauptbildschirm offen ist.

- **Am Tisch:** Der Hauptbildschirm zeigt die große Reihe der Figuren mit Kartoffel, Flug und Puff; das Handy ist vor allem Tippknopf und Wurfwahl.
- **Online:** Das Handy zeigt oben dieselbe Reihe klein und trägt das Spiel allein.
- **Laufzeiten:** Der Server ordnet alle Eingaben nach Ankunft; ein Wurf, der nach dem Platzen ankommt, zählt nicht. Ein Spieler mit langsamer Verbindung hält die Kartoffel je Wurf etwa um seine Laufzeit länger (typisch unter 0,2 Sekunden); bei einer geheimen Zündschnur von 20 bis 45 Sekunden ist das hinnehmbar und wird nicht ausgeglichen.
- **Anhalten:** Die Plattform verschiebt `wakeUpAt` um die Pause; Zündschnur und Haltezeit laufen in der Pause nicht. Fehlt einem Team jeder verbundene Spieler, hält die Plattform von selbst an.

### 6. Oberfläche in `web/src/rounds/hotPotato/`

Pixel-Look nach den Entwürfen; Kartoffel und Puff als Pixel-Grafiken mit eckigen Kanten, Figuren über die bestehende `AvatarFigure`, Farben nur über Look-Variablen.

| Baustein | Inhalt |
|---|---|
| `summary` | „3 Durchgänge · 20 Punkte je Platzer“ |
| `SettingsFields` | Zahlenfelder „Durchgänge“ und „Punkte je Platzer“ |
| `PlayerRow` | Reihe der Figuren mit Namensschild in Teamfarbe und Kartoffel über dem Halter; Größe `large` (Fernseher) und `small` (Handy); spielt Flug und Puff aus den Effekten |
| `PhoneView` | Oben Punktestand und `PlayerRow` `small`. Für den Halter „Du hast die Kartoffel!“, „Erst abkühlen: 8× tippen“, Fortschrittsbalken, großer Knopf „Tipp! 5/8“, darunter je Gegner ein Knopf mit Figur und „An Carla“, bedienbar ab 8/8. Für alle anderen „Ben hat sie gerade“. In `popped` das Ergebnis des Durchgangs. |
| `SpectatorView` | Kopf „Minispiel · Heiße Kartoffel“, Durchgang, `PlayerRow` `large` mit „Heiß!“ über der Kartoffel, Regelzeile „Ben muss 8× tippen, dann darf er sie weiterwerfen · wer sie hält, wenn sie platzt, gibt dem anderen Team 20 Punkte“, Hinweis „Die Zündschnur ist geheim: zwischen 20 und 45 Sekunden“, Platzer je Team. Bis 12 Figuren passen in einer Reihe; mehr gibt es je Raum nicht. |

### 7. Tests

| Ebene | Gegenstand | Infrastruktur |
|---|---|---|
| Unit | `PotatoDraw` (gleicher `seed` gibt gleiche Lose, Zündschnur in 20 bis 45 Sekunden), `HotPotatoRoundType.handle` mit festen Zeitpunkten für alle Szenarien der Spec: Tippen mit Mindestabstand, Wurf und Ablehnungen, Platzen, Platzen vor Selbstsprung, Selbstsprung, Entfernen, leeres Team, Wertung; `wakeUpAt`, `timeLimit` leer, `pointsOnceOver` | JUnit, keine |
| Unit | `viewFor` in jeder Phase: kein Zeitpunkt in der Sicht; Speichern und Lesen des Zustands mit Jackson | JUnit |
| Raum | Anhalten mit Verschieben von Platzen und Selbstsprung, später Beitritt, Neustart | bestehende Raum-Tests als Vorbild |
| Oberfläche | `PhoneView` für Halter und Zuschauer, gesperrte und bedienbare Wurfknöpfe, `SpectatorView` mit 4 und 12 Spielern, Effekte, `avatarCues`, `summary`, harmlose Texte (keine verbotenen Wörter) | Vitest mit Testing Library |
| Browser | Zwei Handys und eine Zuschaueransicht spielen einen Durchgang mit kurzer Zündschnur (fester `seed`): tippen, werfen, platzen, Punkte | Playwright wie `survey-board.spec.ts` |

## Risks / Trade-offs

- [Die Sicht verrät die Zündschnur doch, etwa über einen Zeitbalken der Plattform oder einen Zeitstempel] → `timeLimit` bleibt leer; Test aus Entscheidung 3 prüft jede Sicht.
- [Ein Spieler wirft gezielt an einen getrennten Gegner, der dann bis zu 10 Sekunden festsitzt] → Gewollt einfach; die 10 Sekunden sind fest in `HotPotatoRules` und lassen sich nach dem Probespiel kürzen.
- [Viele Tipps erzeugen viele Speichervorgänge und Sendungen] → höchstens 12,5 gezählte Tipps je Sekunde von einem einzigen Spieler; zu schnelle ändern den Zustand nicht.
- [Ungleich große Teams: Im kleineren Team landet die Kartoffel öfter beim selben Spieler] → Nicht ausgeglichen, wie in anderen Rundentypen.
- [Vibration geht nicht auf jedem Gerät] → Nur Zugabe; die Sicht zeigt „Du hast die Kartoffel!“ immer.
- [Stufe und Cover hängen an #80 und #10] → Die Runde ist ohne sie spielbar; die Tasks nennen die Nacharbeit, sobald die Bausteine da sind.
- [Rückweg auf eine Vorversion] → Keine Datenbankänderung; ein Playlist-Eintrag „Heiße Kartoffel“ lässt sich in einer Vorversion nicht wiederherstellen und muss vorher entfernt werden.
