# Design

## Context

Siehe proposal.md – Why und specs/poster-round/spec.md für das verlangte Verhalten. Ausgangslage im Code:

- **Rundentyp-Vertrag** (`server/src/main/java/de/friendsduel/round/`, beschrieben in `docs/rundentypen.md`), so wie ihn `add-room-settings` vorher erweitert (dort design.md, Entscheidung 8): `RoundType<S, R>` mit `start`, `handle(state, event)`, `allows`, `viewFor`, `timeLimit`, `pointsOnceOver`, dazu `wakeUpAt`, `checkInput`, `checkSettings` und `settingsChoices`. `RoundAction` kennt `BUZZ`, `ANSWER`, `SUGGEST` und `ACCEPT_ANSWER`. `RoundEvent` kennt `PlayerActed(player, action, input, at)` mit `RoundInput(text, choice)`, `TimeUp(at)`, `WakeUp(at)` und `PlayerLeft(player, at)`; jedes `at` liegt auf der Zeitachse der Runde, also Serverzeit minus angehaltene Dauer.
- **Zeit:** Die Plattform zeigt das `TimeLimit` der Runde als Restzeit mit Zeitbalken an, plant dessen Ende und verschiebt es beim Anhalten. Den Weckzeitpunkt aus `wakeUpAt` verschiebt und plant sie ebenso, zeigt ihn aber nirgends an und schickt dann `WakeUp`.
- **Ablauf einer Änderung:** `RoomRegistry.change` ruft die Änderung innerhalb von `ConcurrentHashMap.compute` auf. `RoundType.start` läuft also mitten in einer Raumänderung, etwa in `Match.withNextRound`, und darf weder blockieren noch Netzwerkzugriffe machen.
- **Speichern:** Der Rundenzustand wird nach jeder Änderung als JSON im Raum gespeichert und nach einem Neustart als `stateType()` gelesen. Nach dem Neustart ist der Abend angehalten.
- **Sichten:** `viewFor` liefert je Empfänger einen Record. Er geht bei jeder Änderung als Teil von `RoomView`/`MatchView` per WebSocket an jedes Gerät. Effekte gehen als `roundEffect`.
- **Oberfläche:** `web/src/rounds/roundTypes.ts` hängt je Rundentyp `summary`, `SettingsFields`, `PhoneView` und `SpectatorView` ein, optional `answerField` (Platzhalter und Länge des Antwortfelds). Nach `add-room-settings` bekommt `PhoneView` `content`, `allowedActions` und `act(action, input)`, `SettingsFields` zusätzlich `idPrefix` und `choices`. `MatchPage.tsx` zeigt den `Buzzer` bei `BUZZ` und das Antwortfeld der Plattform bei `ANSWER`; es schickt `actInRound`. TypeScript-Typen entstehen aus `de.friendsduel.round.**Settings`, `**View`, `**Choices` und `*.*Effect`.
- **Betrieb:** In `compose.yaml` hängt `server` nur am Netz `internal` (`internal: true`) und erreicht das Internet nicht. `web/nginx.conf` reicht nur `/ws` an den Server weiter, `web/vite.config.ts` ebenso. Einstellungen kommen über Umgebungsvariablen nach dem Muster `FRIENDSDUEL_TEST_ROUND_ENABLED` → `friendsduel.test-round.enabled`. Die Testrunde ist über `@ConditionalOnBooleanProperty` abschaltbar.
- **Server-Abhängigkeiten:** `spring-boot-starter-websocket` bringt `spring-web` mit und damit Springs `RestClient`. Bild- und Kryptografie-Funktionen liefert das JDK (`javax.imageio`, `java.awt.image`, `javax.crypto`), ebenso einen kleinen HTTP-Server für Tests (`com.sun.net.httpserver`). Es kommt **keine neue Bibliothek** hinzu.
- **Geschwisteränderungen:** `add-room-settings` wird vorher umgesetzt. Es zeigt `SettingsFields` je Playlist-Eintrag im Abschnitt „Spiele“ und liefert den erweiterten Vertrag, auf dem diese Änderung aufbaut. `add-survey-board-round` entsteht parallel auf demselben Vertrag (siehe Risiken).

## Goals / Non-Goals

**Goals:**

- Das unaufgedeckte Plakat und der Titel sind *konstruktiv* verborgen: Kein Gerät erhält je Bytes, aus denen mehr folgt als die aktuelle Stufe zeigt. Es reicht nicht, dass die Oberfläche sie bloß nicht anzeigt.
- Der Rundentyp bleibt eine reine Zustandsmaschine nach dem Vertrag: Netzwerk, Bildbearbeitung und Zwischenspeicher liegen außerhalb von `start`/`handle`/`viewFor`.
- Der Rundentyp nutzt nur den Vertrag aus `add-room-settings` und ändert keine seiner Dateien (dort design.md, Entscheidung 8, „Vertragsdateien“). Fehlt etwas, kommt es als eigene Änderung am Vertrag vor dieser.
- Ein Ausfall von TMDB hält keinen Abend auf und blockiert keine Raumänderung.
- Alle Tests laufen ohne echtes TMDB.

**Non-Goals:**

