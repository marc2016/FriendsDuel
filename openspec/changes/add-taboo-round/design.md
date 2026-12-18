# Design

## Context

Siehe proposal.md – Why und die Specs `taboo-round` und `taboo-catalog` für das verlangte Verhalten. Ausgangslage:

- Rundentypen folgen dem Vertrag aus `docs/rundentypen.md`: `RoundType<S, R>` auf dem Server mit Einstellungen, unveränderlichem Zustand, `handle`, `allows`, `checkInput`, `viewFor`, `timeLimit`, `wakeUpAt` und `pointsOnceOver`, in der Oberfläche ein Eintrag in `ROUND_TYPE_BLOCKS` mit `summary`, `SettingsFields`, `PhoneView`, `SpectatorView` und optional `answerField` und `avatarCues`. Die Dateien des Vertrags ändert ein Spiel nicht.
- Der Vertrag bringt alles mit, was Tabu braucht: `viewFor` bekommt `Viewer.Player` mit Spitzname und Team oder `Viewer.Spectator` und kann damit Erklärer, Wächtern und ratendem Team Verschiedenes zeigen. Die Aktionen `BUZZ` (Buzzer der Plattform), `ANSWER` (Antwortfeld der Plattform) und `SUGGEST` (vom `PhoneView`, mit Auswahl oder Text) decken Buzzer, Tipps und die Bedienung des Erklärers ab. Die Plattform zeigt Buzzer und Antwortfeld nur, wenn `allows` die Aktion für den Betrachter erlaubt. Ein Weckzeitpunkt (`wakeUpAt`) schaltet ohne Aktion weiter.
- `RoundStart.teams` nennt je Team die Spieler der Runde in der Reihenfolge der Plattform, vorne der Spieler, der in dieser Runde an der Reihe ist; `seed` ist der einzige Zufall.
- Der Fragenkatalog des Umfragebretts (`de.friendsduel.catalog`, Tabellen `categories`, `questions`, `question_usage`, Startbestand per Flyway `V3`) zeigt das Muster für einen Katalog: reine Logik für Regeln und Reihenfolge (`QuestionRules`, `QuestionSelection`), eine dünne Postgres-Umsetzung in `de.friendsduel.storage`, Startbestand als einmalige Datenmigration aus einer JSON-Vorlage der Änderung. Das Umfragebrett zieht seine Fragen in `start` und meldet sie dort mit `markAsked` als gestellt.
- Die Filmplakate prüfen getippte Titel mit `TitleMatcher` (Kleinschreibung, Umlaute umschreiben, Akzente und Satzzeichen weg, führender Artikel weg, Tippfehler-Toleranz 0/1/2 nach Länge). Die Klasse ist paketintern und auf Filmtitel zugeschnitten (Untertitel, Originaltitel).
- Die Spielmodi aus `docs/spielmodi.md`: Die Zuschaueransicht ist der Hauptbildschirm am Tisch, und jedes Handy muss die Runde online auch allein tragen. Ein Rundentyp weiß nicht, ob ein Hauptbildschirm offen ist.
- Die Inhaltspakete liegen als Entwurf in `inhaltspakete/` dieser Änderung: `alltag.json`, `freizeit.json`, `natur-wissen.json`, `profis.json` mit zusammen 1301 Karten, jede mit `id`, `term`, `variants`, `forbidden` (fünf Einträge mit `word` und `forms`), `difficulty` und bei unsicheren Karten `uncertain` und `note`, dazu am Paket `pack`, `name`, `language` und `reviewed`.

## Goals / Non-Goals

**Goals:**

- Tabu ist ein Rundentyp wie Umfragebrett und Filmplakate und braucht keine Änderung am Vertrag.
- Folge der Züge, Wertung, Prüfung von Hinweisen und Erkennen von Tipps sind reine Logik und ohne Datenbank und Oberfläche testbar.
- Verdecktes ist an einer Stelle geregelt: Nur `viewFor` entscheidet, wer die laufende Karte bekommt, und Effekte enthalten nie eine laufende Karte.
- Der Katalog der Tabu-Karten folgt dem Muster des Fragenkatalogs, damit sich alle Kataloge gleich pflegen und sichern lassen.

**Non-Goals:**

