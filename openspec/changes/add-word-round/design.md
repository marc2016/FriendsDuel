# Design

## Context

Siehe proposal.md – Why und die Specs `word-round` und `word-catalog` für das verlangte Verhalten. Ausgangslage:

- Rundentypen folgen dem Vertrag aus `docs/rundentypen.md`: `RoundType<S, R>` auf dem Server mit Einstellungen, unveränderlichem Zustand, `handle`, `allows`, `checkInput`, `viewFor`, `timeLimit`, `wakeUpAt` und `pointsOnceOver`, in der Oberfläche ein Eintrag in `ROUND_TYPE_BLOCKS` mit `summary`, `SettingsFields`, `PhoneView`, `SpectatorView` und optional `answerField` und `avatarCues`. Die Dateien des Vertrags ändert ein Spiel nicht.
- Die Plattform zeigt auf dem Handy von selbst einen Buzzer, solange `BUZZ` erlaubt ist, und ihr eines Antwortfeld, solange `ANSWER` erlaubt ist (`MatchPage`). Aktionen, die nur der `PhoneView` schickt, sind `SUGGEST` und `ACCEPT_ANSWER`; die zweite nimmt die Plattform nur vom Raum-Admin an. Eine Eingabe ist `RoundInput(text, choice)`; eine Ablehnung auf eine Aktion des `PhoneView` erscheint dort als `problem`, solange die Aktion erlaubt bleibt.
- Das Umfragebrett normalisiert getippte Antworten in `AnswerText` und erkennt Tippfehler in `AnswerMatcher`. Laut `docs/rundentypen.md` hat jedes Spiel seinen toleranten Abgleich für sich.
- Der Fragenkatalog des Umfragebretts (`de.friendsduel.catalog`, Tabellen `categories`, `questions`, `question_usage`, Startbestand per Flyway `V3`) zeigt das Muster für einen Katalog: reine Logik für Regeln und Reihenfolge in `QuestionSelection`, eine dünne Postgres-Umsetzung in `de.friendsduel.storage`, Startbestand als einmalige Datenmigration aus einer JSON-Vorlage der Änderung.
- Die Spielmodi aus `docs/spielmodi.md`: Die Zuschaueransicht ist der Hauptbildschirm am Tisch, und jedes Handy muss die Runde online auch allein tragen. Ein Rundentyp weiß nicht, ob ein Hauptbildschirm offen ist.
- Die Inhaltspakete liegen als Entwurf in `inhaltspakete/` dieser Änderung: `klassiker.json`, `essen-trinken.json`, `alltag-zuhause.json`, `freizeit-kultur.json`, zusammen 21 Kategorien mit 3.210 angenommenen Antworten. Je Paket `pack`, `name`, `language`, `reviewed` und `categories[]`; je Kategorie `id`, `name`, `description` und `letters[]`; je Buchstabe `letter`, `difficulty` und `answers[]`; je Antwort `id`, `text`, optional `variants[]`, `likely` und optional `uncertain`.

## Goals / Non-Goals

**Goals:**

- „Stadt, Land, Fluss“ ist ein Rundentyp wie Umfragebrett und Filmplakate und braucht keine Änderung am Vertrag.
- Ziehen, Abgleich mit den Wortlisten, Zusammenfassen, Abstimmung, Wertung und Ablauf sind reine Logik und ohne Datenbank und Oberfläche testbar.
- Der Katalog der Wortkategorien folgt dem Muster des Fragenkatalogs, damit sich alle Kataloge gleich pflegen und sichern lassen.

**Non-Goals:**

- Kein gemeinsamer Abgleich mit Umfragebrett oder „Mehrheit gewinnt“.
- Keine Pflege-Seite und kein Schreibweg für Kategorien und Wortlisten in der App.
- Keine eigene Aktion im Vertrag für Stopp, Anzweifeln oder Abstimmen.
- Keine Variante „Wortkette“.

## Decisions

### 1. Rundentyp im Paket `de.friendsduel.round.wordround`

