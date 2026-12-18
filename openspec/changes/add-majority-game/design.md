# Design

## Context

Siehe proposal.md – Why und die Specs `majority-round` und `majority-catalog` für das verlangte Verhalten. Ausgangslage:

- Rundentypen folgen dem Vertrag aus `docs/rundentypen.md`: `RoundType<S, R>` auf dem Server mit Einstellungen, unveränderlichem Zustand, `handle`, `allows`, `checkInput`, `viewFor`, `timeLimit` und `pointsOnceOver`, in der Oberfläche ein Eintrag in `ROUND_TYPE_BLOCKS` mit `summary`, `SettingsFields`, `PhoneView`, `SpectatorView` und optional `answerField` und `avatarCues`. Die Dateien des Vertrags ändert ein Spiel nicht. Aktionen nur für den Raum-Admin gibt es schon (`ACCEPT_ANSWER`, `roomAdminOnly()`), mit einer Auswahlnummer als Eingabe.
- Das Umfragebrett normalisiert getippte Antworten in `AnswerText` (Kleinschreibung, Umlaute umschreiben, Akzente und Satzzeichen weg, führender Artikel weg, Zusammenschreibung) und erkennt Tippfehler in `AnswerMatcher`. Laut `docs/rundentypen.md` hat jedes Spiel seinen toleranten Abgleich für sich.
- Der Fragenkatalog des Umfragebretts (`de.friendsduel.catalog`) zeigt das Muster für einen Katalog: reine Logik für Regeln und Reihenfolge, eine dünne Postgres-Umsetzung in `de.friendsduel.storage`, Startbestand als einmalige Datenmigration aus einer JSON-Vorlage der Änderung.
- Die Spielmodi aus `docs/spielmodi.md`: Die Zuschaueransicht ist der Hauptbildschirm am Tisch, und jedes Handy muss die Runde online auch allein tragen. Ein Rundentyp weiß nicht, ob ein Hauptbildschirm offen ist.
- Die Inhaltspakete liegen als Entwurf in `inhaltspakete/` dieser Änderung: `alltag.json`, `essen-feiern.json`, `freizeit-unterwegs.json`, `medien-kindheit.json`, je 150 Fragen mit `id`, `question`, `difficulty` und `likelyAnswers[]` (`text`, `share`, `variants[]`), dazu am Paket `pack`, `name`, `language` und `reviewed`. Die Anteile sind Schätzungen des Erzeugers, keine Umfragedaten.

## Goals / Non-Goals

**Goals:**

- „Mehrheit gewinnt“ ist ein Rundentyp wie Umfragebrett und Filmplakate und braucht keine Änderung am Vertrag.
- Zusammenfassen, Wertung und Ablauf sind reine Logik und ohne Datenbank und Oberfläche testbar.
- Der Katalog der Mehrheitsfragen folgt dem Muster des Fragenkatalogs, damit sich alle Kataloge gleich pflegen und sichern lassen.

**Non-Goals:**

- Kein gemeinsamer Katalog oder gemeinsamer Abgleich mit dem Umfragebrett.
- Keine Pflege-Seite und kein Schreibweg für Mehrheitsfragen in der App.
- Keine Wertung nach den geschätzten Anteilen des Katalogs. Sie dienen nur der Durchsicht und der Schwierigkeit.

## Decisions

### 1. Rundentyp im Paket `de.friendsduel.round.majoritygame`

