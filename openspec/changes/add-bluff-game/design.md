# Design

## Context

Siehe proposal.md – Why und die Specs `bluff-round` und `bluff-catalog` für das verlangte Verhalten. Ausgangslage:

- Rundentypen folgen dem Vertrag aus `docs/rundentypen.md`: `RoundType<S, R>` auf dem Server mit Einstellungen, unveränderlichem Zustand, `handle`, `allows`, `checkInput`, `viewFor`, `timeLimit`, `wakeUpAt` und `pointsOnceOver`, in der Oberfläche ein Eintrag in `ROUND_TYPE_BLOCKS` mit `summary`, `SettingsFields`, `PhoneView`, `SpectatorView` und optional `answerField` und `avatarCues`. Die Dateien des Vertrags ändert ein Spiel nicht.
- Die Plattform zeigt ihr Antwortfeld auf dem Handy, sobald `ANSWER` in `allowedActions` steht (`web/src/pages/MatchPage.tsx`). Eine Abstimmung per Antippen über `ANSWER` würde deshalb zusätzlich ein Tippfeld zeigen. `SUGGEST` schickt nur der `PhoneView` über `act`, mit `text` oder `choice`, und die Plattform zeigt dafür kein eigenes Bedienelement.
- Das Umfragebrett normalisiert getippte Antworten in `AnswerText` und erkennt Tippfehler in `AnswerMatcher`. Laut `docs/rundentypen.md` hat jedes Spiel seinen toleranten Abgleich für sich.
- Der Fragenkatalog des Umfragebretts (`de.friendsduel.catalog`, Tabellen `categories`, `questions`, `question_usage`, Startbestand per Flyway `V3`) zeigt das Muster für einen Katalog: reine Logik für Regeln und Reihenfolge, eine dünne Postgres-Umsetzung in `de.friendsduel.storage`, Startbestand als einmalige Datenmigration aus einer JSON-Vorlage der Änderung.
- Die Spielmodi aus `docs/spielmodi.md`: Die Zuschaueransicht ist der Hauptbildschirm am Tisch, und jedes Handy muss die Runde online auch allein tragen. Ein Rundentyp weiß nicht, ob ein Hauptbildschirm offen ist.
- Die Inhaltspakete liegen als Entwurf in `inhaltspakete/` dieser Änderung: `sprache.json` (126 Fragen), `natur.json` (113), `geschichte.json` (102), `alltag.json` (118), zusammen 459 Fragen mit `id`, `question`, `answer`, `variants[]` (gleichwertige Formen der richtigen Antwort), `decoys[]` (Köder), `source`, `difficulty` und optional `uncertain`, dazu am Paket `pack`, `name`, `language` und `reviewed`.

## Goals / Non-Goals

**Goals:**

- Das Bluff-Quiz ist ein Rundentyp wie Umfragebrett und Filmplakate und braucht keine Änderung am Vertrag.
- Abgleich, Bildung der Auswahl, Wertung und Ablauf sind reine Logik und ohne Datenbank und Oberfläche testbar.
- Der Katalog der Bluff-Fragen folgt dem Muster des Fragenkatalogs, damit sich alle Kataloge gleich pflegen und sichern lassen.

**Non-Goals:**

- Kein gemeinsamer Katalog oder gemeinsamer Abgleich mit Umfragebrett oder „Mehrheit gewinnt“.
- Keine Pflege-Seite, kein Einreichen von Fragen durch Spieler und kein Schreibweg für Bluff-Fragen in der App.
- Kein Zusammenlegen oder Trennen von Antworten durch den Raum-Admin; der Abgleich entscheidet allein.

## Decisions

### 1. Rundentyp im Paket `de.friendsduel.round.bluffgame`

