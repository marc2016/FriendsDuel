# Design

## Context

Siehe proposal.md für das Warum und specs/survey-board-round/spec.md für das verlangte Verhalten. Ausgangslage im Code:

- **Vertrag für Rundentypen** (`server/src/main/java/de/friendsduel/round/`, beschrieben in `docs/rundentypen.md`), so wie ihn `add-room-settings` vorher erweitert (dort design.md, Entscheidung 8): `RoundType<S, R>` mit `start`, `handle`, `allows`, `viewFor`, `timeLimit`, `pointsOnceOver`, dazu `wakeUpAt`, `checkInput`, `checkSettings` und `settingsChoices`. Ein Rundentyp ist eine Spring-Komponente; `RoundTypes` sammelt alle. Der Zustand ist unveränderlich und wird als JSON im Raum gespeichert (`storage/RoomJson`).
- **Ereignisse und Aktionen:** `RoundAction` kennt `BUZZ`, `ANSWER`, `SUGGEST` und `ACCEPT_ANSWER`; nur `ACCEPT_ANSWER` ist `roomAdminOnly`. `RoundEvent` kennt `PlayerActed(player, action, input, at)` mit `RoundInput(text, choice)`, `TimeUp(at)`, `WakeUp(at)` und `PlayerLeft(player, at)`. Die Plattform kürzt Text, lehnt leeren Text und mehr als 200 Zeichen ab, prüft Pause, Rolle oder Teilnahme und `allows`, fragt dann `checkInput` und schickt erst danach `PlayerActed`.
- **Zeit:** Jedes `at` liegt auf der Zeitachse der Runde (Serverzeit minus angehaltene Dauer), ebenso `RoundStart.at`, jedes `TimeLimit` und `wakeUpAt`. Ein Rundentyp setzt Fristen als `at + Dauer`. Zeitlimits erscheinen als Restzeit, Weckzeitpunkte nicht.
- **Wer am Zug ist:** `Room` leitet `atTurn`, `everyoneAtTurn` und „war am Zug“ beim Entfernen aus `allows` ab, ohne `roomAdminOnly`-Aktionen. Beim Entfernen schickt die Plattform zuerst `PlayerLeft` und danach `TimeUp` nur, wenn der Entfernte am Zug war und `allows` ihm danach noch eine Aktion erlaubt. `Viewer.Player` sagt nicht, ob der Betrachter Raum-Admin ist.
- **Protokoll und Web:** Rundenaktionen schickt das Handy als `actInRound` mit `action`, `text` und `choice`. `PhoneViewProps` hat `content`, `allowedActions` und `act(action, input)`; `SettingsFieldsProps` hat `settings`, `onChange`, `idPrefix` und `choices`. `MatchPage` zeigt den Buzzer bei `BUZZ` und das Antwortfeld `AnswerField` bei `ANSWER`, mit Platzhalter und Länge aus `answerField` der Rundentyp-Bausteine. TypeScript-Typen entstehen aus `de.friendsduel.protocol.*`, `de.friendsduel.round.**Settings`, `**View`, `**Choices` und `round.*.*Effect`.
- **Fragenkatalog** (`de.friendsduel.catalog.QuestionCatalog`): `categories()`, `pick(Optional<String> category, int count, Set<String> excluded)` und `markAsked(String id)`. Ungültige und abgeschaltete Fragen kommen nie, aus anderen Kategorien wird aufgefüllt, eine unbekannte Kategorie füllt ganz aus dem übrigen Katalog. Kein Rundentyp nutzt den Katalog bisher. `categories()` liest bei jedem Aufruf aus der Datenbank.
- **Vorgänger:** Die Regeln stammen aus `server/game/reduce.ts` von „Bis der Sack platzt“ (Duell mit Konter und höchstens 3 Versuchen, Teamspiel mit 3 Strikes, Klauen mit Vorschlägen und Häufigkeitswahl, Auflösung von unten nach oben, Korrekturpunkt für „Doch richtig“). Zeitlimits aus `config.ts`: Buzzern 15 s, Antwort im Duell 25 s, Zug 40 s, Klauen 60 s, einstellbar 5 bis 300 s; Anzeige des Ergebnisses 1,5 s, Ansage 3 s, Aufdeckschritt 1,2 s, Ende der Auflösung 3 s. Die Erkennung stammt aus `matching/normalize.ts` und `matching/localMatcher.ts`. Eingaben sind auf 80 Zeichen (Antwort) und 140 Zeichen (Vorschlag) begrenzt.
- **Geschwisteränderungen:** `add-room-settings` wird vorher umgesetzt. Es führt den Abschnitt „Spiele“ ein, in dem das `SettingsFields` jedes Rundentyps je Playlist-Eintrag erscheint, verlangt vom Vertrag Standardwerte und eine Prüfung der Einstellungen, ersetzt `setScore` durch eine Korrektur um einen Betrag und liefert den erweiterten Vertrag oben. `add-poster-round` wird parallel auf demselben Vertrag umgesetzt und hat einen eigenen toleranten Abgleich.

