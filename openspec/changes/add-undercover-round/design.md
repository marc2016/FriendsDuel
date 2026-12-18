# Design

## Context

Siehe proposal.md – Why und die Specs `undercover-round` und `undercover-catalog` für das verlangte Verhalten. Ausgangslage:

- Rundentypen folgen dem Vertrag aus `docs/rundentypen.md`: `RoundType<S, R>` auf dem Server mit Einstellungen, unveränderlichem Zustand, `handle`, `allows`, `checkInput`, `viewFor`, `timeLimit` und `pointsOnceOver`, in der Oberfläche ein Eintrag in `ROUND_TYPE_BLOCKS` mit `summary`, `SettingsFields`, `PhoneView`, `SpectatorView` und optional `answerField` und `avatarCues`. Die Dateien des Vertrags ändert ein Spiel nicht.
- Die Plattform zeigt auf dem Handy ihr Antwortfeld, sobald `allows` dem Spieler `ANSWER` erlaubt (`MatchPage`), mit dem festen `answerField` des Rundentyps. `SUGGEST` und `ACCEPT_ANSWER` schickt nur der `PhoneView` über `act`, mit Text oder Auswahlnummer; eine Eingabe nur mit Nummer lässt die Plattform ohne Textprüfung durch (`Room.requireAcceptableText`). `ACCEPT_ANSWER` nimmt sie nur vom Raum-Admin an.
- „Am Zug“ leitet die Plattform aus `allows` ab: Darf nur ein Spieler handeln, steht er im Rahmen als „Am Zug“; dürfen alle, gilt `everyoneAtTurn`. Wird ein Spieler am Zug entfernt und gibt der Rundentyp den Zug bei `PlayerLeft` nicht selbst weiter, folgt `TimeUp`.
- `RoundStart.teams` liefert je Team die verbundenen Spieler in der festen Reihenfolge und einen Startwert `seed` für Zufall. Wer während der Runde beitritt, fehlt dort und spielt ab der nächsten Runde.
- Der Fragenkatalog des Umfragebretts (`de.friendsduel.catalog`, `QuestionSelection`, `PostgresQuestionCatalog`, Startbestand per Flyway `V3`) zeigt das Muster für einen Katalog. Schätzduell (#24) und „Mehrheit gewinnt“ (#29) sehen vor, `QuestionSelection` generisch über Kennung, Gruppe und Nutzung zu machen.
- Die Spielmodi aus `docs/spielmodi.md`: Die Zuschaueransicht ist der Hauptbildschirm am Tisch, und jedes Handy muss die Runde online auch allein tragen. Ein Rundentyp weiß nicht, ob ein Hauptbildschirm offen ist.
- Die Inhaltspakete liegen als Entwurf in `inhaltspakete/` dieser Änderung: `essen-trinken.json`, `alltag.json`, `tiere-natur.json`, `freizeit.json`, `knifflig.json`, zusammen 461 Paare mit `id`, `civilian` (Wort der Mehrheit), `undercover` (Wort des Spions), `difficulty`, `likelyHints[]` (drei Hinweise, die auf beide Wörter passen) und optional `uncertain` mit `note`, dazu am Paket `pack`, `name`, `language` und `reviewed`.

## Goals / Non-Goals

**Goals:**

- Undercover ist ein Rundentyp wie Umfragebrett und Filmplakate und braucht keine Änderung am Vertrag.
- Verteilung, Reihenfolge, Abstimmung, Tipp und Wertung sind reine Logik und ohne Datenbank und Oberfläche testbar.
- Die Sicht des Spions ist von der Sicht eines Spielers der Mehrheit nur am Wort zu unterscheiden.
- Der Katalog der Wortpaare folgt dem Muster der anderen Kataloge, damit sich alle gleich pflegen und sichern lassen.

**Non-Goals:**

- Kein gemeinsamer Katalog mit den Katalogen der anderen Spiele, keine gemeinsame Klasse für den Abgleich getippter Wörter.
- Keine Pflege-Seite und kein Schreibweg für Wortpaare in der App.
- Keine Nutzung der wahrscheinlichen Hinweise im Spiel. Sie dienen nur der Durchsicht.
- Keine Erkennung, ob ein Hauptbildschirm offen ist. Beide Modi nutzen dieselben Sichten.

## Decisions

### 1. Rundentyp im Paket `de.friendsduel.round.undercover`

| Baustein | Aufgabe |
|---|---|
| `UndercoverRoundType` | `id()` `undercover`, `name()` „Undercover“. `offered()` nur, solange der Katalog mindestens ein Paket nennt. Prüft beim `start` erst die Zahl der Spieler, holt dann die Paare aus dem Katalog und meldet sie als gespielt. |
| `UndercoverSettings` | Record `(pairs, pack, packName, clueRounds, secondsPerClue, secondsToVote, points)` mit den Grenzen der Spec im Konstruktor und deutschen Meldungen. `pack` ist `null` für alle Pakete. `packName` speichert den Anzeigenamen mit, damit die Kurzbeschreibung ihn zeigen kann (wie bei „Mehrheit gewinnt“); `checkSettings` prüft, dass er zum Paket passt. |
| `UndercoverChoices` | Alle Pakete aus `allPacks()` für das Formular; eines ohne auswählbares Paar zeigt das Formular als „(keine Paare)“, damit ein so eingestellter Eintrag einen Wert der Auswahl behält. `checkSettings` lehnt ein Paket ab, das `allPacks()` nicht nennt. |
| `UndercoverRound` | Zustand (umgesetzt unter diesem Namen, damit er nicht mit dem Katalogpaket `de.friendsduel.undercover` verwechselt wird): die Paare der Runde vollständig (nur auf dem Server), die Teams aus `RoundStart`, die entfernten Spieler, die Punkte je Team bisher, die Spione der bisherigen Durchgänge und der laufende Durchgang (`Pass`). |
| `Pass` | Ein Durchgang: Nummer, Paar, Spion, Reihenfolge der Hinweisgeber, Hinweise je Hinweisrunde (Spitzname, Text oder leer), Stimmen, Tipp mit Bewertung, Anerkennung, Punkte je Team. |
| `UndercoverPhase` | Versiegelt: `Reading(timeLimit)`, `Clue(round, turn, timeLimit)`, `Voting(timeLimit)`, `Guessing(timeLimit)`, `Revealing(timeLimit)` und `Over` (JSON-Namen `reading`, `clue`, `voting`, `guessing`, `revealing`, `over`). Jede Phase außer `Over` trägt ein `TimeLimit`, damit der Rahmen Restzeit zeigt. |
| `SpyDraw` | Reine Funktion: aus `seed`, Nummer des Durchgangs, teilnehmenden Spielern und bisherigen Spionen den Spion ziehen. Wer im Durchgang davor Spion war, ist ausgeschlossen, solange ein anderer übrig ist. |
| `ClueOrder` | Reine Funktion: aus `teams`, Nummer des Durchgangs und entfernten Spielern die Reihenfolge der Hinweisgeber bilden. Abwechselnd ein Spieler je Team in der Reihenfolge von `teams`, Rest des größeren Teams am Ende; in ungeraden Durchgängen beginnt Rot, in geraden Blau. |
| `UndercoverWordText` | Normalisierung von Hinweis, Tipp und Wörtern, siehe Entscheidung 3. |
| `GuessCheck` | Reine Funktion: Tipp gegen das Wort der Mehrheit, siehe Entscheidung 3. |
| `VoteCount` | Reine Funktion: aus Stimmen und Spion „entlarvt ja/nein“ bestimmen, siehe Entscheidung 4. |
| `UndercoverScoring` | Reine Funktion: aus Spion, Teams, teilnehmenden Spielern, Stimmen, Entlarvung, Tipp und Punkten die Punkte je Team berechnen, siehe Entscheidung 4. |
| `UndercoverView`, `UndercoverEffect` | Sicht und Effekte, siehe Entscheidungen 5 und 6. |

Feste Zeiten: 10 Sekunden zum Ansehen des Worts, 30 Sekunden für den Tipp, 15 Sekunden Auflösung. Nur Hinweis- und Abstimmungszeit sind Einstellungen.

### 2. Ablauf in `handle` und Aktionen

| Ereignis | Phase vorher | Ergebnis |
|---|---|---|
| `TimeUp` | `Reading` | Erste Hinweisrunde, erster Hinweisgeber, Zeit je Hinweis ab `at`. |
| `PlayerActed` mit `ANSWER` | `Clue` | Hinweis für den Spieler an der Reihe merken, Effekt `clueGiven`, weiter zum nächsten Hinweisgeber. |
| `TimeUp` | `Clue` | Spieler an der Reihe ohne Hinweis vermerken, weiter zum nächsten. |
| — | „weiter“ nach dem letzten Hinweisgeber | Nächste Hinweisrunde oder, nach der letzten, `Voting` mit der Abstimmungszeit ab `at`. |
| `PlayerActed` mit `SUGGEST` und Nummer | `Voting` | Stimme merken, Effekt `voted` (nur Spitzname). Haben alle verbliebenen Spieler eine gültige Stimme: Abstimmung auswerten. |
| `TimeUp` | `Voting` | Abstimmung auswerten. |
| — | „Abstimmung auswerten“ | `VoteCount`. Entlarvt: `Guessing` mit 30 Sekunden, Effekt `unmasked` mit dem Spitznamen des Spions. Sonst: Auflösen. |
| `PlayerActed` mit `SUGGEST` und Text | `Guessing` | Tipp mit `GuessCheck` bewerten und merken, Auflösen. |
| `TimeUp` | `Guessing` | Ohne Tipp, gilt als falsch, Auflösen. |
| `PlayerActed` mit `ACCEPT_ANSWER` | `Revealing` | Tipp als anerkannt merken, Punkte des Durchgangs neu rechnen, den Unterschied in den Punkten der Runde ausgleichen, Effekt `guessAccepted`. Die Zeit verlängert sich nicht. |
| `TimeUp` | `Revealing` | Nächster Durchgang mit `Reading` ab `at`, nach dem letzten oder bei weniger als 3 verbliebenen Spielern `Over`. |
| `PlayerLeft` | `Reading`, `Clue`, `Voting`, `Guessing` | Spieler als entfernt merken, aus der Reihenfolge streichen, seine Stimme und Stimmen für ihn verwerfen. War er Spion oder bleiben weniger als 3: Auflösen ohne Punkte. War er an der Reihe: nächster Hinweisgeber mit neuer Zeit ab `at` (der Rundentyp gibt den Zug selbst weiter, daher kein `TimeUp`). In `Voting`: haben danach alle eine gültige Stimme, auswerten. |
| `PlayerLeft` | `Revealing` | Spieler als entfernt merken; Ergebnis des Durchgangs bleibt. |
| `WakeUp` | jede | Keine Änderung; Undercover nutzt keinen Weckzeitpunkt. |
| jedes | `Over` | Keine Änderung. |

„Auflösen“ ruft `UndercoverScoring` (ohne Punkte, wenn wegen Entfernens aufgelöst), legt die Punkte im `Pass` ab, addiert sie zu den Punkten der Runde, setzt `Revealing` mit 15 Sekunden ab `at` und schickt den Effekt `revealed`. `pointsOnceOver` liefert die Summe genau in `Over`.

`start`: Sind in `teams` zusammen weniger als 4 Spieler, beginnt die Runde in `Over`, ohne den Katalog zu fragen. Sonst holt sie die Paare mit `pick` und meldet sie mit `markAsked`; liefert der Katalog keines, beginnt sie ebenfalls in `Over`.

`allows`:

| Aktion | erlaubt |
|---|---|
| `ANSWER` | nur in `Clue` für den Spieler an der Reihe |
| `SUGGEST` | in `Voting` für jeden verbliebenen Spieler der Runde ohne gültige Stimme; in `Guessing` nur für den Spion |
| `ACCEPT_ANSWER` | nur in `Revealing`, wenn der Spion entlarvt war, einen Tipp abgegeben hat, der als falsch gilt, und er noch nicht anerkannt ist; die Rolle prüft die Plattform |
| `BUZZ` | nie |

`checkInput`:

| Phase und Aktion | Prüfung | Meldung |
|---|---|---|
| `Clue`, `ANSWER` | Text höchstens 30 Zeichen | „Der Hinweis ist zu lang.“ |
| `Clue`, `ANSWER` | Normalform enthält nicht die Normalform des eigenen Worts | „Der Hinweis darf dein Wort nicht enthalten.“ |
| `Voting`, `SUGGEST` | Nummer vorhanden und ein verbliebener Spieler der Runde | „Diesen Spieler gibt es nicht.“ |
| `Voting`, `SUGGEST` | Nummer ist nicht der Spieler selbst | „Du kannst nicht für dich selbst stimmen.“ |
| `Guessing`, `SUGGEST` | Text vorhanden, höchstens 40 Zeichen | „Bitte gib ein Wort ein.“ / „Der Tipp ist zu lang.“ |

Die Nummer einer Stimme ist die Stelle des Spielers in `players` der Sicht (Entscheidung 5), die über die Runde gleich bleibt.

**Warum `SUGGEST` für Stimme und Tipp:** Die Plattform zeigt ihr Antwortfeld, sobald `ANSWER` erlaubt ist, und zwar mit einem festen Platzhalter je Rundentyp. Liefe die Abstimmung über `ANSWER`, stünde während der Abstimmung ein leeres Textfeld unter den Knöpfen; liefe der Tipp über `ANSWER`, hieße das Feld „Dein Hinweis“. `SUGGEST` schickt nur der `PhoneView`, mit Nummer für die Stimme und mit Text über den wiederverwendbaren Baustein `AnswerField` für den Tipp. So bleibt der Vertrag unverändert, und die Hinweise nutzen das Antwortfeld der Plattform samt Ablehnung und Wiederherstellen des Texts.

### 3. Hinweis- und Tipp-Abgleich

`UndercoverWordText` normalisiert wie das Umfragebrett: Kleinschreibung, ä/ö/ü/ß umschreiben, Akzente weg, alles außer Buchstaben und Ziffern zu Leerzeichen, führender Artikel (der, die, das, ein, eine) weg, dann Leerzeichen weg. Die Klasse liegt im eigenen Paket, weil laut `docs/rundentypen.md` jedes Spiel seinen Abgleich für sich hat.

- **Hinweis:** abgelehnt, wenn seine Normalform die Normalform des eigenen Worts enthält („kaffeebohne“ enthält „kaffee“). Nur das eigene Wort wird geprüft; die Prüfung gegen das andere Wort würde dem Spion verraten, dass er der Spion ist.
- **Tipp** (`GuessCheck`): richtig, wenn die Normalform gleich der des Worts der Mehrheit ist, wenn eine gleich der anderen plus Pluralendung (`e`, `n`, `en`, `er`, `s`, `nen`) ist und der kürzere Teil mindestens 3 Zeichen hat, oder ab 5 Zeichen der Normalform des Worts mit Damerau-Levenshtein-Abstand 1. Der Abstand ist eine kleine eigene Funktion; eine Bibliothek lohnt dafür nicht.

### 4. Abstimmung und Wertung

`VoteCount` zählt die gültigen Stimmen (Abgeber und Ziel nicht entfernt). Ist das Maximum größer 0 und hat genau ein Spieler das Maximum und ist er der Spion, ist der Spion entlarvt; in allen anderen Fällen nicht.

`UndercoverScoring`:

| Fall | Punkte |
|---|---|
| aufgelöst ohne Punkte (Spion entfernt, weniger als 3 Spieler) | keine |
| nicht entlarvt | Team des Spions: `points`; anderes Team: 0 |
| entlarvt, Tipp richtig oder anerkannt | Team des Spions: `points`; anderes Team: 0 |
| entlarvt, Tipp falsch oder fehlt | je Team: `points` × (Spieler der Mehrheit dieses Teams mit Stimme für den Spion) ÷ (verbliebene Spieler der Mehrheit dieses Teams), kaufmännisch gerundet; ohne Spieler der Mehrheit 0 |

Verbliebene Spieler sind die Spieler aus `teams` ohne die bis zur Auflösung entfernten; wer nicht abgestimmt hat, zählt im Nenner mit. Beim Anerkennen rechnet dieselbe Funktion mit denselben Spielern neu.

### 5. Sichten und Verdecktes

`viewFor` baut eine `UndercoverView` je Empfänger. Alle Felder haben für jeden Empfänger dieselbe Form; Felder, die ein Empfänger nicht sehen darf, sind leer.

| Feld | Inhalt | Wer |
|---|---|---|
| `passNumber`, `passCount` | „Wortpaar 1 von 2“ | alle |
| `phase` | `reading`, `clue`, `voting`, `guessing`, `revealing` | alle |
| `players` | die Spieler der Runde mit Team und Nummer, ohne entfernte, in der Reihenfolge der Hinweisgeber | alle |
| `ownNumber` | die eigene Nummer, damit das Handy keinen Knopf für sich selbst zeigt | nur `Viewer.Player`, der an der Runde teilnimmt; sonst leer |
| `clueRounds` | Zahl der Hinweisrunden für „Hinweisrunde x von y“ | alle |
| `ownWord` | das eigene Wort | nur `Viewer.Player`, der an der Runde teilnimmt; sonst leer |
| `clueRound`, `atClue` | laufende Hinweisrunde und wer an der Reihe ist | alle |
| `clues` | je Hinweisrunde die Hinweise mit Spitzname, Text oder „kein Hinweis“ | alle |
| `voted` | Spitznamen derer mit gültiger Stimme | alle |
| `ownVote` | Spitzname, für den man selbst gestimmt hat | nur dieser `Viewer.Player` |
| `unmasked` | Spitzname des Spions, ab `Guessing` | alle |
| `roundPoints` | Punkte beider Teams in dieser Runde | alle |
| `reveal` | erst in `Revealing`: Spion, Wort der Mehrheit, Wort des Spions, alle Stimmen (wer für wen), entlarvt ja/nein, Tipp mit Bewertung und Anerkennung, ob ohne Punkte aufgelöst, Punkte des Durchgangs je Team | alle |

Die Sicht nennt den Spion vor `Guessing` nirgends, auch nicht dem Spion: `ownWord` ist für ihn ein Wort wie jedes andere. Wortpaare späterer Durchgänge, das andere Wort und die wahrscheinlichen Hinweise stehen in keiner Sicht vor ihrer Zeit. `Viewer.Spectator` bekommt nie `ownWord` und `ownVote`. Was der Raum-Admin zum Anerkennen sehen muss, steht in `reveal` und ist dann für alle aufgedeckt.

### 6. Effekte und Figuren

| Effekt | Inhalt | Wer |
|---|---|---|
| `clueGiven` | Spitzname, Text | alle |
| `voted` | Spitzname | alle |
| `unmasked` | Spitzname des Spions | alle |
| `revealed` | Spion, entlarvt ja/nein, Tipp richtig ja/nein, Punkte je Team | alle |
| `guessAccepted` | Spitzname des Spions, Punkte je Team | alle |

Kein Effekt nennt vor der Auflösung ein Wort oder eine Stimme. `avatarCues`: bei `unmasked` erschrickt die Figur des Spions, bei `revealed` schauen die Figuren eines Teams mit 0 Punkten in diesem Durchgang traurig. Die Sicht ist ohne Effekte vollständig.

### 7. Oberfläche in `web/src/rounds/undercover/`

| Baustein | Inhalt |
|---|---|
| `summary` | „2 Wortpaare · alle Pakete · 2 Hinweisrunden · 30 s je Hinweis · 45 s Abstimmung · 20 Punkte“ |
| `SettingsFields` | Zahlenfelder für Wortpaare, Hinweisrunden, Sekunden je Hinweis, Sekunden Abstimmung, Punkte; Auswahl des Pakets aus `choices` |
| `answerField` | Platzhalter „Dein Hinweis“, `maxLength` 30 |
| `PhoneView` | Oben die Karte mit dem eigenen Wort; Antippen verdeckt und deckt auf, der Zustand liegt nur im Gerät und beginnt nach Laden aufgedeckt. Darunter „Wortpaar x von y“, wer an der Reihe ist, und der Verlauf der Hinweise je Hinweisrunde. In `Voting` ein Knopf je anderem Spieler aus `players`, solange `SUGGEST` erlaubt ist (`act('SUGGEST', { choice })`), danach „Du hast für Carla gestimmt.“ und wer schon abgestimmt hat. In `Guessing` beim Spion ein `AnswerField` mit `label` „Wort der Mehrheit“ und `submitLabel` „Raten“, bei den anderen „Carla ist entlarvt und rät.“. In `Revealing` die Auflösung; steht `ACCEPT_ANSWER` in `allowedActions`, ein Knopf „Tipp anerkennen“. `problem` erscheint am zuletzt benutzten Bedienelement. |
| `SpectatorView` | Kein Wort vor der Auflösung. In `Reading` „Merkt euch euer Wort!“. In `Clue` die Spieler als Reihe in Teamfarbe mit Markierung für den an der Reihe, darunter je Spieler seine Hinweise als Spalten der Hinweisrunden. In `Voting` dieselbe Übersicht mit Haken bei denen, die abgestimmt haben. In `Guessing` „Carla ist der Spion – rät sie das Wort?“. In `Revealing` beide Wörter groß, den Spion hervorgehoben, Pfeile oder Zählung der Stimmen je Spieler, Tipp mit Bewertung und Punkte des Durchgangs. Nur Container-Einheiten und Look-Variablen nach „Die Fernseher-Ansicht“; bei bis zu 12 Spielern und 3 Hinweisrunden ohne Scrollen. |

Am Tisch und online laufen dieselben Bausteine. Das Handy zeigt immer die ganze Runde, weil es online allein tragen muss; am Tisch sieht man dasselbe ohne Wörter groß auf dem Hauptbildschirm. Hinweise werden auch am Tisch getippt, damit der Verlauf auf allen Geräten steht.

### 8. Katalog im Paket `de.friendsduel.undercover`

| Baustein | Aufgabe |
|---|---|
| `UndercoverPack`, `WordPair` | Records: Paket mit Kennung, Anzeigenamen und Zahl auswählbarer Paare; Paar mit Kennung, Paket, Wort der Mehrheit, Wort des Spions und Schwierigkeit. |
| `WordPairRules` | Prüft ein Paar nach „Gültiges Wortpaar“ und nennt die Verstöße; für „gleiche Wörter“ nutzt sie `UndercoverWordText`. |
| `WordPairCatalog` | Schnittstelle: `packs()` nach der Spec „Pakete“, `allPacks()` mit allen Paketen der Tabelle samt Zahl auswählbarer Paare (auch 0), `pick(Optional<String> pack, int count, Set<String> excluded)`, `markAsked(String id)`. |
| `PostgresWordPairCatalog` | Umsetzung in `de.friendsduel.storage` nach dem Muster von `PostgresQuestionCatalog`: eine Abfrage für Paare mit Nutzung, Regeln und Reihenfolge in Java, Upsert für die Nutzung, Zeit aus der `Clock`-Bean. |

Die Reihenfolge der Auswahl ist dieselbe wie beim Fragenkatalog. `QuestionSelection` wird dafür generisch über Kennung, Gruppe und Nutzung, ohne Verhalten zu ändern; Schätzduell (#24) und „Mehrheit gewinnt“ (#29) brauchen dasselbe. Wer zuerst umgesetzt wird, macht `QuestionSelection` generisch, die anderen nutzen es.

Schema (Flyway, Version beim Umsetzen die nächste freie):

| Tabelle | Spalten |
|---|---|
| `undercover_packs` | `id varchar(32)` Primärschlüssel, `name varchar(64) not null`, `position integer not null unique` |
| `undercover_pairs` | `id varchar(16)` Primärschlüssel, `pack varchar(32) not null` Fremdschlüssel, `enabled boolean not null default true`, `content jsonb not null` mit beiden Wörtern und Schwierigkeit |
| `undercover_usage` | `pair_id varchar(16)` Primärschlüssel und Fremdschlüssel mit `on delete cascade`, `last_asked_at timestamptz not null`, `times_asked integer not null` |

`likelyHints`, `uncertain`, `note` und `reviewed` dienen nur der Durchsicht und kommen nicht in die Datenbank.

### 9. Inhaltspakete: Durchsicht und Startbestand

1. Die fünf Pakete liegen mit `reviewed: false` in `inhaltspakete/`. Daraus entsteht `inhaltspakete/zur-durchsicht.md`, eine lesbare Liste je Paket mit beiden Wörtern, Schwierigkeit und den wahrscheinlichen Hinweisen; die Paare, bei denen der Erzeuger unsicher war (Markennamen, regionale Begriffe, Hinweise, die nicht auf beide Wörter passen), stehen oben. Beim Erzeugen wurde geprüft: keine doppelten Paare über alle Pakete, kein Wort in zwei Paaren, kein Hinweis, der eines der beiden Wörter enthält.
2. Die Durchsicht prüft je Paar, ob die Wörter ähnlich genug zum Bluffen und doch unterscheidbar sind, ob die drei Hinweise wirklich auf beide passen, ob die Schwierigkeit stimmt und ob ein Begriff anstößig oder zu unbekannt ist. Paare werden korrigiert oder gestrichen, Kennungen werden nicht neu vergeben. Ein fertig geprüftes Paket bekommt `reviewed: true`.
3. Die Datenmigration des Startbestands wird einmalig aus den Paketen mit `reviewed: true` erzeugt, als `INSERT`-Zeilen mit Dollar-Quoting wie `V3`. Ungeprüfte Pakete kommen nicht hinein. Danach ist die SQL-Datei maßgeblich; der Kopf sagt, dass sie nach der Auslieferung nicht mehr geändert wird.

Die Reihenfolge der Pakete ist „Essen & Trinken“, „Alltag & Zuhause“, „Tiere, Natur & Orte“, „Freizeit, Sport & Kultur“, „Knifflig: feine Unterschiede“. Schwierigkeit heißt hier: „leicht“ = Wörter liegen deutlich auseinander, „mittel“ = gleiche Gruppe mit klaren Unterschieden, „schwer“ = sehr nah beieinander.

### 10. Tests

| Ebene | Gegenstand | Infrastruktur |
|---|---|---|
| Unit | `UndercoverWordText`, `GuessCheck` (gleich, Plural, Tippfehler, zu kurz für Tippfehler), `SpyDraw` (fester Startwert, kein Spion zweimal hintereinander), `ClueOrder` (abwechselnd, ungleich große Teams, wechselnder Beginn, Entfernte), `VoteCount`, `UndercoverScoring` mit allen Szenarien der Wertung, `WordPairRules` | keine |
| Unit | `UndercoverRoundType`: Ablauf über `handle` mit festen Zeitpunkten, `allows`, `checkInput`, `viewFor` je Empfänger (Spion und Mehrheit gleich geformt, Zuschaueransicht ohne Wort, keine Stimmen vor dem Ende, kein späteres Paar), Effekte, Anerkennen, Speichern und Lesen des Zustands mit Jackson | Katalog als Testdouble |
| Daten | Alle Paare der geprüften Pakete sind gültig, kein Paar doppelt, kein Wort in zwei Paaren, kein wahrscheinlicher Hinweis würde als Hinweis zu einem der beiden Wörter abgelehnt | die Pakete als Testdaten |
| Datenbank | `PostgresWordPairCatalog`: Startbestand, Pakete, Schalten, ungültige Zeilen, Auswahl, Vermerk über Neustart | `TestDatabase.migratedDataSource()`, `ArtificialTime` |
| Raum | Eine Runde im Raum mit zu wenigen Spielern, Anhalten, Entfernen am Zug, Entfernen des Spions, spätem Beitritt, Anerkennen nur durch den Raum-Admin und Neustart | bestehende Raum-Tests der Plattform als Vorbild |
| Oberfläche | `PhoneView` (Wort verdecken, Hinweisverlauf, Abstimmung ohne eigenen Knopf, Tipp nur beim Spion, Anerkennen), `SpectatorView` (kein Wort vor der Auflösung) | Vitest mit Testing Library |
| Browser | Eine Runde mit vier Handys und einer Zuschaueransicht: Hinweise, Abstimmung, Tipp, Auflösung, Punkte; Daten der Zuschaueransicht und der Mitspieler ohne fremdes Wort und ohne Stimmen vor dem Ende | Playwright wie `survey-board.spec.ts` |

### 11. Entscheidungen zu den offenen Fragen des Issues

| Offene Frage im Issue | Entscheidung | Grund |
|---|---|---|
| Rundentyp oder eigenes Spiel? | Rundentyp in der Playlist eines FriendsDuel-Abends | nutzt Abend, Teams, Punktestand und Zuschaueransicht ohne neue Plattform |
| Teams oder jeder gegen jeden? | Jeder spielt für sich, Punkte gehen an Teams: Gewinnt der Spion, bekommt sein Team die Punkte; sonst jedes Team anteilig nach seinen richtigen Stimmen | passt zum Abend mit zwei Teams, ohne dass jemand seine Rolle kennen muss |
| Woher kommen die Wortpaare? | Eigener Katalog mit fünf selbst erzeugten Paketen (461 Paare), geprüft vor dem Startbestand | wie bei den anderen Spielen mit Inhaltspaketen |
| Mindestzahl Spieler? | 4 teilnehmende Spieler aus beiden Teams zusammen; im Lauf der Runde mindestens 3 | mit 3 ist der Spion zu leicht zu finden, und ein Durchgang braucht mindestens 3 zum Abstimmen |
| Hinweise getippt oder gesprochen? | Immer getippt, auch am Tisch; sie bleiben für alle sichtbar | der Verlauf ist für die Abstimmung wichtig und muss online wie am Tisch gleich funktionieren |
| Gleichstand bei der Abstimmung | Spion bleibt unentdeckt, keine Stichwahl | einfacher und kürzer; gibt dem Einzelnen eine faire Chance |
| Tipp des Spions | Nur wenn entlarvt, einmal, 30 Sekunden; Raum-Admin kann anerkennen | so steht es im Issue („errät er das Wort der Mehrheit“); Anerkennen fängt Schreibweisen ab |
| „Mr. White“ | nicht Teil dieser Änderung | im Issue als Variante für später genannt |

## Risks / Trade-offs

- [Mit vier Spielern ist Gleichstand häufig, und Gleichstand schützt den Spion] → Bewusst so, damit der Spion als Einzelner gegen die Mehrheit eine Chance hat und die Runde ohne Stichwahl kurz bleibt. Zeigt sich im Spiel, dass der Spion zu oft gewinnt, ist eine Stichwahl eine eigene spätere Änderung.
- [Das Team des Spions profitiert, wenn seine Mitspieler ihn schützen] → Niemand weiß, wer Spion ist, auch der Spion nicht; Mitspieler des Spions punkten selbst nur, wenn sie für ihn stimmen.
- [Teams verschiedener Größe] → Anteilige Punkte bei entlarvtem Spion machen Teams vergleichbar; gewinnt der Spion, bekommt sein Team die vollen Punkte, egal wie groß es ist.
- [Ein Spieler erkennt am Tisch, dass er Spion ist, und blufft] → Das ist das Spiel. Die Plattform verrät die Rolle nicht; der Hauptbildschirm zeigt nie ein Wort vor der Auflösung.
- [Der Tipp-Abgleich lehnt einen gemeinten Treffer ab oder nimmt einen falschen an] → Normalisierung, Plural und ein Tippfehler decken die häufigen Fälle; der Raum-Admin erkennt knappe Treffer an. Zurücknehmen einer Anerkennung ist nicht vorgesehen.
- [Ein Hinweis enthält das eigene Wort in anderer Form, etwa „Teekanne“ beim Wort „Tee“ wird abgelehnt, „Kaffeebohnen“ auch, aber eine Umschreibung wie „Koffein-Brühe“ nicht] → Gewollt: Die Regel fängt das offensichtliche Nennen; den Rest regelt der Tisch.
- [Wortpaare sind Geschmackssache, Markennamen und regionale Begriffe] → Die Durchsicht entscheidet; unsichere Paare stehen oben, und ein schlechtes Paar lässt sich in der Datenbank abschalten.
- [Schätzduell (#24) und „Mehrheit gewinnt“ (#29) legen parallel Flyway-Migrationen an und machen `QuestionSelection` generisch] → Versionen werden beim Umsetzen vergeben; wer später landet, nimmt die nächste freie Nummer und nutzt die schon generische Auswahl.
- [Die Seed-Migration darf nach der Auslieferung nicht mehr geändert werden] → Korrekturen gehen über eine neue Migration, wie beim Fragenkatalog.

## Migration Plan

1. Mit der neuen Version legt Flyway beim nächsten Start die drei Tabellen an und spielt die geprüften Pakete ein, ohne Zutun des Gastgebers.
2. Die Sicherung per `pg_dump` umfasst Wortpaare und Nutzung; das README nennt das neben dem Fragenkatalog.
3. Rückweg: die Vorversion starten. Flyway übergeht unbekannte angewandte Migrationen, die Tabellen bleiben unbeachtet stehen, und ein Raum mit einem Eintrag „Undercover“ in der Playlist lässt sich in der Vorversion nicht wiederherstellen, weil der Rundentyp dort fehlt. Wer zurückgeht, entfernt solche Einträge vorher.