| Baustein | Aufgabe |
|---|---|
| `BluffGameRoundType` | `id()` `bluffGame`, `name()` „Bluff-Quiz“. `offered()` nur, solange der Katalog mindestens ein Paket nennt. Holt beim `start` die Fragen aus dem Katalog und meldet sie als gestellt. |
| `BluffGameSettings` | Record `(questions, pack, secondsToBluff, secondsToVote, pointsForTruth, pointsPerFooled)` mit den Grenzen der Spec im Konstruktor und deutschen Meldungen. `pack` ist `null` für alle Pakete. |
| `BluffGameChoices` | Alle Pakete aus `allPacks()` mit Kennung und Anzeigenamen für das Formular; eines ohne auswählbare Frage zeigt das Formular als „(keine Fragen)“, damit ein so eingestellter Eintrag einen Wert der Auswahl behält. `checkSettings` lehnt ein Paket ab, das `allPacks()` nicht nennt. |
| `BluffGame` | Zustand: die Fragen der Runde vollständig mit Lösung, Formen, Ködern und Quelle (nur auf dem Server), Nummer der laufenden Frage, Phase, die Bluffs der laufenden Frage mit Urheber und Zeitpunkt, die Spieler, deren Bluff die Lösung traf, die Stimmen, die Teams aus `RoundStart`, der Startwert für Zufall, die entfernten Spieler und die Punkte je Team bisher. |
| `BluffPhase` | Versiegelt: `Bluffing(timeLimit)`, `Voting(timeLimit, ballot)`, `Revealing(timeLimit, ballot, result, step)` und `Over` (JSON-Namen `bluffing`, `voting`, `revealing`, `over`). Die ersten drei tragen ein `TimeLimit`, damit die Plattform die Restzeit zeigt. |
| `BluffAnswerText` | Angleichen einer Antwort, siehe Entscheidung 2. |
| `BluffMatcher` | Reine Funktion „fast gleich“ über zwei angeglichene Antworten, siehe Entscheidung 2. |
| `BallotBuilder` | Reine Funktion: aus Bluffs, Ködern, richtiger Antwort und Startwert die Auswahl bilden, siehe Entscheidung 3. |
| `BluffScoring` | Reine Funktion: aus Auswahl, Stimmen, Teams, entfernten Spielern, den Spielern mit getroffener Lösung und den beiden Punktwerten die Punkte je Team und je Antwort berechnen. |
| `BluffGameView`, `BluffGameEffect` | Sicht und Effekte, siehe Entscheidungen 4 und 5. |

Ablauf in `handle`:

| Ereignis | Phase vorher | Ergebnis |
|---|---|---|
| `PlayerActed` mit `ANSWER` | `Bluffing` | Trifft der Text die Lösung: Spieler als „traf die Lösung“ merken, sonst keine Änderung und kein Effekt. Sonst Bluff mit `at` merken, Effekt `bluffed`. Haben alle teilnehmenden, nicht entfernten Spieler geblufft: Abstimmung beginnen. |
| `TimeUp` | `Bluffing` | Abstimmung beginnen mit den vorhandenen Bluffs. |
| `PlayerActed` mit `SUGGEST` | `Voting` | Stimme merken, Effekt `voted`. Haben alle teilnehmenden, nicht entfernten Spieler abgestimmt: Auflösen. |
| `TimeUp` | `Voting` | Auflösen mit den vorhandenen Stimmen. |
| `WakeUp` | `Revealing` | `step` um eins erhöhen (2: Urheber, 3: Wahrheit), Effekt `authorsShown` oder `truthShown`. |
| `TimeUp` | `Revealing` | Nächste Frage mit neuer Zeit zum Bluffen ab `at`, nach der letzten Frage `Over`. |
| `PlayerLeft` | `Bluffing` | Spieler als entfernt merken, seinen Bluff verwerfen. Fehlt danach niemand mehr: Abstimmung beginnen. |
| `PlayerLeft` | `Voting` | Spieler als entfernt merken, seine Stimme verwerfen; seine Antwort bleibt in der Auswahl. Fehlt danach niemand mehr: Auflösen. |
| `PlayerLeft` | `Revealing` | Spieler als entfernt merken, damit die nächsten Fragen nicht auf ihn warten. Ergebnis der laufenden Frage bleibt. |
| jedes | `Over` | Keine Änderung. |