- Kein gemeinsamer Katalog für alle Spiele. Tabu-Karten haben eine andere Form als Umfrage-, Schätz- oder Mehrheitsfragen.
- Keine Pflege-Seite und kein Schreibweg für Tabu-Karten in der App.
- Keine Erkennung, ob ein Hauptbildschirm offen ist oder ob die Spieler telefonieren. Die Art des Erklärens stellt der Raum-Admin ein.
- Kein Anruf, keine Spracherkennung, kein Einspruch gegen einen Buzzer.

## Decisions

### 1. Rundentyp im Paket `de.friendsduel.round.taboo`

| Baustein | Aufgabe |
|---|---|
| `TabooRoundType` | `id()` `taboo`, `name()` „Tabu“. `offered()` nur, solange der Katalog mindestens ein Paket nennt. Zieht beim `start` den Stapel aus dem Katalog und meldet jede gezogene Karte als gezogen. |
| `TabooSettings` | Record `(turnsPerTeam, secondsPerTurn, pointsPerTerm, explaining, pack)` mit den Grenzen der Spec im Konstruktor und deutschen Meldungen. `explaining` ist `TabooExplaining.SPOKEN` oder `TYPED`, `pack` ist `null` für alle Pakete. |
| `TabooChoices` | Alle Pakete aus `allPacks()` mit Kennung und Anzeigenamen für das Formular (`settingsChoices()`); eines ohne auswählbare Karte zeigt das Formular als „(keine Karten)“. `checkSettings` lehnt ein Paket ab, das `allPacks()` nicht nennt. Ein Paket, dessen Karten alle abgeschaltet sind, bleibt gültig; der Stapel füllt dann nach „Tabu-Karten auswählen“ aus den übrigen Paketen auf. |
| `Taboo` | Zustand: Einstellungen, Stapel (vollständige Karten, nur auf dem Server), Index der nächsten Karte, Plan der Züge (Team und Erklärer je Zug), Nummer des laufenden Zugs, Phase, erledigte Karten des laufenden und des vorigen Zugs, Hinweise und Tipps der laufenden Karte, Punkte je Team bisher, entfernte Spieler, Ende der Buzzer-Sperre. |
| `TabooPhase` | Versiegelt: `Ready(timeLimit)`, `Explaining(timeLimit, card)`, `Closing(timeLimit)` und `Over` (JSON-Namen `ready`, `explaining`, `closing`, `over`). `Closing` zeigt nach dem letzten Zug 8 Sekunden das Ergebnis dieses Zugs, weil danach kein `Ready` mehr kommt. |
| `TurnPlan` | Reine Funktion: aus `RoundStart.teams`, Seed, Zahl der Züge und entfernten Spielern die Folge der Züge mit Team und Erklärer berechnen, Züge von Teams mit weniger als 2 Spielern auslassen. |
| `TabooWords` | Reine Funktion: Angleichen von Text, Prüfung eines Hinweises gegen eine Karte (Ergebnis: erlaubt, enthält den Begriff, enthält das verbotene Wort X) und Erkennen eines Tipps. Siehe Entscheidung 3. |
| `TabooView`, `TabooEffect` | Sicht und Effekte, siehe Entscheidungen 4 und 5. |

Die Folge der Züge wird beim Start festgelegt: Das beginnende Team zieht `TurnPlan` mit dem Seed, dann wechseln die Teams ab. Der k-te Zug eines Teams nimmt den k-ten Spieler aus dessen Liste in `teams`, nach dem letzten wieder den ersten. Wird ein Spieler entfernt, rechnet `TurnPlan` die noch nicht begonnenen Züge neu: Der Entfernte fällt aus der Liste, sein Platz geht an den nächsten, und Züge eines Teams, das nun weniger als 2 Spieler hat, entfallen. Gespielte Züge bleiben, wie sie waren.

Der Stapel hat `turnsPerTeam × 2 × ceil(secondsPerTurn / 5)` Karten. Ein Zug, der den Stapel leert, endet sofort, und kein weiterer beginnt.

Ablauf in `handle`:

| Ereignis | Phase vorher | Ergebnis |
|---|---|---|
| `PlayerActed` mit `SUGGEST`, Auswahl 0 („Los“) | `Ready` | Zug beginnt: `Explaining` mit Zeitlimit `secondsPerTurn` ab `at`, nächste Karte vom Stapel, Buzzer gesperrt bis `at` + 2 s, Effekt `turnStarted`. |
| `TimeUp` | `Ready` | wie „Los“. |
| `PlayerActed` mit `SUGGEST`, Auswahl 1 („Richtig“) | `Explaining` | Karte erraten, Punkte gutschreiben, nächste Karte, Sperre bis `at` + 2 s, Effekt `cardDone` mit `guessed`. |
| `PlayerActed` mit `SUGGEST`, Auswahl 2 („Weiter“) | `Explaining` | Karte übersprungen, nächste Karte, Sperre, Effekt `cardDone` mit `skipped`. |
| `PlayerActed` mit `BUZZ` | `Explaining` | Verstoß: Punkte abziehen, nächste Karte, Sperre, Effekt `cardDone` mit `violation` und Spitznamen des Wächters. |
| `PlayerActed` mit `SUGGEST` und Text | `Explaining`, getippt | Hinweis anhängen, Effekt `hinted`. |
| `PlayerActed` mit `ANSWER` | `Explaining`, getippt | Trifft der Tipp: wie „Richtig“, im Effekt `cardDone` mit dem Spitznamen des Ratenden. Sonst Tipp als daneben anhängen, Effekt `missed`. |
| `WakeUp` | `Explaining` | Buzzer-Sperre aufheben. |
| `TimeUp` | `Explaining` | Laufende Karte als „Zeit abgelaufen“ erledigt, Zug endet (siehe unten). |
| `PlayerLeft` des Erklärers | `Explaining` | Laufende Karte als „Zeit abgelaufen“ erledigt, Zug endet. Der Rundentyp gibt den Zug damit selbst weiter, die Plattform schickt kein `TimeUp`. |
| `PlayerLeft` eines anderen | jede außer `Over` | Spieler als entfernt merken, `TurnPlan` für die offenen Züge neu rechnen. In `Ready` gilt der neue Erklärer sofort. |
| `TimeUp` | `Closing` | `Over`. |
| jedes | `Over` | Keine Änderung. |

„Zug endet“ heißt: erledigte Karten des Zugs werden zum vorigen Zug, Effekt `turnOver` mit Team und Punkten des Zugs; gibt es einen weiteren Zug und Karten im Stapel, folgt `Ready` mit 20 Sekunden ab `at`, sonst `Closing` mit 8 Sekunden, und hatte die Runde gar keinen Zug, gleich `Over`. Eine Runde ohne Karten oder ohne spielbaren Zug beginnt in `Over` und liefert keine Punkte. `pointsOnceOver` liefert in `Over` je Team `max(0, Summe)`.

Die Buzzer-Sperre ist ein Zeitpunkt im Zustand; `wakeUpAt` nennt ihn, solange er in der Zukunft liegt, und `WakeUp` hebt ihn auf. Ein Buzzern während der Sperre lässt `allows` nicht zu; die Plattform lehnt es mit „Das ist gerade nicht erlaubt.“ ab, und der Buzzer erscheint wieder, sobald die Sperre fällt.

`allows`:

| Aktion | erlaubt für |
|---|---|
| `SUGGEST` | den Erklärer in `Ready` (für „Los“) und in `Explaining` (Knöpfe, getippt auch Hinweise) |
| `BUZZ` | Wächter in `Explaining`, wenn die Sperre nicht gilt |
| `ANSWER` | Spieler des ratenden Teams außer dem Erklärer in `Explaining`, nur getippt |
| `ACCEPT_ANSWER` | niemanden |

Entfernte Spieler und Spieler außerhalb von `teams` dürfen nichts. `checkInput` prüft bei `SUGGEST`, dass die Auswahl zur Phase passt (0 nur in `Ready`, 1 und 2 nur in `Explaining`) oder ein Text nur getippt in `Explaining` kommt; einen Hinweis über 100 Zeichen lehnt es mit „Der Hinweis ist zu lang.“ ab, einen mit Begriff oder verbotenem Wort mit der Meldung aus `TabooWords`. Bei `ANSWER` lehnt es Tipps über 60 Zeichen mit „Der Tipp ist zu lang.“ ab. So erreicht ein unzulässiger Hinweis nie `handle` und damit nie eine Sicht.

### 2. Bedienung über Plattform-Bausteine und den `PhoneView`

