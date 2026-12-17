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
| Wer ist der „Nachbar“? | Ein fester Spieler des anderen Teams: derjenige an derselben Stelle der Reihenfolge der Runde, bei kleinerem Team wieder von vorn gezählt | FriendsDuel spielt immer Team gegen Team; ein Ring über alle Spieler würde auch Mitspieler des eigenen Teams angreifen. Fest statt frei wählbar hält das Handy einfach: ein Knopf „Einheit schicken“. |
| Wie gewinnt man? | Feste Spieldauer (Standard 3 Minuten); das Team mit mehr Durchbrüchen bekommt die Punkte, bei Gleichstand beide | Ein Zeitlimit passt zum Takt eines Abends. Ohne Lebenspunkte scheidet niemand früh aus und sitzt den Rest der Runde nur herum. |
| Echtzeit auf jedem Handy? Was zeigt die Zuschaueransicht? | Echtzeit, ein Takt je Sekunde auf dem Server. Hauptbildschirm: alle Felder nebeneinander; Handy: eigenes Feld groß mit Knöpfen, andere Felder klein darunter (nach Marcs Kommentar im Issue) | Ein Takt je Sekunde reicht für Felder mit 10 Reihen und hält Speichern und Senden klein (siehe Entscheidung 6). |
| Blocken oder bremsen? | Die Sperre bremst: Eine Einheit bleibt auf ihrem Platz einen Takt länger | Blockieren bräuchte Lebenspunkte der Sperre und Angriffe der Einheiten; Bremsen gibt den Türmen mehr Zeit und bleibt einfach. |
| Welche Aktion für Bauen und Schicken? | `SUGGEST` mit Text und Platznummer aus dem `PhoneView` (Entscheidung 2) | Kein Eingriff in den Vertrag. `ANSWER` würde das Antwortfeld der Plattform einblenden. |

### 1. Rundentyp im Paket `de.friendsduel.round.towerdefense`

| Baustein | Aufgabe |
|---|---|
| `TowerDefenseRoundType` | `id()` `towerDefense`, `name()` „Turmverteidigung“. `offered()` bleibt bei der Vorgabe „ja“. Keine `settingsChoices`. |
| `TowerDefenseSettings` | Record `(seconds, points)` mit den Grenzen der Spec im Konstruktor und deutschen Meldungen („Die Spieldauer muss zwischen 60 und 600 Sekunden liegen.“, „Die Punkte müssen zwischen 1 und 100 liegen.“). |
| `TowerDefenseRules` | Die festen Werte der ersten Fassung als Konstanten an einer Stelle: Größe des Feldes, Spalte des Wegs, Startmünzen, Einkommen, Preise, Schaden, Reichweite, Lebenspunkte, Höchstzahl je Feld. |
| `TowerDefense` | Zustand: Phase, Ende der Spielzeit, Zeitpunkt des nächsten Takts, die Spielfelder in der Reihenfolge Rot dann Blau, die Teams aus `RoundStart`, die entfernten Spieler, die Durchbrüche je Team und die Nummer der nächsten Einheit. |
| `Field` | Record je Spieler: Besitzer, Team, Münzen, Bauten (Platznummer → `TOWER` oder `BARRIER`), Einheiten auf dem Feld, wartende Einheiten für den nächsten Takt, Zahl durchgelassener Einheiten. |
| `Unit` | Record: laufende Nummer, Absender, Team des Absenders, Reihe, Lebenspunkte, ob sie auf ihrer Sperre schon gewartet hat. |
| `TowerDefensePhase` | Versiegelt: `Playing(timeLimit)`, `FinalWhistle(timeLimit, winners)` und `Over` (JSON-Namen `playing`, `finalWhistle`, `over`). |
| `Opponents` | Reine Funktion: aus den Teams ohne Entfernte das Gegnerfeld je Spieler berechnen (Stelle `i` → Stelle `i mod n` im anderen Team). |
| `Tick` | Reine Funktion: aus einem Zustand den Zustand nach einem Takt berechnen, in der Reihenfolge der Spec „Ablauf eines Takts“, und die Durchbrüche dieses Takts nennen. |
| `Move` | Reine Funktion: Text und Platznummer einer Aktion in einen Spielzug (`Build(TOWER|BARRIER, platz)`, `Send`) wandeln oder mit Meldung ablehnen. |
| `TowerDefenseView`, `TowerDefenseEffect` | Sicht und Effekte, siehe Entscheidungen 3 und 4. |