| Baustein | Aufgabe |
|---|---|
| `MajorityGameRoundType` | `id()` `majorityGame`, `name()` „Mehrheit gewinnt“. `offered()` nur, solange der Katalog mindestens ein Paket nennt. Holt beim `start` die Fragen aus dem Katalog und meldet sie als gestellt. |
| `MajorityGameSettings` | Record `(questions, pack, packName, secondsToAnswer, points)` mit den Grenzen der Spec im Konstruktor und deutschen Meldungen. `pack` und `packName` sind `null` für alle Pakete; ein `packName` ohne `pack` wird abgelehnt. `packName` ist der Anzeigename des Pakets, damit die Kurzbeschreibung ihn zeigen kann, denn `summary` bekommt nur die Einstellungen (wie `categoryName` beim Umfrage-Duell). `checkSettings` lehnt ein Paket ab, das `allPacks()` nicht nennt, und einen Namen, der nicht zum Paket passt. |
| `MajorityGameChoices` | Alle Pakete aus `allPacks()` für das Formular; eines ohne auswählbare Frage zeigt das Formular als „(keine Fragen)“, damit ein so eingestellter Eintrag einen Wert der Auswahl behält. `checkSettings` lehnt ein Paket ab, das `allPacks()` nicht nennt. |
| `MajorityGame` | Zustand: die Fragen der Runde vollständig mit wahrscheinlichen Antworten (nur auf dem Server), Nummer der laufenden Frage, Phase, die Antworten der laufenden Frage mit Zeitpunkt, die Teams aus `RoundStart`, die entfernten Spieler und die Punkte je Team bisher. |
| `MajorityPhase` | Versiegelt: `Answering(timeLimit)`, `Revealing(timeLimit, groups, selectedGroup, score, participants)` und `Over` (JSON-Namen `answering`, `revealing`, `over`). `Revealing` trägt ein `TimeLimit`, damit der Rahmen „Gleich geht es weiter“ mit Restzeit zeigt. `score` und `participants` bleiben auf dem Server: ein Zusammenlegen wertet mit denselben Spielern neu wie die Auflösung, auch wenn danach jemand entfernt wurde. |
| `MajorityAnswerText` | Normalisierung einer Antwort, siehe Entscheidung 2. |
| `AnswerGrouping` | Reine Funktion: aus Antworten und wahrscheinlichen Antworten der Frage die Antwortgruppen bilden, mit Namen, Mitgliedern und fester Nummer. |
| `MajorityScoring` | Reine Funktion: aus Gruppen, teilnehmenden Spielern je Team und Punkten die Mehrheit und die Punkte je Team berechnen. |

Ablauf in `handle`:

| Ereignis | Phase vorher | Ergebnis |
|---|---|---|
| `PlayerActed` mit `ANSWER` | `Answering` | Antwort mit `at` merken, Effekt `answered`. Haben alle teilnehmenden, nicht entfernten Spieler geantwortet: Auflösen. |
| `TimeUp` | `Answering` | Auflösen mit den vorhandenen Antworten. |
| `PlayerActed` mit `ACCEPT_ANSWER` | `Revealing` | Ohne Auswahl: Gruppe `choice` auswählen. Gleiche Gruppe: Auswahl aufheben. Andere Gruppe: sie in der ausgewählten aufgehen lassen, Auswahl aufheben, Wertung der Frage neu rechnen und den Unterschied in den Punkten der Runde ausgleichen, Effekt `merged`. |
| `TimeUp` | `Revealing` | Nächste Frage mit neuer Antwortzeit ab `at`, nach der letzten Frage `Over`. |
| `PlayerLeft` | `Answering` | Spieler als entfernt merken, seine Antwort verwerfen. Fehlt danach niemand mehr: Auflösen. |
| `PlayerLeft` | `Revealing` | Spieler als entfernt merken, damit die nächsten Fragen nicht auf ihn warten. Gruppen und Wertung der laufenden Frage bleiben. |
| `WakeUp` | jede | Keine Änderung. |
| jedes | `Over` | Keine Änderung. |

„Auflösen“ ruft `AnswerGrouping` und `MajorityScoring`, legt Gruppen in `Revealing` ab, addiert die Punkte der Frage zu den Punkten der Runde, setzt das Zeitlimit auf 15 Sekunden ab `at` und schickt den Effekt `revealed`. Zusammenlegen verlängert die Zeit nicht. `pointsOnceOver` liefert die Summe genau in `Over`; eine Runde ohne Fragen beginnt gleich in `Over`.

`allows(ANSWER)` gilt nur in `Answering` für Spieler aus `teams`, die nicht entfernt sind und noch nicht geantwortet haben. `allows(ACCEPT_ANSWER)` gilt nur in `Revealing`; dass nur der Raum-Admin sie ausführt und nicht im angehaltenen Spiel, sorgt die Plattform. `checkInput` lehnt Antworten über 40 Zeichen mit „Die Antwort ist zu lang.“ ab und eine `choice`, die keine Gruppe der laufenden Auflösung ist, mit „Diese Gruppe gibt es nicht.“.

Das Zusammenlegen nutzt `ACCEPT_ANSWER`, weil es die vorhandene Aktion nur für den Raum-Admin ist und eine Auswahlnummer trägt; zwei Antipper statt einer Aktion mit zwei Nummern kommen ohne Änderung am Vertrag aus. Die ausgewählte Gruppe steht in der Sicht aller, was erlaubt ist, weil in der Auflösung nichts mehr verdeckt ist.

### 2. Zusammenfassen gleicher Antworten