| Baustein | Aufgabe |
|---|---|
| `WordRoundType` | `id()` `wordRound`, `name()` „Stadt, Land, Fluss“. `offered()` nur, solange der Katalog mindestens ein Paket nennt. Holt beim `start` die Kategorien aus dem Katalog, meldet sie als gespielt und zieht die Buchstaben. |
| `WordRoundSettings` | Record `(turns, categories, pack, packName, secondsToWrite, secondsToCheck)` mit den Grenzen der Spec im Konstruktor und deutschen Meldungen. `pack` ist `null` für alle Pakete. `packName` ist wie bei „Mehrheit gewinnt“ der Anzeigename des Pakets für die Playlist, `null` ohne Paket; `checkSettings` lehnt einen Namen ab, der nicht der des Pakets ist. |
| `WordRoundChoices` | Alle Pakete aus `allPacks()` mit Kennung und Anzeigenamen für das Formular; eines ohne auswählbare Kategorie zeigt das Formular als „(keine Kategorien)“, damit ein so eingestellter Eintrag einen Wert der Auswahl behält. `checkSettings` lehnt ein Paket ab, das `allPacks()` nicht nennt. |
| `WordRound` | Zustand: die Kategorien der Runde vollständig mit Wortlisten (nur auf dem Server), die gezogenen Buchstaben, Nummer des laufenden Durchgangs, Phase, die Zettel des laufenden Durchgangs, die Teams aus `RoundStart`, die entfernten Spieler und die Punkte je Team bisher. |
| `WordPhase` | Versiegelt: `Writing(timeLimit, stoppedBy)`, `Checking(timeLimit, cells, challenges, done)`, `Showing(timeLimit, result)` und `Over` (JSON-Namen `writing`, `checking`, `showing`, `over`). Jede Phase außer `Over` trägt ein `TimeLimit`, damit Restzeit und Zeitbalken der Plattform laufen. |
| `LetterDraw` | Reine Funktion: aus Kategorien, schon gezogenen Buchstaben und Startwert die Buchstaben der Runde ziehen. |
| `WordText` | Normalisierung einer Antwort und ihr Anfangsbuchstabe, siehe Entscheidung 3. |
| `WordMatcher` | Reine Funktion: eine Antwort mit der Wortliste einer Kategorie für einen Buchstaben abgleichen und gleiche Antworten zu Gruppen zusammenfassen. |
| `ChallengeVote` | Reine Funktion: aus den Stimmen zu einer angezweifelten Antwort und den Stimmberechtigten ermitteln, ob sie entschieden ist und wie. |
| `WordScoring` | Reine Funktion: aus den geprüften Zetteln aller Spieler die Punkte je Feld, je Spieler und je Team berechnen. |
| `WordRoundView`, `WordRoundEffect` | Sicht und Effekte, siehe Entscheidung 6. |

Die Kategorien gelten für alle Durchgänge einer Runde, wie beim Zettel auf Papier; je Durchgang kommt ein neuer Buchstabe.

### 2. Eingaben über `SUGGEST` aus dem `PhoneView`

Die Runde braucht mehrere Felder je Spieler, einen Stopp-Knopf, Anzweifeln, Abstimmen und „Fertig“. Das einzelne Antwortfeld und der Buzzer der Plattform passen dazu nicht: Sie erscheinen von selbst, sobald `ANSWER` oder `BUZZ` erlaubt ist, schicken keine Auswahlnummer und tragen ihre eigene Beschriftung. Alle Eingaben laufen deshalb als `SUGGEST` aus dem `PhoneView`; was gemeint ist, ergibt sich aus Phase, `choice` und `text`:

| Phase | `choice` | `text` | Bedeutung |
|---|---|---|---|
| `Writing` | Nummer der Kategorie (0 bis Zahl der Kategorien − 1) | das Wort | Feld ausfüllen oder überschreiben |
| `Writing` | keine | `stopp` | Stopp drücken |
| `Checking` | Nummer des Feldes aus der Sicht | `nein` | anzweifeln, wenn das Feld noch nicht angezweifelt ist, sonst Stimme „gilt nicht“ |
| `Checking` | Nummer des Feldes aus der Sicht | `ja` | Stimme „gilt“ |
| `Checking` | keine | `fertig` | mit dem Prüfen fertig |

`checkInput` lehnt alles andere mit deutscher Meldung ab:

| Fall | Meldung |
|---|---|
| Wort länger als 40 Zeichen | „Die Antwort ist zu lang.“ |
| Wort beginnt nach `WordText` nicht mit dem Buchstaben des Durchgangs | „Das Wort muss mit B beginnen.“ (mit dem Buchstaben des Durchgangs) |
| Kategorie-Nummer außerhalb | „Diese Kategorie gibt es nicht.“ |
| Stopp, solange ein eigenes Feld leer ist | „Fülle erst alle Felder aus.“ |
| Stopp, nachdem schon jemand Stopp gedrückt hat | „Es wurde schon Stopp gedrückt.“ |
| Feld-Nummer, die es nicht gibt, oder ein leeres Feld | „Dieses Feld gibt es nicht.“ |
| Anzweifeln oder Abstimmen über ein eigenes Feld | „Über deine eigene Antwort stimmst du nicht ab.“ |
| Anzweifeln eines Feldes, das in der Wortliste steht | „Dieses Wort steht in der Wortliste.“ |
| zweite Stimme zum selben Feld oder Stimme zu einem nicht angezweifelten Feld mit `ja` | „Das geht bei diesem Feld nicht.“ |
| anderer Text | „Das ist gerade nicht erlaubt.“ |

`allows(SUGGEST)` gilt in `Writing` und `Checking` für Spieler aus `teams`, die nicht entfernt sind; alle anderen Aktionen erlaubt die Runde nie. Damit erscheinen weder Buzzer noch Antwortfeld der Plattform. Die Plattform kürzt den Text und lehnt leeren Text ab; ein ausgefülltes Feld lässt sich deshalb überschreiben, aber nicht leeren. Weil das Handy jeden Feldinhalt einzeln schickt, geht beim Ablauf der Zeit nur verloren, was noch nicht abgeschickt war; der `PhoneView` schickt ein Feld, sobald es den Fokus verliert oder Enter gedrückt wird.

### 3. Anfangsbuchstabe, Abgleich und Zusammenfassen

`WordText` normalisiert wie das Umfragebrett: Kleinschreibung, ä/ö/ü/ß umschreiben, Akzente weg, ein führender Artikel (der, die, das, ein, eine) weg, alles außer Buchstaben und Ziffern weg. Der Anfangsbuchstabe ist der erste Buchstabe nach dem Artikel; Ä, Ö und Ü zählen als A, O und U, Buchstaben mit Akzent als ihr Grundbuchstabe. „Die Elbe“ beginnt also mit E, „Ölbaum“ mit O.

`WordMatcher` gleicht eine Antwort mit der Liste der Kategorie für den Buchstaben ab: erst exakt nach Normalisierung gegen Text und Formen jedes Eintrags, dann mit Tippfehlern, Abstand 1 (Damerau-Levenshtein) ab 5 Zeichen und Abstand 2 ab 10 Zeichen, gemessen an der normalisierten Form des Eintrags. Passt eine Antwort gleich gut zu zwei Einträgen, gilt sie als nicht erkannt. Die Liste kennt nur die Formen eines Buchstabens; die Inhaltspakete führen eine Form mit anderem Anfangsbuchstaben („Holland“ zu „Niederlande“) als eigenen Eintrag unter ihrem Buchstaben.

Zusammengefasst werden in einer Kategorie zwei gültige Antworten, wenn sie zum selben Eintrag der Liste passen oder ihre Normalform gleich ist. Unbekannte Antworten fasst das Spiel nur bei gleicher Normalform zusammen, ohne Pluralregel und ohne Tippfehler-Toleranz, damit verschiedene Wörter wie „Bern“ und „Berg“ getrennt bleiben.

### 4. Prüfen und Abstimmen

Zu Beginn von `Checking` bekommt jedes ausgefüllte Feld eine feste Nummer und einen Prüfstand:

| Prüfstand | Wann | Zählt |
|---|---|---|
| `listed` | Antwort steht in der Liste | ja, nicht anzweifelbar |
| `unknown` | Antwort steht nicht in der Liste | ja, solange nicht abgelehnt |
| `challenged` | angezweifelt, Abstimmung läuft | ja, bis entschieden |
| `accepted` | Abstimmung ergab „gilt“ | ja |
| `rejected` | Abstimmung ergab „gilt nicht“ | nein |