## Goals / Non-Goals

**Goals:**

- Das Umfragebrett ist ein gewöhnlicher Rundentyp hinter dem Vertrag aus `add-room-settings`. Am Ablauf des Abends und am Vertrag ändert sich nichts.
- Die Regeln sind eine reine, ohne Datenbank und Netz testbare Zustandsmaschine. Zufall nur aus dem Startwert der Runde, Zeit nur aus den Ereignissen.
- Die Änderung ändert keine Vertragsdateien (Liste in `add-room-settings`, design.md, Entscheidung 8), damit `add-poster-round` parallel entstehen kann. Fehlt etwas am Vertrag, ist das eine eigene, vorgezogene Änderung.
- Lösungen verlassen den Server erst beim Aufdecken. Das ergibt sich aus der Form der Sicht, nicht aus nachträglichem Filtern.

**Non-Goals:**

- Keine sichtenabhängige Unterscheidung nach Raum-Admin im Vertrag. „Doch richtig“ braucht keine geheimen Daten, also sieht jeder, was der Raum-Admin dafür sieht.
- Kein Überspringen getrennter Spieler im Teamspiel. Ihre Zeit läuft ab (siehe Risiken).
- Kein Zwischenspeicher für Fragen. Nur die Kategorienliste für das Formular wird kurz gepuffert.
- Kein gemeinsames Paket für die Erkennung mit `add-poster-round` in dieser Änderung.

## Decisions

### 1. Nutzung des Vertrags aus `add-room-settings`

Diese Änderung erweitert den Vertrag nicht. Sie nutzt die Erweiterungen aus `add-room-settings` (dort design.md, Entscheidung 8) und ändert keine der dort genannten Vertragsdateien.

| Vertragsteil | Nutzung durch das Umfragebrett |
|---|---|
| `ANSWER` mit `input.text` | Antwort im Duell, Zug im Teamspiel und Einreichen beim Klauen. `allows` erlaubt `ANSWER` nur dem Akteur der Phase. |
| `SUGGEST` mit `input.text` | Vorschlag beim Klauen; `allows` erlaubt es den Spielern des klauenden Teams, die an der Runde teilnehmen. |
| `ACCEPT_ANSWER` mit `input.choice` | „Doch richtig“; `choice` ist die Platznummer. `allows` gilt, solange ein Korrekturpunkt besteht (Entscheidung 5). Rolle Raum-Admin und Pause prüft die Plattform: Nur der Raum-Admin bekommt die Aktion angeboten, im angehaltenen Spiel niemand. |
| `checkInput` | lehnt Antworten über 80 Zeichen und Vorschläge über 140 Zeichen mit deutscher Meldung ab und `ACCEPT_ANSWER` ohne Nummer oder mit einem Platz, der beim Korrekturpunkt nicht verdeckt war („Dieser Platz war nicht verdeckt.“). Leere Eingaben lehnt schon die Plattform ab. Eine Ablehnung ändert nichts, der Spieler bleibt in derselben Zeit am Zug. |
| `at` in jedem Ereignis | Neue Zeitlimits und Weckzeitpunkte setzt die Runde als `at + Dauer`. Für `TimeUp` und `WakeUp` ist `at` der fällige Zeitpunkt. |
| `TimeLimit` | nur für Phasen, in denen ein Spieler handeln kann: Buzzern, Antwort im Duell, Zug im Teamspiel, Klauen. Diese Restzeit sehen alle. |
| `wakeUpAt`, `WakeUp` | für die festen Anzeigephasen ohne Handeln: Einleitung, `Verdict`, jeder Aufdeckschritt und das Ende der Auflösung (Entscheidung 2). Sie erscheinen nicht als Restzeit. |
| `PlayerLeft` | nimmt den Spieler aus der Reihenfolge der Runde. Steht er im Buzzern vorne, rückt der Nächste seines Teams nach, und weil der Entfernte danach nichts mehr darf, folgt kein `TimeUp`. Steht er in einer anderen Phase vorne, rückt ebenso der Nächste nach. Ist er gerade Akteur einer Antwort, bleibt der Zug bei ihm; die Plattform schickt `TimeUp`, das wie abgelaufene Zeit wirkt. Reicht er beim Klauen ein, übernimmt sofort der Nächste seines Teams; ist keiner mehr da, endet das Klauen wie bei abgelaufener Zeit. Wird während der Ergebnisanzeige der nächste Akteur entfernt, geht der Zug an den Nächsten. Ein Korrekturpunkt dieses Spielers verfällt. |
| `checkSettings` | prüft, ob die Kategorie im Katalog existiert. |
| `settingsChoices` | `SurveyBoardChoices` mit den Kategorien; geht als `settingsChoices` im `RoundTypeView` an die Geräte und als `choices` an `SettingsFields`. |
| Web | Das Antwortfeld der Plattform dient für `ANSWER` (`answerField` mit „Antwort eingeben“ und 80 Zeichen). `SUGGEST` und `ACCEPT_ANSWER` schickt der `PhoneView` über `act`; für Vorschläge verwendet er `AnswerField` wieder. |

