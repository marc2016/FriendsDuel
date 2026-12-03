# Design

## Context

Siehe proposal.md für das Warum und specs/survey-board-round/spec.md für das verlangte Verhalten. Ausgangslage im Code:

- **Vertrag für Rundentypen** (`server/src/main/java/de/friendsduel/round/`, beschrieben in `docs/rundentypen.md`): `RoundType<S, R>` mit `start`, `handle`, `allows`, `viewFor`, `timeLimit`, `pointsOnceOver`. Ein Rundentyp ist eine Spring-Komponente; `RoundTypes` sammelt alle. Der Zustand ist unveränderlich und wird als JSON im Raum gespeichert (`storage/RoomJson`).
- **Ereignisse:** `RoundEvent` kennt nur `PlayerActed(player, action)` und `TimeUp()`. `RoundAction` ist eine Aufzählung mit dem einzigen Wert `BUZZ`. Ein Ereignis trägt weder Text noch Zeitpunkt.
- **Zeit:** Ein Rundentyp legt Zeitlimits als `TimeLimit` mit absoluten Zeitpunkten in seinen Zustand. Die Plattform verschiebt sie um die Summe aller Pausen der Runde (`Pauses.timeShift`, `Pauses.shifted`). Bisher setzt nur `start` ein Zeitlimit, aus `RoundStart.at`. Ein Rundentyp, der mitten in der Runde neue Zeitlimits setzt, kennt den aktuellen Zeitpunkt nicht, und nach einer Pause wäre „jetzt“ auf der Zeitachse der Runde ein anderer Wert als die Uhrzeit.
- **Wer am Zug ist:** `Room` leitet aus `allows` über alle Werte von `RoundAction` ab, wer am Zug ist (`atTurn`, `everyoneAtTurn`) und ob beim Entfernen eines Spielers ein `TimeUp` nötig ist. Eine Aktion, die nur der Raum-Admin ausführen darf, gibt es im Vertrag noch nicht. `Viewer.Player` sagt nicht, ob der Betrachter Raum-Admin ist.
- **Protokoll:** Das Handy schickt für Rundenaktionen nur `buzz`. Die TypeScript-Typen entstehen beim Bau aus `de.friendsduel.protocol.*`, `de.friendsduel.round.**Settings`, `**View` und `round.*.*Effect` (`server/pom.xml`).
- **Web:** `web/src/rounds/roundTypes.ts` führt je Rundentyp `RoundTypeBlocks` (`summary`, `SettingsFields`, `PhoneView`, `SpectatorView`). `PhoneView` bekommt nur `content` und kann nichts schicken. Den Buzzer zeigt `MatchPage`, wenn `allowedActions` `BUZZ` enthält.
- **Fragenkatalog** (`de.friendsduel.catalog.QuestionCatalog`): `categories()`, `pick(Optional<String> category, int count, Set<String> excluded)` und `markAsked(String id)`. Ungültige und abgeschaltete Fragen kommen nie, aus anderen Kategorien wird aufgefüllt, eine unbekannte Kategorie füllt ganz aus dem übrigen Katalog. Kein Rundentyp nutzt den Katalog bisher. `categories()` liest bei jedem Aufruf aus der Datenbank.
- **Vorgänger:** Die Regeln stammen aus `server/game/reduce.ts` von „Bis der Sack platzt“ (Duell mit Konter und höchstens 3 Versuchen, Teamspiel mit 3 Strikes, Klauen mit Vorschlägen und Häufigkeitswahl, Auflösung von unten nach oben, Korrekturpunkt für „Doch richtig“). Zeitlimits aus `config.ts`: Buzzern 15 s, Antwort im Duell 25 s, Zug 40 s, Klauen 60 s, einstellbar 5 bis 300 s; Anzeige des Ergebnisses 1,5 s, Ansage 3 s, Aufdeckschritt 1,2 s, Ende der Auflösung 3 s. Die Erkennung stammt aus `matching/normalize.ts` und `matching/localMatcher.ts`. Eingaben sind auf 80 Zeichen (Antwort) und 140 Zeichen (Vorschlag) begrenzt.
- **Geschwisteränderungen:** `add-room-settings` wird vorher umgesetzt. Es führt den Abschnitt „Spiele“ ein, in dem das `SettingsFields` jedes Rundentyps je Playlist-Eintrag erscheint, verlangt vom Vertrag Standardwerte und eine Prüfung der Einstellungen und ersetzt `setScore` durch eine Korrektur um einen Betrag. `add-poster-round` wird parallel umgesetzt und braucht ebenfalls getippten Text im Vertrag, einen Zeitpunkt je Ereignis und einen toleranten Abgleich.