Ein leeres Feld hat keinen Prüfstand und zählt nicht. Stimmberechtigt sind die teilnehmenden, nicht entfernten Spieler außer dem, der die Antwort geschrieben hat; wer anzweifelt, hat damit „gilt nicht“ gestimmt. `ChallengeVote` entscheidet, sobald alle Stimmberechtigten gestimmt haben, spätestens mit dem Ende von `Checking`: Mehr Stimmen „gilt nicht“ als „gilt“ heißt abgelehnt, sonst gilt die Antwort. Wer nicht abstimmt, lässt die anderen entscheiden. Eine Stimme lässt sich nicht ändern.

Jeder Spieler kann „Fertig“ melden. Haben alle teilnehmenden, nicht entfernten Spieler „Fertig“ gemeldet und läuft keine Abstimmung mehr, endet `Checking` sofort. Eine neue Anzweiflung nach „Fertig“ ist möglich und hebt das „Fertig“ des Anzweifelnden nicht auf.

### 5. Wertung

`WordScoring` rechnet je Kategorie über alle gültigen Felder der teilnehmenden, nicht entfernten Spieler:

| Fall | Punkte für das Feld |
|---|---|
| einziges gültiges Feld der Kategorie | 20 |
| gültig, und kein anderer hat dieselbe Antwort | 10 |
| gültig, und mindestens ein anderer hat dieselbe Antwort | 5 |
| leer oder abgelehnt | 0 |

„Dieselbe Antwort“ heißt dieselbe Gruppe nach Entscheidung 3, auch im eigenen Team. Die Punkte eines Spielers sind die Summe seiner Felder. Ein Team bekommt im Durchgang den Durchschnitt seiner teilnehmenden, nicht entfernten Spieler, kaufmännisch gerundet; wer nichts geschrieben hat, zählt mit 0 mit. Ein Team ohne teilnehmende Spieler bekommt 0. Die Wertung läuft während `Checking` nach jeder Entscheidung neu, damit die Tabelle den vorläufigen Stand zeigt; mit dem Ende von `Checking` wird sie endgültig und zu den Punkten der Runde addiert.

### 6. Ablauf in `handle`, Sichten, Effekte

| Ereignis | Phase vorher | Ergebnis |
|---|---|---|
| `SUGGEST` Feld | `Writing` | Feld des Spielers setzen, Effekt `filled` mit Spitzname und Zahl gefüllter Felder. |
| `SUGGEST` `stopp` | `Writing` | `stoppedBy` setzen, Zeitlimit endet bei `at` + 10 Sekunden oder früher, wenn es ohnehin früher endet. Effekt `stopped`. |
| `TimeUp` | `Writing` | Felder abgleichen, `Checking` mit `secondsToCheck` ab `at`, Effekt `revealed`. |
| `SUGGEST` `nein`, `ja` | `Checking` | Anzweiflung oder Stimme merken, gegebenenfalls entscheiden und neu werten, Effekte `challenged` oder `decided`. Danach prüfen, ob `Checking` endet. |
| `SUGGEST` `fertig` | `Checking` | Spieler als fertig merken, prüfen, ob `Checking` endet. |
| `TimeUp` | `Checking` | Offene Abstimmungen entscheiden, endgültig werten, Punkte addieren, `Showing` für 8 Sekunden ab `at`, Effekt `scored`. |
| `TimeUp` | `Showing` | Nächster Durchgang mit neuem Buchstaben und `secondsToWrite` ab `at`, nach dem letzten `Over`. |
| `PlayerLeft` | `Writing` | Spieler als entfernt merken, seinen Zettel verwerfen. |
| `PlayerLeft` | `Checking` | Spieler als entfernt merken, seine Felder und Stimmen verwerfen, Abstimmungen über seine Felder beenden, eine Anzweiflung ohne verbliebene Stimme beenden (das Feld ist wieder unbekannt), neu werten, prüfen, ob `Checking` endet. |
| `PlayerLeft` | `Showing` | Spieler als entfernt merken. Ergebnis des Durchgangs bleibt. |
| `WakeUp` | jede | Keine Änderung. |
| jedes | `Over` | Keine Änderung. |

