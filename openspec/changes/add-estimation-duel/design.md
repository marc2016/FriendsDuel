# Design

## Context

Siehe proposal.md – Why und die Specs `estimation-round` und `estimation-catalog` für das verlangte Verhalten. Ausgangslage:

- Rundentypen folgen dem Vertrag aus `docs/rundentypen.md`: `RoundType<S, R>` auf dem Server mit Einstellungen, unveränderlichem Zustand, `handle`, `allows`, `checkInput`, `viewFor`, `timeLimit`, `wakeUpAt` und `pointsOnceOver`, in der Oberfläche ein Eintrag in `ROUND_TYPE_BLOCKS` mit `summary`, `SettingsFields`, `PhoneView`, `SpectatorView` und optional `answerField` und `avatarCues`. Die Dateien des Vertrags ändert ein Spiel nicht.
- Der Fragenkatalog des Umfragebretts (`de.friendsduel.catalog`, Tabellen `categories`, `questions`, `question_usage`, Startbestand per Flyway `V3`) zeigt das Muster für einen Katalog: reine Logik für Regeln und Reihenfolge, eine dünne Postgres-Umsetzung in `de.friendsduel.storage`, Startbestand als einmalige Datenmigration aus einer JSON-Vorlage der Änderung.
- Die Spielmodi aus `docs/spielmodi.md`: Die Zuschaueransicht ist der Hauptbildschirm am Tisch, und jedes Handy muss die Runde online auch allein tragen. Ein Rundentyp weiß nicht, ob ein Hauptbildschirm offen ist.
- Die Inhaltspakete liegen als Entwurf in `inhaltspakete/` dieser Änderung: `deutschland.json`, `welt-natur.json`, `alltag-essen.json`, `geschichte-technik.json`, je rund 200 Fragen mit `id`, `question`, `answer`, `unit`, `source`, `asOf`, `difficulty` und optional `typicalGuess`, dazu am Paket `pack`, `name`, `language` und `reviewed`.

## Goals / Non-Goals

**Goals:**

- Das Schätzduell ist ein Rundentyp wie Umfragebrett und Filmplakate und braucht von der Plattform nur die eine Erweiterung des Antwortfelds aus Issue #35.
- Wertung, Eingabeprüfung und Ablauf sind reine Logik und ohne Datenbank und Oberfläche testbar.
- Der Katalog der Schätzfragen folgt dem Muster des Fragenkatalogs, damit sich beide gleich pflegen und sichern lassen.

**Non-Goals:**

- Kein gemeinsamer Katalog für alle Spiele. Schätzfragen haben eine andere Form als Umfragefragen.
- Keine Pflege-Seite und kein Schreibweg für Schätzfragen in der App.
- Keine Erkennung, ob ein Hauptbildschirm offen ist. Beide Modi nutzen dieselben Sichten.

## Decisions

### 1. Rundentyp im Paket `de.friendsduel.round.estimationduel`