### 2. Paket `de.friendsduel.round.surveyboard`

| Baustein | Art | Aufgabe |
|---|---|---|
| `SurveyBoardRoundType` | Spring-Komponente, `RoundType<SurveyBoardSettings, SurveyBoard>` | `id` `surveyBoard`, Name „Umfragebrett“. Bekommt `QuestionCatalog` und `Clock` injiziert. `start` wählt die Fragen, vermerkt sie als gestellt und baut den Anfangszustand. `handle`, `allows`, `viewFor`, `timeLimit` und `pointsOnceOver` delegieren an reine Funktionen auf dem Zustand. Immer verfügbar, ohne Schalter in der Konfiguration. |
| `SurveyBoardSettings` | Record | `questions` (1–10, 3), `category` (Kennung oder `null` für den ganzen Katalog), `categoryName` (Anzeigename der Kategorie für die Zusammenfassung; muss zu `category` passen, ohne Kategorie leer), `boardSize` (`null` für alle oder 3–8), `buzzSeconds` (15), `faceoffAnswerSeconds` (25), `turnSeconds` (40), `stealSeconds` (60), je 5–300, `stealEnabled` (`true`). Format und Grenzen prüft der Konstruktor mit deutscher Meldung, die Existenz der Kategorie `checkSettings` (Entscheidung 1). |
| `SurveyBoardChoices` | Record | Liste der Kategorien mit Kennung und Anzeigename für das Formular. Die Komponente puffert `categories()` eine Minute lang, damit nicht jede Sicht eine Datenbankabfrage auslöst. |
| `SurveyBoard` | Record, Rundenzustand | Einstellungen, Teams aus `RoundStart` in voller Reihenfolge und die Menge der entfernten Spieler (gespielt wird nur mit den übrigen; die volle Reihenfolge findet den Nächsten nach einem Entfernten), Fragen der Runde (`BoardQuestion`), Index der laufenden Frage, Zustand der laufenden Frage (`QuestionPlay`), gewonnene Töpfe je Team, Startwert und Zahl der Zufallsziehungen, Korrekturpunkt für „Doch richtig“. |
| `BoardQuestion` | Record | Kennung, Fragetext und die Antworten auf dem Brett, schon auf `boardSize` gekürzt. Was nicht auf dem Brett steht, existiert für die Runde nicht. |
| `QuestionPlay` | versiegelte Schnittstelle mit Records je Phase | `Intro`, `Buzzing`, `FaceoffAnswer`, `TeamTurn`, `Stealing`, `Verdict` (Anzeige des Ergebnisses), `Reveal`, `Done`. Jede Phase trägt aufgedeckte Plätze, Topf, Strikes, Kontroll-Team, wer vorne steht, und je nach Phase ihr `TimeLimit` (Buzzing, FaceoffAnswer, TeamTurn, Stealing) oder ihren Weckzeitpunkt (Intro, Verdict, Reveal). Jackson-Typnamen nach dem Muster der Testrunde. |
| `AnswerText` | reine Funktion | Normalisierung wie `normalize.ts`: klein, Umlaute und ß ausgeschrieben, Akzente entfernt, alles außer Buchstaben und Ziffern zu einem Leerzeichen, ein führender Artikel (der, die, das, ein, eine) entfernt; dazu die Fassung ohne Leerzeichen. |
| `AnswerMatcher` | reine Funktion | Wie `localMatcher.ts`: Stufen exakt, Tippfehler, enthalten; die erste Stufe mit einem Kandidaten entscheidet, zwei gleich gute Plätze heißen „kein Treffer“. Erlaubte Tippfehler nach Länge ohne Leerzeichen: unter 6 Zeichen 0, unter 10 Zeichen 1, sonst 2 (Levenshtein). Ergebnis: Treffer auf Platz, schon aufgedeckt oder kein Treffer. |
| `SurveyBoardView` | Record, Sicht | siehe Entscheidung 4 |
| `SurveyBoardEffect` | versiegelte Schnittstelle | `Buzzed`, `Revealed(position, scored)`, `Struck(team, count)` (`team` ist das Team mit der Kontrolle, das den Strike bekommt), `PotWon(team, pot)`, `AnswerAccepted(player, position)`, alle `ForEveryone`. Keine Effekte mit Lösungen vor dem Aufdecken; `Revealed` folgt im selben Zug wie die Sicht, die den Platz zeigt. |