`pointsOnceOver` liefert die Summe genau in `Over`. Eine Runde ohne Kategorien oder ohne Buchstaben beginnt gleich in `Over` und liefert keine Punkte.

`viewFor` baut eine `WordRoundView` je Empfänger:

| Feld | Inhalt | Wer |
|---|---|---|
| `turnNumber`, `turnCount`, `letter`, `categories` | „Durchgang 2 von 3“, Buchstabe, Namen der Kategorien | alle |
| `phase` | `writing`, `checking`, `showing` oder `over` | alle |
| `players` | Spieler der Runde mit Team und Zahl gefüllter Felder, ohne entfernte | alle |
| `stoppedBy` | wer Stopp gedrückt hat | alle |
| `ownSheet` | eigene Feldinhalte in `writing` | nur `Viewer.Player` mit diesem Spitznamen |
| `table` | erst ab `checking`: je Kategorie die Felder aller Spieler mit Nummer, Spitzname, Team, Text, Prüfstand, Stimmen „gilt“ und „gilt nicht“, Punkten und `own`, das nur in der Sicht des `Viewer.Player` wahr ist, der das Feld geschrieben hat; je Kategorie bis zu 3 wahrscheinliche Antworten der Liste, die niemand geschrieben hat | alle |
| `ownVotes`, `done` | eigene Stimmen; wer „Fertig“ gemeldet hat | `ownVotes` nur für den Spieler, `done` für alle |
| `turnPoints`, `roundPoints` | Punkte je Team im Durchgang (vorläufig in `checking`) und in der Runde | alle |

Vor `Checking` enthält keine Sicht und kein Effekt fremde Feldinhalte oder Einträge der Wortlisten. Wer wie gestimmt hat, zeigt die Tabelle nur als Zahl, nicht mit Namen.

| Effekt | Inhalt | Wer |
|---|---|---|
| `filled` | Spitzname, Zahl gefüllter Felder | alle |
| `stopped` | Spitzname | alle |
| `revealed` | Buchstabe | alle |
| `challenged` | Nummer des Feldes (ohne Namen, weil Anzweifeln als Stimme „gilt nicht“ zählt und Stimmen geheim bleiben) | alle |
| `decided` | Nummer des Feldes, Spitzname des Schreibers, gilt oder gilt nicht | alle |
| `scored` | Punkte je Team im Durchgang | alle |

`avatarCues` erschreckt bei `stopped` die Figuren aller, auch die des Stoppenden, weil ein Cue keine einzelne Figur ausnehmen kann, und macht bei `decided` mit „gilt nicht“ die Figur des Schreibers traurig. Die Sicht ist ohne Effekte vollständig.

### 7. Oberfläche in `web/src/rounds/wordRound/`

| Baustein | Inhalt |
|---|---|
| `summary` | „3 × 5 Kategorien · alle Pakete · 90 s · Prüfen 40 s“ |
| `SettingsFields` | Zahlenfelder für Durchgänge, Kategorien, Sekunden zum Schreiben und zum Prüfen; Auswahl des Pakets aus `choices` |
| `PhoneView` | In `writing` der Buchstabe groß, darunter je Kategorie ein Feld mit Beschriftung, das beim Verlassen oder mit Enter abschickt und den gespeicherten Inhalt mit Haken zeigt, darunter „Stopp“, aktiv erst bei allen Feldern; Ablehnungen am zuletzt geschickten Feld. In `checking` die Tabelle kompakt je Kategorie, bei fremden Feldern „Anzweifeln“ (nur `unknown`) oder Daumen hoch/runter (nur `challenged`, noch nicht gestimmt), unten „Fertig“. In `showing` die Punkte des Durchgangs. |
| `SpectatorView` | In `writing` der Buchstabe groß, die Kategorien und alle Spitznamen in Teamfarbe mit Fortschritt „3/5“, nach Stopp ein Banner „Stopp! Anna“. In `checking` und `showing` die Tabelle über die Breite: Kategorien als Zeilen, Spieler als Spalten, Prüfstand als Zeichen (Haken, Fragezeichen, Waage, Kreuz), Punkte je Feld, die wahrscheinlichen Antworten klein am Zeilenende. Nur Container-Einheiten und Look-Variablen nach „Die Fernseher-Ansicht“; bei vielen Spielern wird die Schrift kleiner, nichts ragt heraus. |

