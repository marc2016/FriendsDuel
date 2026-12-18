# Design

## Context

Siehe proposal.md – Why und die Specs `who-am-i-round` und `who-am-i-catalog` für das verlangte Verhalten. Ausgangslage:

- Rundentypen folgen dem Vertrag aus `docs/rundentypen.md`: `RoundType<S, R>` auf dem Server mit Einstellungen, unveränderlichem Zustand, `handle`, `allows`, `checkInput`, `viewFor`, `timeLimit`, `wakeUpAt` und `pointsOnceOver`, in der Oberfläche ein Eintrag in `ROUND_TYPE_BLOCKS` mit `summary`, `SettingsFields`, `PhoneView`, `SpectatorView` und optional `answerField` und `avatarCues`. Die Dateien des Vertrags ändert ein Spiel nicht.
- Die Plattform zeigt das Antwortfeld jedem Spieler, dem `allows` gerade `ANSWER` erlaubt, und schickt dessen Text ohne Auswahlnummer. Andere Aktionen (`SUGGEST`, `ANSWER` mit Auswahlnummer) schickt nur der `PhoneView` über `act`. Eine Eingabe darf Text und Auswahlnummer zugleich tragen. Bei `PlayerLeft` gibt ein Rundentyp, der den Zug selbst weitergibt, kein `TimeUp` nach.
- `RoundStart.teams` nennt je Team die beim Start verbundenen Spieler in der Reihenfolge, in der sie in dieser Runde dran sind. `Viewer.Player` nennt Spitzname und Team des Empfängers, `Viewer.Spectator` steht für eine Zuschaueransicht.
- Das Umfragebrett normalisiert getippte Antworten in `AnswerText` und erkennt Tippfehler in `AnswerMatcher`. Laut `docs/rundentypen.md` hat jedes Spiel seinen toleranten Abgleich für sich.
- Der Fragenkatalog des Umfragebretts (`de.friendsduel.catalog`) zeigt das Muster für einen Katalog: reine Logik für Regeln und Reihenfolge, eine dünne Postgres-Umsetzung in `de.friendsduel.storage`, Startbestand als einmalige Datenmigration aus einer JSON-Vorlage der Änderung. Schätzduell (#24) und „Mehrheit gewinnt“ (#29) übernehmen dieses Muster parallel.
- Die Spielmodi aus `docs/spielmodi.md`: Die Zuschaueransicht ist der Hauptbildschirm am Tisch, und jedes Handy muss die Runde online auch allein tragen. Ein Rundentyp weiß nicht, ob ein Hauptbildschirm offen ist.
- Die Inhaltspakete liegen als Entwurf in `inhaltspakete/` dieser Änderung: `promis.json`, `geschichte.json`, `figuren.json`, `tiere.json`, `dinge.json` mit zusammen 1.032 Begriffen, je Eintrag `id`, `term`, `category`, `difficulty`, `accepted[]`, `traits{}` und optional `uncertain`, dazu am Paket `pack`, `name`, `language` und `reviewed`.

## Goals / Non-Goals

**Goals:**

- „Wer bin ich?“ ist ein Rundentyp wie Umfragebrett und Filmplakate und braucht keine Änderung am Vertrag.
- Zugfolge, Abstimmung, Tipp-Abgleich und Wertung sind reine Logik und ohne Datenbank und Oberfläche testbar.
- Was ein Gerät nicht sehen darf, steht gar nicht erst in seiner Sicht; das Verbergen hängt nicht an der Oberfläche.
- Der Katalog der Begriffe folgt dem Muster des Fragenkatalogs, damit sich alle Kataloge gleich pflegen und sichern lassen.

**Non-Goals:**

- Keine Spracheingabe und keine Erkennung gesprochener Fragen (#8).
- Keine Hilfen oder Bots auf Grundlage der Eigenschaften; sie werden nur gespeichert.
- Kein gemeinsamer Katalog oder gemeinsamer Abgleich mit anderen Spielen.
- Keine Pflege-Seite und kein Schreibweg für Begriffe in der App.

## Decisions

### 1. Rundentyp der Playlist mit Wertung je Team als Durchschnitt

„Wer bin ich?“ ist ein Rundentyp im FriendsDuel-Abend, kein eigenes Spiel, damit es Playlist, Teams, Punktestand, Pausen und Neustart der Plattform nutzt. Jeder spielt für sich, die Punkte gehen an sein Team. Das Team bekommt den Durchschnitt seiner Spieler statt der Summe, damit ein Team mit mehr Spielern nicht allein durch mehr Begriffe vorn liegt; gleich große Teams merken davon nichts außer kleineren Zahlen. Die Antworten kommen von allen anderen Spielern beider Teams: Wer ehrlich antwortet, hilft auch dem Gegner, aber eine Absprache zum Lügen würde das Spiel zerstören, und die Mehrheit gleicht einzelne Fehler aus.

### 2. Rundentyp im Paket `de.friendsduel.round.whoami`

| Baustein | Aufgabe |
|---|---|
| `WhoAmIRoundType` | `id()` `whoAmI`, `name()` „Wer bin ich?“. `offered()` nur, solange der Katalog mindestens ein Paket nennt. Holt beim `start` je teilnehmendem Spieler einen Begriff aus dem Katalog und meldet jeden als gespielt. |
| `WhoAmISettings` | Record `(pack, questionsPerPlayer, secondsPerTurn, secondsToVote, maxMinutes, basePoints, pointsPerSpareQuestion)` mit den Grenzen der Spec im Konstruktor und deutschen Meldungen. `pack` ist `null` für alle Pakete. |
| `WhoAmIChoices` | Alle Pakete aus `allPacks()` für das Formular; eines ohne auswählbaren Begriff zeigt das Formular als „(keine Begriffe)“, damit ein so eingestellter Eintrag einen Wert der Auswahl behält. `checkSettings` lehnt ein Paket ab, das `allPacks()` nicht nennt. |
| `WhoAmI` | Zustand: je Spieler Begriff mit gültigen Formen (nur auf dem Server), Team, verbrauchte Fragen, Frageverlauf, Ergebnis (offen, erraten mit Punkten, ausgeschieden); die Zugfolge; Nummer des Spielers am Zug; Phase; die entfernten Spieler; das Ende der Höchstdauer (`deadline`). |
| `WhoAmIPhase` | Versiegelt: `Asking(player, timeLimit)`, `Voting(player, kind, text, votes, timeLimit)`, `Revealing(timeLimit)` und `Over` (JSON-Namen `asking`, `voting`, `revealing`, `over`). `kind` ist `TYPED_QUESTION`, `SPOKEN_QUESTION` oder `GUESS`; `votes` ordnet Spitznamen `YES`, `NO` oder `DONT_KNOW` zu. |
| `TurnOrder` | Reine Funktion: aus `teams` die Zugfolge bilden (abwechselnd Rot und Blau, Überhang am Ende des Durchgangs) und zu einem Spieler den nächsten nicht fertigen, nicht entfernten finden. |
| `VoteTally` | Reine Funktion: aus Stimmen die Antwort (`YES`, `NO`, `DONT_KNOW`, `UNCLEAR`) und die Zahl je Antwort bilden. |
| `GuessText`, `GuessMatcher` | Normalisierung und toleranter Abgleich eines Tipps mit den gültigen Formen, siehe Entscheidung 4. |
| `WhoAmIScoring` | Reine Funktion: Punkte eines Spielers aus Einstellungen und verbrauchten Fragen; Punkte je Team als kaufmännisch gerundeter Durchschnitt. |
| `WhoAmIView`, `WhoAmIEffect` | Sicht und Effekte, siehe Entscheidungen 5 und 6. |

### 3. Aktionen und Ablauf

Die Plattform zeigt das Antwortfeld, sobald `ANSWER` erlaubt ist. Darum bekommt nur der Spieler am Zug `ANSWER`, und die Abstimmenden stimmen über `SUGGEST`, das kein Bedienelement der Plattform auslöst:

| Wer | Aktion | Eingabe | Bedeutung |
|---|---|---|---|
| am Zug, Fragen übrig | `ANSWER` | Text, keine Auswahl (Antwortfeld der Plattform) | getippte Frage |
| am Zug, Fragen übrig | `ANSWER` | Auswahl 1, kein Text (`PhoneView`, „Frage gestellt“) | gesprochene Frage |
| am Zug | `ANSWER` | Auswahl 2 und Text (`PhoneView`, Feld „Tipp“) | Tipp |
| am Zug, keine Frage übrig | `ANSWER` | Text, keine Auswahl (Antwortfeld der Plattform) | Tipp (letzter Tipp) |
| Abstimmende | `SUGGEST` | Auswahl 0 Ja, 1 Nein, 2 Weiß nicht (`PhoneView`) | Stimme |

`allows(ANSWER)` gilt nur in `Asking` für den Spieler am Zug, `allows(SUGGEST)` nur in `Voting` für Abstimmende ohne Stimme. `checkInput` lehnt ab: eine Frage über 120 Zeichen („Die Frage ist zu lang.“), einen Tipp über 60 Zeichen („Der Tipp ist zu lang.“), eine Frage ohne übrige Fragen („Du hast keine Frage mehr, gib einen Tipp ab.“), Auswahl 2 ohne Text („Bitte gib einen Tipp ein.“) und jede andere Auswahlnummer („Das ist gerade nicht erlaubt.“). Das Antwortfeld bekommt über `answerField` den Platzhalter „Deine Frage, z. B. Bin ich ein Mensch?“ und `maxLength` 120; ohne übrige Fragen sagt der `PhoneView` „Letzter Tipp: Schreib deinen Tipp in das Feld.“.

Ablauf in `handle`:

| Ereignis | Phase vorher | Ergebnis |
|---|---|---|
| `PlayerActed` Frage | `Asking` | Frage verbrauchen, `Voting` mit Zeit je Abstimmung ab `at`, Effekt `asked`. |
| `PlayerActed` Tipp, passt | `Asking` | Spieler erraten mit Punkten, Effekt `guessed`, weiter. |
| `PlayerActed` Tipp, passt nicht | `Asking` | `Voting` mit `GUESS`, Effekt `asked`. |
| `PlayerActed` `SUGGEST` | `Voting` | Stimme merken, Effekt `voted`. Haben alle Abstimmenden gestimmt: Abstimmung auswerten. |
| `TimeUp` | `Asking` | Frage verbrauchen, Verlauf „Zeit abgelaufen“; beim letzten Tipp ausscheiden. Weiter. |
| `TimeUp` | `Voting` | Abstimmung mit den vorhandenen Stimmen auswerten. |
| `TimeUp` | `Revealing` | `Over`. |
| `WakeUp` (Höchstdauer) | `Asking`, `Voting` | Laufenden Zug oder Abstimmung ohne Wertung beenden, Auflösen. |
| `PlayerLeft` | `Asking`, er am Zug | Als entfernt merken, weiter (kein `TimeUp` der Plattform, weil der Zug weitergegeben ist). |
| `PlayerLeft` | `Voting`, er fragt | Als entfernt merken, Abstimmung ohne Wertung verwerfen, weiter. |
| `PlayerLeft` | `Voting`, er stimmt ab | Als entfernt merken, Stimme verwerfen; haben alle übrigen gestimmt: auswerten. |
| `PlayerLeft` | sonst | Als entfernt merken. |
| jedes | `Over` | Keine Änderung. |

„Auswerten“ ruft `VoteTally`. Bei einer Frage kommt die Antwort mit Zahlen in den Verlauf; bei einem Tipp ist er richtig, wenn `YES` gilt, sonst verbraucht er eine Frage (beim letzten Tipp: ausscheiden). Effekt `answered` oder `guessed`/`missed`. „Weiter“ setzt den nächsten Spieler aus `TurnOrder` mit voller Zeit je Zug ab `at` in `Asking`; ist niemand mehr offen oder sind weniger als 2 Spieler übrig: Auflösen. „Auflösen“ setzt `Revealing` mit 15 Sekunden ab `at` und schickt `revealed`. Die Höchstdauer liegt als `deadline` = Start plus Minuten im Zustand und kommt über `wakeUpAt`; weil sie auf der Zeit der Runde liegt, verschiebt die Plattform sie bei Pausen und Neustart mit. `pointsOnceOver` liefert die Punkte je Team nach `WhoAmIScoring` genau in `Over`. Eine Runde mit weniger als 2 Teilnehmern oder zu wenigen Begriffen beginnt gleich in `Over` ohne Punkte.

Die Auflösung ist eine eigene Phase statt sofort `Over`, damit alle die Begriffe sehen, bevor die Plattform zur Rundenpause wechselt.

### 4. Abgleich der Tipps

`GuessText` normalisiert wie das Umfragebrett: Kleinschreibung, ä/ö/ü/ß umschreiben, Akzente weg, alles außer Buchstaben und Ziffern zu Leerzeichen, führender Artikel (der, die, das, ein, eine) weg, dann Leerzeichen weg. `GuessMatcher` vergleicht den Tipp mit jeder gültigen Form, erst exakt nach Normalisierung, dann mit Tippfehlern: Abstand 1 (Damerau-Levenshtein) ab 5 Zeichen, Abstand 2 ab 10 Zeichen, gemessen an der normalisierten Form. Die Klassen liegen im eigenen Paket, weil jedes Spiel seinen Abgleich für sich hat. Was der Abgleich nicht erkennt, entscheiden die Abstimmenden; so braucht das Spiel weder eine Ausnahme für den Raum-Admin noch vollständige Formenlisten. Dieselbe Normalisierung prüft im Katalog, dass keine zwei Formen eines Begriffs gleich sind.

### 5. Sichten und Verdecktes

`viewFor` baut eine `WhoAmIView` je Empfänger:

| Feld | Inhalt | Wer |
|---|---|---|
| `players` | je Spieler Spitzname, Team, verbrauchte Fragen, Fragen übrig, Status (offen, erraten, ausgeschieden), Punkte nach richtigem Tipp, `term` | alle; `term` siehe unten |
| `turn` | Spitzname am Zug, Phase, bei `Voting` Art und Text (bei gesprochener Frage leer), Spitznamen derer, die gestimmt haben | alle |
| `ownVote` | eigene Stimme in der laufenden Abstimmung | nur `Viewer.Player` mit diesem Spitznamen |
| `histories` | Frageverlauf je Spieler: Art, Text, Antwort, Zahl je Antwort | alle |
| `lastResult` | Ergebnis der letzten Abstimmung oder des letzten Tipps | alle |
| `reveal` | erst in `Revealing`: alle Begriffe mit Inhaber, Punkte je Spieler und je Team | alle |

`term` eines Spielers steht in der Sicht, wenn der Begriff erraten ist, die Auflösung läuft oder der Empfänger ein `Viewer.Player` mit anderem Spitznamen ist. Er fehlt für den Inhaber selbst und für `Viewer.Spectator`. Damit bekommen auch später Beigetretene, die nicht teilnehmen, die Begriffe der anderen. Die gültigen Formen stehen in keiner Sicht; der Text eines falschen Tipps steht im Verlauf, weil alle ihn gehört oder gelesen haben. Die Stimmen selbst stehen nur als Spitznamen in `turn` und als eigene Stimme in `ownVote`; nach der Abstimmung nur als Zahl je Antwort.

### 6. Effekte und Figuren

| Effekt | Inhalt | Wer |
|---|---|---|
| `asked` | Spitzname, Art, Text | alle |
| `voted` | Spitzname des Abstimmenden | alle |
| `answered` | Spitzname des Fragenden, Antwort | alle |
| `guessed` | Spitzname, Begriff, Punkte | alle |
| `missed` | Spitzname, Tipp, ob ausgeschieden | alle |
| `revealed` | keiner | alle |

`guessed` nennt den Begriff erst, wenn er ohnehin für alle offen ist. `avatarCues` macht bei `missed` die Figur des Spielers erschrocken; andere Effekte ändern keine Gesichter, Punkte kommen erst am Ende der Runde von der Plattform. Die Sicht ist ohne Effekte vollständig.

### 7. Oberfläche in `web/src/rounds/whoAmI/`

| Baustein | Inhalt |
|---|---|
| `summary` | „alle Pakete · 5 Fragen · 60 s je Zug · max. 15 min · 5 + 3 je übrige Frage“ |
| `SettingsFields` | Auswahl des Pakets aus `choices`, Zahlenfelder für die übrigen sechs Werte |
| `answerField` | Platzhalter „Deine Frage, z. B. Bin ich ein Mensch?“, `maxLength` 120 |
| `PhoneView` | Oben, wer am Zug ist, und die laufende Frage oder der laufende Tipp. Am Zug: eigener Frageverlauf, „noch x Fragen“, Knopf „Frage gestellt“ und ein `AnswerField` mit `label="Tipp"` und `submitLabel="Tipp abgeben"`; ohne übrige Fragen nur der Hinweis zum letzten Tipp. Beim Abstimmen: Begriff und Verlauf des Fragenden, Knöpfe „Ja“, „Nein“, „Weiß nicht“, danach die eigene Stimme. Immer: Liste der anderen mit Begriff, Stand und Punkten, eigene Zeile mit „???“, der eigene Frageverlauf. In der Auflösung alle Begriffe und Punkte. |
| `SpectatorView` | Spitzname am Zug groß, dessen Frageverlauf, die laufende Frage mit Haken der Abstimmenden, das letzte Ergebnis als Banner, am Rand der Stand aller Spieler mit verbrauchten Fragen und erratenen Begriffen. In der Auflösung alle Begriffe mit Inhaber. Nur Container-Einheiten und Look-Variablen nach „Die Fernseher-Ansicht“. |

Am Tisch und online laufen dieselben Bausteine. Das Handy zeigt immer die ganze Runde, weil es online allein tragen muss; am Tisch sieht man das Geschehen groß auf dem Hauptbildschirm, aber nie ungeratene Begriffe.

### 8. Katalog im Paket `de.friendsduel.whoami`

| Baustein | Aufgabe |
|---|---|
| `WhoAmIPack`, `WhoAmITerm` | Records: Paket mit Kennung, Anzeigenamen und Zahl auswählbarer Begriffe; Begriff mit Kennung, Paket, Begriff, Kategorie, Schwierigkeit, gültigen Formen und Eigenschaften (als Map). |
| `WhoAmITermRules` | Prüft einen Begriff nach „Gültiger Begriff“ und nennt die Verstöße; für doppelte Formen nutzt sie `GuessText`. |
| `WhoAmICatalog` | Schnittstelle: `packs()`, `allPacks()` (auch Pakete ohne auswählbaren Begriff), `pick(Optional<String> pack, int count, Set<String> excluded)`, `markPlayed(String id)`. |
| `PostgresWhoAmICatalog` | Umsetzung in `de.friendsduel.storage` nach dem Muster von `PostgresQuestionCatalog`: eine Abfrage für Begriffe mit Nutzung, Regeln und Reihenfolge in Java, Upsert für die Nutzung, Zeit aus der `Clock`-Bean. |

Die Reihenfolge der Auswahl ist dieselbe wie beim Fragenkatalog. `QuestionSelection` wird dafür generisch über Kennung, Gruppe und Nutzung, ohne Verhalten zu ändern; wer von #24, #29 und diesem Spiel zuerst umgesetzt wird, macht sie generisch, die anderen nutzen sie.

Schema (Flyway, Version beim Umsetzen die nächste freie):

| Tabelle | Spalten |
|---|---|
| `whoami_packs` | `id varchar(32)` Primärschlüssel, `name varchar(64) not null`, `position integer not null unique` |
| `whoami_terms` | `id varchar(16)` Primärschlüssel, `pack varchar(32) not null` Fremdschlüssel, `enabled boolean not null default true`, `content jsonb not null` mit Begriff, Kategorie, Schwierigkeit, gültigen Formen und Eigenschaften |
| `whoami_usage` | `term_id varchar(16)` Primärschlüssel und Fremdschlüssel mit `on delete cascade`, `last_played_at timestamptz not null`, `times_played integer not null` |

`reviewed` und `uncertain` dienen nur der Durchsicht und kommen nicht in die Datenbank.

### 9. Inhaltspakete: Durchsicht und Startbestand

1. Die fünf Pakete liegen mit `reviewed: false` in `inhaltspakete/`. Daraus entsteht `inhaltspakete/zur-durchsicht.md`, eine lesbare Liste je Paket mit Begriff, Schwierigkeit, gültigen Formen und Eigenschaften; Einträge, bei denen der Erzeuger unsicher war (`uncertain`), stehen je Paket oben.
2. Die Durchsicht prüft die Eigenschaften (vor allem `lebt`, `land`, `geboren`), ob jede gültige Form nur diesen Begriff meint, streicht Dubletten über alle Pakete und gleicht die Schwierigkeit ab. Bewusst ausgelassen wurden Diktatoren und Kriegsverbrecher sowie lebende Privatpersonen. Kennungen werden nicht neu vergeben. Ein fertig geprüftes Paket bekommt `reviewed: true`.
3. Die Datenmigration des Startbestands wird einmalig aus den Paketen mit `reviewed: true` erzeugt, als `INSERT`-Zeilen mit Dollar-Quoting wie `V3`. Danach ist die SQL-Datei maßgeblich; der Kopf sagt, dass sie nach der Auslieferung nicht mehr geändert wird.

Die Reihenfolge der Pakete ist „Promis & Stars“, „Köpfe der Geschichte“, „Figuren aus Film, Buch & Märchen“, „Tierreich“, „Dinge des Alltags“.

### 10. Tests

| Ebene | Gegenstand | Infrastruktur |
|---|---|---|
| Unit | `TurnOrder`, `VoteTally`, `GuessText`, `GuessMatcher`, `WhoAmIScoring`, `WhoAmITermRules` mit den Szenarien der Spec | keine |
| Unit | `WhoAmIRoundType`: Ablauf über `handle` mit festen Zeitpunkten (Fragen, Abstimmen, Tipps, letzter Tipp, Zeitablauf, Höchstdauer, Entfernen), `allows`, `checkInput`, `viewFor` je Empfänger (eigener Begriff fehlt, Zuschaueransicht ohne ungeratene Begriffe, keine gültigen Formen, keine fremden Stimmen), Effekte, Speichern und Lesen des Zustands mit Jackson | Katalog als Testdouble |
| Daten | Alle Begriffe der geprüften Pakete sind gültig, Kennungen eindeutig, keine zwei Begriffe gleich nach `GuessText`, und jeder Begriff wird von `GuessMatcher` mit jeder seiner Formen erkannt | die Pakete als Testdaten |
| Datenbank | `PostgresWhoAmICatalog`: Startbestand, Pakete, Schalten, ungültige Zeilen, Auswahl, Vermerk über Neustart | `TestDatabase.migratedDataSource()`, `ArtificialTime` |
| Raum | Eine Runde im Raum mit Anhalten (Zug, Abstimmung, Höchstdauer), Entfernen, spätem Beitritt und Neustart | bestehende Raum-Tests der Plattform als Vorbild |
| Oberfläche | `PhoneView` am Zug, beim Abstimmen, beim letzten Tipp und in der Auflösung; `SpectatorView` ohne ungeratene Begriffe | Vitest mit Testing Library |
| Browser | Eine Runde mit drei Handys und einer Zuschaueransicht: Frage tippen, gesprochene Frage, abstimmen, Tipp, Auflösung, Punkte; Daten jedes Handys ohne eigenen Begriff | Playwright wie `survey-board.spec.ts` |

### 11. Entscheidungen zu den offenen Fragen aus #25

| Offene Frage aus #25 | Entscheidung |
|---|---|
| Rundentyp oder eigenes Spiel? | Rundentyp der Playlist (Entscheidung 1). |
| Läuft das in Teams sinnvoll? | Ja: Jeder rät für sich, alle anderen beider Teams antworten, das Team bekommt den Durchschnitt seiner Spieler (Entscheidung 1). |
| Begriffslisten nach Kategorie und wer sie pflegt | Fünf Pakete nach Kategorie, Bekanntheit als Schwierigkeit je Begriff; gepflegt wie der Fragenkatalog: Durchsicht vor dem Startbestand, danach direkt in der Datenbank (Entscheidungen 8 und 9). |
| Begrenzung von Fragen oder Zeit | Beides: 5 Fragen je Spieler, 60 s je Zug, 20 s je Abstimmung, höchstens 15 Minuten, alles einstellbar (Entscheidung 3). |
| Sprachantwort (#8) | Nicht vorausgesetzt: Am Tisch wird laut gefragt und „Frage gestellt“ angetippt (Entscheidung 3). |

## Risks / Trade-offs

- [Spieler antworten falsch oder uneinig] → Die Mehrheit gilt, Gleichstand ist „unklar“ und wird so angezeigt; „Weiß nicht“ ist eine erlaubte Antwort. Ein falsch beantworteter Begriff kostet höchstens Punkte, die Runde läuft weiter.
- [Die Runde dauert zu lange] → Fragen je Spieler, Zeit je Zug, Zeit je Abstimmung und eine Höchstdauer begrenzen sie; ein Zug ohne Handlung verbraucht eine Frage, damit Abwesende die Runde nicht strecken.
- [Stimmen über `SUGGEST` sind eine Umdeutung der Aktion „Vorschlag“] → Die Aktion ist im Vertrag für Eingaben des `PhoneView` vorgesehen und löst kein Bedienelement der Plattform aus; `ANSWER` würde allen Abstimmenden ein Textfeld zeigen. Bräuchte es später eine eigene Aktion, ist das eine Änderung am Vertrag.
- [Ohne übrige Fragen schickt das Antwortfeld der Plattform einen Tipp, sonst eine Frage] → Der `PhoneView` sagt deutlich „Letzter Tipp“, und der Frageverlauf zeigt danach „Tipp: …“.
- [Der Abgleich erkennt eine richtige Form nicht oder nimmt eine falsche an] → Nicht erkannte Tipps gehen an die Abstimmung; Tippfehler zählen erst ab 5 Zeichen; die Daten-Tests prüfen, dass jede hinterlegte Form erkannt wird.
- [Eine Eigenschaft wie `lebt` ist falsch oder veraltet] → Eigenschaften zählen im Spiel nicht; die Durchsicht prüft sie, unsichere Einträge stehen oben.
- [Am Tisch sieht jemand versehentlich das Handy des Nachbarn] → Nicht technisch lösbar; der Hauptbildschirm verrät nichts, und der eigene Begriff steht nie auf dem eigenen Handy.
- [Schätzduell (#24) und „Mehrheit gewinnt“ (#29) legen parallel Flyway-Migrationen an und machen `QuestionSelection` generisch] → Versionen werden beim Umsetzen vergeben; wer später landet, nimmt die nächste freie Nummer und nutzt die schon generische Auswahl.
- [Die Seed-Migration darf nach der Auslieferung nicht mehr geändert werden] → Korrekturen gehen über eine neue Migration, wie beim Fragenkatalog.

## Migration Plan

1. Mit der neuen Version legt Flyway beim nächsten Start die drei Tabellen an und spielt die geprüften Pakete ein, ohne Zutun des Gastgebers.
2. Die Sicherung per `pg_dump` umfasst Begriffe und Nutzung; das README nennt das neben dem Fragenkatalog.
3. Rückweg: die Vorversion starten. Flyway übergeht unbekannte angewandte Migrationen, die Tabellen bleiben unbeachtet stehen, und ein Raum mit einem Eintrag „Wer bin ich?“ in der Playlist lässt sich in der Vorversion nicht wiederherstellen, weil der Rundentyp dort fehlt. Wer zurückgeht, entfernt solche Einträge vorher.
