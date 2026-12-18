# Design

## Umsetzung (18.12.2026)

Die Anforderungen gelten unverändert; in Einzelheiten weicht die Umsetzung ab:

- **Vorspann als Pause:** Der Vorspann vor einer Runde (Glücksrad und Enthüllung) ist eine Pause mit dem Grund `LEAD` an der schon begonnenen Runde, wie der rote Teppich (`INTRO`), statt einer Runde, die noch nicht feststeht. Die Zeitlimits der Runde beginnen erst nach dem Vorspann. Der Raum-Admin kann mit „Überspringen“ (Fortsetzen) sofort beginnen. Ein Neustart des Servers während des Vorspanns führt zur angehaltenen Runde (`RESTART`), die der Raum-Admin fortsetzt.
- **Editor im Einstellungsmenü:** Der Editor ist der Abschnitt Playlist selbst. Bei geöffnetem Abschnitt wird das Menü bis `max-w-6xl` breit; Abend und Bibliothek stehen am großen Bildschirm nebeneinander, der Abend bleibt beim Blättern stehen. Auf dem Handy stehen sie untereinander, ohne Umschalter. Es gibt keine eigene Vollbild-Ansicht.
- **Verdeckte Runden:** Eine verdeckte Runde geht mit dem Rundentyp `hidden` und leerem Inhalt an Mitspieler und Zuschaueransicht. `RoundTallyView` und das Ereignis `RoundStarted` sind nicht erweitert.
- **Komponenten:** `EveningLead` (Rad und Enthüllung als Ebene über jeder Seite), `Wheel`, `wheelMotion`, `NextUp` (Rundenpause), `PlaylistSection` mit `EveningSettings`, `EveningLineUp` und `GameLibrary`.
- **Tests:** `EveningPlanTest`, `EveningPlanProjectionTest` (Server), `wheel.test.tsx`, `PlaylistSection.test.tsx` (Web), `e2e/evening-plan.spec.ts` (Ziehen am Desktop, Überraschungsabend mit Glücksrad auf zwei Handys und Fernseher, empfangene Nachrichten ohne Rundentyp).

## Context

Siehe proposal.md – Why und die Spec-Deltas `room-settings` und `match-flow` für das verlangte Verhalten. Ausgangslage im Code:

- **Raum und Abend:** `Room` (in `de.friendsduel.room`) führt `playlist` als `List<PlaylistEntry(roundType, settings, multiplier)>` und ändert sie über `withPlaylistEntryAddedBy`, `…RemovedBy`, `…MovedBy`, `…SettingsSetBy` und den Multiplikator, alle über `withPlaylistEdited`, das außerhalb der Lobby ablehnt. `Match` führt `roundIndex`, `round`, `seed`, `ready`, `pauses`, `tallies` und `corrections`; `Room.phase()` leitet `LOBBY`, `ROUND`, `ROUND_BREAK` und `RESULT` daraus ab. Überall gilt heute „Runde n = `playlist.get(n)`“: in `Room.withRoundEvent`, `Room.upcomingEntry`, `Room.withNextRound`, `RoomProjection.roundView`, `roundTallyView`, `upcomingRoundView` und `TransitionEffects`.
- **Sichten:** `RoomProjection.view` baut eine `RoomView` mit `playlist` als Liste von `PlaylistEntryView` und `roundTypes` als `RoundTypeView` (mit #41 zusätzlich `notOfferedReason`). Die Playlist ist heute für alle Empfänger gleich; nur die Runde selbst wird je Empfänger gebaut.
- **Zeit:** `Pauses.shifted` verschiebt Zeitpunkte um die Dauer des Anhaltens. `RoomSocketHandler` plant Zeitlimits und Weckzeitpunkte der Runde und die Übergabe der Rolle Raum-Admin über `RoomTimer`, auch für wiederhergestellte Räume (`scheduleDeadlinesOfRestoredRooms`). `RoomView.serverTime` gleicht Geräteuhren aus.
- **Oberfläche:** Das Einstellungsmenü (`web/src/components/settings/RoomSettingsMenu.tsx`) hat die Abschnitte `RoomSection`, `PlaylistSection`, `GamesSection`, `PlayersSection`, `PointsSection`. Die Rundentypen hängen sich über `ROUND_TYPE_BLOCKS` mit `summary` und `SettingsFields` ein. Show-Momente laufen über `connection/showMoments.ts` (etwa `RoundStartBand`). Die Web-App nutzt React 19, Tailwind und `radix-ui`; eine Bibliothek für Ziehen und Ablegen gibt es nicht.
- **Spielmodi:** `docs/spielmodi.md` (#6): Die Zuschaueransicht ist der Hauptbildschirm am Tisch; online trägt jedes Gerät alles selbst.
- **Parallel:** PR #41 (#40) zeigt im Abschnitt Playlist nicht angebotene Rundentypen mit Grund (`RoundType.notOfferedReason()`, `RoundTypeView.notOfferedReason`) und ändert die Anforderung „Auswahl der Rundentypen folgt den Einstellungen sofort“. #10 bringt Cover und Kurzbeschreibung je Rundentyp, #5 eine Spielübersicht auf der Startseite.

## Goals / Non-Goals

**Goals:**

- Ein Editor, in dem der Raum-Admin den ganzen Abend an einem Ort plant, am großen Bildschirm mit Ziehen und Ablegen und auf dem Handy mit Tippen und Knöpfen.
- Glücksrad und Überraschung als Einstellungen des Abends, die der Server führt: Ergebnis aus dem Zufall des Abends, Verdecktes je Empfänger, Zeit des Rads über Pausen und Neustarts hinweg.
- Ohne Einstellung bleibt alles wie heute, auch für gespeicherte Räume und laufende Abende.
- Der Vertrag für Rundentypen bleibt unverändert.

**Non-Goals:**

- Keine gespeicherten Playlists im Konto (Folge-Issue).
- Kein „einmal mischen ohne Rad“, kein gewichtetes Rad, keine anderen Regeln, wer dreht.
- Keine neue Bibliothek für Ziehen und Ablegen.
- Keine eigenen Cover oder Beschreibungen; die liefert #10.

## Decisions

### 1. Einstellungen des Abends am Raum

`Room` bekommt zwei Felder mit Enums in `de.friendsduel.room`:

| Feld | Werte | Vorgabe |
|---|---|---|
| `order` (`EveningOrder`) | `FIXED` („Feste Reihenfolge“), `WHEEL` („Glücksrad“) | `FIXED` |
| `preview` (`EveningPreview`) | `SHOWN` („Zeigen“), `SURPRISE` („Überraschung“) | `SHOWN` |

Fehlt ein Feld in einem gespeicherten Raum (`null` nach dem Lesen mit Jackson), setzt der kompakte Konstruktor die Vorgabe, wie es `Match` für `tallies` und `corrections` tut. Neue Client-Nachrichten `SetEveningOrder(order)` und `SetEveningPreview(preview)`; `Room.withEveningOrderSetBy` und `withEveningPreviewSetBy` prüfen Raum-Admin und Lobby wie `withPlaylistEdited` und lehnen mit deutscher Meldung ab („Während des Abends lässt sich der Ablauf nicht ändern.“). Ein unbekannter Wert scheitert schon beim Lesen der Nachricht und wird als `Rejected` beantwortet. `RoomView` bekommt `order` und `preview` für alle Empfänger.

`AddPlaylistEntry` bekommt ein optionales Feld `position`. Fehlt es, wird angefügt wie heute; sonst wird an dieser Stelle eingefügt, und eine Stelle außerhalb von 0 bis Länge lehnt `Room` ab wie eine unbekannte Stelle beim Entfernen. Mehr braucht das Ziehen aus der Bibliothek auf dem Server nicht; Umsortieren nutzt das bestehende `MovePlaylistEntry`.

### 2. Reihenfolge des Abends als Liste von Stellen im Match

`Match` bekommt `order`: die Stellen der Playlist in der Reihenfolge, in der sie gespielt werden. `Match.start` legt sie einmal fest:

| Reihenfolge | `order` |
|---|---|
| `FIXED` | 0, 1, …, n−1 |
| `WHEEL` | eine zufällige Permutation von 0 bis n−1, gemischt mit einem `Random` aus dem `seed` des Abends |

Eine gleichverteilte Permutation entspricht genau einem Rad, bei dem jedes verbliebene Feld gleich wahrscheinlich ist und das gelandete Feld das Rad verlässt. So steht das Ergebnis jedes Drehens fest, bevor irgendein Rad sich dreht, ist aus dem Zufall des Abends reproduzierbar (gleicher `seed`, gleiche Reihenfolge), und kein Gerät kann es beeinflussen, weil der Server es nie aus einer Nachricht übernimmt. Ein Match aus einem älteren gespeicherten Raum ohne `order` bekommt beim Lesen 0 bis n−1.

`roundIndex` zählt weiter die gespielten Runden („Runde 3 von 5“). Wo heute `playlist.get(roundIndex)` steht, steht künftig `playlist.get(match.positionOf(roundIndex))`: in `Room` (`withRoundEvent`, `upcomingEntry`, `withNextRound`, Start) und in `RoomProjection` (`roundView`, `roundTallyView`, `upcomingRoundView`). Ein Helfer `Room.entryOfRound(int)` bündelt das, damit keine Stelle die alte Annahme behält. `order` verlässt den Server nie; Sichten nennen nur bereits begonnene Stellen.

### 3. Vorspann vor einer Runde

Glücksrad und Enthüllung sind ein server-geführter Schritt zwischen Rundenpause (bzw. Start) und Runde. `Match` bekommt dafür `@Nullable Lead lead`:

| Feld | Bedeutung |
|---|---|
| `roundIndex` | die Runde, die nach dem Vorspann beginnt |
| `spinsFrom` | Beginn des Vorspanns und damit des Drehens |
| `fields` | beim Glücksrad die Stellen der noch nicht begonnenen Einträge in Playlist-Reihenfolge, sonst leer |
| `landsAt` | Zeitpunkt, zu dem das Rad stehen bleibt (Beginn + 5 s); ohne Drehen gleich dem Beginn |
| `startsAt` | Zeitpunkt, zu dem die Runde beginnt (`landsAt` + 3 s) |

Wann ein Vorspann läuft:

| Reihenfolge / Vorschau | Rad dreht | Enthüllung | Vorspann |
|---|---|---|---|
| Feste Reihenfolge / Zeigen | – | – | keiner, Runde beginnt sofort (wie heute) |
| Feste Reihenfolge / Überraschung | – | 3 s | ja |
| Glücksrad / Zeigen oder Überraschung, mehr als ein Eintrag übrig | 5 s | 3 s nach dem Stehenbleiben | ja |
| Glücksrad, nur ein Eintrag übrig | – | 3 s | ja |

Ablauf:

| Ereignis | Zustand vorher | Ergebnis |
|---|---|---|
| Start | Lobby, Vorspann nötig | `Match` ohne Runde (`round` ist `null`, `roundIndex` −1) mit `lead` für Runde 0 ab `now` |
| alle bereit oder Raum-Admin startet bzw. „Rad drehen“ (`StartNextRound`) | Rundenpause, Vorspann nötig | `lead` für die nächste Runde ab `now`; `ready` bleibt, bis die Runde beginnt |
| `StartNextRound`, Bereitschaft | Vorspann läuft | keine Änderung |
| Zeitpunkt `startsAt` (verschoben um Pausen) erreicht | Vorspann läuft | Runde beginnt wie bisher über `match.withNextRound`, `lead` wird `null` |
| Anhalten / Fortsetzen | Vorspann läuft | wie in der Rundenpause; `landsAt` und `startsAt` werden über `Pauses.shifted` verschoben |

`Room.phase()` meldet während des Vorspanns `ROUND_BREAK`, auch vor der ersten Runde. Damit gelten Anhalten, automatisches Anhalten bei fehlendem Team, Korrektur der Punkte, Spielerverwaltung und das Einstellungsmenü ohne neue Regeln. Weil `round` vor der ersten Runde fehlt, wird `Match.round` dort `@Nullable`, `Match.isOver()` ist dann wahr, und `MatchView.round` wird ebenfalls nullable; die Oberfläche zeigt in diesem Fall keine letzte Runde, sondern nur das Rad oder die Enthüllung.

Die Zeitpunkte `landsAt` (neue Sicht an alle, damit verdeckte Felder aufgedeckt werden) und `startsAt` werden wie die Übergabe der Rolle Raum-Admin geplant: `RoomSocketHandler` plant nach jeder Änderung `withLeadLandedIfDue(now)` bzw. `withLeadFinishedIfDue(now)`, wenn sich der Zeitpunkt geändert hat, und `scheduleDeadlinesOfRestoredRooms` plant ihn nach einem Neustart. Fortsetzen nach dem Anhalten plant ihn neu. Weil `lead` im gespeicherten `Match` steht, beginnt nach einem Neustart die Runde des Eintrags, auf dem das Rad landet.

### 4. Sichten je Empfänger und Verdecktes

`RoomProjection` baut die Playlist künftig je Empfänger. `PlaylistEntryView` bekommt `hidden` und wird für verdeckte Einträge ohne `roundType` und `settings` gebaut:

| Empfänger | Vorschau „Zeigen“ | Vorschau „Überraschung“ |
|---|---|---|
| Raum-Admin | alle offen | alle offen |
| andere Spieler, Zuschaueransicht | alle offen | begonnene Einträge offen, alle anderen `hidden` mit Multiplikator |

„Begonnen“ sind die Stellen `order[0..roundIndex]` des laufenden Abends; in der Lobby ist nichts begonnen. Der Raum-Admin wird bei jeder Sicht aus dem Raum bestimmt, sodass ein Wechsel der Rolle mit der nächsten Sicht wirkt, die der Server ohnehin nach der Übergabe an alle schickt.

Weitere Felder:

| Feld | Inhalt | Wer |
|---|---|---|
| `MatchView.upcoming` | bei „Feste Reihenfolge“ wie heute; bei „Überraschung“ für Nicht-Admins nur Nummer, Anzahl und Multiplikator; beim Glücksrad `null`, weil die nächste Runde vor dem Drehen niemand kennt, auch der Raum-Admin nicht | je Empfänger |
| `MatchView.wheel` | beim Glücksrad in Rundenpause und Vorspann: die Felder als Liste aus Stelle, Multiplikator und, wenn für diesen Empfänger offen, Rundentyp, in Playlist-Reihenfolge | alle, Rundentyp je Empfänger |
| `MatchView.lead` | während des Vorspanns: `spinsFrom`, `landsAt`, `startsAt` als Serverzeit und die Stelle des gelandeten Felds bzw. des enthüllten Eintrags; beim Glücksrad erst, sobald das Rad sich dreht | alle |
| `RoundStarted` / Effekt `RoundStarted` | zusätzlich `roundType` und `multiplier` der beginnenden Runde, für den Moment „Nächstes Spiel“ | alle |
| `RoundTallyView` | zusätzlich `roundType` der gespielten Runde, damit Punkte-Übersicht und Ergebnis den Namen zeigen, ohne die Playlist zu lesen | alle |

Das gelandete Feld geht mit dem Beginn des Drehens an alle Geräte, denn sie brauchen es, um das Rad dorthin laufen zu lassen. Vor dem Drehen erreicht es kein Gerät, und die übrige `order` erreicht nie ein Gerät. Bei „Überraschung“ erhalten Nicht-Admins mit dem Beginn des Drehens nur die Stelle des gelandeten Felds; dessen Rundentyp nennt die Sicht allen erst ab `landsAt`, die übrigen Felder bleiben verdeckt. Damit die Sicht zu `landsAt` neu an alle geht, plant `RoomSocketHandler` auch diesen Zeitpunkt (Entscheidung 3).

### 5. Glücksrad in der Oberfläche

| Baustein | Inhalt |
|---|---|
| `web/src/components/wheel/Wheel.tsx` | SVG-Rad mit einem Feld je Eintrag aus `wheel` in fester Anordnung (Playlist-Reihenfolge), offen mit Name und Cover, verdeckt mit „?“; Multiplikator über 1 als Marke. Die Drehung berechnet die Oberfläche allein aus den Feldern, dem gelandeten Feld aus `lead`, `spinsFrom` und `landsAt` mit der Serverzeit: feste Zahl ganzer Umdrehungen, Auslaufkurve, Ende in der Mitte des gelandeten Felds. Gleiche Eingaben ergeben auf allen Geräten dieselbe Drehung zur selben Zeit; ein neu geladenes Gerät setzt mitten in der Kurve ein. Bei `prefers-reduced-motion` springt das Rad am Ende direkt auf das Feld. |
| `NextGameReveal` | Show-Moment „Nächstes Spiel“ mit Cover, Name, Kurzbeschreibung und Multiplikator; bei „Feste Reihenfolge“/„Überraschung“ von `lead.startsAt − 3 s` bis `startsAt`, beim Glücksrad nach `landsAt`. |
| `RoundBreakPage` | zeigt in der Rundenpause bei „Glücksrad“ das Rad mit den möglichen Einträgen statt „Als Nächstes“, bei „Überraschung“ die verdeckte Karte; der Knopf des Raum-Admins heißt beim Glücksrad „Rad drehen“. Während des Vorspanns Rad bzw. Enthüllung. |
| `SpectatorStage` | dasselbe groß in der Mitte zwischen den Podesten, nach „Die Fernseher-Ansicht“, auf 1920 × 1080 ohne Scrollen. |

Ton: Ein Effekt zu Beginn des Drehens und beim Stehenbleiben nutzt die bestehenden Show-Momente; die Zuschaueransicht spielt dazu einen Ton wie bei anderen Momenten.

### 6. Editor in der Oberfläche

Der Abschnitt Spiele (`GamesSection`) entfällt; das Menü hat die Abschnitte Raum, Playlist, Spieler und Punkte. Der Abschnitt Playlist zeigt den Abend in Kurzform und öffnet den Editor.

| Baustein (`web/src/components/settings/playlistEditor/`) | Aufgabe |
|---|---|
| `PlaylistEditor` | Vollbild-Ansicht über `radix-ui` Dialog (Fokusfalle, Escape, Rücksprung ins Menü). Oben `EveningSettings`, darunter `GameLibrary` und `EveningLineUp` nebeneinander ab `md`, darunter als Umschalter „Bibliothek“ / „Der Abend“. Schließt sich, wenn der Betrachter nicht mehr Raum-Admin ist. Außerhalb der Lobby nur Anzeige mit Hinweis. |
| `EveningSettings` | Zwei Umschalter Reihenfolge und Vorschau mit kurzer Erklärung je Wert. |
| `GameLibrary` | Karte je Rundentyp aus `room.roundTypes`, für den `ROUND_TYPE_BLOCKS` einen Baustein hat: Cover, Name, Kurzbeschreibung aus #10, sonst Platzhalter; „Hinzufügen“ bei angebotenen, „Gerade nicht verfügbar“ mit `notOfferedReason` (#41) bei den übrigen. |
| `EveningLineUp` | Einträge mit Name, `summary`, Multiplikator, Knöpfen „Nach oben“, „Nach unten“, „Entfernen“ und „Einstellen“; leere Fläche mit Hinweis. |
| `EntryEditor` | Aufklappbereich am Eintrag mit `SettingsFields` des Rundentyps, Multiplikator 1–5 und Meldung bei Ablehnung; ersetzt die Formulare aus `GamesSection`. |
| `GameCard` | Karte eines Spiels; dieselbe Karte soll die Startseite aus #5 nutzen. Wer zuerst landet, legt sie an, der andere übernimmt sie. |

**Ziehen und Ablegen mit den Drag-and-Drop-Ereignissen des Browsers**, ohne neue Bibliothek: Karten der Bibliothek und Einträge sind `draggable`; der Abend wertet `dragover` aus, zeigt eine Einfügelinie und schickt beim `drop` `AddPlaylistEntry` mit `position` bzw. `MovePlaylistEntry`. Die Ereignisse des Browsers funktionieren mit Maus und Trackpad, nicht verlässlich auf Touch-Geräten; dort und für die Tastatur tragen die Knöpfe alles. Deshalb braucht es keine Bibliothek wie `@dnd-kit`, und die Bedienung ohne Ziehen ist kein Sonderweg, sondern immer da.

Die Lobby (`components/Playlist.tsx`) zeigt verdeckte Einträge als Karten mit „?“ und Multiplikator und dem Raum-Admin zusätzlich den Hinweis, dass die anderen nur verdeckte Karten sehen. `docs/rundentypen.md` nennt den Editor statt des Abschnitts Spiele als Ort des Formulars.

### 7. Offene Fragen aus dem Issue

| Frage | Entscheidung | Grund |
|---|---|---|
| Wer dreht das Rad? | Wo heute die nächste Runde beginnt: alle verbundenen Spieler bereit oder der Raum-Admin wählt „Rad drehen“; vor dem ersten Spiel von selbst mit dem Start. | Keine neue Regel für den Ablauf; der Raum-Admin bleibt Herr des Tempos. „Das Team, das hinten liegt“ oder „abwechselnd“ brächte Zuständigkeiten, die niemand außer dem Rad betreffen. |
| Ist das Rad gewichtet? | Nein, jedes Feld ist gleich wahrscheinlich; ein doppelter Eintrag hat zwei Felder. | Der Multiplikator regelt schon, wie viel ein Spiel zählt; ein gewichtetes Rad würde ihn doppelt wirken lassen. |
| Verbirgt „Überraschung“ auch Einstellungen und Multiplikator? | Rundentyp und Einstellungen bleiben verdeckt, der Multiplikator ist auf der verdeckten Karte sichtbar. | Einstellungen verraten das Spiel; der Multiplikator verrät es nicht, macht neugierig („die nächste Karte zählt dreifach“) und hält „Multiplikator ist angekündigt“ aufrecht. |
| Playlists im Konto speichern? | Nicht in dieser Änderung, eigenes Folge-Issue. | Braucht Speicherung im Konto, Laden in einen Raum und Umgang mit inzwischen abgeschalteten Spielen; das ist ein eigenes Thema, und die Kriterien „Done when“ von #9 verlangen es nicht. |
| „Zufällig ohne Rad“? | Nein. | Das Glücksrad deckt den Zufall ab; feste Reihenfolge mit Überraschung deckt „ich will nicht wissen, was kommt“ ab. |

Weitere Entscheidungen dieser Änderung: Der Editor ist eine Vollbild-Ansicht aus dem Abschnitt Playlist, der Abschnitt Spiele entfällt (Entscheidung 6); Ziehen und Ablegen ohne neue Bibliothek (Entscheidung 6); „Zeigen“ zeigt die Abfolge in der Lobby, einen eigenen Moment zu Beginn des Abends gibt es nicht; der Raum-Admin sieht bei „Überraschung“ alles, die Reihenfolge des Glücksrads aber auch er nicht vorher (Entscheidung 4); das Rad dreht 5 Sekunden, die Enthüllung dauert 3 Sekunden, mit nur einem übrigen Eintrag dreht kein Rad (Entscheidung 3).

### 8. Tests

| Ebene | Gegenstand | Infrastruktur |
|---|---|---|
| Unit | `Room`: Einstellungen des Abends (Admin, Lobby, Vorgaben beim Lesen alter Räume), Einfügen an einer Stelle | keine |
| Unit | `Match`: `order` für beide Reihenfolgen, gleicher `seed` gleiche Reihenfolge, Gleichverteilung über viele `seed`s (Häufigkeit je Eintrag an erster Stelle in einem Toleranzband), Vorspann-Ablauf aus der Tabelle in Entscheidung 3 mit festen Zeitpunkten, Pausen | `ArtificialTime` |
| Unit | `RoomProjection`: Playlist, `upcoming`, `lead` und Tallies je Empfänger für beide Vorschauen; nichts Verdecktes und keine künftige Stelle für Nicht-Admins und Zuschaueransicht | keine |
| Raum | Abend mit Glücksrad und Überraschung über `RoomSocketHandler`: Start, Drehen durch Raum-Admin und Bereitschaft, Anhalten während des Drehens, Übergabe der Rolle, Neustart während des Vorspanns | bestehende Raum-Tests als Vorbild |
| Oberfläche | `PlaylistEditor`, `GameLibrary`, `EveningLineUp`, `EntryEditor`, `EveningSettings`, `Wheel` (Endstellung aus Eingaben, Einsetzen mitten in der Drehung), `NextGameReveal`, Lobby mit verdeckten Karten | Vitest mit Testing Library |
| Browser | Abend am Desktop per Ziehen planen; am Handy-Viewport per Tippen und Knöpfen; Abend mit Glücksrad und Überraschung mit zwei Handys und Zuschaueransicht, dabei die empfangenen Nachrichten eines Mitspielers auf verdeckte Rundentypen prüfen | Playwright |

## Risks / Trade-offs

- [Die feste Permutation beim Start statt eines Zugs je Drehung] → Beides ist gleichverteilt; die Permutation macht Ergebnis und Reproduzierbarkeit einfach. Sie bleibt auf dem Server, und Sichten nennen nur begonnene Stellen, sodass sie nicht durchsickert.
- [Eine alte Stelle im Code nimmt weiter `playlist.get(roundIndex)` an] → `Room.entryOfRound` als einziger Weg, und ein Raum-Test spielt einen ganzen Abend mit Glücksrad, bei dem die Reihenfolge nicht 0, 1, 2 ist, und prüft Runden, Multiplikatoren und Punkte-Übersicht.
- [Verdecktes sickert über eine andere Nachricht durch, etwa Effekte, Tallies oder die Kurzbeschreibung] → Die Sicht je Empfänger ist der einzige Weg für Playlist-Daten; der Browser-Test prüft alle empfangenen Nachrichten eines Mitspielers.
- [Ziehen und Ablegen des Browsers ist auf Touch-Geräten unzuverlässig] → Auf dem Handy gibt es Tippen und Knöpfe; Ziehen ist dort nicht verlangt.
- [Das Rad läuft auf langsamen Geräten ruckelig oder nicht synchron] → Die Stellung wird in jedem Bild aus Serverzeit und Kurve berechnet statt aufaddiert; ein Gerät, das hängt, landet trotzdem zur richtigen Zeit auf dem richtigen Feld.
- [PR #41 ändert parallel den Abschnitt Playlist] → Diese Änderung ändert die Anforderung „Auswahl der Rundentypen folgt den Einstellungen sofort“ nicht und übernimmt `notOfferedReason` aus #41 in die Bibliothek. Wird #41 zuerst gemergt, ersetzt der Editor die Liste „Gerade nicht verfügbar“ des Abschnitts Playlist durch die Bibliothek, mit denselben Gründen; die bestehenden Tests aus #41 wandern zu `GameLibrary`.
- [#10 ist noch nicht da] → Karten und Enthüllung zeigen dann Name und Platzhalter; sobald #10 Cover und Kurzbeschreibung liefert, erscheinen sie ohne weitere Änderung am Editor.
- [Ein Raum-Admin sieht bei „Überraschung“ alle Spiele und spielt mit] → Gewollt: Er hat den Abend gebaut. Die Reihenfolge des Glücksrads kennt aber auch er nicht vorher.

## Migration Plan

1. Gespeicherte Räume ohne `order` und `preview` lesen sich mit „Feste Reihenfolge“ und „Zeigen“; ein gespeicherter laufender Abend ohne `order` im Match spielt 0 bis n−1 weiter. Eine Datenbankmigration ist nicht nötig, weil Räume als JSON gespeichert werden.
2. Ältere Web-Apps im Browser bekommen nach dem Ausrollen neue Felder; die Seite lädt bei neuer Version ohnehin neu.
3. Rückweg: die Vorversion starten. Räume mit „Feste Reihenfolge“ und „Zeigen“ lesen sich dort weiter, sofern Jackson unbekannte Felder übergeht; ein Raum, der gerade im Vorspann vor der ersten Runde steht (`round` ist `null`), lässt sich in der Vorversion nicht spielen. Wer zurückgeht, lässt laufende Abende vorher enden.
