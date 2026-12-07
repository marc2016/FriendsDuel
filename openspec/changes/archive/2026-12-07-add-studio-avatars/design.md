# Design

## Context

Siehe proposal.md – Why und die Specs unter `specs/`. Vorlage für Aussehen und Teile der Figur ist der freigegebene Entwurf „Richtung A, Prime-Time-Show“. Seine Funktion `avatar(a, mood)` zeichnet die Figur als SVG und ist der Ausgangspunkt für die Zeichnung (Entscheidung 3). Ausgangslage im Code, nach `add-room-settings`, das vorher umgesetzt wird:

- **Server:** `Player(nickname, team, admin, connected)` ist ein Record in `room/`. `Room.openedBy` und `Room.joinedBy` legen Spieler an, `RoomRegistry.open` ruft `openedBy`. `OpenRoom(nickname, team)` und `JoinRoom(code, nickname, team)` kommen über `RoomSocketHandler.handle`. `readable()` macht aus jedem `JacksonException` die Ablehnung „Diese Nachricht verstehe ich nicht.“. `RoomProjection.teamView` baut `PlayerView(nickname, admin, self, connected)` für Spieler und Zuschaueransicht gleich. Räume liegen als JSON der Record-Felder in `rooms.saved` (`storage/RoomJson`). Fehlende Felder kommen als `null` in den Konstruktor.
- **Web:** `SeatForm` (Spitzname und Team) steht auf `HomePage` und `JoinPage`. Die Lobby zeigt nach `add-room-settings` die Team-Felder ohne Bedienelemente für andere Spieler, dazu „Zu … wechseln“, „Abend starten“, „Raum verlassen“ und den Knopf „Einstellungen“. `SpectatorPage` hat eigene Teile für Lobby, Runde, Rundenpause und Ergebnis. `TeamLineUp` zeigt dort Namen. `RoundSpectatorView` rendert `ROUND_TYPE_BLOCKS[roundType].SpectatorView` mit `{ content }`. `Stage` und `StageLights` liefern den Studio-Look aus `show-studio-look`. `Scoreboard` zählt Punkte hoch und nutzt dafür `useShowMomentKeptAcrossViews` und `usePreviousPointsOf`. Show-Momente (`roundEffect`, `scoreChanged`, `roundStarted`, `eveningFinished`, nach `add-room-settings` auch `scoreCorrected`) spielen nur live. `usePlayerEntered` erkennt Spieler, die gerade neu im Raum sind. `RoundView.atTurn`, `everyoneAtTurn` und `MatchView.pause` sagen, wer an der Reihe ist und ob das Spiel angehalten ist.
- **Parallel:** `add-survey-board-round` und `add-poster-round` bauen ihre `SpectatorView` „groß und quer“. Beide erweitern `roundTypes.ts`, `MatchPage`, `ClientMessage` und `RoomSocketHandler`.

## Goals / Non-Goals

**Goals:**

- Eine Figur ist eine Auswahl aus geschlossenen Listen. Der Server kennt nur Kennungen, keine Farben, Pfade oder Zeichnungen. So gibt es nichts, was als Markup wirken könnte.
- Ein Baustein zeichnet die Figur überall gleich: Vorschau, Handy-Podest und Fernseher.
- Die Fernseher-Ansicht bekommt einen festen Rahmen aus Podesten links und rechts und eine Mitte. Rundentypen hängen sich dort ein, ohne den Rahmen zu kennen. Ihr Vertrag `SpectatorViewProps` bleibt unverändert.
- Der Gesichtsausdruck entsteht im Browser aus den Show-Momenten, die ohnehin nur live ankommen. Auf dem Server gibt es keinen Zustand für Gesichter.

**Non-Goals:**

- Keine neue Bibliothek: kein Avatar-Generator und keine Animations-Bibliothek. SVG in JSX und CSS-Animationen reichen.
- Keine Änderung am Rundentyp-Vertrag auf dem Server und keine neuen Effekt-Nachrichten.
- Keine neuen Client-Nachrichten. Die Figur reist in den bestehenden Nachrichten `openRoom` und `joinRoom` mit.
- Keine Datenbank-Migration.