`MajorityAnswerText` normalisiert wie das Umfragebrett: Kleinschreibung, ä/ö/ü/ß umschreiben, Akzente weg, alles außer Buchstaben und Ziffern zu Leerzeichen, führender Artikel (der, die, das, ein, eine) weg, dann Leerzeichen weg. Die Klasse liegt im eigenen Paket, weil jedes Spiel seinen Abgleich für sich hat; sie ist klein, und eine gemeinsame Klasse würde zwei Spiele aneinander binden.

`AnswerGrouping` arbeitet in drei Schritten:

1. **Katalog:** Jede Antwort wird mit Text und Formen der wahrscheinlichen Antworten verglichen, erst exakt nach Normalisierung, dann über die Pluralregel aus Schritt 2 (Antwort gleich Text oder Form plus Endung oder umgekehrt), dann mit Tippfehlern: Abstand 1 (Damerau-Levenshtein) ab 5 Zeichen, Abstand 2 ab 10 Zeichen, gemessen an der Länge der normalisierten Form des Katalogs. Passt eine Antwort gleich gut zu zwei wahrscheinlichen Antworten, gilt sie als nicht erkannt. Erkannte Antworten bilden je wahrscheinliche Antwort eine Gruppe mit deren Text als Namen.
2. **Übrige Antworten:** Zwei nicht erkannte Antworten gehören zusammen, wenn ihre Normalform gleich ist oder die eine gleich der anderen plus einer Pluralendung (`e`, `n`, `en`, `er`, `s`, `nen`) ist und der kürzere Teil mindestens 3 Zeichen hat. Die Gruppen entstehen als Zusammenhangskomponenten dieser Beziehung. Der Name ist die häufigste getippte Form, bei Gleichstand die zuerst abgeschickte.
3. **Nummern und Reihenfolge:** Jede Gruppe bekommt bei der Auflösung eine feste Nummer, die beim Zusammenlegen nicht neu vergeben wird. Die Sicht ordnet nach Größe, bei gleicher Größe nach der frühesten Antwort.

Die wahrscheinlichen Antworten stehen in keiner Sicht vor der Auflösung; danach erscheinen nur die Namen der Gruppen, in denen jemand steht.

### 3. Wertung

`MajorityScoring` bestimmt die größte Gruppengröße. Ist sie mindestens 2, gehören alle Gruppen dieser Größe zur Mehrheit. Je Team: Zahl seiner teilnehmenden Spieler in der Mehrheit geteilt durch Zahl seiner teilnehmenden Spieler, mal Punkte, kaufmännisch gerundet. Teilnehmend sind die Spieler des Teams aus `teams` ohne die bis zur Auflösung entfernten; wer nicht geantwortet hat, zählt im Nenner mit. Ein Team ohne teilnehmende Spieler bekommt 0. Beim Zusammenlegen rechnet dieselbe Funktion mit denselben teilnehmenden Spielern neu.

### 4. Sichten, Verdecktes und Effekte

`viewFor` baut eine `MajorityGameView` je Empfänger:

| Feld | Inhalt | Wer |
|---|---|---|
| `questionNumber`, `questionCount`, `question` | „Frage 2 von 5“ und Text | alle |
| `players` | die Spieler der Runde mit Team, ohne entfernte | alle |
| `answered` | Spitznamen derer, die schon geantwortet haben | alle |
| `ownAnswer` | eigene Antwort | nur `Viewer.Player` mit diesem Spitznamen |
| `roundPoints` | Punkte beider Teams in dieser Runde | alle |
| `reveal` | erst in `Revealing`: Gruppen mit Nummer, Name, Mitgliedern mit Team und getippter Form, Kennzeichen „Mehrheit“, Punkte der Frage je Team, ausgewählte Gruppe | alle |

| Effekt | Inhalt | Wer |
|---|---|---|
| `answered` | Spitzname | alle |
| `revealed` | Namen der Mehrheitsgruppen, Punkte je Team | alle |
| `merged` | Name der aufgegangenen und der aufnehmenden Gruppe | alle |

Die Sicht ist ohne Effekte vollständig. `avatarCues` macht bei `revealed` die Figuren eines Teams mit 0 Punkten in dieser Frage traurig.

### 5. Oberfläche in `web/src/rounds/majorityGame/`

