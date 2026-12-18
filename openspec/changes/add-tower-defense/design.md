# Design

## Context

Siehe proposal.md – Why und die Spec `tower-defense-round` für das verlangte Verhalten. Ausgangslage:

- Rundentypen folgen dem Vertrag aus `docs/rundentypen.md`: `RoundType<S, R>` auf dem Server mit Einstellungen, unveränderlichem Zustand, `handle`, `allows`, `checkInput`, `viewFor`, `timeLimit`, `wakeUpAt` und `pointsOnceOver`, in der Oberfläche ein Eintrag in `ROUND_TYPE_BLOCKS` mit `summary`, `SettingsFields`, `PhoneView`, `SpectatorView` und optional `answerField` und `avatarCues`. Die Dateien des Vertrags ändert ein Spiel nicht.
- Die Plattform kennt genau zwei Teams (Rot und Blau) und höchstens 12 Spieler je Raum. `RoundStart.teams` nennt je Team die verbundenen Spieler in der Reihenfolge der Runde.
- Die Plattform zeigt auf dem Handy ihr Antwortfeld, sobald `allows` die Aktion `ANSWER` erlaubt, und den Buzzer bei `BUZZ` (`MatchPage.tsx`). Für `SUGGEST` zeigt sie nichts; diese Aktion schickt nur der `PhoneView` über `act`.
- Die Plattform speichert den Raum nach jeder Änderung (`RoomRegistry.saved`) und schickt jedem Gerät seine Sicht. `wakeUpAt` und `WakeUp` erlauben einem Rundentyp, ohne Aktion weiterzuschalten; Pausen und Neustarts verschieben den Weckzeitpunkt.
- Die Spielmodi aus `docs/spielmodi.md`: Die Zuschaueransicht ist der Hauptbildschirm am Tisch, und jedes Handy muss die Runde online auch allein tragen. Ein Rundentyp weiß nicht, ob ein Hauptbildschirm offen ist. Die Tabelle dort nennt für die Tower Defense: Hauptbildschirm alle Spielfelder nebeneinander, Handy das eigene Spielfeld mit den Knöpfen.

## Goals / Non-Goals

**Goals:**

- Die Turmverteidigung ist ein Rundentyp wie Umfragebrett und Filmplakate und braucht keine Änderung am Vertrag.
- Die Spiellogik eines Takts ist eine reine, deterministische Funktion und ohne Zeitgeber, Datenbank und Oberfläche testbar.
- Die Werte der ersten Fassung stehen an einer Stelle, damit sie sich nach Probespielen leicht anpassen lassen.

**Non-Goals:**

- Keine Simulation auf den Geräten. Die Geräte zeigen nur, was der Server je Takt schickt.
- Keine weichen Bewegungen zwischen zwei Takten und keine Erkennung, ob ein Hauptbildschirm offen ist.
- Keine Inhalte, kein Katalog, keine neuen Tabellen.

## Decisions

### 0. Entscheidungen zu den offenen Fragen aus #4