- Kein gemeinsamer Antwortabgleich für alle Rundentypen. Der Titelabgleich liegt im Paket des Rundentyps, eine spätere Zusammenführung mit dem Umfragebrett ist möglich.
- Keine dauerhafte Speicherung von Filmen, Plakaten oder gezeigten Filmen in der Datenbank. Alles außer dem Rundenzustand lebt im Speicher und darf beim Neustart verloren gehen.
- Kein direkter Zugriff der Geräte auf TMDB, weder auf die API noch auf `image.tmdb.org`.
- Keine allgemeine „Fuß“-Fläche der Plattform. Die Quellenangabe zeichnen die Bausteine des Rundentyps selbst.

## Decisions

### 1. Plakatstufen rendert der Server und liefert sie unter undurchsichtigen, fälschungssicheren Adressen aus

Die Sicht enthält für das Plakat nur eine Bildadresse `/poster-images/<token>`. Der Server zeichnet das Bild der jeweiligen Stufe selbst aus dem Originalplakat und liefert es per HTTP. Die Geräte bekommen nie das Original oder eine schärfere Stufe als die angezeigte.

- **Token:** Ein Token ist die Bildbeschreibung `{tmdbId, posterPath, revealMode, stage, tileSeed}`, mit AES-GCM verschlüsselt und base64url kodiert. Der Schlüssel entsteht beim Serverstart zufällig und liegt nur im Speicher. Die Nonce wird deterministisch als HMAC-SHA256 der Bildbeschreibung gebildet, gekürzt auf 12 Byte, mit einem zweiten Startschlüssel. Dieselbe Stufe ergibt so dieselbe Adresse, und der Browser lädt das Bild nicht bei jeder neuen Sicht erneut. Eine Nonce wiederholt sich nur bei identischem Inhalt, und dann verrät sie nichts Neues.
- **Warum das verbirgt:** Der Inhalt ist verschlüsselt, also liegen weder Film-Kennung noch Bildpfad offen. GCM ist authentifiziert, also scheitert ein veränderter Token, etwa mit einer späteren Stufe, mit 404. Eine spätere Stufe muss der Server selbst erst in eine Sicht schreiben.
- **Ohne Raumbezug:** Der Endpunkt muss Raum und Rundenzustand nicht nachschlagen. Wer eine Adresse hat, hat das Bild ohnehin schon gesehen. Nach einem Neustart sind alte Token ungültig. Das schadet nicht, weil alle Geräte nach dem Wiederverbinden neue Sichten bekommen.
- **Zeichnen** (`PosterRenderer`, reine Funktion über `BufferedImage`):
  - Das Original wird auf die feste Größe 500 × 750 gebracht.
  - Verpixelt: Je Stufe wird das Bild auf `b × 1,5b` Blöcke verkleinert (Mittelwert je Block) und mit Nächster-Nachbar-Interpolation wieder vergrößert. Die Blockbreiten der Stufen 0 bis 10 sind 5, 7, 9, 12, 16, 22, 30, 42, 60, 90 und scharf. Das ausgelieferte Bild enthält damit nachweislich nur so viele Bildinformationen wie Blöcke.
  - Kacheln: Ein Raster von 4 × 6 = 24 Kacheln. Auf Stufe k sind `round(2 + k · 2,2)` Kacheln sichtbar, also 2 auf Stufe 0 und 24 auf Stufe 10. Ihre Reihenfolge mischt `tileSeed`, sodass sichtbare Kacheln sichtbar bleiben. Nicht sichtbare Kacheln werden mit einer einheitlichen Fläche gefüllt und enthalten keinen Bildinhalt.
  - Beides: Die Kachelauswahl wird auf das verpixelte Bild der Stufe angewandt.
  - Ausgabe ist JPEG (Qualität 0,85) ohne Metadaten.
  - Die Stufenzahlen sind Konstanten in `Reveal` (Entscheidung 3) und lassen sich nach Spieltests nachstellen, ohne Spec oder Aufbau zu ändern.
- **Zwischenspeicher:** Originale liegen in einem größenbegrenzten LRU-Speicher (200 Plakate) im Speicher, gezeichnete Stufen ebenso (600 Bilder). Antworten tragen `Cache-Control: private, max-age=3600`.
- **Textfreie Plakate bevorzugt:** Beim ersten Laden eines Originals fragt `PosterImages` `/movie/{id}/images?include_image_language=null` ab und nimmt das am besten bewertete Plakat ohne Sprache, also meist ohne Titelschrift. Gibt es keins, nimmt es `posterPath` aus der Filmauswahl. Das läuft im HTTP-Thread des Bildabrufs, nie in einer Raumänderung. Damit das erste Bild schnell da ist, stößt der Rundentyp beim Start ein Vorladen der Originale seiner Plakate an. Das geschieht im Hintergrund, ohne Rückwirkung auf den Zustand und ohne Warten.
- **Auslieferung:** Ein Spring-MVC-Controller `GET /poster-images/{token}` liefert `200 image/jpeg`. Für ungültige Token liefert er `404`, für ein Original, das TMDB gerade nicht liefert, `503`. `web/nginx.conf` bekommt `location /poster-images/` mit derselben Weiterleitung wie `/ws` (ohne Upgrade), `web/vite.config.ts` einen Proxy-Eintrag.

So sieht das Verbergen insgesamt aus:

| Inhalt | vor der Auflösung | ab der Auflösung |
|---|---|---|
| Titel, Originaltitel, TMDB-Kennung, Bildpfad | nur im Rundenzustand auf dem Server | Titel und Originaltitel in der Sicht und im Effekt `solved`/`unsolved` |
| Titel der Hilfe | nur im Zustand; ab „Hilfe ab Sekunde“ in der Sicht | in der Sicht |
| Plakatbild | Token der aktuellen Stufe; Bild ohne verdeckte Kacheln und ohne feinere Blöcke | Token der Stufe „scharf“ |
| falsche Titel anderer Spieler | in der Sicht (öffentlich) | in der Sicht |

### 2. Nutzung des Vertrags aus `add-room-settings`

Diese Änderung erweitert den Vertrag nicht. Sie nutzt die Erweiterungen, die `add-room-settings` vorher einführt (dort design.md, Entscheidung 8), und ändert keine der dort genannten Vertragsdateien.

| Vertragsteil | Nutzung durch „Filmplakate“ |
|---|---|
| Rundenzeit `at` in jedem Ereignis | Alle Zeitpunkte im Zustand (`revealStartedAt`, Antwortfrist, Auflösung) entstehen aus `RoundStart.at` oder dem `at` des auslösenden Ereignisses. Für `TimeUp` und `WakeUp` ist `at` der fällige Zeitpunkt selbst. |
| `RoundAction.ANSWER`, `PlayerActed(player, ANSWER, input, at)` | Der Titel steht in `input.text`, von der Plattform an den Rändern gekürzt und nie leer. Ein angetippter Titel der Hilfe kommt ebenso als Text. `allows` erlaubt `ANSWER` nur dem Antwortenden in `Answering`. |
| `checkInput` | lehnt mehr als 100 Zeichen mit „Die Antwort ist zu lang.“ ab. Leere Eingaben lehnt schon die Plattform mit „Bitte gib eine Antwort ein.“ ab. |
| `wakeUpAt`, `WakeUp(at)` | nächste Aufdeckstufe oder Erscheinen der Hilfe (Entscheidung 4). Der Weckzeitpunkt erscheint in keiner Sicht. |
| `PlayerLeft(player, at)` | Der Entfernte fällt aus der Menge der Spieler, die für „alle gesperrt“ zählen. Ist er der Antwortende, lässt der Rundentyp ihm `ANSWER`; die Plattform schickt daraufhin `TimeUp`, das wie eine abgelaufene Antwortzeit wirkt. |
| `RoundAction.SUGGEST`, `ACCEPT_ANSWER` | nicht genutzt; `allows` erlaubt sie nie. |
| `checkSettings`, `settingsChoices` | nicht genutzt; die Prüfungen stehen im Konstruktor von `PosterRoundSettings`, die Genres sind ein festes Enum. |
| Web: `answerField`, `PhoneViewProps.allowedActions`, `act` | Der Eintrag in `ROUND_TYPE_BLOCKS` setzt `answerField` auf Platzhalter „Titel eingeben“ und Länge 100; das Antwortfeld zeigt die Plattform. Die Hilfe-Titel im `PhoneView` schicken bei erlaubtem `ANSWER` `act(ANSWER, { text: titel })`. |

`atTurn` und die Behandlung entfernter Spieler übernimmt die Plattform: Weil der Antwortende als Einziger `ANSWER` darf, gilt er als „am Zug“.

### 3. Rundentyp im Paket `de.friendsduel.round.posterround`

| Baustein | Art | Aufgabe |
|---|---|---|
| `PosterRoundType` | `RoundType<PosterRoundSettings, PosterRound>`, Spring-Komponente, `id` `posterRound`, `name` „Filmplakate“ | Zustandsmaschine (Entscheidung 4); fragt beim Start `MoviePool` (Entscheidung 5) und schreibt in `viewFor` Token über `PosterImageTokens` |
| `PosterRoundSettings` | Record | `posterCount` (5; 1–10), `reveal` (`PIXELS` \| `TILES` \| `BOTH`; `PIXELS`), `secondsUntilSharp` (30; 10–90), `help` (true), `helpAfterSeconds` (20; 0 bis `secondsUntilSharp`), `helpOptions` (4; 2–6), `movies` (`POPULAR` \| `DECADE` \| `GENRE`; `POPULAR`), `decade` (1960–2020 in Zehnerschritten, Pflicht bei `DECADE`), `genre` (`PosterGenre`, Pflicht bei `GENRE`). Die Prüfungen stehen im Konstruktor und lehnen mit deutscher `RejectionException` ab, etwa „Die Hilfe kann nicht nach dem Scharfwerden kommen.“. |
| `PosterGenre` | Enum mit TMDB-Genre-Kennung | Action (28), Abenteuer (12), Animation (16), Komödie (35), Krimi (80), Drama (18), Familie (10751), Fantasy (14), Historie (36), Horror (27), Liebesfilm (10749), Mystery (9648), Science-Fiction (878), Thriller (53), Western (37), Kriegsfilm (10752), Musik (10402). Dokumentarfilm und TV-Film fehlen absichtlich. Die deutschen Namen stehen in der Oberfläche. |
| `PosterRound` | versiegelter Zustand (JSON-Feld `state`) | siehe Entscheidung 4 |
| `Reveal` | reine Logik | Stufe zu einer Aufdeckdauer, Zeitpunkt der nächsten Stufe, Punkte (`50 − 4·Stufe`, in der Nachspielzeit 10, mit Hilfe 5), Blockbreite, Zahl und Reihenfolge der Kacheln |
| `TitleMatcher` | reine Logik | Entscheidung 6 |
| `PosterRoundView` | Record | Entscheidung 7 |
| `PosterRoundEffect` | versiegelte Effekte | `buzzed(player)`, `wrongTitle(player, text)`, `helpShown`, `pointsDropped(points)`, `solved(player, team, points, title)`, `unsolved(title)` – alle `ForEveryone` |
| `TmdbClient`, `MoviePool`, `PosterImages`, `PosterImageTokens`, `PosterRenderer`, `PosterImageController` | Unterpaket `…posterround.tmdb` | Entscheidungen 1 und 5 |