Die Zustandsmaschine bildet die Regeln des Vorgängers ab, mit diesen Festlegungen:

- **Wer vorne steht:** Für Frage *k* (ab 0) steht in jedem Team der Spieler an Stelle *k* modulo Teamgröße der Reihenfolge aus `RoundStart.teams` vorne. Ein entfernter Spieler fällt aus dieser Reihenfolge heraus.
- **Buzzern ohne Buzzer:** Läuft die Zeit für das Buzzern ab, zieht die Runde mit ihrem Startwert einen der beiden Vorderen.
- **Ansage und Ergebnis:** Statt getrennter Ansage- und Urteilsphase gibt es eine Phase `Verdict` von 3 Sekunden, die Ergebnis und nächsten Akteur zugleich zeigt. Diese Dauern, die 3 Sekunden Einleitung je Frage, 1,2 Sekunden je Aufdeckschritt und 3 Sekunden am Ende der Auflösung sind feste Konstanten, keine Einstellungen. Sie laufen über `wakeUpAt` statt über ein `TimeLimit`, damit für sie keine Restzeit erscheint und ihr Ende nicht als abgelaufene Zeit eines Spielers zählt.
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
- `PhoneView`: Frage, Brett, Topf, Strikes, Punkte der Runde, Ergebnis der letzten Eingabe. Für `ANSWER` zeigt die Plattform ihr Antwortfeld (`answerField`: „Antwort eingeben“, 80 Zeichen). Enthält `allowedActions` `SUGGEST`, zeigt der `PhoneView` ein eigenes `AnswerField` „Vorschlag eingeben“ (140 Zeichen), das `act(SUGGEST, { text })` schickt; beim Klauen sieht das Team die Vorschläge. Für den Raum-Admin, wenn `ACCEPT_ANSWER` erlaubt ist, ein Knopf „Doch richtig“, der die getippte Antwort und die damals verdeckten Plätze zur Wahl zeigt; die Wahl schickt `act(ACCEPT_ANSWER, { choice: platz })`.
- `SpectatorView`: dasselbe Brett groß und quer im Studio-Stil, ohne Eingaben und Vorschläge. Show-Momente nur aus Effekten über `useLatestShowMoment` (Aufdecken, Strike, Topf).

### 7. Teststrategie

| Ebene | Werkzeug | Was |
|---|---|---|
| Reine Logik | JUnit | `AnswerText`, `AnswerMatcher` mit den Beispielen der Spec, Grenzen der Tippfehler und Mehrdeutigkeit; die Zustandsmaschine über `start`/`handle` mit einem Katalog-Double, festen Zeitpunkten und festem Startwert für jede Anforderung der Spec. |
| Einstellungen | JUnit | Grenzen von `SurveyBoardSettings`, unbekannte Kategorie, Standardwerte. |
| Speichern | JUnit gegen `PostgresRoomStoreTest`-Muster | Ein Raum mitten in einer Runde Umfragebrett übersteht Speichern und Laden mit gleichem Zustand. |
| Zusammenspiel mit dem Vertrag | JUnit der Zustandsmaschine | `checkInput` (80/140 Zeichen, Platz nicht verdeckt), `PlayerLeft` im Buzzern und beim Akteur, `WakeUp` der Anzeigephasen, `at` nach Pausen als feste Zeitpunkte. Plattform-Tests gibt es hier keine; die Wege selbst prüft `add-room-settings`. |
| Abnahme Server | Spring-Boot-Tests mit `BrowserConnection`, `ArtificialTime`, Testcontainers | Ein Abend mit Umfragebrett über WebSocket mit echtem Katalog des Startbestands; Verdecktes in allen empfangenen Nachrichten; „Doch richtig“ durch Raum-Admin und Ablehnung für andere. |
| Web | Vitest, Testing Library | Formular, Handy- und Fernsehersicht aus festen Sichten; Eingabe schickt `actInRound`; „Doch richtig“ nur für den Raum-Admin. |
| Ende zu Ende | Playwright (`web/e2e`) | Ein Abend mit einer Runde Umfragebrett, Antworten tippen, Zuschaueransicht zeigt das Brett. |