| Frage | Entscheidung | Grund |
|---|---|---|
| Rundentyp oder eigenes Spiel? | Rundentyp „Turmverteidigung“ (`towerDefense`) in der Playlist | Raum, Teams, Punktestand, Pausen und Neustart gibt es schon; ein eigenes Spiel müsste das alles neu bauen. |
| Fester Weg oder freies Feld? | Freies Feld: Jeder Platz außer Tor und Ziel ist bebaubar, Monster laufen den kürzesten freien Weg, und ein Bau, der den Weg verschließt, wird abgelehnt | Marc nach den ersten Entwürfen: „der ganze Bereich frei zum Laufen und zum Bebauen“, man legt sich den Weg durch Barrieren und Türme selbst fest. |
| Wie spielt man im Team? | Standard: ein Teamfeld je Team (15 × 14), gemeinsam bebaut, mit Teamkasse; Einstellung „Feld je Spieler“ (7 × 14) mit festem Gegner an derselben Stelle der Reihenfolge im anderen Team | Marcs Vorschlag eines großen Teambereichs. Das Feld je Spieler bleibt als Einstellung, weil es bei wenigen Spielern jedem eine eigene Aufgabe gibt; welche Variante mehr Spaß macht, zeigt das Probespiel (Task 2.6). |
| Wie sehen die Monster aus? | Alle gleich, jeder Spieler mit eigener Farbe, zu Beginn der Runde zufällig ausgelost | Marc: gleiche Monster, farblich unterschiedlich, die Farbe zufällig verteilt. |
| Wie gewinnt man? | Feste Spieldauer (Standard 3 Minuten); das Team mit mehr Durchbrüchen bekommt die Punkte, bei Gleichstand beide | Ein Zeitlimit passt zum Takt eines Abends. Ohne Lebenspunkte scheidet niemand früh aus. |
| Echtzeit? Was zeigt die Zuschaueransicht? | Echtzeit, ein Takt je Sekunde auf dem Server. Hauptbildschirm: alle Felder nebeneinander; Handy: das Feld, auf das man baut, groß mit Knöpfen, die anderen klein (nach Marcs Kommentar im Issue) | Ein Takt je Sekunde reicht für Felder mit 14 Reihen und hält Speichern und Senden klein (Entscheidung 6). |
| Welche Aktion für Bauen und Schicken? | `SUGGEST` mit Text und Platznummer aus dem `PhoneView` (Entscheidung 2) | Kein Eingriff in den Vertrag. `ANSWER` würde das Antwortfeld der Plattform einblenden. |

Die Entwürfe in `docs/ui-vorschlaege/tower-defense/` (Aufruf `index.html?view=tv | tv-team | tv-ende | handy-bauen | handy-gesperrt | handy-angriff`) zeigen die Sichten im Pixel-Look; sie sind Vorlage, nicht Code.

### 1. Rundentyp im Paket `de.friendsduel.round.towerdefense`

| Baustein | Aufgabe |
|---|---|
| `TowerDefenseRoundType` | `id()` `towerDefense`, `name()` „Turmverteidigung“. `offered()` bleibt bei der Vorgabe „ja“. `settingsChoices` bietet für `fieldMode` die Werte `team` („Teamfeld“) und `player` („Feld je Spieler“). |
| `TowerDefenseSettings` | Record `(seconds, fieldMode, points)` mit den Grenzen der Spec im Konstruktor und deutschen Meldungen („Die Spieldauer muss zwischen 60 und 600 Sekunden liegen.“, „Die Punkte müssen zwischen 1 und 100 liegen.“, „Dieses Spielfeld gibt es nicht.“). |
| `TowerDefenseRules` | Die festen Werte der ersten Fassung als Konstanten an einer Stelle: Größe von Teamfeld und eigenem Feld, Startmünzen, Einkommen, Preise, Schaden, Reichweite, Lebenspunkte, Höchstzahl je Feld, die Liste der 12 Monsterfarben. |
| `TowerDefense` | Zustand: Phase, Ende der Spielzeit, Zeitpunkt des nächsten Takts, Feldart, die Spielfelder in der Reihenfolge Rot dann Blau, die Teams aus `RoundStart`, die Farbe je Spieler, die entfernten Spieler, die Durchbrüche je Team und die Nummer des nächsten Monsters. |
| `Field` | Record je Spielfeld: Besitzer (Team oder Spieler), Team, Breite, Münzen (Teamkasse oder eigene), Bauten (Platznummer → `CANNON` oder `BARRIER`), Monster auf dem Feld, wartende Monster für den nächsten Takt, Zahl durchgelassener Monster. |
| `Monster` | Record: laufende Nummer, Absender, Team des Absenders, Platz, Lebenspunkte. Die Farbe kommt über den Absender aus dem Zustand. |
| `TowerDefensePhase` | Versiegelt: `Playing(timeLimit)`, `FinalWhistle(timeLimit, winners)` und `Over` (JSON-Namen `playing`, `finalWhistle`, `over`). |
| `Opponents` | Reine Funktion: aus Feldart, Teams und Entfernten das Feld je Spieler (wohin er baut) und das Gegnerfeld je Spieler berechnen. Teamfeld: eigenes Teamfeld und das des anderen Teams. Feld je Spieler: eigenes Feld und Stelle `i` → Stelle `i mod n` im anderen Team. |
| `Paths` | Reine Funktion: Breitensuche vom Ziel aus über freie Plätze, Ergebnis die Entfernung jedes Platzes zum Ziel. Daraus der nächste Schritt eines Monsters (Nachbar mit kleinster Entfernung, bei Gleichstand unten, links, rechts, oben), die Länge des Wegs vom Tor und die Prüfung, ob Tor und alle Monster das Ziel erreichen. |
| `Tick` | Reine Funktion: aus einem Zustand den Zustand nach einem Takt berechnen, in der Reihenfolge der Spec „Ablauf eines Takts“, und die Durchbrüche dieses Takts nennen. |
| `Move` | Reine Funktion: Text und Platznummer einer Aktion in einen Spielzug (`Build(CANNON|BARRIER, platz)`, `Send`) wandeln oder mit Meldung ablehnen. |
| `TowerDefenseView`, `TowerDefenseEffect` | Sicht und Effekte, siehe Entscheidungen 3 und 4. |