| Baustein | Inhalt |
|---|---|
| `summary` | „5 Fragen · alle Pakete · 30 s · 12 Punkte“, mit Paket „3 Fragen · Essen, Trinken & Feiern · 45 s · 20 Punkte“ |
| `SettingsFields` | Zahlenfelder für Fragen, Sekunden und Punkte; Auswahl des Pakets aus `choices` |
| `answerField` | Platzhalter „Deine Antwort“, `maxLength` 40 |
| `PhoneView` | Während der Antwortzeit Frage, „Frage x von y“, wer geantwortet hat, die eigene Antwort nach dem Abschicken. In der Auflösung die Gruppen als Liste der Größe nach, Mehrheit hervorgehoben, eigene Gruppe markiert, Punkte der Frage. Steht `ACCEPT_ANSWER` in `allowedActions`, sind die Gruppen antippbar, die ausgewählte ist markiert, und ein Hinweis sagt „Tippe die Gruppe an, die dazugehört.“. |
| `SpectatorView` | Während der Antwortzeit die Frage groß und alle Spitznamen in Teamfarbe mit Haken bei denen, die geantwortet haben. In der Auflösung die Gruppen als Balken der Größe nach mit Namen und Spitznamen, die Mehrheit im Bühnenlicht. Nur Container-Einheiten und Look-Variablen nach „Die Fernseher-Ansicht“. |

Am Tisch und online laufen dieselben Bausteine. Das Handy zeigt immer die ganze Runde; am Tisch sieht man dasselbe groß auf dem Hauptbildschirm.

### 6. Katalog im Paket `de.friendsduel.majority`

| Baustein | Aufgabe |
|---|---|
| `MajorityPack`, `MajorityQuestion`, `LikelyAnswer` | Records: Paket mit Kennung, Anzeigenamen und Zahl auswählbarer Fragen; Frage mit Kennung, Paket, Text, Schwierigkeit und wahrscheinlichen Antworten mit Text, Anteil und Formen. |
| `MajorityQuestionRules` | Prüft eine Frage nach „Gültige Mehrheitsfrage“ und „Keine doppelten Formen in einer Frage“ und nennt die Verstöße; für Letzteres nutzt sie `MajorityAnswerText`. |
| `MajorityCatalog` | Schnittstelle: `packs()` nach der Spec „Pakete“, `allPacks()` mit allen Paketen der Tabelle samt Zahl auswählbarer Fragen (auch 0), `pick(Optional<String> pack, int count, Set<String> excluded)`, `markAsked(String id)`. |
| `PostgresMajorityCatalog` | Umsetzung in `de.friendsduel.storage` nach dem Muster von `PostgresQuestionCatalog`. |