Alle Beans des Rundentyps hängen an einer gemeinsamen Bedingung `@ConditionalOnTmdbApiKey`. Sie greift nur, wenn `friendsduel.tmdb.api-key` gesetzt und nicht leer ist. `@ConditionalOnProperty` reicht nicht, weil Compose die Variable als leeren Text setzt, wenn sie in `.env` fehlt. Ohne Schlüssel gibt es weder den Rundentyp noch den Bildendpunkt.

### 4. Zustand und Ablauf

```
             start (Pool leer)                       start (Filme da)
  Unavailable ───────────────┐            ┌──────────────────────────────┐
   (Zeitlimit 5 s)           │            v                              │
        │ TimeUp           Playing[poster i, phase]                       │
        v                    │                                            │
Over(keine Punkte,           │  phase:                                    │
  withoutPosters = true)     │  Revealing ──BUZZ──> Answering ──richtig──> Resolved
                             │     ^  │  WakeUp:      │ falsch / TimeUp      │ TimeUp (5 s)
                             │     │  │  nächste Stufe│ (Spieler gesperrt)   v
                             │     │  │  oder Hilfe   v                  i+1 < n ? Revealing(i+1)
                             │     └──┼───────── Revealing (Rest)            : Over(Punkte je Team,
                             │        │                                             withoutPosters = false)
                             │        │ TimeUp (scharf + 10 s) oder alle gesperrt
                             │        └──────────────> Resolved (ungelöst, 0 Punkte)
```

- `Playing` enthält die Plakate der Runde: je Plakat `tmdbId`, `title`, `originalTitle`, `posterPath`, die vorab gemischten Titel der Hilfe und `tileSeed`. Außerdem die Einstellungen, die Teams aus `RoundStart`, die bisherigen Punkte je Team und den Index des aktuellen Plakats.
- **Revealing** hält `revealStartedAt` (Rundenzeit), die gesperrten Spieler und die falschen Titel. Die Stufe ergibt sich aus `at − revealStartedAt`, mit `at` des jeweiligen Ereignisses. Das `TimeLimit` reicht von `revealStartedAt` bis `revealStartedAt + secondsUntilSharp + 10 s`, sodass der Zeitbalken das ganze Plakat samt Nachspielzeit zeigt. `wakeUpAt` ist der früheste der Zeitpunkte „nächste Stufe“ und „Hilfe erscheint“, solange einer bevorsteht. Bei `WakeUp` speichert der Zustand die neue Stufe und gegebenenfalls `helpShown`. Die Sicht ändert sich dadurch, und die Plattform schickt sie an alle. Sinkt dabei der Punktwert durch eine neue Stufe, kommt der Effekt `pointsDropped` mit dem neuen Wert; erscheint die Hilfe, kommt stattdessen `helpShown`. Der Fernseher lässt den Punktwert nur bei diesen Effekten herunterzählen.
- **Answering** hält den Antwortenden mit Team, die Stufe beim Buzzern, ob die Hilfe sichtbar war, die schon verstrichene Aufdeckdauer und ein `TimeLimit` von 20 s ab dem Buzzern. `allows` erlaubt nur ihm `ANSWER` und niemandem `BUZZ`. Bei falschem Titel oder `TimeUp` geht es zurück nach Revealing mit `revealStartedAt = at − verstrichene Aufdeckdauer`. Das Aufdecken und die Frist bis zur Hilfe stehen so während des Antwortens still.
- **Resolved** hält das Ergebnis des Plakats und ein `TimeLimit` von 5 s für die Auflösung. Danach folgt das nächste Plakat oder `Over`.
- **Over** hält `points` (Punkte je Team) und `withoutPosters`. Nach dem Hinweis von `Unavailable` endet die Runde mit `Over(keine Punkte, withoutPosters = true)` und zeigt weiter den Hinweis; nach dem letzten Plakat mit `Over(Punkte je Team, withoutPosters = false)`.
- `pointsOnceOver` liefert bei `Over` die Summe je Team, sonst nichts. Den Multiplikator rechnet die Plattform.
- Alle Zeitpunkte stehen in Rundenzeit im Zustand. Anhalten und Neustart verschiebt die Plattform, der Rundentyp bemerkt nichts. Der Zustand ist mit Jackson hin und zurück lesbar (`@JsonTypeInfo`/`@JsonSubTypes`, Namen `unavailable`, `playing`, `over`; Phasen `revealing`, `answering`, `resolved`).

### 5. Filme aus TMDB: vorgewärmter Vorrat statt Abruf beim Rundenstart