Plätze sind von 0 bis 49 nummeriert, zeilenweise von oben links: Platz = (Reihe − 1) · 5 + (Spalte − 1). Der Weg sind die Plätze mit Spalte 3.

Ablauf in `handle`:

| Ereignis | Phase vorher | Ergebnis |
|---|---|---|
| `PlayerActed` mit `SUGGEST` | `Playing` | Spielzug ausführen: Münzen abziehen, Bau eintragen oder Einheit beim Gegnerfeld als wartend eintragen. Effekt keiner. |
| `WakeUp` | `Playing` | `Tick` ausführen, nächster Takt eine Sekunde später. Für jeden Durchbruch Effekt `breakthrough`. |
| `TimeUp` | `Playing` | Abpfiff: Sieger bestimmen, Phase `FinalWhistle` mit 8 Sekunden ab `at`, Effekt `finalWhistle`. Kein Takt mehr. |
| `TimeUp` | `FinalWhistle` | `Over`. |
| `PlayerLeft` | `Playing` | Spieler als entfernt merken, sein Feld streichen, wartende Einheiten für sein Feld verfallen lassen, Gegnerfelder neu berechnen. |
| `PlayerLeft` | `FinalWhistle` | Spieler als entfernt merken; das Ergebnis bleibt. |
| jedes | `Over` | Keine Änderung. |

Die Spielzeit ist das `TimeLimit` von `Playing`; so zeigt der Rahmen der Plattform Restzeit und Zeitbalken, und die Pause verschiebt das Ende mit. `wakeUpAt` liefert in `Playing` den Zeitpunkt des nächsten Takts, solange er vor dem Ende liegt, sonst nichts; Takte liegen bei `start.at + n Sekunden`. Sind Takt und Ende zugleich fällig, kommt nach dem Vertrag erst `WakeUp`, dann `TimeUp`; der letzte Takt läuft also noch. `pointsOnceOver` liefert in `Over` die Punkte für die Sieger aus `FinalWhistle`, bei Gleichstand für beide Teams.

Ein Gegnerfeld wird nicht im Zustand gespeichert, sondern bei Bedarf aus Teams und Entfernten berechnet; so kann es nach dem Entfernen nicht veralten.

### 2. Spielzüge über `SUGGEST` aus dem `PhoneView`

Bauen und Schicken kommen als `actInRound` mit `SUGGEST`: `text` ist `tower`, `barrier` oder `unit`, `choice` die Platznummer beim Bauen, beim Schicken leer. `allows(SUGGEST)` gilt nur in `Playing` für Spieler aus `teams`, die nicht entfernt sind. Andere Aktionen erlaubt die Turmverteidigung nicht; deshalb zeigt die Plattform weder Buzzer noch Antwortfeld.

`checkInput` gibt den Spielzug an `Move` und prüft ihn gegen den Zustand, in dieser Reihenfolge, mit den Meldungen der Spec: unbekannter Text („Diesen Spielzug gibt es nicht.“), Platz außerhalb 0 bis 49 („Diesen Platz gibt es nicht.“), Platz belegt, Turm auf dem Weg, Sperre neben dem Weg, kein Gegnerfeld, Gegnerfeld voll, zu wenig Münzen. `handle` führt danach nur noch geprüfte Züge aus. Weil die Plattform Aktionen eines Raums nacheinander abarbeitet, kann zwischen Prüfung und Ausführung kein Takt die Münzen ändern.

Der `PhoneView` zeigt eine Ablehnung (`problem`) unter seinen Knöpfen. Da `SUGGEST` in `Playing` immer erlaubt ist, bekommt er jede Ablehnung seines letzten Zugs.

Die Plattform zählt jeden Spieler, dem `SUGGEST` erlaubt ist, als „am Zug“; in `Playing` sind das alle, `everyoneAtTurn` ist wahr, und der Fuß zeigt wie bei gleichzeitigen Runden die Restzeit.

### 3. Sichten

Es gibt nichts Verdecktes. `viewFor` baut für alle Empfänger dieselbe `TowerDefenseView`, ergänzt nur um den eigenen Spitznamen bei `Viewer.Player`, damit das Handy sein Feld findet:

| Feld | Inhalt |
|---|---|
| `phase` | `playing`, `finalWhistle` |
| `fields` | je Spielfeld: Besitzer, Team, Münzen, Gegnerfeld (Spitzname oder leer), Bauten mit Platz und Art, Einheiten mit Nummer, Absender, Reihe und Lebenspunkten, Zahl wartender Einheiten, Zahl durchgelassener; Team Rot zuerst, je Team in der Reihenfolge der Runde |
| `breakthroughs` | Durchbrüche je Team |
| `winners` | erst in `finalWhistle`: Sieger-Teams |
| `me` | eigener Spitzname, nur für `Viewer.Player` |
| `rules` | Preise, Einkommen, Reichweite und Lebenspunkte aus `TowerDefenseRules`, damit die Oberfläche Knöpfe beschriftet und sperrt, ohne die Werte doppelt zu führen |

Größe: höchstens 12 Felder mit je höchstens 40 Bauten und 30 Einheiten; typischerweise wenige Kilobyte je Sicht.

### 4. Effekte und Figuren

| Effekt | Inhalt | Wer |
|---|---|---|
| `breakthrough` | Besitzer des Feldes, Absender der Einheit | alle |
| `finalWhistle` | Sieger-Teams, Durchbrüche je Team | alle |

Die Oberfläche lässt beim Effekt `breakthrough` den unteren Rand des betroffenen Feldes kurz aufblitzen und den Zähler der Durchbrüche aufspringen, beim Effekt `finalWhistle` das Ergebnis aufspringen. `avatarCues` erschreckt bei `breakthrough` die Figur des Feldbesitzers (`shocked`) und macht bei `finalWhistle` die Figuren eines Teams ohne Sieg traurig. Die Sicht ist ohne Effekte vollständig. Einheiten springen je Takt einen Platz weiter, ohne Übergang, weil Bewegung nach „Die Fernseher-Ansicht“ nur aus Effekten kommt.

### 5. Oberfläche in `web/src/rounds/towerDefense/`

| Baustein | Inhalt |
|---|---|
| `summary` | „3:00 Min · 20 Punkte“ |
| `SettingsFields` | Zahlenfelder „Spieldauer (Sekunden)“ und „Punkte für den Sieg“ |
| `FieldGrid` | Ein Spielfeld als Gitter 5 × 10: Weg hervorgehoben, Türme und Sperren als Zeichen, Einheiten als Punkte in der Teamfarbe des Absenders mit Lebensbalken, mehrere auf einem Platz mit Zahl. Größe `large` mit antippbaren Plätzen, `small` nur zum Ansehen. Nur Look-Variablen. |
| `PhoneView` | Oben Münzen mit „+2/s“, Durchbrüche beider Teams und „Gegner: Carla“. Darunter das eigene Feld als `FieldGrid` `large`; ein angetippter freier Platz wird markiert. Darunter die Knöpfe „Turm · 30“, „Sperre · 10“ (bedienbar, wenn der markierte Platz passt und die Münzen reichen) und „Einheit · 5 → Carla“ (bedienbar, wenn es ein Gegnerfeld gibt, es nicht voll ist und die Münzen reichen). Darunter „Andere Felder“: alle übrigen Felder als `FieldGrid` `small` in einer Reihe, das eigene Gegnerfeld mit Rahmen. In `finalWhistle` statt der Knöpfe das Ergebnis. Nach dem Bauen bleibt der Platz nicht markiert. |
| `SpectatorView` | Oben Durchbrüche „Rot 7 : 4 Blau“. Darunter alle Felder nebeneinander, Team Rot links, Team Blau rechts, jedes als `FieldGrid` `small` mit Spitzname, Münzen und Pfeil „→ Gegner“ darüber. Die Breite eines Feldes ergibt sich aus der Breite der Rundenansicht geteilt durch die Zahl der Felder, mit Container-Einheiten, sodass 12 Felder ohne Scrollen passen. In `finalWhistle` das Ergebnis groß über den eingefrorenen Feldern. |

Am Tisch und online laufen dieselben Bausteine. Das Handy zeigt die anderen Felder immer mit; am Tisch stört das nicht, und online ist es der Blick auf die anderen Felder, den Marc sich wünscht.