## Decisions

### 1. Die Figur als Auswahl aus geschlossenen Listen

Die Figur ist ein Record `Avatar` in `room/`. Jedes Feld ist ein Java-Enum. typescript-generator erzeugt daraus TypeScript-Vereinigungstypen. Damit sind die Listen auf Server und Web dieselben, und das Web kann keine Kennung vergessen.

| Feld | Enum | Werte (Annahme, aus dem Entwurf) |
|---|---|---|
| `build` | `AvatarBuild` | `SLIM`, `MEDIUM`, `STURDY`, `ROUND` (schmal, mittel, kräftig, rund) |
| `skin` | `AvatarSkin` | 6 realistische und 4 Fantasiefarben, etwa `PORCELAIN` … `DEEP`, `SKY`, `MINT`, `LILAC`, `GOLD` |
| `hair` | `AvatarHair` | 12: `BALD`, `SHORT`, `CURLY`, `LONG`, `BUN`, `AFRO`, `MOHAWK`, `CAP`, `BEANIE`, `TOP_HAT`, `CROWN`, `HEADPHONES` |
| `hairColour` | `AvatarHairColour` | 8, wie im Entwurf: dunkelbraun, braun, rotblond, blond, grau, pink, blau (in der Auswahl „Eisig“), grün |
| `top` | `AvatarTop` | 6: `TEE`, `HOODIE`, `STRIPES`, `DUNGAREES`, `JACKET`, `SWEATER` |
| `topColour` | `AvatarColour` | 12 Farben einer Studio-Palette |
| `extras` | `List<AvatarExtra>` | `GLASSES`, `SUNGLASSES`, `BEARD`, `FRECKLES` |

- **Prüfung im Konstruktor von `Avatar`:** Kein Feld darf `null` sein. `extras` hat höchstens 3 Einträge, keinen doppelt und nie `GLASSES` und `SUNGLASSES` zugleich. Sonst wirft der Konstruktor `RejectionException("Diese Figur gibt es so nicht.")`.
- **Unbekannte Kennung:** Jackson scheitert dann schon beim Lesen am Enum. `readable()` in `RoomSocketHandler` erkennt, dass der Fehler unter der Eigenschaft `avatar` liegt (`JacksonException.getPath()`), und lehnt mit derselben Meldung „Diese Figur gibt es so nicht.“ ab. Alle anderen Lesefehler bleiben bei „Diese Nachricht verstehe ich nicht.“.
- **Größe:** Enums haben eine feste Länge. `extras` ist auf 3 begrenzt. Die gesamte Nachricht begrenzt der WebSocket-Container ohnehin auf seinen Puffer für Textnachrichten (Tomcat-Standard 8 KiB). Ein Acceptance-Test sichert, dass eine übergroße Figur abgelehnt wird und keinen Platz bekommt.
- **Farben nur im Web:** Hexwerte, Hautfarben und Paletten stehen ausschließlich in `web/src/avatar/parts.ts`. Dort steht je Kennung ein Hexwert und ein deutscher Name, abgesichert per `satisfies Record<AvatarColour, …>`. Der Server schickt nie einen Farbwert. Das ist die Grundlage dafür, dass keine Angabe als Markup wirken kann (Spec player-avatars „Nur Figuren aus dem Baukasten“).
- **„Frei wählbare Farbe“** bedeutet hier frei aus der Palette und unabhängig vom Team (Annahme). Eine Eingabe beliebiger Farben gibt es nicht. So bleiben die Kontur und der Kontrast zum Schal verlässlich.
- **Kappe:** Die Kappe trägt die Farbe des Oberteils, wie im Entwurf. Ist das Oberteil weiß, wird sie rot. Mütze, Zylinder, Krone und Kopfhörer haben feste Farben. Die Haarfarbe wirkt bei Kopfbedeckungen ohne Haare nicht, und beim Bart wirkt sie mit.