- **`TmdbClient`** nutzt Springs `RestClient` auf dem JDK-HTTP-Client mit 3 s Verbindungs- und 5 s Lesezeit. Basisadressen kommen aus `friendsduel.tmdb.api-url` (Standard `https://api.themoviedb.org/3`) und `friendsduel.tmdb.image-url` (Standard `https://image.tmdb.org/t/p`), damit Tests auf die Nachbildung zeigen können. Der Schlüssel geht als `api_key`-Parameter (v3-Schlüssel) mit. Sieht er wie ein v4-Lesetoken aus (JWT mit Punkten), geht er als `Authorization: Bearer`. Der Schlüssel verlässt den Server nie.
- **Abfragen:**
  - `GET /discover/movie` mit `language=de-DE`, `sort_by=popularity.desc`, `include_adult=false`, `include_video=false` und `vote_count.gte=500`. Je nach Auswahl kommt `with_genres=<id>` oder `primary_release_date.gte/lte` für das Jahrzehnt dazu. Abgefragt werden die Seiten 1 bis 3, also bis zu 60 Filme.
  - Aus jedem Ergebnis werden `id`, `title` (deutsch), `original_title` und `poster_path` übernommen. Filme ohne Plakat oder ohne Titel fallen weg.
  - Für Bilder `GET /movie/{id}/images` und `GET {image-url}/w500{path}`. Bilder werden höchstens bis 2 MB gelesen.
- **`MoviePool`** hält je Filmauswahl eine Liste: populär, 7 Jahrzehnte und 17 Genres, also 25 Listen mit zusammen etwa 75 Abrufen. Ein eigener Hintergrund-Thread lädt sie beim Start und danach alle 24 Stunden. Schlägt das Laden fehl, versucht er es alle 5 Minuten erneut. `pick(selection, count, seed)` läuft ohne Netzwerk und blockiert nicht:
  - Es wählt `count` Plakate. Zuerst kommen Filme, die in den letzten 24 Stunden in keiner Runde gezeigt wurden. Das merkt sich der Vorrat im Speicher.
  - Innerhalb der Gruppen ist die Reihenfolge per `seed` zufällig.
  - Die gewählten Filme gelten ab dann als gezeigt.
- **Ablenker der Hilfe:** `PosterRoundType.start` fragt für jedes Plakat mit eingeschalteter Hilfe `MoviePool.distractorsFor(movie, round, selection, helpOptions − 1, seed)`. Das läuft ebenfalls ohne Netzwerk und wählt per `seed` zufällig aus derselben Liste, ohne die Plakate der Runde und ohne Filme, deren Titel oder Haupttitel als der Titel des Plakats oder eines schon gewählten Ablenkers gelten könnte (`TitleMatcher.mightBeTakenFor`). So kommt jeder Titel nur einmal vor. Reicht die Liste nicht, wird aus „populär“ aufgefüllt.
- **Leerer Vorrat:** `PosterRoundType.start` startet `Unavailable`, und der Vorrat stößt einen sofortigen Ladeversuch an. Gibt es weniger passende Filme als gewünscht, spielt die Runde so viele, wie da sind.

### 6. Titelabgleich

`TitleMatcher` folgt dem Vorbild `matching/normalize.ts` und `localMatcher.ts` aus „Bis der Sack platzt“, auf Java übertragen und auf Titel zugeschnitten:

1. **Normalisieren:** Kleinbuchstaben. `ä/ö/ü/ß` werden zu `ae/oe/ue/ss`, Akzente entfallen (NFD). Alles außer `a–z0–9` wird zu Leerzeichen, Leerzeichen werden zusammengefasst. Ein führender Artikel fällt weg: `der|die|das|ein|eine|the|a|an`. Weil Umlaute ausgeschrieben werden, passen „Gefährten“ und „Gefaehrten“ beide.
2. **Kandidaten** sind deutscher Titel, Originaltitel und jeweils der Haupttitel vor dem ersten `:`, ` – ` oder ` - `, sofern er nicht leer ist.
3. **Treffer:**
   - Die Eingabe ist gleich einem Kandidaten, normal oder zusammengeschrieben ohne Leerzeichen.
   - Oder ihr Levenshtein-Abstand zum zusammengeschriebenen Kandidaten liegt innerhalb der Toleranz: 0 unter 6 Zeichen, 1 unter 10 Zeichen, sonst 2.
   - Die Stufe „enthalten in“ des Vorbilds entfällt. Sonst wäre „Der Pate 2“ ein Treffer für „Der Pate“.

Getippte Titel aus der Hilfe sind genau die Titeltexte. Sie laufen über denselben Abgleich. Ablenker mit gleichem Haupttitel schließt Entscheidung 5 aus, deshalb kann ein Ablenker nie als richtig gelten.

### 7. Sicht, Effekte und Bausteine der Oberfläche

- **`PosterRoundView`** ist für alle Empfänger gleich. Es gibt nichts Teaminternes, und das Antwortfeld steuert `allowedActions`. Felder:
  - `phase` (`unavailable` \| `revealing` \| `answering` \| `resolved` \| `over`); `Over` mit `withoutPosters` zeigt weiter `unavailable`, sonst `over` mit den Punkten der Runde
  - `posterNumber`, `posterCount`
  - `imageUrl` (Token-Adresse oder null), `stage`, `revealMode`
  - `pointsNow`
  - `answering` (Spitzname oder null)
  - `answeringTeam` (Team des Antwortenden oder null), damit der Fernseher ihn in seiner Teamfarbe zeigt
  - `lockedOut` (Spitznamen)
  - `wrongTitles` (`{player, text}` dieses Plakats)
  - `options` (Titel der Hilfe oder null)
  - `solution` (`{title, originalTitle, solvedBy, team, points}` oder null; nur in `resolved`)
  - `scores` der Runde je Team