| Baustein | Aufgabe |
|---|---|
| `EstimationDuelRoundType` | `id()` `estimationDuel`, `name()` „Schätzduell“. `offered()` nur, solange der Katalog mindestens ein Paket nennt. Holt beim `start` die Fragen aus dem Katalog und meldet sie als gestellt. |
| `EstimationDuelSettings` | Record `(questions, pack, secondsToEstimate, points, bullseyeBonus)` mit den Grenzen der Spec im Konstruktor und deutschen Meldungen. `pack` ist `null` für alle Pakete. |
| `EstimationDuelChoices` | Alle Pakete aus `allPacks()` mit Kennung und Anzeigenamen für das Formular (`settingsChoices()`); eines ohne auswählbare Frage zeigt das Formular als „(keine Fragen)“, damit ein so eingestellter Eintrag einen Wert der Auswahl behält. `checkSettings` lehnt ein Paket ab, das `allPacks()` nicht nennt. Ein Paket, dessen Fragen alle abgeschaltet sind, bleibt gültig: Die Runde füllt dann nach „Schätzfragen auswählen“ aus den übrigen Paketen auf. |
| `EstimationDuel` | Zustand: die Fragen der Runde vollständig (nur auf dem Server), Nummer der laufenden Frage, Phase, die Schätzungen der laufenden Frage, die Teams aus `RoundStart`, die entfernten Spieler und die Punkte je Team bisher. |
| `EstimationPhase` | Versiegelt: `Estimating(timeLimit)`, `Revealing(timeLimit, result)` und `Over` (JSON-Namen `estimating`, `revealing`, `over`). Die ersten beiden tragen ein `TimeLimit`, damit der Rahmen in der Auflösung „Gleich geht es weiter“ mit Restzeit zeigt. |
| `EstimateText` | Reine Funktion: getippten Text in eine Zahl wandeln oder mit Meldung ablehnen. |
| `EstimationScoring` | Reine Funktion: aus richtiger Zahl, Schätzungen mit Team, Punkten und Bonus das Ergebnis einer Frage berechnen (Abstände, Prozent, Gewinner, Volltreffer, Punkte je Team). |
| `EstimationDuelView`, `EstimationDuelEffect` | Sicht und Effekte, siehe Entscheidungen 3 und 4. |

Ablauf in `handle`:

| Ereignis | Phase vorher | Ergebnis |
|---|---|---|
| `PlayerActed` mit `ANSWER` | `Estimating` | Schätzung merken, Effekt `estimated`. Haben alle teilnehmenden, nicht entfernten Spieler geschätzt: Auflösen. |
| `TimeUp` | `Estimating` | Auflösen mit den vorhandenen Schätzungen. |
| `TimeUp` | `Revealing` | Nächste Frage mit neuer Schätzzeit ab `at`, nach der letzten Frage `Over`. |
| `PlayerLeft` | `Estimating` | Spieler als entfernt merken, seine Schätzung verwerfen. Fehlt danach niemand mehr: Auflösen. |
| `PlayerLeft` | `Revealing` | Spieler als entfernt merken, damit die nächsten Fragen nicht auf ihn warten. Das Ergebnis der laufenden Frage bleibt, wie es ist. |
| `WakeUp` | jede | Keine Änderung; das Schätzduell nutzt keinen Weckzeitpunkt. |
| jedes | `Over` | Keine Änderung. |

„Auflösen“ ruft `EstimationScoring`, legt das Ergebnis in `Revealing` ab, addiert die Punkte der Frage zu den Punkten der Runde, setzt das Zeitlimit auf 12 Sekunden ab `at` und schickt den Effekt `revealed`. `pointsOnceOver` liefert die Summe genau in `Over`. Eine Runde ohne Fragen beginnt gleich in `Over` und liefert keine Punkte.

`allows(ANSWER)` gilt nur in `Estimating` für Spieler aus `teams`, die nicht entfernt sind und noch nicht geschätzt haben. Damit bietet die Plattform nach der Schätzung kein Antwortfeld mehr an, und eine zweite Schätzung lehnt sie mit „Das ist gerade nicht erlaubt.“ ab. Andere Aktionen erlaubt das Schätzduell nicht.

### 2. Eingabe über das Antwortfeld der Plattform als Zahlenfeld

Die Schätzung kommt als `ANSWER` mit Text. `checkInput` gibt den Text an `EstimateText`: Punkte und Leerzeichen zwischen Ziffern fallen weg, danach müssen nur Ziffern übrig sein, sonst „Bitte gib eine ganze Zahl ein.“; über 999.999.999.999 „Die Zahl ist zu groß.“. Der Wert ist ein `long`.