### 2. Die Figur gehört zum Platz

- `Player` bekommt das Feld `avatar`. Alle `with…`-Methoden reichen es durch. Fehlt es (`null`), etwa in gespeicherten Räumen von vor dieser Änderung, setzt der kompakte Konstruktor `Avatar.fallbackFor(nickname)` ein. Diese Figur wird aus einem stabilen Hash des klein geschriebenen Spitznamens aus den Listen gewählt. Derselbe Spieler bekommt so bei jedem Laden dieselbe Figur.
- `OpenRoom` und `JoinRoom` bekommen ein optionales Feld `@Nullable Avatar avatar`. `Room.openedBy`, `RoomRegistry.open` und `Room.joinedBy` nehmen die Figur entgegen. Fehlt sie, greift dieselbe Ersatzfigur. Ältere, noch offene Tabs und bestehende Tests treten so weiter bei.
- Die Figur wird geprüft, bevor der Platz vergeben wird, also beim Lesen der Nachricht oder im Konstruktor von `Avatar`. Bei Ablehnung entsteht weder ein Raum noch ein Platz.
- `PlayerView` bekommt `avatar`. Spieler und Zuschaueransicht erhalten dieselbe Projektion. Die Figur ist öffentlich.
- `returnToSeat` und Neustart brauchen nichts Neues: Die Figur liegt im gespeicherten `Room` am `Player`.
- Das Team steckt nicht in der Figur. Den Schal färbt das Web nach dem Team des Spielers. Teamwechsel und Verschieben färben ihn damit von selbst um.
- **Nach dem Beitritt ist die Figur fest** (Non-Goal aus proposal.md). Es gibt keine Nachricht zum Ändern.

### 3. Zeichnung und Baukasten im Web

Neues Verzeichnis `web/src/avatar/`:

| Baustein | Aufgabe |
|---|---|
| `parts.ts` | Listen für den Baukasten: Kennung, deutscher Name, Hexwert. Hautfarben sind gruppiert in „Natürlich“ und „Fantasie“. |
| `AvatarFigure.tsx` | Die Figur als SVG in JSX, übertragen aus `avatar(a, mood)` im Entwurf. Props: `avatar`, `team` (Schal, ohne Team neutral in Gold), `mood`, `name` (zugänglicher Name, `role="img"`), `motion` (`'idle' \| 'jump' \| 'none'`). Die Bohnenform skaliert mit `build`, Kleidung und Arme gehen mit. Die Konturen sind dick und dunkel in `var(--ink)` wie beim Wappen. Die `clipPath`-Id kommt aus `useId` statt aus `Math.random`. Es gibt kein `dangerouslySetInnerHTML`. |
| `randomAvatar.ts` | Würfelt aus `parts.ts`. Die Zufallsquelle ist für Tests einsetzbar. |
| `rememberedAvatar.ts` | Liest und schreibt `localStorage` unter `friendsduel.avatar`, jeweils in try/catch. Beim Lesen prüft es jede Kennung gegen `parts.ts`. Unbekanntes oder Kaputtes ergibt `undefined`, und der Baukasten nimmt dann eine Zufallsfigur. |
| `AvatarBuilder.tsx` | Vorschau, „Zufall“ und je Teil eine Gruppe aus Radio-Knöpfen. Die Stufe der Figur hat vier Radio-Knöpfe statt eines Schiebereglers, weil das zugänglich und eindeutig benannt ist. Farben erscheinen als Farbfelder mit deutschem Namen als `aria-label`. Die Extras sind Kontrollkästchen. Wer Sonnenbrille wählt, verliert die Brille, und umgekehrt. |