Plätze sind ab 0 nummeriert, zeilenweise von oben links: Platz = (Reihe − 1) · Breite + (Spalte − 1). Tor ist Reihe 1, Ziel Reihe 14, beide in der mittleren Spalte (Spalte 8 bei Breite 15, Spalte 4 bei Breite 7).

Die Entfernungen zum Ziel ändern sich nur, wenn gebaut wird. `Tick` berechnet sie einmal je Feld und Takt; bei 15 × 14 = 210 Plätzen ist das vernachlässigbar. Die Farben lost `handle` beim Start der Runde mit dem Zufall der Plattform (wie die Auswahl der Fragen in anderen Rundentypen) und speichert sie im Zustand, damit ein Neustart sie nicht ändert.

Ablauf in `handle`:

| Ereignis | Phase vorher | Ergebnis |
|---|---|---|
| `PlayerActed` mit `SUGGEST` | `Playing` | Spielzug ausführen: Münzen abziehen, Bau eintragen oder Monster beim Gegnerfeld als wartend eintragen. Effekt keiner. |
| `WakeUp` | `Playing` | `Tick` ausführen, nächster Takt eine Sekunde später. Für jeden Durchbruch Effekt `breakthrough`. |
| `TimeUp` | `Playing` | Abpfiff: Sieger bestimmen, Phase `FinalWhistle` mit 8 Sekunden ab `at`, Effekt `finalWhistle`. Kein Takt mehr. |
| `TimeUp` | `FinalWhistle` | `Over`. |
| `PlayerLeft` | `Playing` | Spieler als entfernt merken, seine wartenden Monster verfallen lassen. Feld je Spieler: sein Feld streichen. Teamfeld: Feld bleibt, solange das Team Spieler hat. |
| `PlayerLeft` | `FinalWhistle` | Spieler als entfernt merken; das Ergebnis bleibt. |
| jedes | `Over` | Keine Änderung. |

Die Spielzeit ist das `TimeLimit` von `Playing`; so zeigt der Rahmen der Plattform Restzeit und Zeitbalken, und die Pause verschiebt das Ende mit. `wakeUpAt` liefert in `Playing` den Zeitpunkt des nächsten Takts, solange er vor dem Ende liegt, sonst nichts; Takte liegen bei `start.at + n Sekunden`. Sind Takt und Ende zugleich fällig, kommt nach dem Vertrag erst `WakeUp`, dann `TimeUp`; der letzte Takt läuft also noch. `pointsOnceOver` liefert in `Over` die Punkte für die Sieger aus `FinalWhistle`, bei Gleichstand für beide Teams.

Gegnerfelder werden nicht im Zustand gespeichert, sondern bei Bedarf aus Feldart, Teams und Entfernten berechnet; so können sie nach dem Entfernen nicht veralten.

### 2. Spielzüge über `SUGGEST` aus dem `PhoneView`

Bauen und Schicken kommen als `actInRound` mit `SUGGEST`: `text` ist `cannon`, `barrier` oder `monster`, `choice` die Platznummer beim Bauen, beim Schicken leer. `allows(SUGGEST)` gilt nur in `Playing` für Spieler aus `teams`, die nicht entfernt sind. Andere Aktionen erlaubt die Turmverteidigung nicht; deshalb zeigt die Plattform weder Buzzer noch Antwortfeld.