Der Rundentyp setzt `answerField` auf ein Zahlenfeld mit Platzhalter „Deine Schätzung“. Zifferntastatur und Tausendertrennung beim Tippen liefert die Erweiterung des Antwortfelds aus Issue #35; geschickt wird der Text ohne Trennzeichen. Name und Form der Angabe legt #35 fest; das Schätzduell nutzt sie nur. Das Schätzduell baut kein eigenes Eingabefeld, damit Ablehnungen, Leeren des Felds und Wiederherstellen des Texts so bleiben, wie die Plattform sie regelt. Die Prüfung in `checkInput` gilt unabhängig davon, sodass auch ein Gerät ohne Zahlenfeld nur gültige Zahlen durchbringt.

### 3. Sichten und Verdecktes

`viewFor` baut eine `EstimationDuelView` je Empfänger:

| Feld | Inhalt | Wer |
|---|---|---|
| `questionNumber`, `questionCount` | „Frage 2 von 5“ | alle |
| `question`, `unit` | Text und Einheit der laufenden Frage | alle |
| `players` | die Spieler der Runde mit Team, ohne entfernte, in der Reihenfolge von `teams` | alle |
| `estimated` | Spitznamen derer, die schon geschätzt haben | alle |
| `ownEstimate` | eigene Schätzung | nur `Viewer.Player` mit diesem Spitznamen |
| `roundPoints` | Punkte beider Teams in dieser Runde | alle |
| `reveal` | erst in `Revealing`: richtige Zahl, Quelle, Stand, alle Schätzungen mit Spitzname, Team, Wert, Abstand und Prozent, Gewinner-Teams, Volltreffer, Punkte der Frage je Team | alle |

Vor der Auflösung enthält keine Sicht die Zahlen der anderen oder die Lösung; das sichert die Spec „Schätzungen und Lösung bleiben verdeckt“. Auch der Effekt `estimated` nennt nur den Spitznamen. Die Prozentzahl rechnet der Server, kaufmännisch gerundet auf ganze Prozent, damit alle Geräte dasselbe zeigen; bei der richtigen Zahl 0 bleibt sie leer, und die Oberfläche zeigt den Abstand als Zahl.

### 4. Effekte und Figuren

| Effekt | Inhalt | Wer |
|---|---|---|
| `estimated` | Spitzname | alle |
| `revealed` | Gewinner-Teams, Spitznamen mit Volltreffer | alle |

Die Oberfläche lässt beim Effekt `estimated` die Markierung des Spielers aufspringen und beim Effekt `revealed` die Schätzungen nacheinander auf den Zahlenstrahl fallen, zuletzt die richtige Zahl. `avatarCues` macht bei `revealed` die Figuren eines Teams, das die Frage nicht gewonnen hat, traurig. Die Sicht ist ohne Effekte vollständig.

### 5. Oberfläche in `web/src/rounds/estimationDuel/`

| Baustein | Inhalt |
|---|---|
| `summary` | „5 Fragen · alle Pakete · 30 s · 10 Punkte · Bonus 5“, ohne Bonus „kein Bonus“ |
| `SettingsFields` | Zahlenfelder für Fragen, Sekunden, Punkte, Bonus; Auswahl des Pakets aus `choices` |
| `PhoneView` | Während der Schätzzeit Frage, Einheit, „Frage x von y“, wer geschätzt hat, die eigene Schätzung nach dem Abschicken. In der Auflösung der Zahlenstrahl in kompakter Form, die Liste der Schätzungen mit Prozent, die richtige Zahl und die Quelle. Das Zahlenfeld stellt die Plattform darunter. |
| `SpectatorView` | Während der Schätzzeit die Frage groß und alle Spitznamen aus `players` in Teamfarbe, mit Haken bei denen aus `estimated`. In der Auflösung der Zahlenstrahl über die Breite der Rundenansicht mit Spitznamen in Teamfarbe, die richtige Zahl hervorgehoben, Gewinner markiert, Quelle am unteren Rand. Nur Container-Einheiten und Look-Variablen nach „Die Fernseher-Ansicht“. |
| `NumberLine` | Gemeinsamer Baustein für Handy und Fernseher. Die Achse reicht von der kleinsten bis zur größten Zahl aus Schätzungen und richtiger Zahl, mit Rand. Ist das Verhältnis von größter zu kleinster positiver Zahl über 100, ist die Achse logarithmisch, damit nicht alle Schätzungen auf einem Punkt liegen. Nahe Marken werden versetzt, damit Namen lesbar bleiben. |