- **`SeatForm`** bekommt den Baukasten unter dem Spitznamen. Die Vorschau trägt den Schal des gewählten Teams. `onSubmit(nickname, team, avatar)` merkt die Figur beim Absenden (`rememberedAvatar`) und schickt sie mit `openRoom` und `joinRoom`. `HomePage`, `JoinPage` und `App.tsx` reichen sie durch.
- **Bei 360 × 640** stehen die Gruppen untereinander, und die Auswahl bricht um. Die Seite scrollt senkrecht, nie waagerecht. Die Vorschau bleibt oben im Formular, beim Bauen also im Blick, aber nicht fixiert. So verdeckt sie keine Eingaben.

### 4. Gesichter aus Show-Momenten

- **`useAvatarMood(nickname, team, outcome?)`** (`web/src/avatar/moods.ts`) liefert `'idle' | 'happy' | 'shocked' | 'sad'`. Der Hook liest die Show-Momente seit der letzten Raum-Sicht gemeinsam aus `ShowMomentsContext` (sie gehören zu einem Schritt) und spielt jede Reaktion etwa 2 Sekunden lang, nach dem Muster von `usePlayingShowMoment`. Danach ist das Gesicht wieder `idle`. Weil Show-Momente nur live kommen, gibt es nach Neuladen oder Neuverbinden kein Gesicht (Spec „Kein Gesicht nach Neuladen“). Ausnahme ist das Ergebnis des Abends: Mit `outcome` bestimmt es das Gesicht, solange es zu sehen ist (Spec „Sieger freuen sich beim Ergebnis“).
- **Regeln:**

| Show-Moment | Wirkung |
|---|---|
| `scoreChanged(team, points)` mit `points` über dem vorigen Stand (`usePreviousPointsOf`) | `team` freut sich, das andere Team ist traurig |
| `scoreChanged` mit `points` unter dem vorigen Stand (etwa nach einer Korrektur aus `add-room-settings`) | `team` ist traurig |
| kein Show-Moment: das Ergebnis des Abends ist zu sehen (`phase === 'RESULT'`) | Das Siegerteam freut sich, das andere ist traurig, bei Unentschieden freuen sich beide. Das gilt, solange das Ergebnis zu sehen ist, auch nach Neuladen, und geht jeder kurzen Reaktion vor. `TeamPodium` bekommt dafür `outcome?: 'won' \| 'lost' \| 'tie'`. (Nachtrag nach dem ersten echten Abend: Vorher bestimmten die letzten Punkte der letzten Runde die Gesichter, und die Sieger schauten traurig.) |
| `roundEffect(roundType, effect)` | `ROUND_TYPE_BLOCKS[roundType]?.avatarCues?.(effect)` liefert eine Liste `AvatarCue = { mood, team?, player? }`. Ohne `avatarCues` passiert nichts. |

- **Vorrang:** Alle `scoreChanged` eines Schritts zählen zusammen: Jedes Team mit mehr Punkten freut sich, traurig ist das andere Team nur, wenn es im selben Schritt nicht selbst gepunktet hat. Sonst gewinnt der jüngste Moment. Innerhalb eines Moments gilt ein Cue für einen Spieler vor einem Cue für sein Team.
- **Erweiterung von `RoundTypeBlocks`:** Ein Rundentyp kann optional `avatarCues(effect): AvatarCue[]` angeben. Ein Strike oder Fehler wird `shocked` für das betroffene Team oder den Spieler, „daneben“ wird `sad`. Die Testrunde braucht keine Cues: Ihr Buzzern bringt Punkte und damit `scoreChanged`. Umfragebrett und Filmplakate tragen ihre Cues nach (Workflow follow-up in tasks.md). Ihre Dateien ändert diese Änderung nicht.
- **Bewegung:** Die Figuren wippen im Stand mit der CSS-Animation `avatar-bob` unter `motion-safe`. Die Verzögerung je Figur ist versetzt, damit nicht alle im Gleichtakt wippen. Wer gerade beitritt (`usePlayerEntered`), bekommt einmal `avatar-jump`. Ohne Bewegung wechseln nur die Gesichter.