## Goals / Non-Goals

**Goals:**

- Das Umfragebrett ist ein gewöhnlicher Rundentyp hinter dem Vertrag. Am Ablauf des Abends ändert sich nichts außer den Vertragserweiterungen, die jeder Rundentyp nutzen kann.
- Die Regeln sind eine reine, ohne Datenbank und Netz testbare Zustandsmaschine. Zufall nur aus dem Startwert der Runde, Zeit nur aus den Ereignissen.
- Die Vertragserweiterungen sind allgemein und klein, damit `add-poster-round` sie ohne Umbau mitnutzen kann.
- Lösungen verlassen den Server erst beim Aufdecken. Das ergibt sich aus der Form der Sicht, nicht aus nachträglichem Filtern.

**Non-Goals:**

- Keine sichtenabhängige Unterscheidung nach Raum-Admin im Vertrag. „Doch richtig“ braucht keine geheimen Daten, also sieht jeder, was der Raum-Admin dafür sieht.
- Kein Überspringen getrennter Spieler im Teamspiel. Ihre Zeit läuft ab (siehe Risiken).
- Kein Zwischenspeicher für Fragen. Nur die Kategorienliste für das Formular wird kurz gepuffert.
- Kein gemeinsames Paket für die Erkennung mit `add-poster-round` in dieser Änderung.

## Decisions

### 1. Vertragserweiterungen für Rundentypen

| Stelle | Heute | Neu | Grund |
|---|---|---|---|
| `RoundAction` | `BUZZ` | `BUZZ`, `ANSWER`, `SUGGEST`, `ACCEPT_ANSWER`; jeder Wert sagt per `roomAdminOnly()`, ob nur der Raum-Admin ihn ausführen darf (nur `ACCEPT_ANSWER`) | Antworten, Vorschlagen und Anerkennen sind eigene Aktionen, damit `allows` sie getrennt erlauben kann und das Handy weiß, welche Eingabe es zeigt. |
| `RoundEvent.PlayerActed` | `(player, action)` | `(player, action, input, at)`; `input` ist ein Record `RoundInput(String text, Integer position)`, beide Felder optional | Text für Antworten und Vorschläge, Platznummer für „Doch richtig“. |
| `RoundEvent.TimeUp` | `()` | `(at)` | Zeitpunkt des abgelaufenen Zeitlimits. |
| `RoundEvent.PlayerLeft` | – | `(player, at)` | Die Plattform meldet, dass ein Spieler der Runde entfernt wurde, damit der Rundentyp ihn aus seiner Reihenfolge nimmt. |
| `RoundType.settingsChoices()` | – | `default Optional<Record> settingsChoices()`, leer | Auswahlwerte für das Formular, beim Umfragebrett die Kategorien. Wird als `settingsChoices` in `RoundTypeView` mitgeschickt. |
| Prüfung der Einstellungen | Konstruktor des Settings-Records | zusätzlich der Prüfweg aus `add-room-settings`; gibt es dort nur den Konstruktor, kommt `default void checkSettings(S settings)` dazu, aufgerufen von `RoundTypes.validSettings` | Ob eine Kategorie existiert, weiß nur der Katalog, nicht der Record. |

**Zeitachse der Runde.** `at` ist immer ein Zeitpunkt auf der Zeitachse der Runde: Uhrzeit minus die bisher in dieser Runde angehaltene Zeit. Dieselbe Achse nutzen `RoundStart.at` und alle `TimeLimit` im Zustand. Für `TimeUp` ist `at` das unverschobene Ende des Zeitlimits. So setzt ein Rundentyp neue Zeitlimits als `at + Dauer`, und die Plattform verschiebt sie wie bisher. `Room` bekommt dafür den aktuellen Zeitpunkt bei jeder Rundenaktion und rechnet ihn mit `Pauses` auf die Rundenachse um.

**Raum-Admin-Aktionen.** `Room.withRoundActionBy` prüft für `roomAdminOnly`-Aktionen die Rolle Raum-Admin statt der Teilnahme an der Runde. Die Ableitung von `atTurn`, `everyoneAtTurn` und „war am Zug“ beim Entfernen berücksichtigt nur Aktionen, die nicht `roomAdminOnly` sind. `allowedActions` in `RoundView` enthält `ACCEPT_ANSWER` nur für den Raum-Admin. Während einer Pause ist auch `ACCEPT_ANSWER` gesperrt.