„Abstimmung beginnen“ ruft `BallotBuilder`, legt die Auswahl in `Voting` ab, setzt das Zeitlimit auf die Sekunden zum Abstimmen ab `at` und schickt den Effekt `votingStarted`. „Auflösen“ ruft `BluffScoring`, legt Ergebnis und `step` 1 in `Revealing` ab, addiert die Punkte der Frage zu den Punkten der Runde, setzt das Zeitlimit auf 18 Sekunden ab `at` und schickt den Effekt `votesShown`. `wakeUpAt` nennt in `Revealing` mit `step` 1 den Beginn plus 5 Sekunden, mit `step` 2 plus 10 Sekunden, sonst nichts. `pointsOnceOver` liefert die Summe genau in `Over`; eine Runde ohne Fragen beginnt gleich in `Over`.

`allows(ANSWER)` gilt nur in `Bluffing` für Spieler aus `teams`, die nicht entfernt sind und noch keinen angenommenen Bluff haben. `allows(SUGGEST)` gilt nur in `Voting` für Spieler aus `teams`, die nicht entfernt sind und noch nicht abgestimmt haben. `BUZZ` und `ACCEPT_ANSWER` erlaubt das Bluff-Quiz nie.

`checkInput`:

| Aktion | Prüfung | Meldung |
|---|---|---|
| `ANSWER` | Text über 40 Zeichen | „Die Antwort ist zu lang.“ |
| `SUGGEST` | `choice` fehlt oder ist keine Nummer der Auswahl | „Diese Antwort gibt es nicht.“ |
| `SUGGEST` | `choice` ist eine Antwort, deren Urheber der Spieler ist | „Das ist deine eigene Antwort.“ |

Ein Bluff, der die Lösung trifft, wird nicht in `checkInput` abgelehnt, weil `checkInput` den Zustand nicht ändern kann, die Runde sich den Treffer aber für die Wertung merken muss. `handle` erkennt den Treffer beim `PlayerActed` mit `ANSWER` über `BluffMatcher` gegen Lösung und Formen, nimmt den Spieler in die Menge „traf die Lösung“ auf und speichert keinen Bluff. `allows(ANSWER)` gilt für ihn weiter, sodass die Plattform das Antwortfeld wieder anbietet, und seine Sicht trägt im Feld `ownHint` den Hinweis „Das ist die richtige Antwort! Denk dir eine andere aus.“, bis er einen angenommenen Bluff hat. Der getippte Text wird nicht gespeichert und erscheint in keiner Sicht und keinem Effekt; andere Teilnehmer erfahren vom Treffer erst im dritten Schritt der Auflösung.

### 2. Angleichen und „fast gleich“

`BluffAnswerText` gleicht an wie das Umfragebrett: Kleinschreibung, ä/ö/ü/ß umschreiben, Akzente weg, alles außer Buchstaben und Ziffern zu Leerzeichen, führender Artikel (der, die, das, den, dem, des, ein, eine, einen, einem, einer) weg, dann Leerzeichen weg. Die Klasse liegt im eigenen Paket, weil jedes Spiel seinen Abgleich für sich hat.

`BluffMatcher.nearlyEqual(a, b)`: gleich nach dem Angleichen, oder Damerau-Levenshtein-Abstand höchstens 1, wenn die kürzere der beiden Formen mindestens 5 Zeichen hat, höchstens 2 ab 10 Zeichen. Unter 5 Zeichen zählt nur Gleichheit. Dieselbe Regel gilt für Bluff gegen Lösung und Formen, Bluff gegen Bluff, Bluff gegen Köder und in den Katalogregeln für Köder gegen Lösung, Formen und andere Köder.

### 3. Auswahl der Abstimmung

`BallotBuilder` arbeitet in vier Schritten:

1. **Bluffs zusammenlegen:** Bluffs in der Reihenfolge ihres Eingangs; ein Bluff, der fast gleich einem früheren ist, kommt zu dessen Antwort. Wortlaut ist der des frühesten Bluffs, Urheber sind alle beteiligten Spieler.
2. **Köder auffüllen:** Sind weniger als 4 Antworten aus Bluffs entstanden, kommen Köder der Frage hinzu, in einer mit dem Startwert gemischten Reihenfolge, wobei Köder übersprungen werden, die fast gleich einem Bluff sind, bis 4 falsche Antworten dastehen. Da der Katalog mindestens 4 Köder je Frage verlangt und Köder untereinander nicht fast gleich sind, reicht das immer.
3. **Mischen:** richtige Antwort, Bluffs und Köder werden mit `Random(seed + Nummer der Frage)` gemischt und von 1 an durchnummeriert. Dieselbe Folge von Ereignissen ergibt so dieselbe Auswahl.
4. **Ablegen:** Jede Antwort der Auswahl hat Nummer, Wortlaut, Art (`truth`, `bluff`, `decoy`) und Urheber. Art und Urheber stehen nur im Zustand, nicht in der Sicht der Abstimmung.

### 4. Sichten und Verdecktes

`viewFor` baut eine `BluffGameView` je Empfänger:

| Feld | Inhalt | Wer, ab wann |
|---|---|---|
| `questionNumber`, `questionCount`, `question` | „Frage 2 von 5“ und Text | alle, ab Beginn der Frage |
| `phase` | `bluffing`, `voting`, `revealing` | alle |
| `players` | die Spieler der Runde mit Team, ohne entfernte | alle |
| `bluffed` | Spitznamen derer mit angenommenem Bluff | alle, beim Bluffen |
| `voted` | Spitznamen derer, die abgestimmt haben | alle, in der Abstimmung |
| `ownBluff`, `ownHint` | eigener angenommener Bluff, Hinweis nach getroffener Lösung | nur `Viewer.Player` mit diesem Spitznamen |
| `ballot` | Nummer und Wortlaut je Antwort, dazu `own: true` bei der Antwort des Betrachters | alle, ab der Abstimmung; `own` nur für den Urheber |
| `ownVote` | Nummer der eigenen Stimme | nur der Wähler, in der Abstimmung |
| `reveal` | Schritt 1: Wähler je Antwort; ab Schritt 2 zusätzlich Urheber je Antwort und Kennzeichen Köder; ab Schritt 3 zusätzlich die richtige Antwort, Quelle, gleichwertige Formen, Spieler mit getroffener Lösung und Punkte der Frage je Team und je Antwort | alle, in `Revealing` je nach `step` |
| `roundPoints` | Punkte beider Teams in dieser Runde | alle |

Vor der Abstimmung enthält keine Sicht fremde Bluffs, Köder, Lösung oder Formen; in der Abstimmung trägt `ballot` weder Art noch Urheber, und die Reihenfolge verrät nichts, weil sie gemischt ist. Fremde Stimmen erscheinen erst mit `reveal`. Das sichern die Specs „Bluffs und Lösung bleiben beim Bluffen verdeckt“ und „Die Abstimmung verrät nichts“.

### 5. Effekte und Figuren

| Effekt | Inhalt | Wer |
|---|---|---|
| `bluffed` | Spitzname | alle |
| `votingStarted` | Zahl der Antworten | alle |
| `voted` | Spitzname | alle |
| `votesShown` | – | alle |
| `authorsShown` | Spitznamen der Hereingelegten je Urheber | alle |
| `truthShown` | Punkte der Frage je Team | alle |

Die Sicht ist ohne Effekte vollständig. `avatarCues` lässt bei `authorsShown` die Figuren der Hereingelegten erschrecken und bei `truthShown` die Figuren eines Teams mit 0 Punkten in dieser Frage traurig schauen.