### 5. Team-Podeste und Bühne

Neue Bausteine unter `web/src/components/stage/`:

| Baustein | Aufgabe |
|---|---|
| `TeamPodium` | Ein Pult in Teamfarbe mit dicker dunkler Kontur, darauf die Figuren mit Spitznamen. Props: `team: TeamView`, `score?: TeamScoreView` (Punkte auf dem Pult, Hochzählen wie im `Scoreboard`), `spotlit?: string[]` (Standard `[]`; Lobby und Rundenpause geben nichts mit), `winner?`, `size: 'hero' \| 'compact' \| 'tv'`. Abwesende Figuren sind abgedunkelt und tragen „Abwesend“. „Du“ und „Raum-Admin“ erscheinen als kleine Abzeichen unter dem Namen; die Plätze einer Reihe sind gleich hoch und beginnen mit der Figur, damit alle Namen einer Reihe auf einer Linie stehen. Bedienelemente gibt es keine. Die Figuren liegen in einem Raster, das per Container-Query die Figurgröße an die Zahl anpasst und bei Bedarf in eine zweite Reihe bricht. So passen 12 Figuren ohne waagerechtes Scrollen. |
| `PodiumSpotlight` | Lichtkegel über einer Figur. Nur Transform und Deckkraft. |
| `LedWall` | Reihe(n) von LED-Punkten mit Raum-Code. Das Blinken läuft nur unter `motion-safe`. |
| `SpectatorStage` | Der Rahmen der Fernseher-Ansicht (Entscheidung 6) |

- **Punkte hochzählen:** Die Logik aus `Scoreboard.TeamScore` wird in einen Hook `useShownPoints(team, points)` herausgezogen. `Scoreboard` und `TeamPodium` nutzen ihn gemeinsam. Der zugängliche Endwert bleibt als `role="group"` mit `aria-label="Rot 120"` in einem `section aria-label="Punktestand"`. Bestehende Tests finden ihn so weiter.
- **Wer im Scheinwerfer steht:** `spotlit = phase === 'ROUND' && !match.pause && !round.everyoneAtTurn ? round.atTurn : []`. Am Fernseher ist das Pflicht (Spec spectator-display „Wer dran ist, steht im Scheinwerfer“). Auf dem Handy steht dasselbe Licht auf dem eigenen Podest, wie im Entwurf. Das Startband der Runde (`RoundStartBand`) liegt auf dem Handy etwa 2 Sekunden über dem eigenen Podest, damit es weder Rundeninhalt noch Eingaben verdeckt.
- **Handy:**

| Seite | Podeste |
|---|---|
| Lobby | `LedWall` mit Code und Einladungslink, das eigene Podest `hero`, darunter das andere `compact` mit „Zu … wechseln“, dann Playlist (Anzeige), „Abend starten“ (Raum-Admin) und „Raum verlassen“. Den Knopf „Einstellungen“ aus `add-room-settings` behält die Lobby an seinem Platz. |
| Spiel | Leuchttafel wie bisher, darunter Runde. Das eigene Podest `compact` steht direkt über dem Eingabebereich. Inhalt der Runde und Buzzer bleiben, wo sie sind. |
| Rundenpause, Ergebnis | eigenes Podest `compact` unter der Leuchttafel. Beim Ergebnis ist das Siegerpodest hervorgehoben. |

- **Ohne eigenes Team** (Zuschaueransicht) gibt es kein `hero`. Dort gilt Entscheidung 6.

### 6. Fernseher: Rahmen mit Mitte für die Rundentypen

`SpectatorStage` legt die Zuschaueransicht in allen Phasen als Raster an:

```text
┌──────────────────────── Kopf: Wappen (klein) · Raum-Code ─────────────────────────┐
│ TeamPodium RED (tv) │            Bühnenmitte (Slot)            │ TeamPodium BLUE (tv) │
│  Figuren, Pult,     │  ┌ Rundenkopf: Runde N von M, ×2 ────┐  │  Figuren, Pult,      │
│  Punkte, Licht      │  │ Rundenansicht  ← SpectatorView    │  │  Punkte, Licht       │
│                     │  └ Fuß: Am Zug · Restzeit (Plattform)┘  │                      │
└──────────────── Bühnenboden ─────────────────────────────────────────────────────────┘
```

- **Spalten** ab `lg`: `minmax(0,22%) minmax(0,1fr) minmax(0,22%)`, die Höhe ist `100dvh`. Unter `lg` stapeln sich die Teile: zwei Podeste nebeneinander oben, die Mitte darunter. So bleiben die bestehenden Prüfungen auf 360 × 640 grün.
- **Kopf:** Der Kopf mit kleinem Wappen und Raum-Code erscheint, sobald ein Abend läuft. In der Lobby steht der Code groß in der Mitte.
- **Lobby:** In der Mitte stehen Wappen, `LedWall` mit Code und Einladungslink. Die Podeste zeigen die beigetretenen Spieler, mit Sprung beim Beitritt.
- **Runde:** Die Mitte enthält Rundenkopf, `RoundStartBand large`, die Rundenansicht und den Fuß mit „Am Zug“ und `RemainingTime`, wie heute in `SpectatorRound`. Das Startband liegt nur über dem Rundenkopf, der dafür hoch genug ist, nie über der Rundenansicht. Ist niemand am Zug, steht im Fuß kein „Am Zug“; läuft dann ein Zeitlimit, heißt es „Gleich geht es weiter“, sonst bleibt der Fuß leer und unsichtbar an seinem Platz. Die Leuchttafel oben entfällt, die Punkte stehen auf den Pulten.
- **Rundenpause:** In der Mitte steht „Als Nächstes“. **Ergebnis:** In der Mitte stehen Sieger-Titel und Endstand. Das Siegerpodest bekommt `StageLights` und `WinnerSpotlight`. (Nachtrag: Anfangs stand hier auch die letzte Runde. Am echten Abend widersprach ihr Rest, etwa „Alle Plakate gespielt · Rot 0 · Blau 5“ unter „Rot gewinnt“, dem Ergebnis; Fernseher und Handy zeigen beim Ergebnis deshalb nur noch das Ergebnis des Abends. Übersprungene Runden nennt der Abschnitt Punkte des Einstellungsmenüs.)

**Schnittstelle für die Fernseher-Ansicht eines Rundentyps.** `add-survey-board-round` und `add-poster-round` bauen darauf:

| Punkt | Festlegung |
|---|---|
| Einhängen | unverändert: `ROUND_TYPE_BLOCKS[id].SpectatorView` mit `SpectatorViewProps = { content }`. Die Plattform rendert sie über `RoundSpectatorView` in der Rundenansicht. |
| Bereich | Die Rundenansicht ist ein Element `section aria-label="Runde"` mit `data-testid="round-view"` und `container: round-view / size` (CSS-Größencontainer). Es füllt den Platz zwischen Rundenkopf und Fuß (`flex-1 min-h-0`) und ist `position: relative`. |
| Größe | Bei 1920 × 1080 etwa 1000 × 700 CSS-Pixel. Das Seitenverhältnis liegt ungefähr zwischen 4 : 3 und 3 : 2. Unter `lg` ist der Bereich so breit wie der Bildschirm. |
| Pflichten der Ansicht | füllt den Bereich (`h-full w-full`), skaliert mit Container-Einheiten (`cqw`, `cqh`, `cqmin`) oder Tailwind-Varianten `@container/round-view`, nicht mit `vw`, `vh` oder `dvh`; kein `position: fixed`; nichts ragt aus dem Bereich (`overflow` bleibt innen) |
| Was die Ansicht nicht zeigt | keine Punktestände der Teams, keine Spielerlisten oder Figuren, keinen Raum-Code, keine Restzeit der Plattform, kein „Am Zug“. Das zeigt der Rahmen. |
| Was sie zeigen darf | alles Rundeneigene: Brett, Plakat, Topf, Strikes, Hilfe-Titel, Quellenangaben wie die von TMDB am unteren Rand der Rundenansicht. Das gilt auch für eigene Show-Momente über `useLatestShowMoment`, solange sie innerhalb des Bereichs bleiben. |
| Look | Studio-Tokens aus `index.css`: `--gold`, `--ink`, Teamfarben, `studio-outline` (dicke dunkle Kontur mit fester Unterkante), `StageLights`, `LedWall`. Der Hintergrund bleibt transparent oder ist eine eigene Karte. |
| Figuren reagieren lassen | optional `avatarCues` in `RoundTypeBlocks` (Entscheidung 4) |
| Handy | unverändert: `PhoneView` im Bereich `Runde` der `MatchPage`. Das Podest steht darunter, nicht im Bereich. |