Am Tisch und online laufen dieselben Bausteine. Das Handy zeigt immer die ganze Runde; am Tisch sieht man dasselbe groß auf dem Hauptbildschirm.

### 8. Ziehen der Kategorien und Buchstaben

Der Katalog liefert die Kategorien nach „nie gespielt zuerst“ (Entscheidung 9). Beim Paket „Klassiker“ kommen Stadt, Land und Fluss immer zuerst, die übrigen nach der Reihenfolge der Auswahl. `LetterDraw` nimmt aus A bis Z ohne C, Q, X und Y die Buchstaben, für die jede Kategorie der Runde mindestens 3 Einträge hat, mischt sie mit dem Startwert aus `RoundStart` und nimmt so viele, wie Durchgänge eingestellt sind. Gibt es weniger spielbare Buchstaben, spielt die Runde weniger Durchgänge. Ein Buchstabe kommt in einer Runde nur einmal vor.

### 9. Katalog im Paket `de.friendsduel.words`

| Baustein | Aufgabe |
|---|---|
| `WordPack`, `WordCategory`, `WordEntry` | Records: Paket mit Kennung, Anzeigenamen und Zahl auswählbarer Kategorien; Kategorie mit Kennung, Paket, Name, Beschreibung und Einträgen je Buchstabe samt Schwierigkeit; Eintrag mit Kennung, Text, Formen und Kennzeichen „wahrscheinlich“. |
| `WordCategoryRules` | Prüft eine Kategorie nach „Gültige Wortkategorie“ und nennt die Verstöße; für doppelte Formen nutzt sie `WordText`. |
| `WordCatalog` | Schnittstelle: `packs()`, `allPacks()`, `pick(Optional<String> pack, int count, Set<String> excluded)`, `markPlayed(String id)`. |
| `PostgresWordCatalog` | Umsetzung in `de.friendsduel.storage` nach dem Muster von `PostgresQuestionCatalog`. |

`WordText` liegt im Katalog, weil Regeln und Rundentyp dieselbe Normalisierung brauchen; der Rundentyp nutzt sie von dort.