### 6. Oberfläche in `web/src/rounds/bluffGame/`

| Baustein | Inhalt |
|---|---|
| `summary` | „5 Fragen · alle Pakete · 60 s / 30 s · 10 + 5 Punkte“ |
| `SettingsFields` | Zahlenfelder für Fragen, beide Sekunden und beide Punktwerte; Auswahl des Pakets aus `choices`; Hinweis „Am meisten Spaß ab 3 Spielern.“ |
| `answerField` | Platzhalter „Deine erfundene Antwort“, `maxLength` 40 |
| `PhoneView` | Beim Bluffen Frage, „Frage x von y“, wer geblufft hat, der eigene Bluff nach dem Abschicken und `ownHint`. In der Abstimmung die Frage und die Auswahl als Liste von Knöpfen; die eigene Antwort gesperrt mit „Deine Antwort“, nach der Stimme die gewählte markiert; ein Knopf schickt `act('SUGGEST', { choice })`. In der Auflösung dieselbe Liste mit Wählern, ab Schritt 2 mit Urhebern und „Köder“, ab Schritt 3 mit der markierten Lösung, Quelle und Punkten. |
| `SpectatorView` | Beim Bluffen die Frage groß und alle Spitznamen in Teamfarbe mit Haken bei denen, die geblufft haben. In der Abstimmung die Auswahl als nummerierte Karten in bis zu zwei Spalten und die Haken bei denen, die abgestimmt haben. In der Auflösung dieselben Karten, auf die nacheinander die Wähler, dann die Urheber und zuletzt das Bühnenlicht auf der richtigen Antwort fallen; Quelle am unteren Rand. Nur Container-Einheiten und Look-Variablen nach „Die Fernseher-Ansicht“, auch bei 22 Spielern ohne Überlauf. |

Am Tisch und online laufen dieselben Bausteine. Das Handy zeigt immer die ganze Runde, weil es online allein tragen muss; am Tisch sieht man dasselbe groß auf dem Hauptbildschirm. Die Abstimmung nutzt `SUGGEST` statt `ANSWER`, damit die Plattform in der Abstimmung kein Tippfeld zeigt; beim Bluffen stellt die Plattform das Antwortfeld.

### 7. Katalog im Paket `de.friendsduel.bluff`

| Baustein | Aufgabe |
|---|---|
| `BluffPack`, `BluffQuestion` | Records: Paket mit Kennung, Anzeigenamen und Zahl auswählbarer Fragen; Frage mit Kennung, Paket, Text, richtiger Antwort, Formen, Ködern, Quelle und Schwierigkeit. |
| `BluffQuestionRules` | Prüft eine Frage nach „Gültige Bluff-Frage“ und „Köder unterscheiden sich von der Lösung“ und nennt die Verstöße; für „fast gleich“ nutzt sie `BluffMatcher` aus dem Rundentyp. |
| `BluffCatalog` | Schnittstelle: `packs()` nach der Spec „Pakete“, `allPacks()` mit allen Paketen der Tabelle samt Zahl auswählbarer Fragen (auch 0), `pick(Optional<String> pack, int count, Set<String> excluded)`, `markAsked(String id)`. |
| `PostgresBluffCatalog` | Umsetzung in `de.friendsduel.storage` nach dem Muster von `PostgresQuestionCatalog`. |