**Entfernen.** `Room.withPlayerRemovedBy` schickt der Runde zuerst `PlayerLeft`. Danach gilt die bisherige Regel unverändert: War der Entfernte vor dem Entfernen am Zug und erlaubt ihm die Runde danach noch eine Aktion, folgt `TimeUp`, bei angehaltenem Spiel erst beim Fortsetzen. Testrunde und Test-Rundentypen ignorieren `PlayerLeft` und verhalten sich wie bisher.

**Protokoll.** Neue Client-Nachricht `actInRound` mit `action`, optional `text` und `position`. `buzz` bleibt für die Testrunde und den Buzzer der Plattform bestehen. `RoundTypeView` bekommt `settingsChoices`.

**Web.** `PhoneViewProps` bekommt `allowedActions` und `act(action, input)`. `MatchPage` reicht beides durch und schickt `actInRound` über die vorhandene Verbindung. Der Buzzer der Plattform bleibt, wie er ist. `SettingsFieldsProps` bekommt die `settingsChoices` des Rundentyps.

### 2. Paket `de.friendsduel.round.surveyboard`

| Baustein | Art | Aufgabe |
|---|---|---|
| `SurveyBoardRoundType` | Spring-Komponente, `RoundType<SurveyBoardSettings, SurveyBoard>` | `id` `surveyBoard`, Name „Umfragebrett“. Bekommt `QuestionCatalog` und `Clock` injiziert. `start` wählt die Fragen, vermerkt sie als gestellt und baut den Anfangszustand. `handle`, `allows`, `viewFor`, `timeLimit` und `pointsOnceOver` delegieren an reine Funktionen auf dem Zustand. Immer verfügbar, ohne Schalter in der Konfiguration. |
| `SurveyBoardSettings` | Record | `questions` (1–10, 3), `category` (Kennung oder `null` für den ganzen Katalog), `boardSize` (`null` für alle oder 3–8), `buzzSeconds` (15), `faceoffAnswerSeconds` (25), `turnSeconds` (40), `stealSeconds` (60), je 5–300, `stealEnabled` (`true`). Format und Grenzen prüft der Konstruktor mit deutscher Meldung, die Existenz der Kategorie die Prüfung aus Entscheidung 1. |
| `SurveyBoardChoices` | Record | Liste der Kategorien mit Kennung und Anzeigename für das Formular. Die Komponente puffert `categories()` eine Minute lang, damit nicht jede Sicht eine Datenbankabfrage auslöst. |
| `SurveyBoard` | Record, Rundenzustand | Einstellungen, Teams aus `RoundStart` (ohne entfernte Spieler), Fragen der Runde (`BoardQuestion`), Index der laufenden Frage, Zustand der laufenden Frage (`QuestionPlay`), gewonnene Töpfe je Team, Startwert und Zahl der Zufallsziehungen, Korrekturpunkt für „Doch richtig“. |
| `BoardQuestion` | Record | Kennung, Fragetext und die Antworten auf dem Brett, schon auf `boardSize` gekürzt. Was nicht auf dem Brett steht, existiert für die Runde nicht. |
| `QuestionPlay` | versiegelte Schnittstelle mit Records je Phase | `Intro`, `Buzzing`, `FaceoffAnswer`, `TeamTurn`, `Stealing`, `Verdict` (Anzeige des Ergebnisses), `Reveal`, `Done`. Jede Phase trägt aufgedeckte Plätze, Topf, Strikes, Kontroll-Team, wer vorne steht, und ihr `TimeLimit`. Jackson-Typnamen nach dem Muster der Testrunde. |
| `AnswerText` | reine Funktion | Normalisierung wie `normalize.ts`: klein, Umlaute und ß ausgeschrieben, Akzente entfernt, alles außer Buchstaben und Ziffern zu einem Leerzeichen, ein führender Artikel (der, die, das, ein, eine) entfernt; dazu die Fassung ohne Leerzeichen. |
| `AnswerMatcher` | reine Funktion | Wie `localMatcher.ts`: Stufen exakt, Tippfehler, enthalten; die erste Stufe mit einem Kandidaten entscheidet, zwei gleich gute Plätze heißen „kein Treffer“. Erlaubte Tippfehler nach Länge ohne Leerzeichen: unter 6 Zeichen 0, unter 10 Zeichen 1, sonst 2 (Levenshtein). Ergebnis: Treffer auf Platz, schon aufgedeckt oder kein Treffer. |
| `SurveyBoardView` | Record, Sicht | siehe Entscheidung 4 |
| `SurveyBoardEffect` | versiegelte Schnittstelle | `Buzzed`, `Revealed(position, scored)`, `Struck(count)`, `PotWon(team, pot)`, `AnswerAccepted(nickname, position)`, alle `ForEveryone`. Keine Effekte mit Lösungen vor dem Aufdecken; `Revealed` folgt im selben Zug wie die Sicht, die den Platz zeigt. |