| Rolle | Bedienung | Aktion |
|---|---|---|
| Erklärer | Knöpfe „Los“, „Richtig“, „Weiter“ im `PhoneView`; getippt zusätzlich ein Feld „Dein Hinweis“ mit Senden im `PhoneView` | `SUGGEST` mit Auswahl 0, 1, 2 oder mit Text |
| Wächter | Buzzer der Plattform | `BUZZ` |
| ratendes Team, getippt | Antwortfeld der Plattform mit `answerField` `{ placeholder: 'Dein Tipp', maxLength: 60 }` | `ANSWER` |

Der Erklärer bekommt nie `ANSWER` erlaubt, damit die Plattform ihm kein Antwortfeld zeigt; sein Hinweisfeld gehört dem `PhoneView`, und Ablehnungen erscheinen dort über die Prop `problem`. Buzzer und Antwortfeld der Plattform behalten ihr Verhalten bei Ablehnung, Leeren und Wiederherstellen des Texts.

### 3. Wörter prüfen: `TabooWords`

Angleichen eines Texts: klein schreiben, „ä“, „ö“, „ü“, „ß“ zu „ae“, „oe“, „ue“, „ss“, Akzente entfernen, alles außer Buchstaben und Ziffern zu Leerzeichen, dann in Wörter teilen. Das ist dieselbe Regel wie in `TitleMatcher`; `TabooWords` bekommt eine eigene Umsetzung im Paket von Tabu, weil `TitleMatcher` paketintern und auf Filmtitel zugeschnitten ist und Spiele einander nicht ändern.

| Prüfung | Regel |
|---|---|
| Sperrliste einer Karte | Begriff, Varianten, jedes verbotene Wort und jede seiner Formen, jeweils angeglichen; jeder Eintrag weiß, ob er zum Begriff gehört oder zu welchem verbotenen Wort |
| Hinweis | Für jedes Wort des Hinweises und jeden Eintrag der Sperrliste: verboten, wenn das Wort dem Eintrag gleicht oder der Eintrag mindestens 4 Buchstaben hat und das Wort mit ihm beginnt oder endet. Ein Eintrag aus mehreren Wörtern ist verboten, wenn er als Wortfolge im Hinweis steht. Treffer beim Begriff gehen vor Treffern bei verbotenen Wörtern; die Meldung nennt das verbotene Wort in seiner Grundform. |
| Tipp | Tipp und jede Schreibweise aus Begriff und Varianten angleichen, einen führenden Artikel („der“, „die“, „das“, „ein“, „eine“) entfernen, Leerzeichen entfernen; richtig, wenn der Abstand nach Levenshtein höchstens 0 (unter 6 Buchstaben), 1 (6 bis 9) oder 2 (ab 10) beträgt. |

Die Wortformen kommen aus den Karten. Die Inhaltspakete enthalten zu jedem verbotenen Wort die Formen, die sich nicht durch Anfang oder Ende ergeben (Plural mit Umlaut, Partizipien), und bei Verben den Stamm, damit „putzt“ zu „putzen“ greift. Zusammensetzungen fängt die Regel „beginnt oder endet mit“ ab; sie greift auch bei Wörtern, die nur zufällig so beginnen („Ballett“ bei „Ball“). Das nimmt die Änderung in Kauf, weil eine Ablehnung nichts kostet und der Erklärer umformulieren kann.

### 4. Sichten und Verdecktes

`viewFor` baut eine `TabooView` je Empfänger. Die Rolle ergibt sich aus Zustand und `Viewer`: Erklärer ist der Spieler des laufenden Zugs, Wächter jeder Spieler des anderen Teams in `teams`, sonst ratendes Team; `Viewer.Spectator` hat keine Rolle.

| Feld | Inhalt | Wer |
|---|---|---|
| `phase` | `ready`, `explaining`, `closing`, `over` | alle |
| `turnNumber`, `turnCount` | „Zug 3 von 4“ | alle |
| `team`, `explainer` | Team am Zug und Erklärer, in `Ready` der nächste | alle |
| `role` | `explainer`, `guardian`, `guesser` oder leer | jeder Spieler für sich |
| `card` | laufende Karte mit Begriff und den fünf verbotenen Wörtern (ohne Formen und Varianten) | nur Erklärer und Wächter, nur in `Explaining` |
| `explaining` | `spoken` oder `typed` | alle |
| `hints`, `guesses` | Hinweise und Tipps der laufenden Karte mit Spitznamen und „daneben“ | alle, nur getippt |
| `turnPoints` | Punkte des laufenden Zugs | alle |
| `doneCards` | erledigte Karten des laufenden Zugs mit Begriff und Ausgang (`guessed`, `skipped`, `violation`, `timeUp`) und Spitznamen bei Verstoß oder getipptem Treffer | alle |
| `previousTurn` | Team, Erklärer, Punkte und erledigte Karten des vorigen Zugs | alle, in `Ready` und `Closing` |
| `roundPoints` | Punkte beider Teams in dieser Runde, auch unter 0 | alle |
| `cardsLeft` | Zahl der Karten im Stapel | alle |

