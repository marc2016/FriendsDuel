# Design

## Context

Siehe proposal.md – Why und die Specs `music-quiz-round`, `music-catalog`, `spectator-display` und `site-admin` für das verlangte Verhalten. Ausgangslage:

- Rundentypen folgen dem Vertrag aus `docs/rundentypen.md`: `RoundType<S, R>` auf dem Server mit Einstellungen, unveränderlichem Zustand, `handle`, `allows`, `checkInput`, `viewFor`, `timeLimit`, `wakeUpAt` und `pointsOnceOver`, in der Oberfläche ein Eintrag in `ROUND_TYPE_BLOCKS` mit `summary`, `SettingsFields`, `PhoneView`, `SpectatorView` und optional `answerField` und `avatarCues`. Die Dateien des Vertrags ändert ein Spiel nicht. `PhoneView` und `SpectatorView` bekommen nur `content` (und auf dem Handy die Aktionen), keine Serverzeit und keinen Hinweis auf eine Pause. Effekte erreichen alle Geräte live und werden nach Neuladen nicht nachgeliefert.
- Die Filmplakate (`de.friendsduel.round.posterround`) zeigen das Muster für eine Buzzer-Runde mit fremder Quelle: Zugriff auf TMDB beim Start, Phase `unavailable` mit Hinweis bei Ausfall, Bilder nur über eine Adresse mit versiegeltem Token (`PosterImageTokens`, `PosterImageController`), sodass ein Gerät nie mehr bekommt als die erreichte Stufe, und den toleranten `TitleMatcher`.
- Die Einstellungen des Hauptadmins (`SiteSettings`, Tabelle `site_settings`) kennen den TMDB-Schlüssel und den Schalter der Testrunde mit Startwert aus der Server-Konfiguration; eine Änderung meldet `SiteSettingsChanged`, und die Räume zeigen ihre Ansicht neu.
- Die Zuschaueransicht spielt Klänge über `web/src/sound/` (`SoundBoard` mit Web Audio, Freischalten per Klick, Stummschalter in `spectatorMuted.ts`). Handys spielen bisher keinen Ton.
- Kataloge: Der Fragenkatalog (`de.friendsduel.catalog`, `PostgresQuestionCatalog`, Startbestand per Flyway `V3`) und die geplanten Kataloge von Schätzduell (#24) und „Mehrheit gewinnt“ (#29) zeigen das Muster: reine Logik für Regeln und Reihenfolge, dünne Postgres-Umsetzung, Startbestand als einmalige Datenmigration aus geprüften JSON-Paketen.
- Die Spielmodi aus `docs/spielmodi.md`: Die Zuschaueransicht ist der Hauptbildschirm am Tisch, und jedes Handy muss die Runde online auch allein tragen. Ein Rundentyp weiß nicht, ob ein Hauptbildschirm offen ist.
- Die Inhaltspakete liegen als Entwurf in `inhaltspakete/`: `achtziger.json` (156 Lieder), `neunziger.json` (108), `zweitausender.json` (110), `deutsch.json` (91), `schlager-party.json` (66), `film-serie.json` (71) und `klassiker.json` (99), zusammen 701. Jedes Lied hat `id`, `title`, `artist`, `year`, `difficulty`, `acceptedTitles`, `acceptedArtists`, `confusions`, `source` (`provider` „deezer“, `trackId` noch leer, `search` als Suchanfrage für die Deezer-Suche) und bei Zweifeln `uncertain` mit Grund; dazu am Paket `pack`, `name`, `language`, `reviewed` und `description`. `year` ist das Jahr der Erstveröffentlichung der gemeinten Aufnahme, ob als Single oder auf einem Album, das frühere.

## Goals / Non-Goals

**Goals:**

- Das Musikquiz ist ein Rundentyp wie Filmplakate und Umfragebrett und braucht keine Änderung am Vertrag.
- Die Ausschnitte kommen aus einer Quelle, die ohne eigene Musikdateien und ohne Schlüssel auskommt, und der Betreiber entscheidet bewusst, ob er sie nutzt.
- Kein Gerät kann ein Lied vor der Auflösung aus den Daten oder dem Ton ablesen, die es bekommt.
- Alle Geräte beginnen einen Ausschnitt so gleichzeitig, wie es die Nachrichten des Servers erlauben, und ein langsames Gerät bekommt keinen Vorteil.
- Abgleich, Wertung und Ablauf sind reine Logik und ohne Datenbank, Deezer und Oberfläche testbar.
- Der Katalog der Lieder folgt dem Muster der übrigen Kataloge.

**Non-Goals:**

- Keine eigenen MP3-Dateien, keine Musikbibliothek der Spieler, keine weiteren Dienste. Die Quelle steckt hinter einer Schnittstelle, damit eine weitere später dazukommen kann, aber diese Änderung baut nur Deezer.
- Kein dauerhaftes Speichern von Hörproben oder Covern, weder auf dem Server noch auf den Geräten über die Runde hinaus.
- Keine Erkennung, ob ein Hauptbildschirm offen ist. Wo der Ton spielt, entscheiden Einstellung und Schalter je Gerät.
- Keine Pflege-Seite für Lieder und keine Änderung an der Sprachantwort (#8).

## Decisions

### 1. Herkunft der Ausschnitte: Hörproben von Deezer, nur über den Server

Betrachtete Wege (Recherche im Issue vom 17.12.2026):

| Weg | Für | Gegen | Entscheidung |
|---|---|---|---|
| Deezer-API, 30-Sekunden-Hörproben | ohne Schlüssel, großer Bestand, laut Entwickler-FAQ ist die 30-Sekunden-Grenze die einzige Einschränkung beim Abspielen | Nutzung unterliegt Deezers Bedingungen; ein öffentliches Spiel mit fremden Hörproben ist eine Grauzone | **gewählt**, aber vom Hauptadmin ausdrücklich einzuschalten |
| iTunes Search API (`previewUrl`) | frei ohne Schlüssel | Apple erlaubt Hörproben nur zur Werbung für Store-Inhalte neben einem Store-Badge, nicht zur Unterhaltung | verworfen |
| Spotify Web API | großer Bestand | `preview_url` für neue Apps seit 27.11.2024 abgeschaltet | verworfen |
| Eigene MP3s, die ein Admin hochlädt | volle Kontrolle | Speicher, Upload, Schnitt, und die Rechte liegen ganz beim Betreiber | später als eigene Änderung möglich |
| Eigene Musikbibliothek eines Spielers | keine fremden Server | Zugriff auf lokale Dateien, kein gemeinsamer Bestand, keine verlässlichen Antworten | verworfen |

So wird Deezer genutzt:

- Der Server fragt `GET https://api.deezer.com/track/{trackId}`. Die Antwort nennt `readable`, `preview` (Adresse einer MP3 mit 30 Sekunden, mit Ablaufzeit signiert), `link` (Seite des Liedes bei Deezer) und `album.cover_medium`. Eine Hörprobe gilt als vorhanden, wenn `readable` wahr und `preview` nicht leer ist. Deezer meldet Fehler mit Status 200 und einem Objekt `error`; Kontingent überschritten (Code 4) und Netzfehler gelten als „nicht erreichbar“, „nicht gefunden“ (Code 800) als „Hörprobe fehlt“.
- Basisadresse `friendsduel.deezer.base-url` (Standard `https://api.deezer.com`), damit Tests einen Ersatzserver nehmen. Zeitlimits 3 Sekunden für den Verbindungsaufbau, 5 Sekunden für die Antwort. Kein Schlüssel, keine Anmeldung, ein neutraler User-Agent.
- Die Geräte sprechen nie mit Deezer. Ausschnitte, Hörprobe und Cover holen sie beim FriendsDuel-Server (Entscheidung 3). Das verbirgt das Lied (Spec „Lied und längere Ausschnitte bleiben verdeckt“) und schickt keine Daten der Spieler an Deezer.
- Der Server hält die Hörproben eines Liedes nur im Arbeitsspeicher (`BoundedCache` wie bei den Plakaten, höchstens 64 Hörproben, rund 30 MB) und nur so lange, wie Runden sie brauchen; nichts landet auf der Platte oder in der Sicherung. Ist die Adresse einer Hörprobe abgelaufen, fragt er `track/{id}` erneut.
- Quellenangabe: In der Auflösung „Hörprobe: Deezer“ mit Deezer-Logo und Link auf `link`, in den Einstellungen des Eintrags ein Hinweis auf Deezer (Deezers Guidelines verlangen Namensnennung und Verweis). Im Admin-Bereich steht neben dem Schalter der Hinweis auf die Nutzungsbedingungen mit Link zu den Guidelines und zur Entwickler-FAQ.
- Rechtlich ist das eine Entscheidung des Betreibers: Der Schalter steht anfangs auf aus, und das README sagt, dass er die aktuellen Bedingungen vorher liest und das Musikquiz für den privaten Spieleabend gedacht ist. Erlauben die Bedingungen den Weg über den Server oder das Kürzen nicht, bleibt der Schalter aus (siehe Risks).

### 2. Schalter im Admin-Bereich

`SiteSettings` bekommt `musicQuizEnabled()` und `switchMusicQuiz(boolean)` unter dem Namen `music-quiz.enabled` in `site_settings`, Startwert `friendsduel.music-quiz.enabled` (Standard `false`), nach dem Muster der Testrunde mit `SiteSettingsChanged`. Die Seite des Hauptadmins zeigt den Schalter mit dem Hinweis aus Entscheidung 1. Ohne Schalter baut kein Baustein eine Verbindung zu Deezer auf; eine Runde, die vor dem Ausschalten begonnen hat, spielt mit ihren schon gewählten Liedern zu Ende und darf dafür Deezer weiter fragen.

### 3. Ausschnitte und Cover über versiegelte Adressen

| Baustein | Aufgabe |
|---|---|
| `DeezerClient` | `track(trackId)` → `DeezerTrack(previewUrl, link, coverUrl)`, `Missing` oder Fehler „nicht erreichbar“, nach Entscheidung 1. |
| `MusicSnippets` | Holt Hörproben und Cover über den `DeezerClient`, legt sie im Zwischenspeicher ab, `preload(trackIds)` lädt im Hintergrund vor. Liefert zu einem Token die Bytes. |
| `SnippetTokens` | Versiegelt `(trackId, Sekunden, Runde)` mit AES-GCM wie `PosterImageTokens`; `Sekunden` ist 2, 5, 10, 20 oder 30 (ganze Hörprobe). `Runde` ist der Startwert der Runde, damit dasselbe Lied in einer späteren Runde eine andere Adresse hat und niemand ein schon aufgelöstes Lied an der Adresse wiedererkennt. Ein Token für ein Cover versiegelt `(trackId, cover, Runde)`. |
| `Mp3Cut` | Reine Funktion: entfernt ID3v2-Kopf und ID3v1-Ende (sie enthalten bei Deezer Titel und Interpret), geht die MP3-Rahmen anhand ihrer Kopfdaten durch und schneidet nach dem Rahmen ab, mit dem die gewünschte Dauer erreicht ist. Kein Umkodieren, keine fremde Bibliothek. |
| `MusicSnippetController` | `GET /music-snippets/{token}` → `audio/mpeg`, `GET /music-covers/{token}` → `image/jpeg`; `Cache-Control: private, max-age=3600`; unbekanntes Token 404, Hörprobe gerade nicht ladbar 503. |

Der Rundentyp erzeugt Tokens nur in `viewFor`, und zwar nur für das, was die Phase erlaubt: den Ausschnitt der laufenden Stufe ab ihrem Vorlauf, die ganze Hörprobe und das Cover erst in der Auflösung. Da das Token versiegelt ist, lässt sich aus einer Adresse keine längere machen. Der Schnitt entsteht auf dem Server, also enthält eine Adresse der Stufe 1 wirklich nur 2 Sekunden.

### 4. Rundentyp im Paket `de.friendsduel.round.musicquiz`

| Baustein | Aufgabe |
|---|---|
| `MusicQuizRoundType` | `id()` `musicQuiz`, `name()` „Musikquiz“. `offered()` nur, wenn `SiteSettings.musicQuizEnabled()` und der Katalog mindestens ein Paket nennt. `start` siehe unten. |
| `MusicQuizSettings` | Record `(songs, pack, difficulty, answers, sound)` mit den Grenzen der Spec im Konstruktor und deutschen Meldungen. `pack` und `difficulty` sind `null` für alle Pakete und gemischt; `answers` ist `TITLE` oder `TITLE_OR_ARTIST`; `sound` ist `EVERY_DEVICE` oder `MAIN_SCREEN`. |
| `MusicQuizChoices` | Alle Pakete aus `allPacks()` mit Kennung und Anzeigenamen für das Formular; ein Paket ohne auswählbares Lied heißt dort „(keine Lieder)“. `checkSettings` lehnt ein Paket ab, das `allPacks()` nicht nennt. |
| `MusicQuiz` | Zustand: die Lieder der Runde vollständig mit Deezer-Kennung (nur auf dem Server), Nummer des laufenden Liedes, Phase, gesperrte Spieler und falsche Antworten des Liedes, entfernte Spieler, Teams aus `RoundStart`, Punkte je Team bisher, Startwert der Runde. |
| `MusicQuizPhase` | Versiegelt: `Unavailable(timeLimit)`, `Loading(stage, timeLimit)`, `Playing(stage, timeLimit)`, `Answering(stage, player, timeLimit)`, `Revealing(result, timeLimit)`, `Over` (JSON-Namen `unavailable`, `loading`, `playing`, `answering`, `revealing`, `over`). Jede außer `Over` trägt ein `TimeLimit`. |
| `Stage` | Die vier Stufen mit Länge (2, 5, 10, 20 Sekunden) und Punkten (40, 30, 20, 10). |
| `SongAnswerMatcher` | Abgleich nach Entscheidung 5. |
| `MusicQuizView`, `MusicQuizEffect` | Sicht und Effekte, siehe Entscheidungen 6 und 7. |

`start`: Ist das Musikquiz ausgeschaltet, beginnt die Runde in `Unavailable` (5 Sekunden, Hinweis „Gerade können keine Hörproben geladen werden.“) und endet ohne Punkte. Sonst holt sie mit `pick` die eingestellte Zahl Lieder, fragt für alle parallel `DeezerClient.track` (zusammen höchstens 5 Sekunden), meldet jedes Lied ohne Hörprobe mit `markPreviewMissing` und holt einmal Ersatz mit diesen als Ausschluss. Ist Deezer nicht erreichbar oder bleibt kein Lied, beginnt sie in `Unavailable`. Die übrigen Lieder meldet sie mit `markPlayed`, stößt `MusicSnippets.preload` an und beginnt mit `Loading(1)` und 10 Sekunden Vorlauf. Das entspricht dem Laden der Filme beim Start der Filmplakate.

Ablauf in `handle`:

| Ereignis | Phase vorher | Ergebnis |
|---|---|---|
| `TimeUp` | `Loading(s)` | `Playing(s)` mit Zeitlimit Länge der Stufe plus 5 Sekunden ab `at`, Effekt `snippetStarted`. |
| `PlayerActed` mit `BUZZ` | `Playing(s)` | `Answering(s, player)` mit 20 Sekunden ab `at`, Effekt `buzzed`. |
| `TimeUp` | `Playing(s)` | Bei `s` < 4 `Loading(s + 1)` mit 2 Sekunden; bei Stufe 4 Auflösen ohne Punkte. |
| `PlayerActed` mit `ANSWER`, richtig | `Answering(s, p)` | Auflösen mit den Punkten von `s` für das Team von `p`, Effekt `solved`. |
| `PlayerActed` mit `ANSWER`, falsch, oder `TimeUp` | `Answering(s, p)` | `p` sperren, falsche Antwort merken (bei `TimeUp` ohne Text), Effekt `wrongAnswer`. Ist niemand mehr frei: Auflösen ohne Punkte. Sonst `Loading(min(s + 1, 4))` mit 2 Sekunden. |
| `PlayerLeft` | `Answering(s, p)` mit `p` | wie `TimeUp` in `Answering`, Spieler zusätzlich als entfernt merken. |
| `PlayerLeft` | sonst | Spieler als entfernt merken; ist im laufenden Lied niemand mehr frei und die Phase `Loading` oder `Playing`: Auflösen ohne Punkte. |
| `PlayerActed` mit `ACCEPT_ANSWER` | `Revealing` ungelöst | Die gewählte falsche Antwort gilt; Punkte der Stufe, in der ihr Spieler gebuzzert hat, für sein Team, Effekt `answerAccepted`. |
| `TimeUp` | `Revealing` | Nächstes Lied mit `Loading(1)` und 5 Sekunden, nach dem letzten `Over`. |
| `TimeUp` | `Unavailable` | `Over`. |
| `WakeUp` | jede | Keine Änderung; das Musikquiz nutzt keinen Weckzeitpunkt. |

„Auflösen“ legt das Ergebnis (Lied, Gewinner mit Punkten oder keiner, falsche Antworten) in `Revealing` mit 12 Sekunden ab und addiert die Punkte zu den Punkten der Runde; ohne Punkte folgt der Effekt `unsolved`. `pointsOnceOver` liefert die Summe genau in `Over`. Gespeichert wird bei jeder falschen Antwort die Stufe, in der gebuzzert wurde, damit das Anerkennen ihre Punkte kennt.

`allows`: `BUZZ` in `Playing` für Spieler aus `teams`, die nicht entfernt und für das Lied nicht gesperrt sind; `ANSWER` in `Answering` nur für den Antwortenden; `ACCEPT_ANSWER` in `Revealing`, solange das Lied ungelöst ist, falsche Antworten mit Text hat und noch keine anerkannt wurde (die Rolle prüft die Plattform); `SUGGEST` nie. `checkInput`: `ANSWER` mit höchstens 100 Zeichen („Die Antwort ist zu lang.“); `ACCEPT_ANSWER` mit `choice` als Nummer einer falschen Antwort mit Text, sonst „Diese Antwort gibt es nicht.“. `answerField` mit Platzhalter „Titel“ oder „Titel oder Interpret“ je nach Einstellung und `maxLength` 100.

Weil „am Zug“ in `Playing` für alle freien Spieler gilt und in `Answering` nur für den Antwortenden, nimmt die Plattform beim Entfernen genau das Verhalten aus der Tabelle an: Entfernen des Antwortenden schickt `PlayerLeft` und behandelt ihn danach selbst wie eine abgelaufene Antwortzeit, also folgt kein `TimeUp`, weil `allows` ihm nach `PlayerLeft` nichts mehr erlaubt.

### 5. Abgleich der Antwort

Der `TitleMatcher` der Filmplakate wird nach `de.friendsduel.round.matching` verschoben und öffentlich, mit `matches(String typed, Collection<String> candidates)`; die Filmplakate rufen ihn mit deutschem Titel und Originaltitel auf, ihr Verhalten und ihre Tests bleiben unverändert. `SongAnswerMatcher` bereitet Antwort und jeden Kandidaten vorher gleich auf:

1. Klammerzusätze `( … )` und `[ … ]` entfernen.
2. Einen Zusatz nach „ - “ entfernen, wenn er eines der Wörter „Remaster“, „Remastered“, „Radio Edit“, „Single Version“, „Album Version“, „Live“, „Mix“, „Edit“, „Version“, „Mono“, „Stereo“ enthält.
3. Einen Zusatz ab „feat.“, „ft.“, „featuring“ oder „with“ am Ende entfernen.

Kandidaten sind `title` und `acceptedTitles`, bei `TITLE_OR_ARTIST` zusätzlich `artist` und `acceptedArtists`; ein leerer Kandidat nach dem Aufbereiten wird übergangen. Danach entscheidet der `TitleMatcher` mit seinen Regeln (Umlaute, Akzente, Satzzeichen, Artikel, Tippfehler ab 6 Zeichen). Teile eines Duos („Simon & Garfunkel“) zählen nur, wenn das Paket sie als weitere Interpreten nennt; das hält der Abgleich bewusst streng, die Pakete pflegen die Varianten. `confusions` spielen beim Abgleich keine Rolle; sie dienen der Durchsicht und der Anzeige in der Auflösung. Für Fälle, die der Abgleich zu Unrecht ablehnt, gibt es das Anerkennen durch den Raum-Admin.

### 6. Sichten und Verdecktes

`viewFor` baut eine `MusicQuizView` je Empfänger, für alle gleich bis auf `allowedActions`, die die Plattform hinzufügt:

| Feld | Inhalt | Ab wann |
|---|---|---|
| `songNumber`, `songCount` | „Lied 3 von 5“ | immer |
| `phase`, `stage`, `points` | Phase, Stufe 1–4, Punktwert der Stufe | immer |
| `firstSongOfRound` | wahr im Vorlauf des ersten Liedes, für die Bitte um Freischalten | `loading` |
| `snippetUrl`, `snippetSeconds` | `/music-snippets/{token}` der laufenden Stufe und ihre Länge | `loading`, `playing` |
| `answering` | Spitzname des Antwortenden | `answering` |
| `wrongAnswers` | je falscher Antwort Spitzname, Team, Text (leer bei abgelaufener Zeit), Stufe | immer |
| `roundPoints` | Punkte beider Teams in dieser Runde | immer |
| `sound` | Einstellung `everyDevice` oder `mainScreen` | immer |
| `unavailable` | Hinweistext | `unavailable` |
| `reveal` | Titel, Interpret, Jahr, `coverUrl`, `previewUrl` (ganze Hörprobe), `deezerLink`, Verwechslungen, Gewinner mit Team und Punkten oder keiner, anerkannte Antwort | `revealing` |

Vor der Auflösung enthält keine Sicht und kein Effekt etwas vom Lied außer dem versiegelten Ausschnitt-Token. Die Adresse ändert sich mit jeder Stufe, auch beim Wiederholen von Stufe 4, damit Geräte sie neu laden.

### 7. Effekte, gleicher Start und Figuren

| Effekt | Inhalt | Wer |
|---|---|---|
| `snippetStarted` | Nummer des Liedes, Stufe | alle |
| `buzzed` | Spitzname | alle |
| `wrongAnswer` | Spitzname, Team, Text | alle |
| `solved` | Spitzname, Team, Punkte | alle |
| `unsolved` | – | alle |
| `answerAccepted` | Spitzname, Team, Punkte | alle |

Der gleichzeitige Start nutzt, dass die Plattform einen Effekt allen Geräten im selben Zug schickt. Im Vorlauf steht die Adresse des Ausschnitts in der Sicht; jedes Gerät lädt und dekodiert ihn. `snippetStarted` ist das Startsignal: Ein Gerät mit fertigem Ausschnitt spielt sofort, eins ohne merkt sich den Empfangszeitpunkt und spielt nach dem Laden ab der Stelle „jetzt minus Empfang“, wenn sie noch im Ausschnitt liegt. Die Unterschiede zwischen Geräten sind damit die Laufzeit einer Nachricht, im Heimnetz und Mobilfunk meist unter 200 ms. Verlässt die Sicht die Phase `playing`, hört jedes Gerät auf. `solved` und `unsolved` starten die ganze Hörprobe aus `reveal.previewUrl`; der Beginn des nächsten Vorlaufs beendet sie. Weil Effekte nach Neuladen nicht nachkommen, spielt ein neu geladenes Gerät erst den nächsten Ausschnitt, wie die Spec verlangt.

Betrachtet und verworfen: ein Startzeitpunkt in der Sicht, den jedes Gerät mit der Serverzeit vergleicht. Das wäre genauer, aber `PhoneView` und `SpectatorView` bekommen keine Serverzeit, und Zeitpunkte im Inhalt einer Sicht verschiebt die Plattform beim Anhalten nicht. Beides bräuchte eine Änderung am Vertrag. Ebenso verworfen: eine Meldung „fertig geladen“ jedes Geräts vor dem Start; sie bräuchte eine neue Aktion, und ein hängendes Gerät hielte alle auf.

`avatarCues`: `wrongAnswer` erschreckt die Figur des Spielers, `unsolved` macht die Figuren beider Teams traurig. Punkte bringen die Plattform-Reaktionen ohnehin.

### 8. Ton auf den Geräten

| Baustein | Inhalt |
|---|---|
| `useSnippetPlayer` | Ein `AudioContext` je Gerät, lädt Adressen aus der Sicht mit `fetch` und `decodeAudioData`, startet bei `snippetStarted` (über `useLatestShowMoment`), setzt bei spätem Laden an der laufenden Stelle ein, stoppt beim Phasenwechsel. Meldet „lädt“, „bereit“, „nicht ladbar“ für die Anzeige. |
| `SoundUnlock` | Die Bitte „Tippe hier, um den Ton einzuschalten“. Ein Tippen ruft `AudioContext.resume()` und stoppt die Weitergabe des Ereignisses, damit es nichts auslöst. Läuft gerade ein Ausschnitt, setzt das Gerät wie beim späten Laden an der laufenden Stelle ein; ebenso, wenn jemand `SoundSwitch` mitten im Ausschnitt einschaltet. Erscheint auf dem Handy, solange der Ton dort an ist und der Kontext gesperrt ist, in jeder Phase der Runde; der Vorlauf von 10 Sekunden vor dem ersten Lied gibt Zeit dafür. |
| `SoundSwitch` | „Ton auf diesem Gerät“ auf dem Handy. Anfangswert aus `sound`, die Wahl liegt in `sessionStorage` unter Raum-Code und Nummer der Runde, übersteht also Neuladen und gilt nur für diese Runde. |

Die Zuschaueransicht spielt immer, solange sie nicht stumm geschaltet ist; sie liest den Stummschalter aus `spectatorMuted.ts`, und dasselbe Klicken, das ihre Klänge freischaltet, schaltet auch den Kontext des Musikquiz frei. Die Plattform-Klänge (Buzzer, Punkte) spielen weiter nur auf der Zuschaueransicht; das hält die geänderte Anforderung „Ton am Fernseher“ fest.

### 9. Oberfläche in `web/src/rounds/musicQuiz/`

| Baustein | Inhalt |
|---|---|
| `summary` | „5 Lieder · alle Pakete · gemischt · nur Titel · Ton überall“, sonst etwa „3 Lieder · Hits der 80er · leicht · Titel oder Interpret · Ton am Hauptbildschirm“ |
| `SettingsFields` | Zahlenfeld Lieder, Auswahl Paket, Schwierigkeit, Antwort, Ton; Hinweis „Die Hörproben kommen von Deezer.“ |
| `PhoneView` | Kopf „Lied x von y“, Stufe, Punktwert; im Vorlauf Countdown-Text „Gleich geht es los“ und Ladezustand; während des Ausschnitts eine Klangwellen-Animation; wer antwortet; falsche Antworten mit Namen; `SoundSwitch` und `SoundUnlock`; in der Auflösung Cover, Titel, Interpret, Jahr, Gewinner, Verwechslungen, Deezer-Logo mit Link, für den Raum-Admin bei ungelöstem Lied je falscher Antwort „Anerkennen“ (`act('ACCEPT_ANSWER', { choice })`). Buzzer und Antwortfeld stellt die Plattform. |
| `SpectatorView` | Dasselbe groß, ohne Bedienelemente: im Spiel eine große Klangwellen-Animation mit Stufe und Punktwert, in der Auflösung das Cover als Mittelpunkt, Titel und Interpret darunter, Quellenangabe am unteren Rand. Nur Container-Einheiten und Look-Variablen nach „Die Fernseher-Ansicht“. |
| `avatarCues` | nach Entscheidung 7 |

Am Tisch und online laufen dieselben Bausteine; nur der Ton unterscheidet sich nach Entscheidung 8.

### 10. Katalog im Paket `de.friendsduel.music`

| Baustein | Aufgabe |
|---|---|
| `MusicPack`, `Song` | Records: Paket mit Kennung, Anzeigenamen, Zahl auswählbarer Lieder; Lied mit Kennung, Paket, Titel, Interpret, Jahr, Schwierigkeit, weiteren Titeln, weiteren Interpreten, Verwechslungen, Deezer-Kennung. |
| `SongRules` | Prüft ein Lied nach „Gültiges Lied“ und nennt die Verstöße; das laufende Jahr kommt aus der `Clock`-Bean. |
| `MusicCatalog` | Schnittstelle: `packs()`, `allPacks()`, `pick(Optional<String> pack, Optional<Difficulty> difficulty, int count, Set<String> excluded)`, `markPlayed(String id)`, `markPreviewMissing(String id)`. |
| `PostgresMusicCatalog` | Umsetzung in `de.friendsduel.storage` nach dem Muster von `PostgresQuestionCatalog`: eine Abfrage für Lieder mit Nutzung, Regeln und Reihenfolge in Java, Upserts für die Nutzung, Zeit aus der `Clock`-Bean. |

Die Reihenfolge „nie gespielt zuerst, zufällig, dann am längsten nicht gespielt“ ist dieselbe wie beim Fragenkatalog. Das Schätzduell (#24) macht `QuestionSelection` dafür generisch über Kennung, Gruppe und Nutzung; landet das Musikquiz zuerst, übernimmt es diesen Schritt, ohne das Verhalten des Fragenkatalogs zu ändern. Neu ist nur die Folge der Gruppen beim Auffüllen: Paket und Schwierigkeit, gleiches Paket mit anderer Schwierigkeit, andere Pakete mit der Schwierigkeit, alle übrigen.

Schema (Flyway, Version beim Umsetzen die nächste freie):

| Tabelle | Spalten |
|---|---|
| `music_packs` | `id varchar(32)` Primärschlüssel, `name varchar(64) not null`, `position integer not null unique` |
| `music_songs` | `id varchar(16)` Primärschlüssel, `pack varchar(32) not null` Fremdschlüssel, `enabled boolean not null default true`, `deezer_track_id bigint`, `content jsonb not null` mit Titel, Interpret, Jahr, Schwierigkeit, weiteren Titeln, weiteren Interpreten und Verwechslungen |
| `music_usage` | `song_id varchar(16)` Primärschlüssel und Fremdschlüssel mit `on delete cascade`, `last_played_at timestamptz`, `times_played integer not null default 0`, `preview_missing_at timestamptz` |

`uncertain`, `reviewed`, `description` und `source.search` dienen nur der Durchsicht und kommen nicht in die Datenbank.

### 11. Inhaltspakete: Durchsicht, Deezer-Kennungen und Startbestand

1. Die sieben Pakete liegen mit `reviewed: false` in `inhaltspakete/`, dazu `zur-durchsicht.md`, eine lesbare Liste je Paket mit Titel, Interpret, Jahr, Schwierigkeit, weiteren Antworten und Verwechslungen; die Einträge, bei denen der Erzeuger unsicher war, stehen oben.
2. Die Durchsicht prüft Titel, Interpret und Jahr gegen eine verlässliche Quelle, streicht Dubletten, prüft, dass keine weitere Antwort zu einem anderen Lied passt, gleicht die Schwierigkeit ab und korrigiert oder streicht falsche Einträge, ohne Kennungen neu zu vergeben.
3. Für jedes Lied wird die Deezer-Kennung gesucht: Ein kleines Hilfsskript außerhalb der App fragt `GET /search?q=<source.search>` und schlägt die Treffer vor; ein Mensch wählt die gemeinte Aufnahme (Original, nicht Live, Remix, Karaoke oder Cover), hört die ersten 2 Sekunden der Hörprobe an, ob sie nicht stumm sind, und trägt `trackId` ein. Lieder ohne passende Hörprobe werden gestrichen.
4. Ein fertig geprüftes Paket bekommt `reviewed: true`. Die Datenmigration des Startbestands wird einmalig aus den Paketen mit `reviewed: true` und nur aus Liedern mit `trackId` erzeugt, als `INSERT`-Zeilen mit Dollar-Quoting wie `V3`. Danach ist die SQL-Datei maßgeblich; ihr Kopf sagt, dass sie nach der Auslieferung nicht mehr geändert wird.

Die Reihenfolge der Pakete ist „Hits der 80er“, „Hits der 90er“, „Hits der 2000er & 2010er“, „Deutsche Hits“, „Schlager & Party“, „Film- & Serienmusik“, „Klassiker der 50er bis 70er“. Bei Instrumentalstücken und Titelmelodien in „Film- & Serienmusik“ nennen die Pakete den Film oder die Serie als weiteren Titel, weil man sie so kennt.

### 12. Tests

| Ebene | Gegenstand | Infrastruktur |
|---|---|---|
| Unit | `SongAnswerMatcher` mit allen Szenarien des Abgleichs; `TitleMatcher` mit den bestehenden Tests der Filmplakate unverändert; `Mp3Cut` (Dauer, Rahmengrenzen, ID3 entfernt) | MP3-Testdateien aus Stille, im Test erzeugt oder als kleine Fixture ohne Musik |
| Unit | `MusicQuizRoundType`: Ablauf über `handle` mit festen Zeitpunkten, `allows`, `checkInput`, `viewFor` (nichts vom Lied vor der Auflösung, Token nur der laufenden Stufe), Effekte, Punkte, Speichern und Lesen des Zustands mit Jackson | Katalog, `DeezerClient` und `MusicSnippets` als Testdoubles |
| Unit | `SongRules`, Reihenfolge und Auffüllen der Auswahl mit festem Zufall | keine |
| Integration | `DeezerClient` gegen einen Ersatzserver: Hörprobe, fehlende Hörprobe, Fehlerobjekt, Zeitüberschreitung; `MusicSnippetController`: Token, Schnitt, 404, 503 | MockWebServer oder WireMock wie bei TMDB |
| Datenbank | `PostgresMusicCatalog`: Startbestand, Pakete, Schalten, ungültige Zeilen, Auswahl, Vermerke über Neustart, 30 Tage fehlende Hörprobe | `TestDatabase.migratedDataSource()`, `ArtificialTime` |
| Raum | Eine Runde im Raum mit Anhalten, Entfernen, spätem Beitritt, Neustart und Ausschalten mitten in der Runde | bestehende Raum-Tests der Plattform als Vorbild |
| Oberfläche | `PhoneView`, `SpectatorView`, `useSnippetPlayer` (Start beim Effekt, später Einstieg, Stopp), `SoundSwitch`, `SoundUnlock`, `SettingsFields`, `summary` | Vitest mit Testing Library, `AudioContext` als Testdouble |
| Browser | Eine Runde mit zwei Handys und einer Zuschaueransicht: Vorlauf, Buzzern, falsche und richtige Antwort, Auflösung; Daten der Geräte ohne Titel und Deezer-Kennung vor der Auflösung | Playwright wie die Tests der Filmplakate, Deezer durch einen Ersatzserver mit stummen MP3s |

## Risks / Trade-offs

- [Deezers Bedingungen erlauben den Weg über den Server, das Kürzen oder ein Quiz nicht, oder ändern sich] → Der Schalter ist anfangs aus, der Betreiber liest die Bedingungen vor dem Einschalten, Admin-Bereich und README sagen das. Fällt die Prüfung negativ aus, bleibt das Musikquiz aus, bis eigene MP3s als weitere Quelle kommen; die Quelle steckt hinter `MusicSnippets`, Rundentyp und Katalog hängen nicht an Deezer.
- [Hörproben verschwinden oder sind regional gesperrt] → Prüfung beim Start mit Ersatz, Vermerk „Hörprobe fehlte“ mit 30 Tagen Pause, Anzeige auf dem Gerät, wenn ein Ausschnitt trotzdem nicht lädt.
- [Deezers Kontingent (rund 50 Anfragen in 5 Sekunden je Adresse)] → Je Runde höchstens etwa 20 Anfragen beim Start, danach nur bei abgelaufener Adresse; Hörproben im Zwischenspeicher teilen sich alle Räume.
- [Unterschiedliche Laufzeiten der Nachrichten] → Bis etwa 200 ms Versatz bleiben; bei 2 Sekunden Stufe 1 ist das spürbar, aber für einen Spieleabend vertretbar und ohne Vertragsänderung nicht besser zu machen. Ein langsames Gerät setzt an der laufenden Stelle ein und gewinnt nichts.
- [Anhalten während eines Ausschnitts] → Die Rundenansicht erfährt das Anhalten nicht; ein schon laufender Ausschnitt spielt zu Ende (höchstens 20 Sekunden), Buzzern und neue Ausschnitte ruhen trotzdem, weil die Plattform weder Aktionen noch `TimeUp` weiterreicht.
- [Die ersten 2 Sekunden einer Hörprobe sind still oder nichtssagend] → Die Durchsicht hört sie an (Entscheidung 11). Ein Feld für einen späteren Startpunkt in der Hörprobe kann folgen, wenn das oft vorkommt.
- [Titel und Interpret in den MP3-Metadaten] → `Mp3Cut` entfernt ID3-Kopf und -Ende; ein Test prüft, dass der ausgelieferte Ausschnitt keine Zeichenkette des Titels enthält.
- [Browser sperren Ton] → Bitte um Freischalten mit langem ersten Vorlauf; ohne Freischalten bleibt das Spiel bedienbar.
- [Mehrere Handys am Tisch spielen versetzt] → Standard ist „Ton auf jedem Gerät“, weil online sonst niemand etwas hört; am Tisch stellt der Raum-Admin „nur auf dem Hauptbildschirm“ ein, und jedes Handy kann den Ton abschalten.
- [Eine generierte Angabe ist falsch] → Durchsicht jedes Liedes, unsichere oben, ein Lied lässt sich in der Datenbank abschalten, und der Raum-Admin kann eine zu Unrecht abgelehnte Antwort anerkennen.
- [Schätzduell (#24) und „Mehrheit gewinnt“ (#29) legen parallel Flyway-Migrationen an und machen `QuestionSelection` generisch] → Versionen werden beim Umsetzen vergeben; wer später landet, nimmt die nächste freie Nummer und übernimmt die schon generische Auswahl.
- [Seed-Migration darf nach der Auslieferung nicht mehr geändert werden] → Korrekturen gehen über eine neue Migration, wie beim Fragenkatalog.

## Migration Plan

1. Mit der neuen Version legt Flyway beim nächsten Start die drei Tabellen an und spielt die geprüften Pakete ein, ohne Zutun des Gastgebers. Das Musikquiz bleibt aus, bis der Hauptadmin es einschaltet oder `FRIENDSDUEL_MUSIC_QUIZ_ENABLED=true` als Startwert gesetzt ist.
2. Die Sicherung per `pg_dump` umfasst Lieder und Nutzung, aber keine Hörproben; das README nennt das neben dem Fragenkatalog und erklärt den Schalter und den Hinweis zu Deezer.
3. Rückweg: die Vorversion starten. Flyway übergeht unbekannte angewandte Migrationen, Tabellen und der Eintrag `music-quiz.enabled` bleiben unbeachtet stehen, und ein Raum mit einem Eintrag „Musikquiz“ in der Playlist lässt sich in der Vorversion nicht wiederherstellen, weil der Rundentyp dort fehlt. Wer zurückgeht, entfernt solche Einträge vorher.

## Nachtrag zur Umsetzung

- **Deezer-Kennungen.** Alle 683 Lieder haben eine Deezer-Kennung, am 18.12.2026 mit der Suche des Servers gegen das echte Deezer ermittelt, die Treffer mit Zusätzen von Hand geprüft und vier Kennungen von Hand gesetzt. Zusätzlich trägt jedes Lied eine Suche (`artist:"…" track:"…"`). Ein später eingefügtes Lied ohne Kennung sucht der Server beim ersten Spielen mit beiden Anfragen (gespeicherte Suche, dann „Interpret Titel“): Er nimmt aus allen Treffern einen mit gleichem Interpreten und Titel, zuerst ohne Zusatz, dann mit Remaster-, Single- oder Radio-Zusatz, nie eine Live-, Unplugged-, Remix-, Karaoke-, Cover-, Weihnachts- oder Sprachfassung, und speichert die Nummer in `music_songs.deezer_track_id`. Ein Lied ist gültig mit Kennung oder Suche.
- **`TitleMatcher` bleibt** im Paket der Filmplakate und bekommt `matchesAny`; der Abgleich der Lieder nutzt ihn von dort, statt ihn zu verschieben.
- **Inhaltsregel.** 11 Lieder wurden nach der Regel in AGENTS.md gestrichen (Krieg, Gewalt, Eroberer, Katastrophen). 7 weitere fehlen, weil Deezer nur Live-, Remix- oder Neuaufnahmen hat (Irgendwie, irgendwo, irgendwann; Skandal im Sperrbezirk; Zwei kleine Italiener; Tanze Samba mit mir; Knight Rider Theme; Biene Maja; Push It). 683 bleiben. Berichtigt: „Schifoan“, „Concerning Hobbits“, „Live Is Life“ (die alten Schreibweisen zählen weiter).