`checkInput` gibt den Spielzug an `Move` und prüft ihn gegen den Zustand, in dieser Reihenfolge, mit den Meldungen der Spec: unbekannter Text („Diesen Spielzug gibt es nicht.“), Platz außerhalb des Feldes, Tor oder Ziel, Platz mit Bau, Platz mit Monster, Weg verschlossen (`Paths` mit dem neuen Bau: erreichen Tor und alle Monster noch das Ziel?), kein Gegnerfeld, Gegnerfeld voll, zu wenig Münzen. `handle` führt danach nur noch geprüfte Züge aus. Weil die Plattform Aktionen eines Raums nacheinander abarbeitet, kann zwischen Prüfung und Ausführung kein Takt Münzen, Bauten oder Monster ändern; auf dem Teamfeld gilt das auch für zwei Spieler, die fast gleichzeitig bauen.

Die Vorschau auf dem Handy (neuer Weg, „Weg +n Plätze“, „Hier nicht: Weg wäre zu“) rechnet die Oberfläche selbst mit derselben Breitensuche über die Sicht; sie ist nur Anzeige. Ob gebaut wird, entscheidet allein `checkInput`. Der `PhoneView` zeigt eine Ablehnung (`problem`) unter seinen Knöpfen.

Die Plattform zählt jeden Spieler, dem `SUGGEST` erlaubt ist, als „am Zug“; in `Playing` sind das alle, `everyoneAtTurn` ist wahr, und der Fuß zeigt wie bei gleichzeitigen Runden die Restzeit.

### 3. Sichten

Es gibt nichts Verdecktes. `viewFor` baut für alle Empfänger dieselbe `TowerDefenseView`, ergänzt nur um den eigenen Spitznamen bei `Viewer.Player`, damit das Handy sein Feld findet:

| Feld | Inhalt |
|---|---|
| `phase` | `playing`, `finalWhistle` |
| `fieldMode` | `team` oder `player` |
| `players` | je Spieler der Runde: Spitzname, Team, Monsterfarbe, Feld (wohin er baut), Gegnerfeld oder leer |
| `fields` | je Spielfeld: Kennung, Besitzer (Team oder Spitzname), Team, Breite, Münzen, Bauten mit Platz und Art, Monster mit Nummer, Absender, Platz und Lebenspunkten, der Weg vom Tor zum Ziel als Liste von Plätzen, Zahl wartender Monster, Zahl durchgelassener; Team Rot zuerst |
| `breakthroughs` | Durchbrüche je Team |
| `winners` | erst in `finalWhistle`: Sieger-Teams |
| `me` | eigener Spitzname, nur für `Viewer.Player` |
| `rules` | Preise, Einkommen, Reichweite und Lebenspunkte aus `TowerDefenseRules`, damit die Oberfläche Knöpfe beschriftet und sperrt, ohne die Werte doppelt zu führen |

Größe: höchstens 12 Felder mit je höchstens 96 Bauten und 30 Monstern, oder 2 Teamfelder mit je höchstens 208 Bauten und 60 Monstern; typischerweise wenige Kilobyte je Sicht.

### 4. Effekte und Figuren

| Effekt | Inhalt | Wer |
|---|---|---|
| `breakthrough` | Kennung des Feldes, Absender des Monsters | alle |
| `finalWhistle` | Sieger-Teams, Durchbrüche je Team | alle |

Die Oberfläche lässt beim Effekt `breakthrough` das Ziel des betroffenen Feldes kurz aufblitzen und den Zähler der Durchbrüche aufspringen, beim Effekt `finalWhistle` das Ergebnis aufspringen. `avatarCues` erschreckt bei `breakthrough` die Figuren der Besitzer des Feldes (`shocked`) und macht bei `finalWhistle` die Figuren eines Teams ohne Sieg traurig. Die Sicht ist ohne Effekte vollständig. Monster springen je Takt einen Platz weiter, ohne Übergang, weil Bewegung nach „Die Fernseher-Ansicht“ nur aus Effekten kommt.