Die Reihenfolge der Auswahl ist dieselbe wie beim Fragenkatalog. `QuestionSelection` wird dafür generisch über Kennung, Gruppe und Nutzung, ohne Verhalten zu ändern. Das Schätzduell (#24) braucht dasselbe; wer zuerst umgesetzt wird, macht `QuestionSelection` generisch, der andere nutzt es.

Schema (Flyway, Version beim Umsetzen die nächste freie): `majority_packs` (`id`, `name`, `position`), `majority_questions` (`id`, `pack`, `enabled`, `content jsonb` mit Text, Schwierigkeit und wahrscheinlichen Antworten), `majority_usage` (`question_id`, `last_asked_at`, `times_asked`), mit denselben Schlüsseln und Bedingungen wie beim Fragenkatalog. `reviewed` dient nur der Durchsicht und kommt nicht in die Datenbank.

### 7. Inhaltspakete: Durchsicht und Startbestand

1. Die vier Pakete liegen mit `reviewed: false` in `inhaltspakete/`. Daraus entsteht `inhaltspakete/zur-durchsicht.md`, eine lesbare Liste je Paket mit Frage, Schwierigkeit und den wahrscheinlichen Antworten mit Anteil und Formen. Formen, die nach der Normalisierung schon Text oder eine andere Form derselben Antwort sind, wurden beim Erzeugen gestrichen.
2. Die Durchsicht prüft, ob Frage und wahrscheinliche Antworten zu einer Runde am Tisch passen, ob die Formen wirklich dasselbe meinen und keine Form zu einer anderen Antwort passt, streicht Dubletten über alle Pakete und gleicht die Schwierigkeit ab. Fragwürdige Inhalte, die der Erzeuger genannt hat (Alkohol, Marken, „Mohrenkopf“ als Form von „Schokokuss“), werden dabei entschieden. Kennungen werden nicht neu vergeben. Ein fertig geprüftes Paket bekommt `reviewed: true`.
3. Die Datenmigration des Startbestands wird einmalig aus den Paketen mit `reviewed: true` erzeugt, als `INSERT`-Zeilen mit Dollar-Quoting wie `V3`. Danach ist die SQL-Datei maßgeblich; der Kopf sagt, dass sie nach der Auslieferung nicht mehr geändert wird.

Die Reihenfolge der Pakete ist „Alltag & Zuhause“, „Essen, Trinken & Feiern“, „Freizeit, Sport & Unterwegs“, „Medien, Kindheit & Popkultur“.

### 8. Tests

| Ebene | Gegenstand | Infrastruktur |
|---|---|---|
| Unit | `MajorityAnswerText`, `AnswerGrouping` (Katalog, Tippfehler, mehrdeutige Treffer, Plural, Namen, Reihenfolge), `MajorityScoring` mit allen Szenarien der Wertung, `MajorityQuestionRules` | keine |
| Unit | `MajorityGameRoundType`: Ablauf über `handle` mit festen Zeitpunkten, Zusammenlegen, `allows`, `checkInput`, `viewFor` je Empfänger (nichts Verdecktes vor der Auflösung, die wahrscheinlichen Antworten nur als Namen gefüllter Gruppen nach der Auflösung), Effekte, Speichern und Lesen des Zustands mit Jackson | Katalog als Testdouble |
| Daten | Alle Fragen der geprüften Pakete sind gültig, und jede Form einer Frage wird von `AnswerGrouping` ihrer eigenen wahrscheinlichen Antwort zugeordnet | die Pakete als Testdaten |
| Datenbank | `PostgresMajorityCatalog`: Startbestand, Pakete, Schalten, ungültige Zeilen, Auswahl, Vermerk über Neustart | `TestDatabase.migratedDataSource()`, `ArtificialTime` |
| Raum | Eine Runde im Raum mit Anhalten, Entfernen, spätem Beitritt, Zusammenlegen nur durch den Raum-Admin und Neustart | bestehende Raum-Tests der Plattform als Vorbild |
| Oberfläche | `PhoneView` mit und ohne Zusammenlegen, `SpectatorView` | Vitest mit Testing Library |
| Browser | Eine Runde mit drei Handys und einer Zuschaueransicht: antworten, Auflösung, Zusammenlegen durch den Raum-Admin, Punkte; Daten der Mitspieler ohne fremde Antwort vor der Auflösung | Playwright wie `survey-board.spec.ts` |

## Risks / Trade-offs

- [Das Zusammenfassen erkennt gleich gemeinte Antworten nicht oder fasst verschiedene zusammen] → Die Formen im Katalog decken die häufigen Fälle ab, die Pluralregel greift nur ab 3 Zeichen Stamm, mehrdeutige Tippfehler gelten als nicht erkannt, und der Raum-Admin legt Gruppen zusammen. Trennen ist bewusst nicht vorgesehen.
- [Die Pluralregel fasst Wörter zusammen, die nur zufällig so enden, etwa „Rose“ und „Rosen“ gewollt, „Ton“ und „Tonne“ nicht] → „Tonne“ ist „Ton“ plus „ne“, keine der Endungen; Restfälle fängt die Durchsicht der Formen und der Raum-Admin.
- [Anteilige Punkte sind schwerer zu erklären als „wer dabei ist, punktet“] → Die Auflösung zeigt die Punkte je Team direkt; die Regel macht Teams verschiedener Größe vergleichbar.
- [Die geschätzten Anteile der Pakete sind keine Umfragedaten] → Sie werden im Spiel nicht gewertet, nur zur Durchsicht und Schwierigkeit genutzt.
- [Das Schätzduell (#24) legt parallel eigene Flyway-Migrationen an und macht `QuestionSelection` ebenfalls generisch] → Versionen werden beim Umsetzen vergeben; wer später landet, nimmt die nächste freie Nummer und nutzt die schon generische Auswahl.
- [Die Seed-Migration darf nach der Auslieferung nicht mehr geändert werden] → Korrekturen gehen über eine neue Migration, wie beim Fragenkatalog.

## Migration Plan

1. Mit der neuen Version legt Flyway beim nächsten Start die drei Tabellen an und spielt die geprüften Pakete ein, ohne Zutun des Gastgebers.
2. Die Sicherung per `pg_dump` umfasst Mehrheitsfragen und Nutzung; das README nennt das neben dem Fragenkatalog.
3. Rückweg: die Vorversion starten. Flyway übergeht unbekannte angewandte Migrationen, die Tabellen bleiben unbeachtet stehen, und ein Raum mit einem Eintrag „Mehrheit gewinnt“ in der Playlist lässt sich in der Vorversion nicht wiederherstellen, weil der Rundentyp dort fehlt. Wer zurückgeht, entfernt solche Einträge vorher.