Die Plattform garantiert, dass Podeste und Fuß nie über der Rundenansicht liegen. Die Rundenansicht bekommt ihren Platz, auch wenn ein Team 11 Spieler hat.

### 7. Studio-Look Richtung A

| Stelle | Änderung |
|---|---|
| `index.css` | neue Tokens und Hilfsklassen: `--outline` (gleich `--ink`), `studio-outline` (3 px Kontur und 5 px feste Unterkante), Pultverläufe je Team, LED-Punkte, Keyframes `avatar-bob`, `avatar-jump`, `led-blink`. Alle Bewegungen laufen nur unter `motion-safe`. |
| `ui/button` | Varianten mit dicker dunkler Kontur und fester Unterkante wie `.btn` im Entwurf. Gedrückt sinken sie ein. Die Hauptaktion bleibt Gold. |
| Karten, `StageLights`, Leuchttafel, Buzzer | bekommen `studio-outline`. Die Lampenreihen bleiben. |
| `Stage` | dritter Scheinwerfer von oben-mittig, Bühnenboden mit Dielen wie `.floor` im Entwurf |
| Hauptadmin-Seite | unverändert sachlich |

Die bestehenden Prüfungen in `appearance.spec.ts` bleiben verbindlich: Kontrast mindestens 4,5 : 1, kein waagerechtes Scrollen bei 360 × 640, Anton, Gold, Bewegung an und aus.

### 8. Tests

| Ebene | Gegenstand | Werkzeug |
|---|---|---|
| Domäne | `AvatarTest` (jede Regel des Konstruktors), `Avatar.fallbackFor` stabil und gültig, `Player` mit `null` erhält Ersatzfigur, `RoomTest` für `openedBy` und `joinedBy` mit Figur, Teamwechsel behält die Figur | JUnit |
| Projektion | `RoomProjectionTest`: `avatar` in `PlayerView` für Spieler und Zuschaueransicht | JUnit |
| Nachrichten | Acceptance-Tests (`JoinRoomAcceptanceTest`, `OpenRoomAcceptanceTest`, `ReturnToSeatAcceptanceTest`, `RestartAcceptanceTest`): Beitritt mit Figur ist für alle sichtbar; unbekannte Kennung, Markup in einer Farbangabe, zu viele oder doppelte Extras, Brille und Sonnenbrille zugleich werden mit „Diese Figur gibt es so nicht.“ abgelehnt, ohne Platz; ohne Figur gibt es eine Ersatzfigur; Rückkehr und Neustart behalten die Figur | bestehende WebSocket-Acceptance-Tests |
| Speicherung | `PostgresRoomStoreTest`: ein Raum-JSON ohne `avatar` lädt mit Ersatzfiguren, zweimal geladen gleich | Testcontainers |
| Komponenten | `AvatarFigure` (Teile, Stufen, Schal je Team, Gesichter, zugänglicher Name), `AvatarBuilder` (Vorschau, Zufall, Brille und Sonnenbrille), `rememberedAvatar` (leer, kaputt, unbekannte Kennung, Speicher wirft), `useAvatarMood` mit eingespielten Show-Momenten und unechtem `avatarCues`, `TeamPodium` (Scheinwerfer, abwesend, 12 Figuren), `SpectatorStage` (Rundenansicht hat `round-view` und liegt zwischen den Podesten) | Vitest, Testing Library |
| Abläufe | Figur bauen, beitreten, auf zweitem Gerät und am Fernseher sehen; Figur beim nächsten Öffnen vorausgewählt; Sprung beim Beitritt, nicht nach Neuladen; Scheinwerfer folgt `atTurn` | Playwright |
| Aussehen | `appearance.spec.ts` erweitert: Lobby und Spiel mit 11 Spielern in einem Team bei 360 × 640, Fernseher mit 12 Spielern bei 1920 × 1080 ohne Scrollen, Rundenansicht überlappt keine Podeste (Begrenzungsrechtecke), ohne Bewegung wippt nichts | Playwright |