### 5. Oberfläche in `web/src/rounds/towerDefense/`

Gestaltet zuerst für den Pixel-Look nach den Entwürfen in `docs/ui-vorschlaege/tower-defense/`; Kanone, Barriere und Monster als Pixel-Grafiken (das Monster einmal gezeichnet und je Spieler eingefärbt), nur Look-Variablen für Rahmen und Schrift.

| Baustein | Inhalt |
|---|---|
| `summary` | „3:00 Min · Teamfeld · 20 Punkte“ |
| `SettingsFields` | Zahlenfeld „Spieldauer (Sekunden)“, Auswahl „Spielfeld“ (Teamfeld, Feld je Spieler) und Zahlenfeld „Punkte für den Sieg“ |
| `FieldGrid` | Ein Spielfeld als Gitter mit Tor oben und Ziel unten, dem Weg als Punkte in gedämpfter Farbe, Kanonen (Rohr zum Ziel gedreht), Barrieren und Monstern in der Farbe ihres Absenders mit Lebensbalken, mehrere auf einem Platz mit Zahl. Größe `large` mit antippbaren Plätzen und Bauvorschau, `small` nur zum Ansehen. |
| `PhoneView` | Oben Durchbrüche beider Teams und Restzeit. Darunter das Feld, auf das der Spieler baut, als `FieldGrid` `large`, daneben Münzen oder Teamkasse mit „+2 je Sek.“ und das Gegnerfeld klein. Darunter die Knöpfe „Kanone · 30“, „Barriere · 10“ und „Monster · 5“ (das Monster in der eigenen Farbe). Nach Kanone oder Barriere und dem Antippen eines Platzes die Vorschau mit neuem Weg und „Weg +n Plätze“ oder rot „Hier nicht: Weg wäre zu“, dazu „Abbrechen“ und „Bauen“. „Monster“ schickt sofort. Das Teamfeld passt mit 15 Spalten zu je etwa 24 Pixeln auf ein Handy mit 390 Pixeln Breite. Mit „Feld je Spieler“ darunter alle übrigen Felder klein, das Gegnerfeld mit Rahmen. In `finalWhistle` statt der Knöpfe das Ergebnis. |
| `SpectatorView` | In der Mitte Durchbrüche „Rot 3 : 4 Blau“, Zeit und eine kleine Legende. Links die Felder von Rot, rechts die von Blau, jedes als `FieldGrid` `small` mit Name, Münzen und Durchbrüchen; mit Teamfeld je Team ein großes Feld mit den Spielern in ihren Monsterfarben und der Teamkasse. Die Breite eines Feldes ergibt sich aus der Breite der Rundenansicht geteilt durch die Zahl der Felder, mit Container-Einheiten, sodass 12 eigene Felder ohne Scrollen passen. In `finalWhistle` das Ergebnis groß über den eingefrorenen Feldern. |

Am Tisch und online laufen dieselben Bausteine. Das Handy zeigt die anderen Felder immer mit; am Tisch stört das nicht, und online ist es der Blick auf die anderen Felder, den Marc sich wünscht.

### 6. Takt je Sekunde: Speichern und Senden

Der Takt läuft über `wakeUpAt` einmal je Sekunde. Jeder Takt ist für die Plattform eine Änderung des Raums: Sie speichert ihn in Postgres und schickt allen Geräten ihre Sicht. Bei einer Runde von 3 Minuten sind das 180 Speichervorgänge und je Gerät 180 Sichten, dazu die Spielzüge. Das ist für einen Raum am Abend klein genug und braucht keine Änderung an der Plattform. Der Zustand hält deshalb nur, was zum Weiterspielen nötig ist (keine Verläufe), damit gespeicherter Raum und Sicht klein bleiben.

### 7. Tests