Die Zustandsmaschine bildet die Regeln des Vorgängers ab, mit diesen Festlegungen:

- **Wer vorne steht:** Für Frage *k* (ab 0) steht in jedem Team der Spieler an Stelle *k* modulo Teamgröße der Reihenfolge aus `RoundStart.teams` vorne. Ein entfernter Spieler fällt aus dieser Reihenfolge heraus.
- **Buzzern ohne Buzzer:** Läuft die Zeit für das Buzzern ab, zieht die Runde mit ihrem Startwert einen der beiden Vorderen.
- **Ansage und Ergebnis:** Statt getrennter Ansage- und Urteilsphase gibt es eine Phase `Verdict` von 3 Sekunden, die Ergebnis und nächsten Akteur zugleich zeigt. Diese Dauern, die 3 Sekunden Einleitung je Frage, 1,2 Sekunden je Aufdeckschritt und 3 Sekunden am Ende der Auflösung sind feste Konstanten, keine Einstellungen.
- **Schon aufgedeckt:** Die Eingabe erzeugt keine `Verdict`-Phase; die Phase bleibt mit unverändertem Zeitlimit, die Sicht nennt die Eingabe als „schon aufgedeckt“.
- **Klauen:** Einreichen darf der Spieler des klauenden Teams, der im Duell vorne stand, nach seinem Entfernen der nächste in der Reihenfolge. Vorschläge sind auf 50 je Frage begrenzt, die ältesten fallen weg. Bei Ablauf der Zeit wird der häufigste Vorschlag nach `AnswerText` gewertet, bei Gleichstand der jüngste.
- **Klauen aus:** Nach dem dritten Strike behält das Kontroll-Team den Topf, und die Auflösung beginnt.
- **Ende:** Nach der Auflösung der letzten Frage meldet `pointsOnceOver` die Summe der gewonnenen Töpfe je Team. Liefert der Katalog keine Frage, beginnt der Zustand gleich als beendet mit leerer Zuordnung.

### 3. Fragen aus dem Katalog

`start` ruft `pick(category, questions, Set.of())` auf und gleich danach `markAsked` für jede gelieferte Frage. Da der Katalog nie gestellte und am längsten nicht gestellte Fragen zuerst liefert, kommen die Fragen der ersten Runde des Abends in einer späteren erst wieder, wenn der Katalog erschöpft ist; eine eigene Ausschlussliste über Runden hinweg ist nicht nötig. Die Fragen werden vollständig in den Zustand übernommen, damit die Runde einen Neustart übersteht, auch wenn sich der Katalog inzwischen ändert. Eine Kategorie, die beim Start keine auswählbaren Fragen mehr hat, füllt der Katalog aus dem übrigen Katalog auf.

Folge: Eine übersprungene Runde hat ihre Fragen schon als gestellt vermerkt. Das ist gewollt einfach; die Fragen rücken nur nach hinten.

### 4. Sicht und Verdecktes

`viewFor` liefert für jeden Betrachter dieselbe `SurveyBoardView`, nur `suggestions` hängt vom Betrachter ab:

| Feld | Inhalt | Verdecktes |
|---|---|---|
| `phase` | Phase der Frage | – |
| `questionNumber`, `questionCount` | Frage x von y | – |
| `question` | Text der laufenden Frage | Spätere Fragen stehen nirgends. |
| `slots` | je Platz `position`, `revealed`, `scored` und nur bei aufgedeckten Plätzen `text` und `points` | Verdeckte Plätze nur mit Nummer. |
| `pot`, `strikes`, `controlTeam`, `stealingTeam` | Stand der Frage | – |
| `front` | die beiden Vorderen, `actor` wer gerade antworten oder einreichen darf, `rankToBeat` im Konter | – |
| `lastResult` | Spieler, Eingabe, Treffer mit Platz und Punkten, Fehler, Strike, abgelaufen, schon aufgedeckt, anerkannt | Punkte nur bei Treffern. |
| `roundPoints` | gewonnene Töpfe je Team in dieser Runde | – |
| `correction` | Spieler, getippte Antwort und die Nummern der damals verdeckten Plätze, solange „Doch richtig“ möglich ist | Nur Nummern. |
| `suggestions` | Vorschläge mit Spitzname | nur für Spieler des klauenden Teams, sonst leer; Zuschaueransicht immer leer |