### 8. Migration und Auslieferung

Kein neues Datenbankschema. Gespeicherte Räume enthalten keine Runde Umfragebrett und laden weiter. `docs/rundentypen.md` bleibt unverändert; die genutzten Erweiterungen beschreibt `add-room-settings`. Das README nennt den neuen Rundentyp. Tests, die die Auswahl der Rundentypen zählen oder leer erwarten, werden angepasst, weil das Umfragebrett immer angeboten wird.

### Annahmen

- „Doch richtig“: Der Raum-Admin wählt einen damals verdeckten Platz nach seiner Nummer. Er sieht dafür nur Eingabe und Platznummern, nie Lösungen. Passt der aufgedeckte Platz erkennbar nicht, bleibt ihm die Punktekorrektur der Plattform.
- Die Punkte der Runde erscheinen erst mit ihrem Ende im Punktestand des Abends. Bis dahin zeigt die Sicht der Runde die gewonnenen Töpfe als Punkte dieser Runde.
- Beim Teamspiel beginnt der Spieler nach dem, der im Duell vorne stand, wie im Vorgänger.
- Getrennte Spieler werden nicht übersprungen; ihre Zeit läuft ab.
- Die Höchstzahl von 10 Fragen je Eintrag und die Grenzen der Zeitlimits (5–300 s) sind gesetzt, nicht vom Nutzer vorgegeben.

## Risks / Trade-offs

- **Zeitgeber der Plattform:** `ScheduledRoomTimer` rundete Verzögerungen auf ganze Millisekunden ab, sodass ein Weckruf bis zu 1 ms zu früh kam, nichts Fälliges fand und nicht neu geplant wurde. Die 1,2-Sekunden-Schritte der Auflösung machten das sichtbar. → Der Zeitgeber plant in Nanosekunden; ein Test mit echter Uhr sichert das.

- **Parallele Umsetzung mit `add-poster-round`:** Beide Spiele bauen auf demselben Vertrag aus `add-room-settings` auf und ändern dessen Dateien nicht. Gemeinsam berührt bleiben wenige Stellen. → Dort nur anhängen, nie umbauen; wer als Zweiter zusammenführt, übernimmt beide Seiten:
  - `web/src/rounds/roundTypes.ts`: je ein Import und ein Eintrag in `ROUND_TYPE_BLOCKS`, hinter den vorhandenen.
  - `README.md`: der Rundentyp in einem eigenen Absatz.
  - Tests, die die Auswahl der Rundentypen zählen oder leer erwarten: passt nur diese Änderung an, weil Filmplakate ohne TMDB-Schlüssel nicht erscheint.
  - Hilfen in `web/e2e/` (etwa `lobby.ts`): nur neue Funktionen anhängen.
  `docs/rundentypen.md` ändert keine der beiden. Die Normalisierung von Text bleibt hier paketintern, ein späteres gemeinsames Paket mit dem Titelabgleich der Filmplakate ist möglich.
- **Getrennter Spieler am Zug kostet einen Strike:** Der Rundentyp erfährt nur vom Entfernen, nicht vom Trennen. → Zeitlimits fangen es ab; der Raum-Admin kann anhalten oder entfernen. Das automatische Anhalten bei fehlendem Team greift, wenn ein Team ganz fehlt.
- **Entfernen während des Buzzerns:** Der Entfernte stand vorne und war damit am Zug. → Bei `PlayerLeft` rückt der Nächste seines Teams nach; weil der Entfernte danach nichts mehr darf, schickt die Plattform kein `TimeUp`, und das Buzzern läuft mit dem Nachrücker in derselben Zeit weiter. Hat das Team niemanden mehr, zieht das Los bei Ablauf nur unter den verbliebenen Vorderen.
- **„Doch richtig“ kann einen unpassenden Platz aufdecken:** Der Raum-Admin wählt blind. → Er sieht die Eingabe; die Korrektur des Punktestands bleibt als Ausweg.
- **Datenbankzugriff im Zug des Raums:** `start` fragt den Katalog innerhalb der Sperre des Raums ab. → Eine Abfrage je Rundenstart; die Kategorienliste ist gepuffert.
- **Fragen gelten auch bei übersprungener Runde als gestellt.** → Hingenommen, sie rücken nur in der Reihenfolge nach hinten.
- **Kategorienliste bis zu einer Minute alt.** → Ohne Pflege-Seite ändern sich Kategorien nur direkt in der Datenbank.