- **Oberfläche** (`web/src/rounds/posterRound.tsx`, in `ROUND_TYPE_BLOCKS` als `posterRound`):
  - `summary`, etwa „5 Plakate · verpixelt · Komödie“.
  - `SettingsFields` mit Zahlenfeldern, Auswahlfeldern und Schalter nach dem Muster der Testrunde, darunter der TMDB-Hinweis.
  - `PhoneView` zeigt Plakat, „Plakat 3 von 5“, Punktwert, Antwortenden, falsche Titel und Hilfe. Ist `ANSWER` in `allowedActions`, werden die Hilfe-Titel zu Knöpfen, die `act(ANSWER, { text: titel })` schicken. Das Antwortfeld darunter stellt die Plattform mit „Titel eingeben“ und höchstens 100 Zeichen (`answerField`). Darunter steht klein die Quellenangabe.
  - `SpectatorView` zeigt dasselbe groß und quer als Show, in der Bildsprache des Umfragebretts: Plakat links in voller Höhe in einem goldenen Bühnenrahmen, rechts oben klein „Plakat 3 von 5“ und ein Phasenschild („Buzzer frei!“, „Anna antwortet“ in Teamfarbe, „Gelöst!“, „Nicht erkannt“), darunter der Punktwert als großer goldener Zähler, die Hilfe als große Antwortkacheln (A, B, C …), die falschen Titel klein und unten dezent die Punkte der Runde je Team. Am Fuß stehen TMDB-Logo und Hinweis.
  - Show-Momente am Fernseher, nur live und nur mit Animationen: `pointsDropped` und `helpShown` zählen den Zähler mit einem kleinen Sprung herunter; `helpShown` klappt die Kacheln nacheinander auf; `wrongTitle` blitzt ein rotes ✕ mit dem durchgestrichenen Titel auf; `solved` lässt das Plakat mit kurzem Blitz scharf werden und den Titel groß als Band über dem unteren Rand der Bühne aufklappen; bei `unsolved` gleitet der Titel gedämpft und grau herein, das Plakat wird blass. Ohne den Effekt, etwa nach Neuladen, steht alles still an seinem Platz. Den Titel zeigt der Fernseher erst, wenn die Sicht ihn mit `solution` bringt.
  - In der Phase `over` zeigen beide statt des Plakats den Hinweis „Alle Plakate gespielt“ und die Punkte der Runde je Team.
- **Bild:** Ein `<img>` mit `imageUrl`. Beim Stufenwechsel wird das neue Bild erst getauscht, wenn es geladen ist, damit nichts flackert. Bewegung gibt es nur über Effekte, wie im Vertrag.
- **Quellenangabe:** Das offizielle TMDB-Logo aus der Logo-Seite von TMDB liegt als SVG unter `web/src/rounds/poster/`. Der Hinweistext lautet „Diese Anwendung verwendet die TMDB-API, wird aber von TMDB weder unterstützt noch zertifiziert.“ Das Logo ist kleiner und unauffälliger als das FriendsDuel-Logo, wie TMDB es verlangt.

### 8. Fehlerverhalten

| Fehler | Ort | Folge |
|---|---|---|
| TMDB nicht erreichbar, Zeitüberschreitung, 5xx beim Vorwärmen | `MoviePool` | Warnung im Log; Vorrat bleibt leer oder behält den alten Stand; neuer Versuch nach 5 min |
| TMDB lehnt den Schlüssel ab (401) | `MoviePool` | Fehler im Log mit dem Hinweis auf `FRIENDSDUEL_TMDB_API_KEY`; Vorrat bleibt leer; Rundenstart → `Unavailable` |
| unerwarteter Fehler beim Laden (keine `RestClientException`) | `MoviePool` | Fehler im Log samt Stacktrace; Vorrat bleibt leer oder behält den alten Stand; neuer Versuch nach 5 min |
| Vorrat beim Rundenstart leer | `PosterRoundType.start` | Zustand `Unavailable`: Hinweis für alle, nach 5 s Ende ohne Punkte |
| Original oder Bildliste nicht ladbar beim Bildabruf | `PosterImages` | `503`; die Oberfläche zeigt statt des Bilds „Plakat lädt nicht“, und die Runde läuft weiter. Bei textfreien Plakaten wird auf `posterPath` zurückgegriffen. |
| ungültiger oder veränderter Token | `PosterImageController` | `404`, ohne Unterscheidung des Grundes |
| übergroßes oder nicht lesbares Bild | `TmdbClient`/`PosterRenderer` | wie nicht ladbar (`503`), Warnung im Log |

Keine dieser Stellen läuft in `RoomRegistry.change`, daher blockiert keine Raumänderung.

### 9. Tests

- **Reine Logik** (JUnit): `Reveal`, `TitleMatcher` mit allen Abgleich-Szenarien der Spec, `PosterRoundSettings` mit Grenzen und Ablehnungen, `PosterRenderer` und `PosterImageTokens`.
  - `PosterRenderer` wird an einem erzeugten Testbild geprüft: Ein verpixeltes Bild hat höchstens so viele verschiedene Blockwerte wie Blöcke, und verdeckte Kacheln sind einfarbig.
  - Bei `PosterImageTokens` ist ein veränderter Token ungültig, und derselbe Inhalt ergibt dieselbe Adresse.