Die Reihenfolge der Auswahl ist dieselbe wie beim Fragenkatalog. `QuestionSelection` wird dafür generisch über Kennung, Gruppe und Nutzung, ohne Verhalten zu ändern. Schätzduell (#24) und „Mehrheit gewinnt“ (#29) brauchen dasselbe; wer zuerst umgesetzt wird, macht `QuestionSelection` generisch, die anderen nutzen es.

Schema (Flyway, Version beim Umsetzen die nächste freie):

| Tabelle | Spalten |
|---|---|
| `word_packs` | `id varchar(32)` Primärschlüssel, `name varchar(64) not null`, `position integer not null unique` |
| `word_categories` | `id varchar(32)` Primärschlüssel, `pack varchar(32) not null` Fremdschlüssel, `position integer not null`, `enabled boolean not null default true`, `content jsonb not null` mit Name, Beschreibung und Buchstaben samt Einträgen |
| `word_category_usage` | `category_id varchar(32)` Primärschlüssel und Fremdschlüssel mit `on delete cascade`, `last_played_at timestamptz not null`, `times_played integer not null` |

Die Wortlisten liegen als JSON an der Kategorie, weil sie nur als Ganzes gelesen werden und eine Runde sie vollständig im Zustand trägt. `reviewed` und `uncertain` dienen nur der Durchsicht und kommen nicht in die Datenbank; Buchstaben mit Schwierigkeit „zu wenig“ kommen mit, damit Antworten dort trotzdem erkannt werden.

### 10. Inhaltspakete: Durchsicht und Startbestand

1. Die vier Pakete liegen mit `reviewed: false` in `inhaltspakete/`. Erzeugt wurden sie aus Wortlisten je Kategorie; die Schwierigkeit je Buchstabe folgt aus der Zahl der Einträge (ab 10 leicht, 5 bis 9 mittel, 3 bis 4 schwer, darunter „zu wenig“). Gestrichen wurden beim Erzeugen Einträge mit C, Q, X oder Y am Anfang und Dubletten nach Normalisierung. Daraus entsteht `inhaltspakete/zur-durchsicht.md`, eine lesbare Liste je Paket, Kategorie und Buchstabe mit Formen und den wahrscheinlichen Antworten in Fett; die Einträge, bei denen der Erzeuger unsicher war, stehen je Paket oben.
2. Die Durchsicht prüft, ob jedes Wort sicher in seine Kategorie gehört und richtig geschrieben ist, ob die Formen dasselbe meinen, streicht Dubletten, ergänzt naheliegende fehlende Antworten und prüft, ob die wahrscheinlichen Antworten die sind, die am Tisch am häufigsten kommen. Kennungen werden nicht neu vergeben, neue Einträge bekommen die nächste freie Nummer ihrer Kategorie. Ein fertig geprüftes Paket bekommt `reviewed: true`.
3. Die Datenmigration des Startbestands wird einmalig aus den Paketen mit `reviewed: true` erzeugt, als `INSERT`-Zeilen mit Dollar-Quoting wie `V3`. Danach ist die SQL-Datei maßgeblich; der Kopf sagt, dass sie nach der Auslieferung nicht mehr geändert wird.

Die Reihenfolge der Pakete ist „Klassiker“, „Essen & Trinken“, „Alltag & Zuhause“, „Freizeit & Kultur“.

### 11. Entscheidungen zu den offenen Fragen des Issues

| Frage | Entscheidung | Grund |
|---|---|---|
| Rundentyp oder eigenes Spiel? | Rundentyp der Playlist | Nutzt Teams, Punktestand, Pausen und Zuschaueransicht der Plattform; ein eigenes Spiel bräuchte all das neu. |
| Teams oder jeder für sich? | Jeder für sich, Team bekommt den Durchschnitt seiner Spieler | Jeder schreibt gleichzeitig; ein gemeinsamer Zettel bräuchte Absprache und gleichzeitiges Bearbeiten eines Feldes. Der Durchschnitt macht Teams verschiedener Größe vergleichbar. |
| Feste Kategorien oder wählbar? | Der Raum-Admin wählt Paket und Zahl, das Spiel zieht die Kategorien; beim Paket „Klassiker“ sind Stadt, Land, Fluss immer dabei | Abwechslung ohne Tipparbeit; der Name des Spiels bleibt im Klassiker erhalten. |
| Abstimmung oder Wortlisten? | Beides: Wortlisten bestätigen sicher, Unbekanntes gilt bis zur Ablehnung per Abstimmung | Die meisten Antworten stehen in den Listen, und unbekannte richtige Wörter werden nicht bestraft. |
| Welche Buchstaben? | A bis Z ohne C, Q, X, Y, und nur Buchstaben mit mindestens 3 Einträgen in jeder Kategorie der Runde | C ist im Deutschen am Wortanfang fast so selten wie Q, X, Y. |
| Wie lange nach Stopp? | 10 Sekunden, fest | „Wenige Sekunden“ aus dem Issue; reicht, um ein angefangenes Wort fertig zu tippen. |
| Falscher Anfangsbuchstabe? | Wird schon bei der Eingabe abgelehnt | Klar für den Spieler und spart der Abstimmung offensichtliche Fälle. |
| Punkte? | 20 / 10 / 5 / 0, fest | Die übliche Wertung des Klassikers; der Multiplikator des Eintrags gewichtet die Runde. |

### 12. Tests

| Ebene | Gegenstand | Infrastruktur |
|---|---|---|
| Unit | `WordText`, `WordMatcher` (Liste, Formen, Tippfehler, mehrdeutige Treffer, Zusammenfassen), `ChallengeVote`, `WordScoring` mit allen Szenarien der Wertung, `LetterDraw` mit festem Startwert, `WordCategoryRules` | keine |
| Unit | `WordRoundType`: Ablauf über `handle` mit festen Zeitpunkten, Stopp, Anzweifeln, Abstimmen, Fertig, Entfernen, `allows`, `checkInput` mit allen Meldungen, `viewFor` je Empfänger (nichts Verdecktes vor `checking`, Stimmen ohne Namen), Effekte, Speichern und Lesen des Zustands mit Jackson | Katalog als Testdouble |
| Daten | Alle Kategorien der geprüften Pakete sind gültig, jede Form wird von `WordMatcher` ihrem eigenen Eintrag zugeordnet, und jede Form beginnt mit dem Buchstaben, unter dem sie steht | die Pakete als Testdaten |
| Datenbank | `PostgresWordCatalog`: Startbestand, Pakete, Schalten, ungültige Zeilen, Auswahl, Vermerk über Neustart | `TestDatabase.migratedDataSource()`, `ArtificialTime` |
| Raum | Eine Runde im Raum mit Anhalten, Entfernen, spätem Beitritt und Neustart | bestehende Raum-Tests der Plattform als Vorbild |
| Oberfläche | `PhoneView` (Felder, Stopp, Anzweifeln, Abstimmen, Ablehnungen am Feld), `SpectatorView` (Tabelle mit 2 und mit 10 Spielern) | Vitest mit Testing Library |
| Browser | Eine Runde mit drei Handys und einer Zuschaueransicht: schreiben, Stopp, anzweifeln, abstimmen, Punkte; Daten der Mitspieler ohne fremde Antwort und ohne Wortliste vor der Auflösung | Playwright wie `survey-board.spec.ts` |

## Risks / Trade-offs

- [Alle Eingaben laufen als `SUGGEST` mit festen Texten wie `stopp` oder `nein`] → Kommt ohne Änderung am Vertrag aus; die Bedeutung hängt an Phase und `choice` und ist vollständig in `checkInput` geprüft. Eigene Aktionen für Stimmen wären klarer und können später als Änderung am Vertrag kommen.
- [Wortlisten sind nie vollständig, richtige Wörter fehlen] → Unbekannte Antworten gelten, bis die Mitspieler sie ablehnen. Die Durchsicht ergänzt naheliegende Lücken.
- [Ein falsches Wort steht in der Liste und kann nicht angezweifelt werden] → Die Durchsicht prüft jedes Wort, unsichere Einträge stehen oben, und eine Kategorie lässt sich in der Datenbank abschalten.
- [Wer nicht abstimmt, überlässt dem Anzweifelnden die Entscheidung] → Bewusst: Eine Abstimmung soll das Spiel nicht aufhalten. Die Tabelle zeigt die Stimmen als Zahl, und jeder kann dagegenhalten.
- [Tippfehler-Toleranz fasst verschiedene Wörter zusammen, etwa zwei kurze Städte] → Toleranz erst ab 5 Zeichen, mehrdeutige Treffer gelten als nicht erkannt.
- [Die Tabelle mit 6 Kategorien und vielen Spielern wird auf dem Fernseher eng] → Schrift skaliert mit dem Container; der Browser-Test prüft 10 Spieler bei 1920 × 1080.
- [Ein Spieler verliert Eingaben, wenn die Zeit abläuft, bevor er ein Feld verlassen hat] → Das Handy schickt jedes Feld beim Verlassen und mit Enter; die letzten 10 Sekunden nach Stopp sind dafür da.
- [Schätzduell (#24) und „Mehrheit gewinnt“ (#29) legen parallel eigene Flyway-Migrationen an und machen `QuestionSelection` generisch] → Versionen werden beim Umsetzen vergeben; wer später landet, nimmt die nächste freie Nummer und nutzt die schon generische Auswahl.
- [Die Seed-Migration darf nach der Auslieferung nicht mehr geändert werden] → Korrekturen gehen über eine neue Migration, wie beim Fragenkatalog.

## Migration Plan

1. Mit der neuen Version legt Flyway beim nächsten Start die drei Tabellen an und spielt die geprüften Pakete ein, ohne Zutun des Gastgebers.
2. Die Sicherung per `pg_dump` umfasst Wortkategorien und Nutzung; das README nennt das neben dem Fragenkatalog.
3. Rückweg: die Vorversion starten. Flyway übergeht unbekannte angewandte Migrationen, die Tabellen bleiben unbeachtet stehen, und ein Raum mit einem Eintrag „Stadt, Land, Fluss“ in der Playlist lässt sich in der Vorversion nicht wiederherstellen, weil der Rundentyp dort fehlt. Wer zurückgeht, entfernt solche Einträge vorher.