Die Sicht ist ohne Effekte vollständig. Ein Test durchsucht die JSON-Nachrichten aller Empfänger, auch des Raum-Admins und der Zuschaueransicht, nach Text und Punkten verdeckter Antworten und nach späteren Fragetexten.

### 5. „Doch richtig“

Vor jeder als falsch gewerteten getippten Antwort (Duell, Teamspiel, Klauen, auch ein gewerteter Vorschlag nach Ablauf der Klau-Zeit) legt die Runde einen Korrekturpunkt an: den Zustand der Frage unmittelbar vor der Wertung, die Eingabe und den Spieler. `ACCEPT_ANSWER` mit Platznummer ist erlaubt, solange der Korrekturpunkt besteht und der Platz dort verdeckt war. Die Runde setzt dann auf den Korrekturpunkt zurück und wertet die Eingabe als Treffer auf diesem Platz, auf demselben Weg wie jeden Treffer. Ein Topf, der durch die falsche Wertung schon vergeben war, wird mit dem Zurücksetzen wieder aus `roundPoints` genommen.

Der Korrekturpunkt verfällt, sobald die nächste Eingabe gewertet wird, ein Zeitlimit eines Spielers abläuft oder die nächste Frage beginnt. Bei der letzten Frage bleibt er bis zum Ende der Auflösung, danach ist die Runde zu Ende und die Punkte sind beim Abend. Abgelaufene Zeit legt keinen Korrekturpunkt an.

### 6. Web-Bausteine

`web/src/rounds/surveyBoard.tsx` (bei Bedarf mit Unterkomponenten in `web/src/rounds/surveyBoard/`) und ein Eintrag `surveyBoard` in `ROUND_TYPE_BLOCKS`:

- `summary`: etwa „3 Fragen · Ganzer Katalog“.
- `SettingsFields`: Zahl der Fragen, Kategorie aus `settingsChoices`, Antworten auf dem Brett, vier Zeitlimits in Sekunden, Klauen an oder aus. Die Grenzen stehen im Formular, maßgeblich bleibt die Prüfung des Servers.
- `PhoneView`: Frage, Brett, Topf, Strikes, Punkte der Runde, Ergebnis der letzten Eingabe. Ein Textfeld mit Absenden, wenn `allowedActions` `ANSWER` oder `SUGGEST` enthält; beim Klauen sieht das Team die Vorschläge. Für den Raum-Admin, wenn `ACCEPT_ANSWER` erlaubt ist, ein Knopf „Doch richtig“, der die getippte Antwort und die damals verdeckten Plätze zur Wahl zeigt.
- `SpectatorView`: dasselbe Brett groß und quer im Studio-Stil, ohne Eingaben und Vorschläge. Show-Momente nur aus Effekten über `useLatestShowMoment` (Aufdecken, Strike, Topf).

### 7. Teststrategie

| Ebene | Werkzeug | Was |
|---|---|---|
| Reine Logik | JUnit | `AnswerText`, `AnswerMatcher` mit den Beispielen der Spec, Grenzen der Tippfehler und Mehrdeutigkeit; die Zustandsmaschine über `start`/`handle` mit einem Katalog-Double, festen Zeitpunkten und festem Startwert für jede Anforderung der Spec. |
| Einstellungen | JUnit | Grenzen von `SurveyBoardSettings`, unbekannte Kategorie, Standardwerte. |
| Speichern | JUnit gegen `PostgresRoomStoreTest`-Muster | Ein Raum mitten in einer Runde Umfragebrett übersteht Speichern und Laden mit gleichem Zustand. |
| Plattform | JUnit `RoomTest`, `MatchTest` | Vertragserweiterungen: Zeitachse nach Pause, `roomAdminOnly`, `PlayerLeft`, `actInRound`. Bestehende Tests mit Test-Rundentypen bekommen die neuen Ereignisse. |
| Abnahme Server | Spring-Boot-Tests mit `BrowserConnection`, `ArtificialTime`, Testcontainers | Ein Abend mit Umfragebrett über WebSocket mit echtem Katalog des Startbestands; Verdecktes in allen empfangenen Nachrichten; „Doch richtig“ durch Raum-Admin und Ablehnung für andere. |
| Web | Vitest, Testing Library | Formular, Handy- und Fernsehersicht aus festen Sichten; Eingabe schickt `actInRound`; „Doch richtig“ nur für den Raum-Admin. |
| Ende zu Ende | Playwright (`web/e2e`) | Ein Abend mit einer Runde Umfragebrett, Antworten tippen, Zuschaueransicht zeigt das Brett. |