| Ebene | Gegenstand | Infrastruktur |
|---|---|---|
| Unit | `Paths` (leeres Feld, Labyrinth, Gleichstand der Richtungen, verschlossener Weg, eingesperrtes Monster), `Tick` mit allen Szenarien aus „Wege der Monster“, „Ablauf eines Takts“ und „Wirkung der Kanone“, `Opponents` für Teamfeld, gleiche und ungleiche Teams und nach dem Entfernen, `Move` mit allen Ablehnungen | keine |
| Unit | `TowerDefenseRoundType`: Ablauf über `handle` mit festen Zeitpunkten (Takte, Abpfiff, Ende), `allows`, `checkInput`, `viewFor`, `wakeUpAt` am Ende der Spielzeit, Punkte bei Sieg und Gleichstand, Speichern und Lesen des Zustands mit Jackson | keine |
| Raum | Eine Runde im Raum mit Anhalten, Entfernen, spätem Beitritt und Neustart | bestehende Raum-Tests der Plattform als Vorbild |
| Oberfläche | `FieldGrid`, `PhoneView` (Bauvorschau mit längerem und verschlossenem Weg, Knöpfe bedienbar oder nicht, andere Felder), `SpectatorView` mit 2 Teamfeldern und 12 eigenen Feldern | Vitest mit Testing Library |
| Browser | Eine kurze Runde (60 Sekunden) mit zwei Handys und einer Zuschaueransicht: Barriere und Kanone bauen, Monster schicken, Durchbruch, Abpfiff, Punkte | Playwright wie `survey-board.spec.ts` |

## Risks / Trade-offs

- [Ein Takt je Sekunde speichert den Raum 180-mal je Runde] → Zustand klein halten; im Browser-Test und bei einem Probespiel mit 12 Spielern die Dauer eines Takts auf dem Server messen. Reicht das nicht, ist das eine eigene Änderung der Plattform (etwa seltener speichern), nicht Teil des Spiels.
- [`SUGGEST` heißt im Vertrag „Vorschlag“, wird hier aber für Spielzüge genutzt] → Der Vertrag lässt dem Rundentyp die Bedeutung offen („etwa“); der Name steht nur im Code. Wünscht Marc eine eigene Aktion, kommt sie als vorgezogene Änderung am Vertrag, und die Turmverteidigung stellt nur `allows` und `checkInput` um.
- [Ungleich große Teams: Das kleinere Team hat weniger Einkommen, mit „Feld je Spieler“ wird ein Feld von mehreren angegriffen] → Wie in den anderen Rundentypen nicht ausgeglichen, dafür einfach erklärt. Ein Ausgleich (etwa mehr Einkommen für das kleinere Team) wäre eine spätere Erweiterung.
- [Ein Labyrinth kann so lang werden, dass kaum ein Monster durchkommt] → Gewollt: Bauen lohnt sich. Weil jeder Platz Münzen kostet und Monster billig sind, bleibt Angreifen lohnend; das Probespiel (Task 2.6) prüft die Werte.
- [Zwei Spieler bauen auf dem Teamfeld fast gleichzeitig, und die Vorschau des zweiten ist veraltet] → Der Server prüft jeden Bau gegen den aktuellen Stand und lehnt mit Meldung ab; die Vorschau ist nur Anzeige.
- [Die festen Werte und die Feldgrößen sind geschätzt und vielleicht schlecht ausbalanciert] → Alle in `TowerDefenseRules`; Task 2.6 ist ein Probespiel, nach dem sie angepasst werden dürfen, mit Anpassung der Szenarien.
- [12 eigene Felder auf dem Hauptbildschirm werden schmal] → Bei 1920 × 1080 bleiben je Feld etwa 130 Pixel, also etwa 18 Pixel je Platz; das reicht für Pixel-Grafiken. Abgesichert durch die Szenario-Prüfung mit 12 Feldern.
- [Monster springen statt zu gleiten] → Bewusst: Bewegung nur aus Effekten. Weiches Gleiten wäre eine spätere Erweiterung.

## Migration Plan

1. Keine Datenbankänderung. Mit der neuen Version steht „Turmverteidigung“ in der Auswahl der Rundentypen.
2. Rückweg: die Vorversion starten. Ein Raum mit einem Eintrag „Turmverteidigung“ in der Playlist lässt sich in der Vorversion nicht wiederherstellen, weil der Rundentyp dort fehlt. Wer zurückgeht, entfernt solche Einträge vorher.
