# Design

## Context

Siehe proposal.md – Why und die Specs `drawing-round` und `drawing-catalog` für das verlangte Verhalten. Ausgangslage:

- Rundentypen folgen dem Vertrag aus `docs/rundentypen.md`: `RoundType<S, R>` auf dem Server mit Einstellungen, unveränderlichem Zustand, `handle`, `allows`, `checkInput`, `viewFor`, `timeLimit`, `wakeUpAt` und `pointsOnceOver`, in der Oberfläche ein Eintrag in `ROUND_TYPE_BLOCKS` mit `summary`, `SettingsFields`, `PhoneView`, `SpectatorView` und optional `answerField` und `avatarCues`. Die Dateien des Vertrags ändert ein Spiel nicht.
- Heute führt jede angenommene Aktion dazu, dass die Plattform den Raum in Postgres speichert (`RoomRegistry.change` → `RoomStore.save`) und jedem Gerät seine ganze Sicht neu schickt. Eingaben sind höchstens 200 Zeichen lang (`Room.MAX_INPUT_LENGTH`), und die Aktionen sind `BUZZ`, `ANSWER`, `SUGGEST` und `ACCEPT_ANSWER`. Für eine Zeichnung, die mehrmals pro Sekunde wächst, reicht das nicht: Jedes Strichstück würde den Raum speichern und allen Geräten die ganze Zeichnung neu schicken.
- `allows` kennt keine Uhrzeit. Was sich zu einem Zeitpunkt ändern soll, etwa das Ende der Zeit nur fürs eigene Team, schaltet ein Rundentyp über `wakeUpAt` und `WakeUp`.
- `PhoneView` und `SpectatorView` bekommen die Restzeit nicht; sie zeigt der Rahmen der Plattform.
- Den toleranten Abgleich getippter Antworten gibt es schon beim Umfragebrett: `AnswerText` (Kleinschreibung, Umlaute, Akzente, Satzzeichen, führender Artikel) und `AnswerMatcher` (genau, mit Tippfehlern je nach Länge, enthalten) in `de.friendsduel.round.surveyboard`, beide paketintern.
- Der Fragenkatalog des Umfragebretts (`de.friendsduel.catalog`, Tabellen `categories`, `questions`, `question_usage`, Startbestand per Flyway `V3`) zeigt das Muster für einen Katalog: reine Logik für Regeln und Reihenfolge (`QuestionRules`, `QuestionSelection`), eine dünne Postgres-Umsetzung in `de.friendsduel.storage`, Startbestand als einmalige Datenmigration aus einer JSON-Vorlage der Änderung. Schätzduell (#24) und „Mehrheit gewinnt“ (#29) folgen demselben Muster und machen `QuestionSelection` generisch.
- Die Spielmodi aus `docs/spielmodi.md`: Die Zuschaueransicht ist der Hauptbildschirm am Tisch, und jedes Handy muss die Runde online auch allein tragen. Ein Rundentyp weiß nicht, ob ein Hauptbildschirm offen ist.
- Die Inhaltspakete liegen als Entwurf in `inhaltspakete/` dieser Änderung: `tiere.json`, `gegenstaende.json`, `essen.json`, `berufe.json`, `freizeit.json`, `redewendungen.json`, zusammen 669 Begriffe mit `id`, `term`, `accepted`, `nearMisses`, `difficulty` und optional `uncertain`, dazu am Paket `pack`, `name`, `language` und `reviewed`.

## Goals / Non-Goals

**Goals:**

- „Zeichnen & Raten“ ist ein Rundentyp wie Umfragebrett und Filmplakate. Was der Vertrag für Live-Striche nicht kann, kommt als eine kleine, allgemeine Erweiterung des Vertrags, die vorher umgesetzt wird.
- Ablauf, Wertung, Erkennen der Tipps und das Lesen der Striche sind reine Logik und ohne Datenbank und Oberfläche testbar.
- Striche kommen bei allen Geräten schnell an, ohne bei jedem Strich den Raum zu speichern oder allen Geräten die ganze Sicht zu schicken.
- Der Katalog der Zeichenbegriffe folgt dem Muster des Fragenkatalogs, damit sich alle Kataloge gleich pflegen und sichern lassen.

**Non-Goals:**

- Kein eigener Kanal am Vertrag vorbei, etwa ein zweiter WebSocket nur für Striche.
- Keine Vektor-Grafik-Bibliothek und kein Zeichenprogramm; die Fläche kann Striche, Radierer und Löschen.
- Kein gemeinsamer Katalog für alle Spiele. Zeichenbegriffe haben eine andere Form als Umfrage- oder Schätzfragen.
- Keine Pflege-Seite und kein Schreibweg für Zeichenbegriffe in der App.
- Keine Erkennung, ob ein Hauptbildschirm offen ist. Beide Modi nutzen dieselben Sichten.

## Decisions

### 1. Voraussetzung: Erweiterung des Vertrags für Live-Striche (eigene, vorgezogene Änderung)

Was „Zeichnen & Raten“ vom Vertrag zusätzlich braucht, ist allgemein und kommt als eigene Änderung mit eigenem Issue, wie das Zahlenfeld (#35) für das Schätzduell. Diese Änderung beschreibt nur, was sie davon nutzt; Namen und Form legt die Vertragsänderung fest.

| Erweiterung | Zweck |
|---|---|
| Aktion `DRAW` in `RoundAction` | Bedienung einer Zeichenfläche des Rundentyps durch einen Spieler: ein Strichstück als `text` oder ein Befehl als `choice`. Die Plattform zeigt dafür kein eigenes Bedienelement; der `PhoneView` schickt sie mit `act`. |
| Längere Eingabe für `DRAW` | Die Schutzgrenze der Plattform für `text` ist bei `DRAW` 2.000 statt 200 Zeichen. |
| Leichter Schritt `RoundStep.light(state, effects)` | Die Plattform übernimmt den Zustand, schickt nur die Effekte an die Empfänger und schickt keine neuen Sichten. Sie speichert den Raum nicht sofort, sondern höchstens alle 2 Sekunden, spätestens mit dem nächsten gewöhnlichen Schritt und beim Herunterfahren. |
| Alle Show-Momente seit der letzten Sicht | Ein Hook neben `useLatestShowMoment`, der alle Effekte eines Rundentyps seit der letzten Sicht in ihrer Reihenfolge liefert. Er gilt unabhängig davon, ob das Gerät Animationen abgeschaltet hat, weil Striche Inhalt sind und keine Bewegung. |

Bis die Erweiterung da ist, kann diese Änderung mit Katalog, Erkennen der Tipps und Wertung beginnen (Tasks 1, 2.1 und 2.2 sowie `PictureScoring`); ausgeliefert wird das Spiel erst danach.

### 2. Rundentyp im Paket `de.friendsduel.round.drawingguess`

| Baustein | Aufgabe |
|---|---|
| `DrawingGuessRoundType` | `id()` `drawingGuess`, `name()` „Zeichnen & Raten“. `offered()` nur, solange der Katalog mindestens ein Paket nennt. Holt beim `start` die Begriffe und Ersatzbegriffe aus dem Katalog und meldet sie alle als gezeichnet. |
| `DrawingGuessSettings` | Record `(picturesPerTeam, pack, difficulty, secondsToDraw, ownTeamSeconds, points)` mit den Grenzen der Spec im Konstruktor und deutschen Meldungen. `pack` und `difficulty` sind `null` für alle Pakete und gemischt. |
| `DrawingGuessChoices` | Alle Pakete aus `allPacks()` mit Kennung und Anzeigenamen für das Formular (`settingsChoices()`); eines ohne auswählbaren Begriff zeigt das Formular als „(keine Begriffe)“. `checkSettings` lehnt ein Paket ab, das `allPacks()` nicht nennt. |
| `DrawingGuess` | Zustand: Teams aus `RoundStart`, entfernte Spieler, die Begriffe der Bilder und die Ersatzbegriffe vollständig (nur auf dem Server), Nummer des laufenden Bildes, die Stelle je Team in der Reihenfolge der Zeichner, Phase, Zeichnung, Tipp-Verlauf und Punkte je Team bisher. |
| `PicturePhase` | Versiegelt: `Preparing(timeLimit, drawer, swapped)`, `Drawing(timeLimit, drawer, stealing)`, `Revealing(timeLimit, drawer, result)` und `Over` (JSON-Namen `preparing`, `drawing`, `revealing`, `over`). Die ersten drei tragen ein `TimeLimit`, damit der Rahmen Restzeit und Zeitbalken zeigt. |
| `Drawing` (Zeichnung) | Liste von Strichen, jeder mit Kennung, Werkzeug (Farbe 0 bis 5 oder Radierer) und Punkten in der kompakten Schreibweise aus Entscheidung 4. Zählt Striche und Punkte für die Grenze „Das Bild ist voll.“. |
| `StrokeText` | Reine Funktion: Text eines Strichstücks lesen und prüfen oder mit Meldung ablehnen. |
| `GuessJudge` | Reine Funktion: Tipp gegen Begriff, Varianten und „knapp daneben“-Tipps prüfen; Ergebnis `Correct`, `Near` oder `Wrong`. |
| `PictureScoring` | Reine Funktion: Punkte aus Punkten je Bild, Zeitlimit und Zeitpunkt des richtigen Tipps, aufgerundet, mindestens 1. |
| `DrawingGuessView`, `DrawingGuessEffect` | Sicht und Effekte, siehe Entscheidungen 6 und 7. |

Reihenfolge der Zeichner: Die Bilder gehen abwechselnd an Rot und Blau, beginnend mit Rot. Ein Team ohne Spieler in `teams` bekommt keine Bilder. Innerhalb eines Teams nimmt die Runde den nächsten nicht entfernten Spieler aus `teams` ab der Stelle des Teams und rückt die Stelle danach weiter, nach dem letzten wieder zum ersten. Der erste Zeichner eines Teams ist damit der, der laut Plattform in dieser Runde an der Reihe ist.

Ablauf in `handle`:

| Ereignis | Phase vorher | Ergebnis |
|---|---|---|
| `PlayerActed` `DRAW` mit `choice` 1 („Los“) | `Preparing` | `Drawing` mit Zeitlimit ab `at`. Ist `ownTeamSeconds` 0 oder hat das Team des Zeichners keinen anderen nicht entfernten Spieler, gleich mit `stealing`. |
| `PlayerActed` `DRAW` mit `choice` 2 („Anderer Begriff“) | `Preparing`, noch nicht getauscht, Ersatzbegriff vorhanden | Nächsten Ersatzbegriff zum Begriff des Bildes machen, `swapped` setzen. Zeitlimit unverändert. |
| `PlayerActed` `DRAW` mit `choice` 3 („Alles löschen“) | `Drawing` | Zeichnung leeren, Effekt `cleared`, gewöhnlicher Schritt. |
| `PlayerActed` `DRAW` mit `text` | `Drawing` | Strichstück an die Zeichnung hängen, Effekt `stroke` mit dem Strichstück, **leichter Schritt**. |
| `PlayerActed` `ANSWER` | `Drawing` | `GuessJudge`. `Correct`: Auflösen mit Ratendem und Punkten aus `PictureScoring`. `Near` und `Wrong`: Eintrag im Tipp-Verlauf, Effekt `guessed`. |
| `WakeUp` | `Drawing` ohne `stealing` | `stealing` setzen. |
| `TimeUp` | `Preparing` | `Drawing` wie bei „Los“, mit Zeitlimit ab `at`. |
| `TimeUp` | `Drawing` | Auflösen ohne Ratenden. |
| `TimeUp` | `Revealing` | Nächstes Bild mit `Preparing` ab `at`, nach dem letzten `Over`. |
| `PlayerLeft` Zeichner | `Preparing`, `Drawing` | Spieler als entfernt merken, Auflösen ohne Ratenden. |
| `PlayerLeft` anderer Spieler | jede außer `Over` | Spieler als entfernt merken. Hat in `Drawing` das Team des Zeichners danach keinen anderen Spieler, `stealing` setzen. |
| jedes | `Over` | Keine Änderung. |

„Auflösen“ setzt `Revealing` mit 6 Sekunden ab `at`, legt das Ergebnis (Ratender, Team, Punkte oder niemand) ab, addiert die Punkte zu den Punkten der Runde, leert den Tipp-Verlauf erst beim nächsten Bild und schickt `solved` oder `unsolved`. `pointsOnceOver` liefert die Summe genau in `Over`. Eine Runde ohne Begriffe oder ohne Zeichner beginnt gleich in `Over` und liefert keine Punkte. Die Vorbereitung dauert 8 Sekunden.

`wakeUpAt` nennt in `Drawing` ohne `stealing` den Beginn des Zeitlimits plus `ownTeamSeconds`, sonst nichts.

`allows`:

| Aktion | erlaubt |
|---|---|
| `DRAW` | nur dem Zeichner, in `Preparing` (Befehle 1 und 2) und `Drawing` (Strichstück und Befehl 3) |
| `ANSWER` | in `Drawing` jedem nicht entfernten Spieler aus `teams` außer dem Zeichner, der im Team des Zeichners ist oder `stealing` gilt |
| andere | nie |

Damit zeigt die Plattform das Feld für Tipps genau denen, die raten dürfen, und lehnt Tipps vor dem Stehlen und zwei fast gleichzeitige richtige Tipps nach dem ersten mit „Das ist gerade nicht erlaubt.“ ab, weil das Bild dann schon in `Revealing` ist.

`checkInput`: Bei `ANSWER` über 40 Zeichen „Der Tipp ist zu lang.“. Bei `DRAW` mit `text` prüft `StrokeText` die Schreibweise („Dieser Strich ist ungültig.“) und die Grenze von 1.000 Strichen und 20.000 Punkten („Das Bild ist voll.“); bei `choice` lehnt er „Anderer Begriff“ ohne Ersatzbegriff oder nach einem Tausch mit „Es gibt keinen anderen Begriff mehr.“ ab und unbekannte Befehle mit „Das ist gerade nicht erlaubt.“.

### 3. Erkennen der Tipps mit dem Abgleich des Umfragebretts

`AnswerText` und die Tippfehler-Regeln aus `AnswerMatcher` (Abstand, erlaubte Tippfehler 0 unter 6, 1 unter 10, sonst 2 Buchstaben) wandern in ein gemeinsames Paket `de.friendsduel.round.answers` und werden dort öffentlich. Das Umfragebrett nutzt sie unverändert weiter; seine bestehenden Tests sichern das. So gibt es die Regel nur einmal, und ein Tipp wird so erkannt wie eine Antwort am Brett.

`GuessJudge` prüft in dieser Reihenfolge, jeweils gegen Begriff und Varianten:

1. Entspricht der Tipp nach `AnswerText` genau einem „knapp daneben“-Tipp: `Near`. Das geht den Tippfehlern vor, damit „Drachen“ beim Begriff „Drache“ nicht als richtig gilt.
2. Genau gleich oder innerhalb der erlaubten Tippfehler: `Correct`.
3. Enthält der Tipp den Begriff oder eine Variante als ganze Wörter und hat höchstens zwei weitere Wörter: `Correct`. Die Grenze verhindert, dass eine Aufzählung vieler Begriffe trifft.
4. Ist der Tipp mindestens 4 Buchstaben lang und Teil des Begriffs oder einer Variante, oder ist bei einem Begriff ab 5 Buchstaben der Abstand genau eins mehr als erlaubt: `Near`.
5. Sonst `Wrong`.

### 4. Striche: kompakte Schreibweise, leichte Schritte, Effekte

Die Zeichenfläche hat das Seitenverhältnis 4 : 3 und ein festes Raster von 1.000 × 750 Punkten. Jedes Gerät rechnet seine Fläche darauf um; so liegt ein Strich überall an derselben Stelle.

Ein Strichstück ist Text der Form `<Strichnummer>:<Werkzeug>:<Punkte>`. Die Strichnummer zählt je Bild ab 1, das Werkzeug ist `0` bis `5` für Schwarz, Rot, Blau, Grün, Gelb und Braun oder `e` für den Radierer, und jeder Punkt sind 4 Zeichen, x und y je zweistellig zur Basis 36. Ein Strich besteht aus einem oder mehreren Strichstücken mit derselben Nummer; ein neues Stück derselben Nummer setzt den Strich fort. Ein Strichstück hat höchstens 400 Punkte. `StrokeText` lehnt alles andere ab, auch eine Strichnummer, die kleiner ist als die des letzten Strichs.

Die Zeichenfläche auf dem Handy zeichnet sofort selbst und schickt alle 60 Millisekunden, solange der Finger unten ist, die neuen Punkte als Strichstück mit `act('DRAW', { text })`. Der Server hängt sie an die Zeichnung und antwortet mit einem leichten Schritt mit dem Effekt `stroke`; die anderen Geräte zeichnen das Stück aus dem Effekt nach. Mit jeder gewöhnlichen Sicht (Tipp, Löschen, Phasenwechsel, Neuladen) kommt die ganze Zeichnung in derselben Schreibweise, und die Oberfläche zeigt Sicht plus die Strichstücke aus Effekten seit dieser Sicht (Entscheidung 1).

Der Radierer zeichnet in Hintergrundfarbe mit dreifacher Breite. „Alles löschen“ ist ein gewöhnlicher Schritt, damit jedes Gerät sicher eine leere Zeichnung bekommt.

### 5. Feld für Tipps über die Plattform

Der Tipp kommt als `ANSWER` mit Text über das Antwortfeld der Plattform. Der Rundentyp setzt `answerField` auf Platzhalter „Dein Tipp“ und `maxLength` 40. Ablehnungen, Leeren des Felds und Wiederherstellen des Texts regelt die Plattform. Nach einem falschen oder knappen Tipp kommt eine neue Sicht mit dem Eintrag im Tipp-Verlauf, das Feld leert sich, und der Spieler kann gleich weiterraten.

### 6. Sichten und Verdecktes

`viewFor` baut eine `DrawingGuessView` je Empfänger:

| Feld | Inhalt | Wer |
|---|---|---|
| `pictureNumber`, `pictureCount` | „Bild 2 von 4“ | alle |
| `phase` | `preparing`, `drawing`, `revealing`, `over` | alle |
| `drawer`, `drawerTeam` | wer zeichnet | alle |
| `term` | der Begriff des laufenden Bildes | in `Preparing` und `Drawing` nur `Viewer.Player` mit dem Spitznamen des Zeichners; in `Revealing` alle |
| `canSwap` | ob „Anderer Begriff“ geht | nur der Zeichner |
| `stealing`, `stealAtRemainingSeconds` | ob das andere Team raten darf, sonst ab welcher Restzeit | alle |
| `strokes` | die Zeichnung in der Schreibweise aus Entscheidung 4 | alle |
| `guesses` | Tipp-Verlauf: Spitzname, Team und bei falschen Tipps der Text, bei knappen nur die Markierung „nah dran“ | alle |
| `ownNearGuesses` | die eigenen knappen Tipps mit Text | nur `Viewer.Player` mit diesem Spitznamen |
| `roundPoints` | Punkte beider Teams in dieser Runde | alle |
| `result` | erst in `Revealing`: Ratender, Team, Punkte oder niemand | alle |

Varianten, „knapp daneben“-Tipps, spätere Begriffe und Ersatzbegriffe stehen in keiner Sicht und keinem Effekt; der Begriff nur beim Zeichner, bis aufgelöst ist. Das sichert die Spec „Begriff bleibt verdeckt“. `stealAtRemainingSeconds` ist Zeit zum Zeichnen minus Zeit nur fürs eigene Team; zusammen mit der Restzeit im Rahmen ergibt das „Stehlen ab 50 s Restzeit“, ohne dass der Rundentyp die Uhr kennt.

### 7. Effekte und Figuren

| Effekt | Inhalt | Wer | Schritt |
|---|---|---|---|
| `stroke` | ein Strichstück | alle | leicht |
| `cleared` | – | alle | gewöhnlich |
| `guessed` | Spitzname, Team, bei falschem Tipp der Text, bei knappem nur „nah dran“ | alle | gewöhnlich |
| `solved` | Ratender, Team, Punkte, Begriff | alle | gewöhnlich |
| `unsolved` | Begriff | alle | gewöhnlich |

Die Oberfläche lässt bei `guessed` den neuen Eintrag im Tipp-Verlauf aufspringen und bei `solved` den Begriff groß erscheinen. `avatarCues` macht bei `unsolved` die Figuren des Teams des Zeichners traurig und bei `solved` durch das andere Team ebenfalls die Figuren des Teams des Zeichners. Die Sicht ist ohne Effekte vollständig.

### 8. Oberfläche in `web/src/rounds/drawingGuess/`

| Baustein | Inhalt |
|---|---|
| `summary` | „2 Bilder je Team · alle Pakete · gemischt · 80 s (30 s eigenes Team) · 10 Punkte“ |
| `SettingsFields` | Zahlenfelder für Bilder je Team, Sekunden, Sekunden nur fürs eigene Team, Punkte; Auswahl von Paket aus `choices` und Schwierigkeit |
| `PhoneView` | Zeichner in `Preparing`: Begriff groß, „Los“, „Anderer Begriff“ solange `canSwap`, Hinweis „Keine Buchstaben oder Zahlen zeichnen“. Zeichner in `Drawing`: Begriff oben, `DrawingPad`, Farbknöpfe, Radierer, „Alles löschen“, `problem` unter der Fläche. Ratende: „Anna zeichnet“, `DrawingBoard` in Breite des Handys, Tipp-Verlauf (die letzten Einträge, eigene knappe Tipps mit „Knapp daneben!“), ohne Feld für Tipps „Stehlen ab 50 s Restzeit“. Auflösung für alle: Begriff, Zeichnung, Ergebnis. Das Feld für Tipps stellt die Plattform darunter. |
| `SpectatorView` | `DrawingBoard` so groß wie möglich in der Rundenansicht, daneben oder darunter „Anna zeichnet“ und der Tipp-Verlauf; in `Preparing` „Anna zeichnet gleich“; in der Auflösung der Begriff groß über der Zeichnung mit Ergebnis. Nur Container-Einheiten und Look-Variablen nach „Die Fernseher-Ansicht“. |
| `DrawingBoard` | Zeigt die Zeichnung aus `strokes` plus die Strichstücke aus Effekten seit der Sicht auf einem `canvas` im Seitenverhältnis 4 : 3, skaliert auf die Größe des Containers. |
| `DrawingPad` | `DrawingBoard` mit Eingabe über Pointer Events (Finger, Stift, Maus), `touch-action: none`, sammelt Punkte und schickt Strichstücke nach Entscheidung 4. |

Die Zeichenfläche ist ein weißes Blatt mit festen Stiftfarben, in jedem Look gleich; das ist die einzige Stelle ohne Look-Variablen, damit ein Bild auf allen Geräten gleich aussieht. Der Rahmen um das Blatt nutzt `frame` und die Look-Variablen. Am Tisch und online laufen dieselben Bausteine; das Handy eines Ratenden zeigt die Zeichnung immer, weil es online allein tragen muss.

### 9. Katalog im Paket `de.friendsduel.drawing`

| Baustein | Aufgabe |
|---|---|
| `DrawingPack`, `DrawingTerm` | Records: Paket mit Kennung, Anzeigenamen und Zahl auswählbarer Begriffe; Begriff mit Kennung, Paket, Text, Varianten, „knapp daneben“-Tipps und Schwierigkeit. |
| `DrawingTermRules` | Prüft einen Begriff nach „Gültiger Zeichenbegriff“ und nennt die Verstöße; vergleicht dafür mit `AnswerText` aus Entscheidung 3. |
| `DrawingCatalog` | Schnittstelle: `packs()`, `allPacks()` (auch Pakete mit 0 auswählbaren Begriffen), `pick(Optional<String> pack, Optional<Difficulty> difficulty, int count, Set<String> excluded)`, `markDrawn(String id)`. |
| `PostgresDrawingCatalog` | Umsetzung in `de.friendsduel.storage` nach dem Muster von `PostgresQuestionCatalog`: eine Abfrage für Begriffe mit Nutzung, Regeln und Reihenfolge in Java, Upsert für die Nutzung, Zeit aus der `Clock`-Bean. |

Die Reihenfolge „nie gezeichnet zuerst, zufällig, dann am längsten nicht gezeichnet“ kommt aus dem generischen `QuestionSelection`. Ist das Schätzduell (#24) schon umgesetzt, nutzt diese Änderung dessen generische Fassung; sonst macht sie `QuestionSelection` selbst generisch, ohne Verhalten zu ändern. Die Stufen des Auffüllens (Paket und Schwierigkeit, Paket, Schwierigkeit, Rest) sind eine geordnete Liste von Gruppen, die `pick` der Reihe nach leert.

Die Runde fordert beim Start so viele Begriffe an, wie sie Bilder hat, und noch einmal so viele als Ersatzbegriffe, in einem Aufruf, damit sich beide nicht überschneiden. Sie meldet alle als gezeichnet, auch Ersatzbegriffe, die niemand sieht; das hält `handle` frei von Aufrufen an den Katalog.

Schema (Flyway, Version beim Umsetzen die nächste freie):

| Tabelle | Spalten |
|---|---|
| `drawing_packs` | `id varchar(32)` Primärschlüssel, `name varchar(64) not null`, `position integer not null unique` |
| `drawing_terms` | `id varchar(16)` Primärschlüssel, `pack varchar(32) not null` Fremdschlüssel, `enabled boolean not null default true`, `difficulty varchar(8) not null`, `content jsonb not null` mit Begriff, Varianten und „knapp daneben“-Tipps |
| `drawing_usage` | `term_id varchar(16)` Primärschlüssel und Fremdschlüssel mit `on delete cascade`, `last_drawn_at timestamptz not null`, `times_drawn integer not null` |

`uncertain` und `reviewed` dienen nur der Durchsicht und kommen nicht in die Datenbank.

### 10. Inhaltspakete: Durchsicht und Startbestand

1. Die sechs Pakete liegen mit `reviewed: false` in `inhaltspakete/`. Daraus entsteht `inhaltspakete/zur-durchsicht.md`, eine lesbare Liste je Paket mit Begriff, Schwierigkeit, Varianten und „knapp daneben“-Tipps; die Einträge, bei denen der Erzeuger unsicher war, stehen oben mit dem Grund.
2. Die Durchsicht prüft, ob sich jeder Begriff in 80 Sekunden zeichnen lässt, ob die Varianten wirklich dasselbe meinen und vollständig sind (Plural, Schreibweisen, regionale Namen), ob die „knapp daneben“-Tipps falsch, aber nah dran sind, streicht Dubletten und gleicht die Schwierigkeit ab. Kennungen werden nicht neu vergeben. Ein fertig geprüftes Paket bekommt `reviewed: true`.
3. Die Datenmigration des Startbestands wird einmalig aus den Paketen mit `reviewed: true` erzeugt, als `INSERT`-Zeilen mit Dollar-Quoting wie `V3`. Danach ist die SQL-Datei maßgeblich; der Kopf sagt, dass sie nach der Auslieferung nicht mehr geändert wird.

Die Reihenfolge der Pakete ist „Tiere“, „Gegenstände & Alltag“, „Essen & Trinken“, „Berufe & Figuren“, „Freizeit, Orte & Fahrzeuge“, „Redewendungen & Wortbilder“.

### 11. Tests

| Ebene | Gegenstand | Infrastruktur |
|---|---|---|
| Unit | `GuessJudge` mit allen Szenarien des Erkennens und von „Knapp daneben“, `PictureScoring`, `StrokeText`, `DrawingTermRules` | keine |
| Unit | Gemeinsamer Abgleich nach dem Umzug: bestehende Tests von `AnswerMatcher` und Umfragebrett unverändert grün | keine |
| Unit | `DrawingGuessRoundType`: Ablauf über `handle` mit festen Zeitpunkten, Reihenfolge der Zeichner, `allows` je Phase und Team, `wakeUpAt`, `viewFor` je Empfänger (nichts Verdecktes), leichte und gewöhnliche Schritte, Speichern und Lesen des Zustands mit Jackson | Katalog als Testdouble |
| Datenbank | `PostgresDrawingCatalog`: Startbestand, Pakete, Schalten, ungültige Zeilen, Auswahl mit Schwierigkeit und Auffüllen, Vermerk über Neustart | `TestDatabase.migratedDataSource()`, `ArtificialTime` |
| Raum | Eine Runde im Raum mit Anhalten, Entfernen von Zeichner und Ratendem, spätem Beitritt und Neustart | bestehende Raum-Tests der Plattform als Vorbild |
| Oberfläche | `PhoneView` für Zeichner und Ratende, `SpectatorView`, `DrawingBoard` (Sicht plus Effekte, Skalierung), `DrawingPad` (Punkte sammeln, Strichstücke im Takt, Radierer, Löschen) | Vitest mit Testing Library |
| Browser | Eine Runde mit drei Handys und einer Zuschaueransicht: zeichnen, Strich erscheint bei den anderen, falscher, knapper und richtiger Tipp, Stehlen, Auflösung, Punkte; Daten der Mitspieler ohne Begriff | Playwright wie `survey-board.spec.ts` |

## Risks / Trade-offs

- [Die Vertragserweiterung verzögert sich] → Das Spiel wird erst danach ausgeliefert. Katalog, Erkennen der Tipps und Wertung (Tasks 1, 2.1 und 2.2 sowie `PictureScoring`) hängen nicht davon ab und können vorher beginnen.
- [Große Zeichnungen machen jede gewöhnliche Sicht groß] → Kompakte Schreibweise mit 4 Zeichen je Punkt und die Grenze von 20.000 Punkten halten eine volle Zeichnung unter etwa 100 KB; übliche Zeichnungen haben wenige tausend Punkte.
- [Ein Absturz verliert die letzten Striche] → Leichte Schritte speichern höchstens alle 2 Sekunden; mehr geht bei einem Absturz nicht verloren. Ein geordneter Neustart speichert alles.
- [Viele Strichstücke belasten Server und Netz] → Ein Strichstück je 60 Millisekunden nur beim Zeichner, ohne Speichern und ohne Sichten; Effekte gehen nur an die Geräte des Raums.
- [Der Zeichner schreibt Buchstaben oder das Wort] → Ein Hinweis auf dem Handy des Zeichners; gegen Schummeln bleibt die Runde ein Spiel unter Freunden, und der Raum-Admin kann die Runde überspringen.
- [Varianten sind zu großzügig oder zu streng, oder ein „knapp daneben“-Tipp ist eigentlich richtig] → Die Durchsicht prüft genau das, unsichere Einträge stehen oben, und ein schlechter Begriff lässt sich in der Datenbank abschalten.
- [Ein Spieler rät mit vielen kurzen Tipps durch] → Jeder falsche Tipp steht für alle sichtbar im Verlauf, und Aufzählungen in einem Tipp zählen nicht. Eine Grenze für Tipps pro Sekunde gibt es in der ersten Version nicht.
- [Größere Teams haben mehr Ratende] → So gewollt und wie bei den anderen Rundentypen; jedes Team zeichnet gleich viele Bilder.
- [Schätzduell (#24) und „Mehrheit gewinnt“ (#29) legen parallel eigene Flyway-Migrationen an und machen `QuestionSelection` generisch] → Die Versionen werden beim Umsetzen vergeben; wer später landet, nimmt die nächste freie Nummer und die schon generische Auswahl.
- [Die Seed-Migration darf nach der Auslieferung nicht mehr geändert werden] → Korrekturen gehen über eine neue Migration, wie beim Fragenkatalog.

## Migration Plan

1. Zuerst wird die Vertragserweiterung für Live-Striche ausgeliefert; sie ändert für bestehende Rundentypen nichts.
2. Mit der neuen Version legt Flyway beim nächsten Start die drei Tabellen an und spielt die geprüften Pakete ein, ohne Zutun des Gastgebers.
3. Die Sicherung per `pg_dump` umfasst Zeichenbegriffe und Nutzung; das README nennt das neben dem Fragenkatalog.
4. Rückweg: die Vorversion starten. Flyway übergeht unbekannte angewandte Migrationen, die Tabellen bleiben unbeachtet stehen, und ein Raum mit einem Eintrag „Zeichnen & Raten“ in der Playlist lässt sich in der Vorversion nicht wiederherstellen, weil der Rundentyp dort fehlt. Wer zurückgeht, entfernt solche Einträge vorher.