Die Reihenfolge der Auswahl ist dieselbe wie beim Fragenkatalog. `QuestionSelection` wird dafür generisch über Kennung, Gruppe und Nutzung, ohne Verhalten zu ändern. Schätzduell (#24) und „Mehrheit gewinnt“ (#29) brauchen dasselbe; wer zuerst umgesetzt wird, macht `QuestionSelection` generisch, die anderen nutzen es.

Schema (Flyway, Version beim Umsetzen die nächste freie):

| Tabelle | Spalten |
|---|---|
| `bluff_packs` | `id varchar(32)` Primärschlüssel, `name varchar(64) not null`, `position integer not null unique` |
| `bluff_questions` | `id varchar(16)` Primärschlüssel, `pack varchar(32) not null` Fremdschlüssel, `enabled boolean not null default true`, `content jsonb not null` mit Text, Antwort, Formen, Ködern, Quelle, Schwierigkeit |
| `bluff_usage` | `question_id varchar(16)` Primärschlüssel und Fremdschlüssel mit `on delete cascade`, `last_asked_at timestamptz not null`, `times_asked integer not null` |

`uncertain` und `reviewed` dienen nur der Durchsicht und kommen nicht in die Datenbank.

### 8. Inhaltspakete: Durchsicht und Startbestand

1. Die vier Pakete liegen mit `reviewed: false` in `inhaltspakete/`. Daraus entsteht `inhaltspakete/zur-durchsicht.md`, eine lesbare Liste je Paket mit Frage, Lösung, Formen, Ködern, Schwierigkeit und Quelle; die Einträge, bei denen der Erzeuger unsicher war (`uncertain`), stehen je Paket oben. Beim Erzeugen wurde maschinell geprüft: keine doppelte Frage über alle Pakete, 4 bis 8 Köder, höchstens 8 Formen, alle Texte höchstens 40 Zeichen, kein Köder fast gleich der Lösung, einer Form oder einem anderen Köder.
2. Die Durchsicht prüft jede Lösung gegen die Quelle, ob die Formen wirklich dasselbe meinen, ob ein Köder zufällig auch stimmt, ob eine Frage eine andere verrät, streicht Dubletten und gleicht die Schwierigkeit ab. Falsche Einträge werden korrigiert oder gestrichen, Kennungen werden nicht neu vergeben. Ein fertig geprüftes Paket bekommt `reviewed: true`.
3. Die Datenmigration des Startbestands wird einmalig aus den Paketen mit `reviewed: true` erzeugt, als `INSERT`-Zeilen mit Dollar-Quoting wie `V3`. Danach ist die SQL-Datei maßgeblich; der Kopf sagt, dass sie nach der Auslieferung nicht mehr geändert wird. Ungeprüfte Pakete kommen nicht hinein.
4. Weitere Fragen, um das Ziel des Issues von mehreren hundert je Paket zu erreichen, kommen später als neue Migration mit neuen Kennungen dazu.

Die Reihenfolge der Pakete ist „Wörter & Sprache“, „Tiere, Pflanzen & Körper“, „Geschichte & Kurioses“, „Alltag, Marken & Kultur“.

### 9. Tests

| Ebene | Gegenstand | Infrastruktur |
|---|---|---|
| Unit | `BluffAnswerText`, `BluffMatcher` (Grenzen 5 und 10 Zeichen, Artikel, Umlaute, Vertauschung), `BallotBuilder` (Zusammenlegen, Köder auffüllen und überspringen, gleiche Reihenfolge bei gleichem Startwert), `BluffScoring` mit allen Szenarien der Wertung, `BluffQuestionRules` | keine |
| Unit | `BluffGameRoundType`: Ablauf über `handle` mit festen Zeitpunkten und Weckzeitpunkten, getroffene Lösung, `allows`, `checkInput`, `viewFor` je Empfänger und Phase (nichts Verdecktes zu früh), Effekte, Speichern und Lesen des Zustands mit Jackson | Katalog als Testdouble |
| Daten | Alle Fragen der geprüften Pakete sind gültig, und jede Form wird von `BluffMatcher` als fast gleich der Lösung erkannt | die Pakete als Testdaten |
| Datenbank | `PostgresBluffCatalog`: Startbestand, Pakete, Schalten, ungültige Zeilen, Auswahl, Vermerk über Neustart | `TestDatabase.migratedDataSource()`, `ArtificialTime` |
| Raum | Eine Runde im Raum mit Anhalten, Entfernen in jeder Phase, spätem Beitritt und Neustart | bestehende Raum-Tests der Plattform als Vorbild |
| Oberfläche | `PhoneView` je Phase und Schritt (eigene Antwort gesperrt, Stimme per `SUGGEST`, kein Tippfeld in der Abstimmung), `SpectatorView`, `SettingsFields` und `summary` | Vitest mit Testing Library |
| Browser | Eine Runde mit drei Handys und einer Zuschaueransicht: bluffen mit einem Treffer der Lösung, abstimmen, drei Schritte der Auflösung, Punkte; Daten der Mitspieler ohne fremden Bluff, Lösung oder Stimme vor der Zeit | Playwright wie `survey-board.spec.ts` |

## Risks / Trade-offs

- [Eine generierte Lösung ist falsch, oder ein Köder ist zufällig auch richtig] → Jede Frage nennt eine Quelle, die Durchsicht prüft jeden Eintrag, unsichere stehen oben, und eine falsche Frage lässt sich in der Datenbank abschalten.
- [Der Abgleich erkennt eine gleich gemeinte Antwort nicht als Lösung, etwa eine Umschreibung] → Die Formen im Katalog decken die häufigen Fälle ab. Ein unerkannter Treffer steht dann als Bluff in der Auswahl; wer ihn wählt, bekommt keine Wahrheitspunkte. Das ist ärgerlich, aber selten und ohne Raum-Admin-Eingriff hinnehmbar; die Durchsicht der Formen ist die Gegenmaßnahme.
- [Der Abgleich legt zwei verschiedene kurze Bluffs zusammen] → Unter 5 Zeichen zählt nur Gleichheit, und die Toleranz richtet sich nach der kürzeren Form.
- [Die Abstimmung nutzt `SUGGEST`, obwohl die Aktion im Vertrag als Vorschlag beschrieben ist] → Der Vertrag erlaubt `SUGGEST` mit `choice` aus dem `PhoneView`; so bleibt das Tippfeld der Plattform in der Abstimmung weg, ohne den Vertrag zu ändern. Wünscht sich der Vertrag später eine eigene Aktion für Auswahlen, ist das eine eigene, vorgezogene Änderung.
- [Größere Teams haben mehr Stimmen und damit mehr Wahrheitspunkte] → So gewollt wie beim Schätzduell; die Punkte für Hereingelegte gleichen das teilweise aus, weil das größere Team auch mehr Ziele bietet.
- [Wer die Lösung beim Bluffen trifft, kennt sie danach] → Er bekommt bei dieser Frage keine Wahrheitspunkte; seine Bluff-Punkte bleiben, damit sich Mitspielen trotzdem lohnt.
- [Absprachen am Tisch („wähl meine“)] → Hereingelegte des eigenen Teams bringen nichts, Absprachen über die Teamgrenze schaden dem eigenen Team.
- [Schätzduell (#24) und „Mehrheit gewinnt“ (#29) legen parallel eigene Flyway-Migrationen an und machen `QuestionSelection` generisch] → Versionen werden beim Umsetzen vergeben; wer später landet, nimmt die nächste freie Nummer und nutzt die schon generische Auswahl.
- [Die Seed-Migration darf nach der Auslieferung nicht mehr geändert werden] → Korrekturen gehen über eine neue Migration, wie beim Fragenkatalog.

## Migration Plan

1. Mit der neuen Version legt Flyway beim nächsten Start die drei Tabellen an und spielt die geprüften Pakete ein, ohne Zutun des Gastgebers.
2. Die Sicherung per `pg_dump` umfasst Bluff-Fragen und Nutzung; das README nennt das neben dem Fragenkatalog.
3. Rückweg: die Vorversion starten. Flyway übergeht unbekannte angewandte Migrationen, die Tabellen bleiben unbeachtet stehen, und ein Raum mit einem Eintrag „Bluff-Quiz“ in der Playlist lässt sich in der Vorversion nicht wiederherstellen, weil der Rundentyp dort fehlt. Wer zurückgeht, entfernt solche Einträge vorher.