### 8. Migration und Auslieferung

Kein neues Datenbankschema. Gespeicherte Räume enthalten keine Runde Umfragebrett und laden weiter. Gespeicherte Zustände der Testrunde bleiben lesbar, weil sich nur Ereignisse ändern, nicht ihr Zustand. `docs/rundentypen.md` beschreibt die Vertragserweiterungen am Beispiel des Umfragebretts, das README nennt den neuen Rundentyp. Tests, die die Auswahl der Rundentypen zählen oder leer erwarten, werden angepasst, weil das Umfragebrett immer angeboten wird.

### Annahmen

- „Doch richtig“: Der Raum-Admin wählt einen damals verdeckten Platz nach seiner Nummer. Er sieht dafür nur Eingabe und Platznummern, nie Lösungen. Passt der aufgedeckte Platz erkennbar nicht, bleibt ihm die Punktekorrektur der Plattform.
- Die Punkte der Runde erscheinen erst mit ihrem Ende im Punktestand des Abends. Bis dahin zeigt die Sicht der Runde die gewonnenen Töpfe als Punkte dieser Runde.
- Beim Teamspiel beginnt der Spieler nach dem, der im Duell vorne stand, wie im Vorgänger.
- Getrennte Spieler werden nicht übersprungen; ihre Zeit läuft ab.
- Die Höchstzahl von 10 Fragen je Eintrag und die Grenzen der Zeitlimits (5–300 s) sind gesetzt, nicht vom Nutzer vorgegeben.

## Risks / Trade-offs

- **Überschneidung mit `add-poster-round`:** Beide ändern `RoundAction`, `RoundEvent`, `Room.withRoundActionBy`, `RoomSocketHandler`, `ClientMessage` (neue Nachricht), `RoundTypeView`, `PhoneViewProps`, `MatchPage`, `ROUND_TYPE_BLOCKS` und `docs/rundentypen.md`, und beide brauchen eine Normalisierung von Text. → Die Erweiterungen in Entscheidung 1 sind allgemein gehalten. Wer zuerst fertig ist, legt die Form fest; der andere übernimmt sie beim Zusammenführen und ergänzt nur eigene Aktionswerte. Die Normalisierung bleibt hier paketintern, ein späteres gemeinsames Paket ist möglich.
- **Getrennter Spieler am Zug kostet einen Strike:** Der Rundentyp erfährt nur vom Entfernen, nicht vom Trennen. → Zeitlimits fangen es ab; der Raum-Admin kann anhalten oder entfernen. Das automatische Anhalten bei fehlendem Team greift, wenn ein Team ganz fehlt.
- **Entfernen während des Buzzerns:** Die Plattform schickt `TimeUp`, weil der Entfernte vorne stand. → Nach `PlayerLeft` steht der Nächste seines Teams vorne, und das Los nach `TimeUp` zieht nur unter den aktuellen Vorderen.
- **Kurze Anzeigephasen erscheinen als Zeitlimit:** Die Plattform zeigt jedes Zeitlimit mit Restzeit, auch die 3 Sekunden für ein Ergebnis. → Hingenommen; die Phasen sind kurz.
- **„Doch richtig“ kann einen unpassenden Platz aufdecken:** Der Raum-Admin wählt blind. → Er sieht die Eingabe; die Korrektur des Punktestands bleibt als Ausweg.
- **Datenbankzugriff im Zug des Raums:** `start` fragt den Katalog innerhalb der Sperre des Raums ab. → Eine Abfrage je Rundenstart; die Kategorienliste ist gepuffert.
- **Fragen gelten auch bei übersprungener Runde als gestellt.** → Hingenommen, sie rücken nur in der Reihenfolge nach hinten.
- **Kategorienliste bis zu einer Minute alt.** → Ohne Pflege-Seite ändern sich Kategorien nur direkt in der Datenbank.