Am Tisch und online laufen dieselben Bausteine. Das Handy zeigt immer die ganze Runde, weil es online allein tragen muss; am Tisch sieht man dasselbe groß auf dem Hauptbildschirm.

### 6. Katalog im Paket `de.friendsduel.estimation`

| Baustein | Aufgabe |
|---|---|
| `EstimationPack`, `EstimationQuestion` | Records: Paket mit Kennung, Anzeigenamen und Zahl auswählbarer Fragen; Frage mit Kennung, Paket, Text, richtiger Zahl, Einheit, Quelle, Stand und Schwierigkeit. |
| `EstimationQuestionRules` | Prüft eine Frage nach „Gültige Schätzfrage“ und nennt die Verstöße. |
| `EstimationCatalog` | Schnittstelle: `packs()` nach der Spec „Pakete“, `allPacks()` mit allen Paketen der Tabelle samt Zahl auswählbarer Fragen (auch 0), `pick(Optional<String> pack, int count, Set<String> excluded)`, `markAsked(String id)`. |
| `PostgresEstimationCatalog` | Umsetzung in `de.friendsduel.storage` nach dem Muster von `PostgresQuestionCatalog`: eine Abfrage für Fragen mit Nutzung, Regeln und Reihenfolge in Java, Upsert für die Nutzung, Zeit aus der `Clock`-Bean. |

Die Reihenfolge „nie gestellt zuerst, zufällig, dann am längsten nicht gestellt, Auffüllen aus den übrigen Gruppen“ ist dieselbe wie beim Fragenkatalog. `QuestionSelection` aus `de.friendsduel.catalog` wird dafür generisch über Kennung, Gruppe und Nutzung, ohne Verhalten zu ändern; seine bestehenden Tests sichern das. So gibt es die Regel nur einmal.

Schema (Flyway, Version beim Umsetzen die nächste freie):

| Tabelle | Spalten |
|---|---|
| `estimation_packs` | `id varchar(32)` Primärschlüssel, `name varchar(64) not null`, `position integer not null unique` |
| `estimation_questions` | `id varchar(16)` Primärschlüssel, `pack varchar(32) not null` Fremdschlüssel, `enabled boolean not null default true`, `content jsonb not null` mit Text, Zahl, Einheit, Quelle, Stand, Schwierigkeit |
| `estimation_usage` | `question_id varchar(16)` Primärschlüssel und Fremdschlüssel mit `on delete cascade`, `last_asked_at timestamptz not null`, `times_asked integer not null` |

`typicalGuess` und `reviewed` dienen nur der Durchsicht und kommen nicht in die Datenbank.

### 7. Inhaltspakete: Durchsicht und Startbestand

1. Die vier Pakete liegen mit `reviewed: false` in `inhaltspakete/`. Daraus entsteht `inhaltspakete/zur-durchsicht.md`, eine lesbare Liste je Paket mit Frage, Zahl, Einheit, Quelle und Stand, und die Einträge, bei denen der Erzeuger unsicher war, stehen oben.
2. Die Durchsicht prüft jede Zahl gegen die Quelle, streicht Dubletten und Fragen, deren Antwort eine andere verrät, und gleicht die Schwierigkeit ab. Falsche Einträge werden korrigiert oder gestrichen, Kennungen werden nicht neu vergeben. Ein fertig geprüftes Paket bekommt `reviewed: true`.
3. Die Datenmigration des Startbestands wird einmalig aus den Paketen mit `reviewed: true` erzeugt, als `INSERT`-Zeilen mit Dollar-Quoting wie `V3`. Danach ist die SQL-Datei maßgeblich; der Kopf sagt, dass sie nach der Auslieferung nicht mehr geändert wird.