### 6. Takt je Sekunde: Speichern und Senden

Der Takt läuft über `wakeUpAt` einmal je Sekunde. Jeder Takt ist für die Plattform eine Änderung des Raums: Sie speichert ihn in Postgres und schickt allen Geräten ihre Sicht. Bei einer Runde von 3 Minuten sind das 180 Speichervorgänge und je Gerät 180 Sichten, dazu die Spielzüge. Das ist für einen Raum am Abend klein genug und braucht keine Änderung an der Plattform. Der Zustand hält deshalb nur, was zum Weiterspielen nötig ist (keine Verläufe), damit gespeicherter Raum und Sicht klein bleiben.

### 7. Tests

| Ebene | Gegenstand | Infrastruktur |
|---|---|---|
| Unit | `Tick` mit allen Szenarien aus „Ablauf eines Takts“, „Wirkung des Turms“ und „Wirkung der Sperre“, `Opponents` für gleiche und ungleiche Teams und nach dem Entfernen, `Move` mit allen Ablehnungen | keine |
| Unit | `TowerDefenseRoundType`: Ablauf über `handle` mit festen Zeitpunkten (Takte, Abpfiff, Ende), `allows`, `checkInput`, `viewFor`, `wakeUpAt` am Ende der Spielzeit, Punkte bei Sieg und Gleichstand, Speichern und Lesen des Zustands mit Jackson | keine |
| Raum | Eine Runde im Raum mit Anhalten, Entfernen, spätem Beitritt und Neustart | bestehende Raum-Tests der Plattform als Vorbild |
| Oberfläche | `FieldGrid`, `PhoneView` (Platz markieren, Knöpfe bedienbar oder nicht, andere Felder), `SpectatorView` mit 2 und 12 Feldern | Vitest mit Testing Library |
| Browser | Eine kurze Runde (60 Sekunden) mit zwei Handys und einer Zuschaueransicht: Turm bauen, Einheit schicken, Durchbruch, Abpfiff, Punkte | Playwright wie `survey-board.spec.ts` |

## Risks / Trade-offs

- [Ein Takt je Sekunde speichert den Raum 180-mal je Runde] → Zustand klein halten; im Browser-Test und bei einem Probespiel mit 12 Spielern die Dauer eines Takts auf dem Server messen. Reicht das nicht, ist das eine eigene Änderung der Plattform (etwa seltener speichern), nicht Teil des Spiels.
- [`SUGGEST` heißt im Vertrag „Vorschlag“, wird hier aber für Spielzüge genutzt] → Der Vertrag lässt dem Rundentyp die Bedeutung offen („etwa“); der Name steht nur im Code. Wünscht Marc eine eigene Aktion, kommt sie als vorgezogene Änderung am Vertrag, und die Turmverteidigung stellt nur `allows` und `checkInput` um.
- [Ungleich große Teams: Ein Feld des kleineren Teams wird von mehreren Spielern angegriffen] → Wie in den anderen Rundentypen nicht ausgeglichen, dafür einfach erklärt. In der Spec festgehalten; ein Ausgleich (etwa mehr Einkommen für das kleinere Team) wäre eine spätere Erweiterung.
- [Die festen Werte sind geschätzt und vielleicht schlecht ausbalanciert] → Alle in `TowerDefenseRules`; Task 2.6 ist ein Probespiel, nach dem sie angepasst werden dürfen, mit Anpassung der Szenarien.
- [12 Felder auf dem Hauptbildschirm werden schmal] → Felder mit 5 Spalten sind schmal genug; bei 1920 × 1080 bleiben je Feld etwa 75 Pixel Breite. Abgesichert durch die Szenario-Prüfung mit 12 Feldern.
- [Einheiten springen statt zu gleiten] → Bewusst: Bewegung nur aus Effekten. Weiches Gleiten wäre eine spätere Erweiterung.

## Migration Plan

1. Keine Datenbankänderung. Mit der neuen Version steht „Turmverteidigung“ in der Auswahl der Rundentypen.
2. Rückweg: die Vorversion starten. Ein Raum mit einem Eintrag „Turmverteidigung“ in der Playlist lässt sich in der Vorversion nicht wiederherstellen, weil der Rundentyp dort fehlt. Wer zurückgeht, entfernt solche Einträge vorher.