Varianten und Wortformen gehen an kein Gerät; der Server braucht sie allein für die Prüfungen. Stapel und spätere Karten stehen in keiner Sicht. Den Erklärer und die Wächter findet `viewFor` über die Rolle, nicht über eine Rolle als Raum-Admin, die `Viewer` nicht kennt; ein Raum-Admin im ratenden Team sieht also nichts. Am Tisch liegt das Handy des Erklärers in seiner Hand, die Wächter sitzen gegenüber; dass niemand aufs Handy des anderen schaut, regelt der Tisch.

### 5. Effekte und Figuren

| Effekt | Inhalt | Wer |
|---|---|---|
| `turnStarted` | Team, Erklärer | alle |
| `cardDone` | Begriff der erledigten Karte, Ausgang, Spitzname (Wächter oder Ratender), Punkte des Zugs danach | alle |
| `hinted` | Spitzname des Erklärers, Hinweis | alle |
| `missed` | Spitzname, Tipp | alle |
| `turnOver` | Team, Punkte des Zugs | alle |

Der Effekt `cardDone` nennt den Begriff erst, wenn die Karte erledigt ist; vorher steht er in keinem Effekt. Die Oberfläche lässt bei `cardDone` mit `guessed` die Karte in die Liste fliegen, bei `violation` einen roten „Tabu!“-Stempel aufspringen. `avatarCues` macht bei `violation` die Figur des Erklärers erschrocken und bei `turnOver` mit weniger als 0 Punkten die Figuren des Teams traurig. Die Sicht ist ohne Effekte vollständig.

### 6. Oberfläche in `web/src/rounds/taboo/`

| Baustein | Inhalt |
|---|---|
| `summary` | „2 Züge je Team · 60 s · 5 Punkte · gesprochen · alle Pakete“ |
| `SettingsFields` | Zahlenfelder für Züge, Sekunden, Punkte; Auswahl „Gesprochen (am Tisch oder im Anruf)“ / „Getippt (online ohne Anruf)“; Auswahl des Pakets aus `choices` |
| `PhoneView` | Je Rolle: Erklärer sieht die Karte groß (Begriff oben, darunter die fünf verbotenen Wörter auf rotem Grund), „Richtig“ und „Weiter“ als große Knöpfe, getippt das Hinweisfeld; Wächter sehen die Karte und darunter den Buzzer der Plattform; das ratende Team sieht „Anna erklärt“, getippt die Hinweise und darunter das Antwortfeld der Plattform. Für alle: Punkte des Zugs, erledigte Karten, in `Ready` das Ergebnis des vorigen Zugs und beim Erklärer „Los“. |
| `SpectatorView` | Team am Zug und Erklärer groß in Teamfarbe, Punkte des Zugs als `show-number`, die erledigten Karten als Liste mit Ausgang, getippt die Hinweise und Tipps der laufenden Karte; in `Ready` und `Closing` das Ergebnis des vorigen Zugs. Nie die laufende Karte. Nur Container-Einheiten und Look-Variablen nach „Die Fernseher-Ansicht“. |
| `CardFace` | Gemeinsamer Baustein der Karte für Erklärer und Wächter. |

Am Tisch und online laufen dieselben Bausteine. Die Restzeit zeigt der Rahmen der Plattform aus `timeLimit`.

### 7. Katalog im Paket `de.friendsduel.taboo`