Die Reihenfolge der Pakete ist „Deutschland in Zahlen“, „Welt & Natur“, „Alltag, Essen & Konsum“, „Geschichte, Technik & Rekorde“.

### 8. Tests

| Ebene | Gegenstand | Infrastruktur |
|---|---|---|
| Unit | `EstimateText`, `EstimationScoring` mit allen Szenarien der Wertung, `EstimationQuestionRules` | keine |
| Unit | `EstimationDuelRoundType`: Ablauf über `handle` mit festen Zeitpunkten, `allows`, `viewFor` je Empfänger (nichts Verdecktes vor der Auflösung), Effekte, Speichern und Lesen des Zustands mit Jackson | Katalog als Testdouble |
| Datenbank | `PostgresEstimationCatalog`: Startbestand, Pakete, Schalten, ungültige Zeilen, Auswahl, Vermerk über Neustart | `TestDatabase.migratedDataSource()`, `ArtificialTime` |
| Raum | Eine Runde im Raum mit Anhalten, Entfernen, spätem Beitritt und Neustart | bestehende Raum-Tests der Plattform als Vorbild |
| Oberfläche | `PhoneView`, `SpectatorView` und `NumberLine` (lineare und logarithmische Achse, versetzte Marken) | Vitest mit Testing Library |
| Browser | Eine Runde mit zwei Handys und einer Zuschaueransicht: schätzen, Auflösung, Punkte; Daten der Mitspieler ohne fremde Zahl vor der Auflösung | Playwright wie `survey-board.spec.ts` |

## Risks / Trade-offs

- [Eine generierte Zahl ist falsch oder veraltet] → Jede Frage nennt Quelle und Stand, die Durchsicht prüft jede Zahl, unsichere Einträge stehen oben, und eine falsche Frage lässt sich in der Datenbank abschalten. Fragen mit schnell veränderlichen Zahlen nennen das Jahr im Text.
- [Schätzungen über mehrere Größenordnungen machen einen linearen Zahlenstrahl unlesbar] → Logarithmische Achse ab einem Verhältnis von 100.
- [Größere Teams haben mehr Schätzungen und damit bessere Chancen] → So gewollt und wie bei den anderen Rundentypen; die Punkte bekommt ein Team je Frage höchstens einmal.
- [Issue #35 verzögert sich] → Das Schätzduell wird erst nach #35 ausgeliefert. Die Arbeit an Katalog, Ablauf und Wertung (Abschnitte 1, 2.1 bis 2.4 der Tasks) hängt nicht davon ab und kann vorher beginnen.
- [Mehrheit gewinnt (#29) legt parallel eigene Flyway-Migrationen an] → Die Versionen werden beim Umsetzen vergeben; wer später landet, nimmt die nächste freie Nummer.
- [Die Seed-Migration darf nach der Auslieferung nicht mehr geändert werden] → Korrekturen gehen über eine neue Migration, wie beim Fragenkatalog.

## Migration Plan

1. Mit der neuen Version legt Flyway beim nächsten Start die drei Tabellen an und spielt die geprüften Pakete ein, ohne Zutun des Gastgebers.
2. Die Sicherung per `pg_dump` umfasst Schätzfragen und Nutzung; das README nennt das neben dem Fragenkatalog.
3. Rückweg: die Vorversion starten. Flyway übergeht unbekannte angewandte Migrationen, die Tabellen bleiben unbeachtet stehen, und ein Raum mit einem Eintrag „Schätzduell“ in der Playlist lässt sich in der Vorversion nicht wiederherstellen, weil der Rundentyp dort fehlt. Wer zurückgeht, entfernt solche Einträge vorher.