- **Zustandsmaschine** wie `TestRoundPlayTest` mit festem Startwert und Zeitpunkten: Stufen, Weckzeitpunkte, Buzzern, Sperre, Hilfe, Nachspielzeit, Auflösung, Punkte, alle gesperrt und `Unavailable`. Dazu JSON hin und zurück.
- **Zusammenspiel mit dem Vertrag:** keine Plattform-Tests in dieser Änderung; Rundenzeit, Weckzeitpunkt, `actInRound` und Antwortfeld prüft `add-room-settings`. Hier prüfen Tests der Zustandsmaschine `checkInput` (100 Zeichen), `PlayerLeft` (Antwortender und „alle gesperrt“) und `WakeUp` mit festen `at`, und die Abnahmetests schicken Titel über `actInRound`.
- **Nachgebautes TMDB:**
  - **Server-Tests:** ein `com.sun.net.httpserver.HttpServer` im Test auf zufälligem Port mit festen JSON-Antworten für `discover`, `images` und erzeugten Testbildern. Er kann auf „nicht erreichbar“ und „401“ umgeschaltet werden. Abnahmetests im Stil von `RoomViews`/`BrowserConnection` spielen eine Runde über WebSocket und prüfen auch, dass keine Nachricht den Titel enthält und ein veränderter Bild-Token 404 ergibt.
  - **Browser-Tests** (`npm run e2e`): ein kleines Node-Skript `web/e2e/fakeTmdb.ts` (`node:http`) mit Fixture-Plakaten als zusätzlicher `webServer` in `playwright.config.ts` auf Port 8091. Damit die übrigen Browser-Tests ohne Schlüssel laufen, startet `playwright.config.ts` ein zweites Paar aus Server und Oberfläche auf den Ports 8082 und 5174. Dieser Server bekommt den Schlüssel `fake-tmdb-key` (`FRIENDSDUEL_TMDB_API_KEY`) und die beiden Basisadressen auf die Nachbildung. `web/vite.config.ts` liest dafür `SERVER_PORT` (Standard 8080) als Ziel der Weiterleitung.
  - **Compose-Tests:** dieselbe Nachbildung als Dienst `tmdb` in einer Override-Datei `web/e2e-compose/compose.fake-tmdb.yaml`. Sie setzt auch die Basisadressen für `server`. Ein Test spielt ein Plakat über die eine Adresse und lädt das Bild über `/poster-images/` von `web`.
- **Oberfläche** (Vitest): Bausteine des Rundentyps mit Sichten jeder Phase, Antwortfeld der Plattform, Quellenangabe auf Fernseher und Handy und keine Quellenangabe bei anderen Rundentypen.

### 10. Betrieb und Sicherheit

- **Compose:**
  - `compose.yaml` setzt `FRIENDSDUEL_TMDB_API_KEY: ${FRIENDSDUEL_TMDB_API_KEY:-}` für `server`.
  - `server` hängt zusätzlich an einem neuen, nicht internen Netz `egress`, über das er TMDB erreicht. `db` bleibt nur intern, und von außen erreichbar bleibt nur `web`. Damit hat `server` erstmals ausgehenden Internetzugang. Das README sagt das.
- **`.env.example`** bekommt den Schlüssel mit Erklärung, wo man ihn bei TMDB bekommt. Das README bekommt ihn in beiden Einstellungstabellen, dazu `friendsduel.tmdb.api-url` und `image-url` als Einstellungen nur für Tests sowie die Quellenangabe.
- **Missbrauch des Bildendpunkts:**
  - Token sind nicht zu erraten (verschlüsselt und authentifiziert).
  - Gezeichnete Bilder liegen im Zwischenspeicher.
  - Je Token zeichnet der Server höchstens einmal gleichzeitig.
  - Ein fremder Aufrufer kann nur Bilder abrufen, deren Adresse er kennt.

## Risks / Trade-offs

- **[Parallele Umsetzung mit `add-survey-board-round`]** Beide Spiele bauen auf demselben Vertrag aus `add-room-settings` auf und ändern dessen Dateien nicht. Gemeinsam berührt bleiben nur wenige Stellen. → Dort nur anhängen, nie umbauen; wer als Zweiter zusammenführt, löst den Konflikt durch Übernehmen beider Zeilen:
  - `web/src/rounds/roundTypes.ts`: je ein Import und ein Eintrag in `ROUND_TYPE_BLOCKS`, hinter den vorhandenen.
  - `README.md`: der Rundentyp in einem eigenen Absatz bzw. eigenen Zeilen der Einstellungstabellen am Ende.
  - Tests, die die Auswahl der Rundentypen erwarten: Filmplakate erscheint nur mit Schlüssel, daher ändert diese Änderung keine solchen Tests; das Umfragebrett passt sie an.
  - `web/e2e/` Hilfen (etwa `lobby.ts`): nur neue Funktionen anhängen, vorhandene nicht ändern.
  `.env.example`, `compose.yaml`, `web/nginx.conf`, `web/vite.config.ts`, `playwright.config.ts`, `web/e2e-compose/` und die TMDB-Einstellungen des Servers ändert nur diese Änderung. `docs/rundentypen.md` ändert keine der beiden. Den Titelabgleich später mit dem Antwortabgleich des Umfragebretts zusammenzuführen, ist eine eigene Änderung.