## Risks / Trade-offs

- [Viele SVG-Figuren mit Animation kosten auf Smart-TV-Browsern Leistung] → Es wird nur `transform` animiert. Höchstens 12 Figuren, pro Figur ein `<svg>` ohne Filter. Ohne Bewegung entfällt alles.
- [Die Rundenansichten von Umfragebrett und Filmplakaten sind für die volle Breite gedacht] → Die Schnittstelle in Entscheidung 6 nennt Größe und Einheiten. Wer zuerst zusammenführt, passt die Ansicht an den Bereich an. Der Aussehen-Test „Rundenansicht überlappt keine Podeste“ deckt Abweichungen auf.
- [Unbekannte Enum-Werte liefern ohne Sonderbehandlung nur „Diese Nachricht verstehe ich nicht.“] → `readable()` erkennt den Pfad `avatar` und gibt die Meldung zur Figur. Ein Acceptance-Test sichert das.
- [Ein älterer Server liest nach einem Rückweg gespeicherte Räume mit dem neuen Feld `avatar`] → Beim Rückweg muss das Lesen unbekannte Felder übergehen. Das prüft die Umsetzung einmal gegen die Konfiguration von `RoomJson`. Tut es das nicht, ist vor dem Rückweg ein Neuladen der Räume ohne Figur nötig, siehe Migration Plan.
- [Zwei Spieler mit Ersatzfigur sehen sich ähnlich] → Hinnehmbar. Ersatzfiguren gibt es nur für alte Räume und alte Tabs.
- [Das Handy wird mit Podest und Buzzer voll] → Das Podest auf der Spielseite ist `compact`. Figuren schrumpfen per Container-Query. Der Aussehen-Test bei 360 × 640 mit 11 Spielern wacht darüber.
- [Gesicht „traurig“ für das andere Team bei jedem Punkt wirkt hart] → Es ist so im Entwurf freigegeben und dauert nur etwa 2 Sekunden.
- [Merge-Konflikte mit den parallelen Änderungen] → Die Konflikte stehen in tasks.md. `SpectatorViewProps` bleibt unverändert, und `avatarCues` ist optional.

## Migration Plan

- Es gibt kein Schema-Update. `Player.avatar` wird mit dem Raum-JSON gespeichert. Fehlt das Feld, setzt der Konstruktor die Ersatzfigur ein.
- Server und Web werden wie gewohnt gemeinsam über die Images ausgeliefert. Offene Tabs ohne Baukasten treten mit Ersatzfigur bei, bis sie neu laden.
- Rückweg: die vorige Version der Images. Gespeicherte Räume tragen dann ein zusätzliches Feld (siehe Risks).

## Open Questions

- Die genauen Hexwerte der Palette und die Namen der Hautfarben legt die Umsetzung fest, angelehnt an den Entwurf. Kontrast zur Kontur und zum Schal muss dabei sichtbar bleiben. Das ändert weder Specs noch Aufgaben.