| Baustein | Aufgabe |
|---|---|
| `TabooPack`, `TabooCard`, `ForbiddenWord` | Records: Paket mit Kennung, Anzeigenamen und Zahl auswählbarer Karten; Karte mit Kennung, Paket, Begriff, Varianten, verbotenen Wörtern und Schwierigkeit; verbotenes Wort mit Grundform und Formen. |
| `TabooCardRules` | Prüft eine Karte nach „Gültige Tabu-Karte“ und nennt die Verstöße; vergleicht Wörter mit der Angleichung aus `TabooWords`. |
| `TabooCatalog` | Schnittstelle: `packs()` nach der Spec „Pakete“, `allPacks()` mit allen Paketen samt Zahl auswählbarer Karten (auch 0), `pick(Optional<String> pack, int count, Set<String> excluded)`, `markDrawn(String id)`. |
| `PostgresTabooCatalog` | Umsetzung in `de.friendsduel.storage` nach dem Muster von `PostgresQuestionCatalog`: eine Abfrage für Karten mit Nutzung, Regeln und Reihenfolge in Java, Upsert für die Nutzung, Zeit aus der `Clock`-Bean. |

Die Reihenfolge „nie gezogen zuerst, zufällig, dann am längsten nicht gezogen, Auffüllen aus den übrigen Gruppen“ ist dieselbe wie beim Fragenkatalog. `QuestionSelection` aus `de.friendsduel.catalog` wird dafür generisch über Kennung, Gruppe und Nutzung, ohne Verhalten zu ändern; seine bestehenden Tests sichern das. Hat Schätzduell (#24) oder „Mehrheit gewinnt“ (#29) das schon getan, nutzt Tabu die generische Fassung nur.

Schema (Flyway, Version beim Umsetzen die nächste freie):

| Tabelle | Spalten |
|---|---|
| `taboo_packs` | `id varchar(32)` Primärschlüssel, `name varchar(64) not null`, `position integer not null unique` |
| `taboo_cards` | `id varchar(16)` Primärschlüssel, `pack varchar(32) not null` Fremdschlüssel, `enabled boolean not null default true`, `content jsonb not null` mit Begriff, Varianten, verbotenen Wörtern mit Formen und Schwierigkeit |
| `taboo_usage` | `card_id varchar(16)` Primärschlüssel und Fremdschlüssel mit `on delete cascade`, `last_drawn_at timestamptz not null`, `times_drawn integer not null` |

`uncertain`, `note` und `reviewed` dienen nur der Durchsicht und kommen nicht in die Datenbank.

### 8. Inhaltspakete: Durchsicht und Startbestand

1. Die vier Pakete liegen mit `reviewed: false` in `inhaltspakete/`. Daneben steht `inhaltspakete/zur-durchsicht.md`, eine lesbare Liste je Paket mit Begriff, Varianten, verbotenen Wörtern mit Formen und Schwierigkeit; die Karten, bei denen der Erzeuger unsicher war, stehen oben mit Anmerkung.
2. Die Durchsicht prüft je Karte, ob der Begriff bekannt und erklärbar ist, ob die verbotenen Wörter die naheliegendsten sind, ob die Varianten wirklich gleichbedeutend sind und ob wichtige Formen fehlen; sie streicht Dubletten über alle Pakete und gleicht die Schwierigkeit ab. Falsche Karten werden korrigiert oder gestrichen, Kennungen werden nicht neu vergeben. Ein fertig geprüftes Paket bekommt `reviewed: true`.
3. Die Datenmigration des Startbestands wird einmalig aus den Paketen mit `reviewed: true` erzeugt, als `INSERT`-Zeilen mit Dollar-Quoting wie `V3`. Danach ist die SQL-Datei maßgeblich; der Kopf sagt, dass sie nach der Auslieferung nicht mehr geändert wird.

Die Reihenfolge der Pakete ist „Alltag & Zuhause“, „Freizeit, Sport & Reisen“, „Natur, Tiere & Wissen“, „Für Profis: Abstraktes & Redewendungen“. Das Profi-Paket ist das Paket nach Schwierigkeit (nur mittel und schwer); die übrigen sind nach Thema mit allen drei Stufen.

### 9. Tests

| Ebene | Gegenstand | Infrastruktur |
|---|---|---|
| Unit | `TabooWords` mit allen Szenarien der Prüfung von Hinweisen und des Erkennens von Tipps, `TurnPlan` (Wechsel, Reihum, Auslassen, Neurechnen nach Entfernen), `TabooCardRules` | keine |
| Unit | `TabooRoundType`: Ablauf über `handle` mit festen Zeitpunkten, `allows` je Rolle und Phase, `checkInput`, `viewFor` je Rolle (keine laufende Karte beim ratenden Team und bei der Zuschaueransicht, keine Varianten, keine späteren Karten), Effekte, Speichern und Lesen des Zustands mit Jackson | Katalog als Testdouble |
| Datenbank | `PostgresTabooCatalog`: Startbestand, Pakete, Schalten, ungültige Zeilen, Auswahl, Vermerk über Neustart | `TestDatabase.migratedDataSource()`, `ArtificialTime` |
| Raum | Eine Runde im Raum mit Anhalten, Entfernen des Erklärers und eines künftigen Erklärers, spätem Beitritt und Neustart | bestehende Raum-Tests der Plattform als Vorbild |
| Oberfläche | `PhoneView` je Rolle, `SpectatorView`, `CardFace`, `SettingsFields`, `summary` | Vitest mit Testing Library |
| Browser | Eine gesprochene Runde mit vier Handys und Zuschaueransicht (Los, Richtig, Weiter, Buzzer) und eine getippte Runde ohne Zuschaueransicht (abgelehnter Hinweis, Treffer); die Daten des ratenden Teams und der Zuschaueransicht enthalten die laufende Karte nicht | Playwright wie `survey-board.spec.ts` |

## Risks / Trade-offs

- [Gezogene, aber nicht gezeigte Karten gelten als gezogen] → Der Stapel wird beim Start gezogen und vermerkt, wie beim Umfragebrett, damit `handle` rein bleibt. Bei Standardeinstellungen sind das 48 Karten je Runde; mit 1301 Karten wiederholt sich frühestens nach etwa 27 Runden etwas, und dann zuerst die am längsten nicht gezogenen.
- [Die Prüfung „beginnt oder endet mit“ lehnt harmlose Wörter ab] → Eine Ablehnung kostet nichts und nennt das Wort; der Erklärer formuliert um. Wortformen unter 4 Buchstaben greifen nur als ganzes Wort.
- [Die Prüfung übersieht Umschreibungen, Buchstabieren oder Übersetzungen] → Der Buzzer der Wächter gilt auch in der getippten Form.
- [Ein Wächter buzzert zu Unrecht] → So gewollt wie beim Brettspiel; das Zurücknehmen ist ein Non-Goal. Die 2 Sekunden Sperre nach jedem Kartenwechsel verhindern, dass ein verspätetes Buzzern die nächste Karte trifft.
- [Ein Erklärer ist getrennt und drückt nicht „Los“] → Der Zug beginnt nach 20 Sekunden von selbst und läuft ab; der Raum-Admin kann anhalten oder den Spieler entfernen.
- [Am Tisch sieht jemand aus dem ratenden Team aufs Handy eines Wächters] → Nicht technisch lösbar; die Karte erscheint auf keinem Gerät des ratenden Teams und nie auf dem Hauptbildschirm.
- [Eine generierte Karte ist schlecht, etwa mit einem zu leichten oder fehlenden verbotenen Wort] → Durchsicht vor dem Startbestand, unsichere Karten stehen oben, und eine schlechte Karte lässt sich in der Datenbank abschalten.
- [Schätzduell (#24) und „Mehrheit gewinnt“ (#29) legen parallel eigene Flyway-Migrationen an und machen `QuestionSelection` generisch] → Die Versionen werden beim Umsetzen vergeben; wer später landet, nimmt die nächste freie Nummer und die schon generische Auswahl.
- [Die Seed-Migration darf nach der Auslieferung nicht mehr geändert werden] → Korrekturen gehen über eine neue Migration, wie beim Fragenkatalog.

## Migration Plan

1. Mit der neuen Version legt Flyway beim nächsten Start die drei Tabellen an und spielt die geprüften Pakete ein, ohne Zutun des Gastgebers.
2. Die Sicherung per `pg_dump` umfasst Tabu-Karten und Nutzung; das README nennt das neben dem Fragenkatalog.
3. Rückweg: die Vorversion starten. Flyway übergeht unbekannte angewandte Migrationen, die Tabellen bleiben unbeachtet stehen, und ein Raum mit einem Eintrag „Tabu“ in der Playlist lässt sich in der Vorversion nicht wiederherstellen, weil der Rundentyp dort fehlt. Wer zurückgeht, entfernt solche Einträge vorher.