- **[Plakate zeigen den Titel]** Auch textfreie Plakate fehlen manchmal. Kacheln können dann die Titelschrift früh freilegen. → Textfreie Plakate werden bevorzugt. Ansonsten gehört das zum Spiel, und die Punkte sinken ohnehin mit jeder Stufe.
- **[TMDB-Nutzungsbedingungen]** Die API ist für nicht kommerzielle Nutzung mit Quellenangabe frei. → Die Quellenangabe ist Pflicht der Spec. Der Betreiber nutzt seinen eigenen Schlüssel und stimmt damit selbst den Bedingungen zu. Das README weist darauf hin.
- **[Neue ausgehende Verbindung von `server`]** Das ändert die bisherige Aussage „server hängt allein im internen Netz“. → Nur `server` bekommt `egress`, nicht `db`. Ohne Schlüssel macht der Server keine Verbindung nach außen, denn die Beans existieren dann nicht.
- **[Vorrat unvollständig nach Start]** Kurz nach dem Serverstart oder bei längerem TMDB-Ausfall ist der Vorrat leer, und die Runde zeigt nur den Hinweis. → Die Liste „populär“ wird zuerst geladen, die Wiederholung kommt nach 5 min. Der Raum-Admin kann die Runde überspringen.
- **[Bildlast]** Jedes Gerät lädt je Stufe ein Bild von etwa 30–80 KB. Bei 12 Handys, einem Fernseher und 10 Stufen sind das unter 15 MB je Plakat im lokalen Netz. → Feste Adressen je Stufe erlauben Browser-Zwischenspeicher, und der Server zeichnet jede Stufe nur einmal.
- **[Rundenzeit-Semantik]** Rechnet der Rundentyp mit Serverzeit statt mit dem `at` der Ereignisse, liegen seine Fristen nach einer Pause daneben. → Der Rundentyp kennt keine Uhr; alle Zeitpunkte kommen aus `RoundStart.at` und den Ereignissen, wie es `docs/rundentypen.md` nach `add-room-settings` beschreibt. Die Tests der Zustandsmaschine arbeiten mit festen `at`.
- **[Haupttitel genügt]** „Fluch der Karibik“ zählt für jeden Teil der Reihe. → Das ist gewollte Großzügigkeit. Unter den Ablenkern gibt es keinen Film mit gleichem Haupttitel, und innerhalb einer Runde ist der Film eindeutig.
- **[Raum mit laufender Filmplakat-Runde, Schlüssel entfernt]** Wie bei der abgeschalteten Testrunde lässt sich der Raum nach dem Neustart nicht wiederherstellen. → Das README sagt es. Das ist dasselbe Verhalten wie bisher.
- **[Logo-Datei]** Das offizielle TMDB-Logo muss bei der Umsetzung von der TMDB-Logo-Seite geladen werden. Diese Umgebung erreicht TMDB möglicherweise nicht. → Die Aufgabe nennt die Quelle. Ist sie nicht erreichbar, fragt der Umsetzer nach, statt ein Logo nachzubauen.
- **[Logo fehlt noch]** Abweichung von Entscheidung 7 und Aufgabe 2.4: Die TMDB-Logo-Seite war bei der Umsetzung nicht erreichbar, deshalb zeigen Einstellungen, Fernseher und Handys bisher nur den Hinweistext ohne Logo. → Das Logo kommt unter `web/src/rounds/poster/` dazu, sobald der Nutzer die Logo-Datei liefert.
- **[Nanosekunden in `ScheduledRoomTimer`]** Während dieser Änderung plant `ScheduledRoomTimer` Fristen mit `toNanos()` und `TimeUnit.NANOSECONDS` statt in Millisekunden, weil das Abschneiden auf ganze Millisekunden Aktionen bis zu einer Millisekunde vor ihrem Zeitpunkt laufen ließ (`ScheduledRoomTimerTest`). Das ist eine Korrektur der Plattform außerhalb der Aufgaben und als solche angenommen; `MoviePool` plant seinen eigenen Thread ebenso.

## Migration Plan

1. Ausliefern wie jede Version (`docker compose pull` und `up --detach --wait`). Es gibt keine Datenbankmigration, denn der Zustand liegt im vorhandenen Raum-JSON.
2. Wer den Rundentyp will, legt `FRIENDSDUEL_TMDB_API_KEY` in `.env` an und startet `server` neu. Ohne Schlüssel bleibt alles wie zuvor, nur das neue Netz `egress` ist angelegt.
3. Rückweg: Schlüssel entfernen oder auf die vorige Version gehen. Räume ohne Filmplakat-Runde sind nicht betroffen. Räume mit einer Filmplakat-Runde verhalten sich wie Räume mit abgeschalteter Testrunde.
4. Reihenfolge im Repository: `add-room-settings` zuerst, samt erweitertem Vertrag. Danach erscheinen die `SettingsFields` dieses Rundentyps im Abschnitt „Spiele“, und diese Änderung kann parallel zu `add-survey-board-round` umgesetzt werden.

## Open Questions

- Die genauen Blockbreiten, die Zahl der Kacheln je Stufe und `vote_count.gte=500` sind Startwerte für Spieltests. Sie sind Konstanten und lassen sich ändern, ohne Spec oder Aufbau anzufassen.
