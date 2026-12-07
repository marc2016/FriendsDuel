# Design

## Context

Siehe proposal.md – Why und die Specs unter `specs/`. Ausgangslage im Code:

- **Lobby:** `web/src/pages/LobbyPage.tsx` zeigt Code und Einladungslink, die zwei Team-Felder mit `PlayerActions` (Verschieben, Entfernen) für den Raum-Admin und `Playlist` (`web/src/components/Playlist.tsx`). Dort fügt der Raum-Admin Einträge hinzu (`NewEntry` mit Rundentyp-Auswahl und dem `SettingsFields`-Formular des Rundentyps), sortiert um, entfernt und setzt den Multiplikator. Einstellungen gibt es nur beim Hinzufügen.
- **Während des Abends:** `web/src/components/AdminBar.tsx` auf `MatchPage` und `RoundBreakPage` bündelt Anhalten/Fortsetzen, Runde überspringen, `ScoreSetter` (Punktestand auf festen Wert) und `PlayerActions`. `ResultPage` hat keine Admin-Bedienung außer „neuer Abend“.
- **Rundentyp-Bausteine im Web:** `web/src/rounds/roundTypes.ts` führt `ROUND_TYPE_BLOCKS` je Rundentyp-Id mit `summary`, `SettingsFields`, `PhoneView` und `SpectatorView`. `SettingsFields` bekommt `{ settings, onChange }`. Die Testrunde (`rounds/testRound.tsx`) vergibt eine feste Element-Id `test-round-points`.
- **Server:** `Room` (`room/Room.java`) ist ein unveränderlicher Record, jede Aktion eine Methode `…By(requester, …)` mit `requireAdmin`. `MAX_PLAYERS = 12` ist eine Konstante. Playlist-Änderungen laufen über `withPlaylistEdited`, das während des Abends ablehnt. `withScoreSetBy` setzt einen festen Wert und liefert `MatchEffect.ScoreChanged`. `Match` führt nur den Gesamtstand `scores`, keine Punkte je Runde. Die Rolle Raum-Admin geht nur automatisch über (`withAdminHandedOverIfDue`, `without`).
- **Rundentyp-Vertrag:** `RoundType<S, R>` hat `defaultSettings()` und `settingsType()`. `RoundTypes.validSettings` wandelt die Einstellungen in den Record `S`; dessen Konstruktor prüft und wirft `RejectionException` mit deutscher Meldung. `RoomProjection` gibt `RoundTypeView(id, name, defaultSettings)` nur für verfügbare Rundentypen aus. Rundentypen sind Spring-Beans und können bedingt fehlen (Testrunde per Konfiguration).
- **Verbindung:** `RoomSocketHandler.handle` verteilt `ClientMessage`s; `changeRoomOf`/`changeRoomAndTell` ändern den Raum in seinem Zug und senden Effekte. Das Schließen durch den Hauptadmin läuft über `delete(code, new RoomClosed())`. Effekte erreichen Spieler und Zuschaueransicht über `RoomProjection.effectFor`. Im Browser landen sie als nummerierte Show-Momente in `ShowMomentsContext` und spielen nur live.
- **Speicherung:** Räume liegen als JSON in `rooms.saved` (JSONB), geschrieben über die Felder der Records (`storage/RoomJson.java`). Neue Felder fehlen in schon gespeicherten Räumen.
- **Nachrichten-Typen:** `web/src/generated/messages.ts` entsteht per typescript-generator aus den Java-Records (`server/pom.xml`: `de.friendsduel.protocol.*`, `de.friendsduel.round.**Settings`, `**View`, `*.*Effect`).
- **Ablauf einer Runde:** `RoundEvent` kennt nur `PlayerActed(player, action)` und `TimeUp()`, `RoundAction` nur `BUZZ`; ein Ereignis trägt weder Text noch Zeitpunkt. `Room.withRoundActionBy` prüft Pause, Teilnahme und `allows`; `atTurn`, `everyoneAtTurn` und „war am Zug“ beim Entfernen leitet `Room` aus `allows` über alle Werte von `RoundAction` ab. Zeitlimits liegen als `TimeLimit` im Rundenzustand; `Match.timeLimit` verschiebt sie um `Pauses.timeShift`, `RoomSocketHandler.scheduleRoundTimeUpIfNew` plant genau deren Ende, und `RoundView` zeigt sie als Restzeit. Einen Weckzeitpunkt ohne Restzeit, Aktionen nur für den Raum-Admin und eine Nachricht an die Runde beim Entfernen gibt es nicht. Das Handy schickt für Runden nur `buzz`; `PhoneViewProps` hat nur `content`, und den Buzzer zeigt `MatchPage`. Die Testrunde erlaubt in `allows` jede Aktion, solange sie offen ist.

## Goals / Non-Goals

**Goals:**

- Ein Menü für alle Admin-Funktionen, das die Seiten Lobby, Spiel, Rundenpause und Ergebnis gleich einhängen. Die Seiten selbst werden schlanker.
- Der Abschnitt Spiele kennt keinen Rundentyp. Jeder Rundentyp hängt sich allein über seinen Eintrag in `ROUND_TYPE_BLOCKS` (Web) und seine `RoundType`-Bean (Server) ein. `add-survey-board-round` und `add-poster-round` müssen am Menü nichts ändern.
- Jede Regel prüft der Server. Das Menü blendet nur aus oder sperrt, was der Server ohnehin ablehnen würde.
- Gespeicherte Räume laden nach dem Update weiter.
- Der Vertrag für Rundentypen wird hier einmal so erweitert, dass Umfragebrett und Filmplakate darauf aufbauen können (Entscheidung 8). Danach setzen zwei Umsetzer die beiden Spiele parallel um, ohne die Vertragsdateien zu ändern.

**Non-Goals:**

- Keine neue Bibliothek. Dialog und Tabs kommen aus dem schon installierten `radix-ui`.
- Keine eigene Seite oder Adresse für das Menü. Es ist eine Überlagerung der jeweiligen Seite.
- Kein Zeitlimit der Plattform und keine raumweiten Zeiteinstellungen.
- Keine Datenbank-Migration.

## Decisions

### 1. Menü als Überlagerung, eingehängt in jede Seite des Raum-Admins

- **Baustein `RoomSettingsMenu`** (neu, `web/src/components/settings/`): ein Knopf „Einstellungen“ öffnet einen radix-`Dialog` über die ganze Höhe des Handys, darin radix-`Tabs` mit den fünf Abschnitten Raum, Playlist, Spiele, Spieler und Punkte. Die Tab-Leiste bricht bei 360 px um und scrollt nicht waagerecht.
- **Wer ihn sieht:** `LobbyPage`, `MatchPage`, `RoundBreakPage` und `ResultPage` rendern den Knopf nur, wenn `viewerIn(room).admin` gilt. Die Zuschaueransicht rendert ihn nie. Verliert der Betrachter die Rolle, fällt der Baustein beim nächsten `roomView` aus dem Baum, und der Dialog ist zu. So gibt es keinen eigenen Zustand „Menü offen“ auf dem Server.
- **Kein Anhalten durch das Menü:** Das Öffnen ändert nichts am Spiel. Anhalten/Fortsetzen und Runde überspringen bleiben als schmale Bedienleiste (`AdminBar`, verkleinert) direkt auf Spiel und Rundenpause, weil sie im Moment schnell erreichbar sein müssen.
- **Abschnitte und ihre Herkunft:**

| Abschnitt | Baustein | Inhalt | Herkunft |
|---|---|---|---|
| Raum | `RoomSection` | Code, Einladungslink, Zahl der Spielerplätze (Zahlenfeld 2–12 mit „Übernehmen“), „Raum schließen“ mit Rückfrage | Code/Link aus `LobbyPage`; Rückfrage nach dem Muster der Hauptadmin-Seite (`SiteAdminPage`, Zustand `confirming`) |
| Playlist | `PlaylistSection` | Einträge mit Name, `summary`, Multiplikator, Nach oben/unten, Entfernen; Auswahl Rundentyp + „Hinzufügen“ ohne Formular | `EntryActions` und `NewEntry` aus `Playlist.tsx`, das Formular wandert nach Spiele |
| Spiele | `GamesSection` | je Eintrag „Runde N · Name“, darunter `SettingsFields` des Rundentyps und „Übernehmen“ | neu (Entscheidung 3) |
| Spieler | `PlayersSection` | andere Spieler nach Team; Verschieben, Entfernen, „Zum Raum-Admin machen“ | `PlayerActions` aus Lobby und `AdminBar`, ergänzt um Übergabe |
| Punkte | `PointsSection` | Tabelle Runde × Team, Korrekturen, Stand; Korrektur-Formular (Team, Betrag mit Vorzeichen) | `ScoreSetter` aus `AdminBar`, umgebaut (Entscheidung 5) |

- **Was in welcher Phase bedienbar ist**, leitet das Menü aus `room.phase` ab:

| Phase | Raum | Playlist | Spiele | Spieler | Punkte |
|---|---|---|---|---|---|
| `LOBBY` | Plätze änderbar, Schließen | änderbar | änderbar | Verschieben, Entfernen, Übergeben | Hinweis „erst mit dem Abend“ |
| `ROUND` | nur Anzeige, Schließen | nur Anzeige + Hinweis „während des Abends fest“ | nur `summary` + Hinweis | Entfernen, Übergeben; Verschieben gesperrt mit Hinweis | Übersicht + Korrektur |
| `ROUND_BREAK` | wie `ROUND` | wie `ROUND` | wie `ROUND` | Verschieben, Entfernen, Übergeben | Übersicht + Korrektur |
| `RESULT` | wie `ROUND` | wie `ROUND` | wie `ROUND` | Verschieben, Entfernen, Übergeben (wie der Server heute schon zulässt) | nur Übersicht |

  Übergeben ist für getrennte Spieler gesperrt („nur an verbundene Spieler“).
- **Die Seiten werden schlanker:** `LobbyPage` zeigt die Playlist als reine Anzeige (`Playlist` ohne `controls`) und die Team-Felder ohne `PlayerActions`; „Zu … wechseln“, „Abend starten“ und „Raum verlassen“ bleiben. `AdminBar` behält nur Anhalten/Fortsetzen und Überspringen. `PlaylistControls`, `PlayerControls` und die Score-Steuerung ziehen von `App.tsx` über die Seiten in das Menü; dafür bekommt jede Seite ein gebündeltes `settingsControls`-Objekt.
- **Ablehnungen:** Eine `rejected`-Nachricht landet wie heute in `problem`. Ist das Menü offen, zeigt es `problem` im aktiven Abschnitt an, damit die Meldung nicht hinter der Überlagerung verschwindet.

### 2. Neue Admin-Aktionen auf dem Server

Jede Aktion ist eine Methode auf `Room` mit `requireAdmin`, wie die bestehenden. Neue `ClientMessage`s:

| Nachricht | Felder | `Room`-Methode | Regeln (Ablehnung mit deutscher Meldung) |
|---|---|---|---|
| `setMaxPlayers` | `maxPlayers` | `withMaxPlayersSetBy` | nur `LOBBY`; 2–12; nicht unter `players.size()` |
| `closeOwnRoom` | – | `requireClosableBy` | nur Raum-Admin; jede Phase |
| `handOverAdmin` | `nickname` | `withAdminHandedOverBy` | Ziel ist ein anderer, verbundener Spieler des Raums; jede Phase |
| `setPlaylistEntrySettings` | `position`, `settings` | `withPlaylistEntrySettingsSetBy` | über `withPlaylistEdited` (nur Lobby), `requireEntryAt`, Einstellungen über `RoundTypes.validSettings` des Rundentyps dieses Eintrags |
| `correctScore` | `team`, `amount` | `withScoreCorrectedBy` | laufender Abend (auch angehalten); `amount ≠ 0`; Stand danach 0–99 999 |

- **`setScore` entfällt** samt `withScoreSetBy` und `ScoreSetter`. Browser und Server werden gemeinsam ausgeliefert, ein Übergang ist nicht nötig.
- **Plätze:** `Room` bekommt das Feld `maxPlayers`. `joinedBy` prüft gegen `maxPlayers()` statt gegen die Konstante; die Obergrenze 12 bleibt als Konstante für den Bereich. `RoomView` bekommt `maxPlayers`, damit das Menü den Wert zeigt.
- **Raum schließen:** `RoomSocketHandler` prüft im Zug des Raums mit `room.requireClosableBy(requester)` und ruft dann dasselbe `delete(code, new RoomClosed())` wie für den Hauptadmin. Damit gelten Meldung, Weiterleitung auf die Startseite und Ungültigkeit des Codes unverändert, und die Übersicht des Hauptadmins aktualisiert sich wie beim Löschen sonst auch.
- **Rolle übergeben:** `withAdminHandedOverBy` nimmt allen die Rolle, gibt sie dem Ziel und setzt `adminHandoverAt` auf `null`, damit keine geplante automatische Übergabe mehr greift. Die bestehende Regel „höchstens ein Raum-Admin“ bleibt so erhalten. Verliert der neue Raum-Admin später die Verbindung, gelten die bestehenden Regeln der automatischen Übergabe.
- **Hinzufügen mit Standardeinstellungen:** `AddPlaylistEntry.settings` wird optional. Fehlt es, nimmt der Server `RoundTypes.defaultSettingsOf(roundType)`. Das Menü sendet keine Einstellungen mehr; Tests, die Einstellungen beim Hinzufügen senden, laufen weiter.
- **`PlaylistEntry.withSettings`** ergänzt `withMultiplier`. Umsortieren verschiebt den ganzen Eintrag, Einstellungen und Multiplikator bleiben also am Eintrag.

### 3. Abschnitt Spiele: Schnittstelle für die Rundentypen

Das ist die Schnittstelle, auf die `add-survey-board-round` und `add-poster-round` bauen.

- **Server (jetzt verbindlich genutzt, ergänzt um zwei Vorgaben aus Entscheidung 8):** Ein Rundentyp liefert
  - `defaultSettings()` mit spielbaren Standardwerten (Spec „Rundentypen bringen ihre Einstellungen mit“),
  - `settingsType()` als Record, dessen Konstruktor jede Einstellung prüft und bei Ungültigkeit `RejectionException` mit verständlicher deutscher Meldung wirft. Diese Meldung erscheint im Menü.
  - optional `checkSettings(settings)` für Prüfungen, die der Record allein nicht kann, etwa ob eine Kategorie im Katalog existiert; `RoundTypes.validSettings` ruft sie nach dem Konstruktor auf, die Meldung erscheint ebenso im Menü,
  - optional `settingsChoices()` mit Auswahlwerten für das Formular, etwa den Kategorien; sie gehen als `settingsChoices` im `RoundTypeView` an die Geräte.
  - Zeitlimits einer Runde, die einstellbar sein sollen, sind Felder dieses Records. Die Plattform führt keine eigenen.
  - Fehlt ein Rundentyp (bedingte Bean, etwa ohne API-Schlüssel), erscheint er nicht in `roundTypes` des `RoomView` und damit nicht in der Auswahl.
- **Web:** Ein Rundentyp registriert sich in `ROUND_TYPE_BLOCKS` unter seiner Id mit `summary`, `SettingsFields`, `PhoneView` und `SpectatorView`. `SettingsFieldsProps` wird erweitert:

| Feld | Bedeutung |
|---|---|
| `settings` | aktueller Entwurf der Einstellungen dieses Eintrags (wie bisher) |
| `onChange(settings)` | meldet einen geänderten Entwurf, sendet noch nichts (wie bisher) |
| `idPrefix` (neu) | eindeutiges Präfix je Eintrag, etwa `entry-2`. Alle Element-Ids und `htmlFor` im Formular MUST damit beginnen, weil mehrere Formulare gleichzeitig im Abschnitt stehen |
| `choices` (neu) | die `settingsChoices` des Rundentyps aus `roomView.roundTypes`, sonst `null` (Entscheidung 8) |

  Die Testrunde wird darauf umgestellt (`${idPrefix}-points`).
- **Ablauf in `GamesSection`:** Je Eintrag hält der Abschnitt einen Entwurf, anfangs `entry.settings`. Das Formular ändert nur den Entwurf. „Übernehmen“ sendet `setPlaylistEntrySettings(position, entwurf)`. Kommt ein `roomView` mit geänderten Einstellungen dieses Eintrags, wird der Entwurf darauf zurückgesetzt. Bei Ablehnung bleibt der Entwurf stehen, die Meldung erscheint am Abschnitt. Außerhalb der Lobby zeigt der Abschnitt statt Formularen nur `summary(entry.settings)`. Das Menü kennt dabei keinen einzigen Rundentyp.
- **Eintrag ohne Bausteine:** Hat ein Eintrag einen Rundentyp ohne Eintrag in `ROUND_TYPE_BLOCKS` oder ohne Server-Bean, zeigt der Abschnitt „Dieser Rundentyp ist nicht verfügbar“ statt eines Formulars; Entfernen geht weiter über den Abschnitt Playlist.

### 4. Punkte je Runde im Spielstand

- `Match` bekommt zwei Listen:

| Feld | Eintrag | Wann angehängt |
|---|---|---|
| `tallies` | `RoundTally(roundIndex, points: Map<Team,Integer>, skipped)` | in `Match.after`, sobald `pointsOnceOver` vorliegt, mit den schon mit dem Multiplikator vervielfachten Punkten; in `withRoundSkipped` mit `skipped = true` und leeren Punkten |
| `corrections` | `ScoreCorrection(roundIndex, team, amount)` | in `withScoreCorrected`, mit dem Index der laufenden oder zuletzt beendeten Runde |

- Der Gesamtstand `scores` bleibt die maßgebliche Größe; die Listen erklären ihn. Neuer Abend (`startedBy`) beginnt mit leeren Listen, weil `Match.start` einen neuen `Match` baut.
- **Projektion:** `MatchView` bekommt `rounds: List<RoundTallyView(number, multiplier, points: List<TeamScoreView>, skipped)>` und `corrections: List<ScoreCorrectionView(roundNumber, team, amount)>`. Die laufende Runde ohne Tally zeigt das Menü als „läuft“. Die Daten gehen an alle Empfänger, weil vergebene Punkte ohnehin öffentlich sind; nur das Menü zeigt sie an. Verdeckte Inhalte berühren sie nicht, denn Punkte entstehen erst mit dem Ende der Runde.

### 5. Korrektur als Show-Moment für alle

- `withScoreCorrectedBy` liefert einen `RoomChange` mit zwei Effekten: dem bestehenden `MatchEffect.ScoreChanged(team, points)` (Leuchttafel zählt hoch, Punkte-Klang am Fernseher) und dem neuen `MatchEffect.ScoreCorrected(team, amount)`.
- `RoomProjection.effectFor` macht daraus die neue öffentliche `ServerMessage` `scoreCorrected(team, amount)` für Spieler und Zuschaueransicht gleich.
- Im Browser wird `scoreCorrected` ein weiterer Show-Moment-Typ in `showMoments.ts`. Ein neuer Baustein `ScoreCorrectionNotice` in `ShowMomentOverlays` blendet „Punkte korrigiert: Rot +20“ in Teamfarbe für etwa 4 Sekunden ein, am Fernseher groß (`large`). Negative Beträge erscheinen mit echtem Minuszeichen („−20“). Wie alle Show-Momente erscheint der Hinweis nur live und nie nach Neuladen oder Neuverbinden; dauerhaft nachlesbar ist die Korrektur im Abschnitt Punkte.
- Der Hinweis ist reine Darstellung. Er verdeckt keine Eingaben und fängt keine Klicks ab, wie das Rundenstart-Band.

### 6. Speicherung und gespeicherte Räume

- Neue Felder (`Room.maxPlayers`, `Match.tallies`, `Match.corrections`) werden mit den Records als JSON gespeichert, ohne Schemaänderung.
- Fehlen sie in einem schon gespeicherten Raum, setzen die kompakten Konstruktoren Standards: `maxPlayers` 12, Listen leer. Runden, die vor dem Update gespielt wurden, fehlen dann in der Übersicht; der Gesamtstand stimmt trotzdem.

### 7. Tests

| Ebene | Werkzeug | Was |
|---|---|---|
| Domäne | JUnit (`RoomTest`, `MatchTest`, `PlaylistEntryTest`) | jede neue Room-Methode mit ihren Ablehnungen, Tallies bei Ende, Überspringen und Multiplikator, Korrekturen mit Bereichsgrenzen |
| Vertrag | JUnit (`RoomTest`, `MatchTest`, `RoundTypesTest`, `TestRoundTypeTest`) mit einem Rundentyp nur für Tests, der Ereignisse aufzeichnet | Rundenzeit nach einer Pause und nach einem Neustart, Eingabeprüfung samt `checkInput`, `roomAdminOnly` (Ablehnung für andere, nicht „am Zug“, `allowedActions` nur beim Raum-Admin), `PlayerLeft` vor dem `TimeUp` beim Entfernen, Weckzeitpunkt (einmal, nicht angehalten, verschoben, Vorrang vor gleichzeitigem `TimeUp`, nicht in `RoundView`), `checkSettings`, `settingsChoices`; Testrunde unverändert; dazu ein Acceptance-Test, der `actInRound` mit Text und Nummer über WebSocket an den Test-Rundentyp schickt und Ablehnungen als `rejected` sieht |
| Projektion | `RoomProjectionTest` | `maxPlayers`, `rounds`, `corrections`, `scoreCorrected` an Spieler und Zuschaueransicht |
| Ablauf Server | Acceptance-Tests mit `BrowserConnection` (neu `RoomSettingsAcceptanceTest`; `InterventionAcceptanceTest` und `PlaylistAcceptanceTest` auf `correctScore` bzw. Standardeinstellungen umgestellt) | jedes Szenario der Specs dieser Änderung über die WebSocket-Schnittstelle, auch untergeschobene Nachrichten von Nicht-Admin und Zuschaueransicht |
| Speicherung | `PostgresRoomStoreTest` mit Testcontainers | ein Raum-JSON ohne die neuen Felder lädt mit 12 Plätzen und leeren Listen |
| Komponenten | Vitest + Testing Library | jeder Abschnitt in jeder Phase (bedienbar/gesperrt), Entwurf und Übernehmen in Spiele mit zwei Einträgen desselben Typs, Korrektur-Hinweis; `AnswerField` und `MatchPage` mit erfundenen Rundentyp-Bausteinen (Antwortfeld nur bei `ANSWER`, `act` schickt `actInRound`, Ablehnung bleibt stehen), `choices` im Formular |
| Ende-zu-Ende | Playwright (neu `room-settings.spec.ts`; `playlist.spec.ts`, `interventions.spec.ts`, `room-admin.spec.ts` auf das Menü umgestellt) | Menü nur beim Raum-Admin, Hinweis am Fernseher, Schließen mit Rückfrage; bestehende Prüfungen auf 360 × 640 und Kontrast auch für das geöffnete Menü |

### 8. Erweiterter Vertrag für Rundentypen: Eingaben, Rundenzeit, Weckzeitpunkt, Raum-Admin-Aktionen

Umfragebrett (`add-survey-board-round`) und Filmplakate (`add-poster-round`) brauchen beide mehr vom Vertrag, als die Testrunde nutzt: getippten Text, eine gewählte Nummer, Fristen ab einem Ereignis, Aktionen nur für den Raum-Admin, Weckzeitpunkte ohne angezeigte Restzeit, die Nachricht über entfernte Spieler und Auswahlwerte für ihr Formular. Bisher planten beide eigene, unterschiedliche Erweiterungen. Diese Änderung erweitert den Vertrag einmal für beide. Die Spiele werden danach parallel auf genau diesem Vertrag umgesetzt und ändern die Vertragsdateien (unten) nicht mehr.

**Server, `de.friendsduel.round`:**

| Stelle | Heute | Neu |
|---|---|---|
| `RoundAction` | `BUZZ` | `BUZZ`, `ANSWER` (getippter Text oder angetippte Auswahl als Antwort), `SUGGEST` (Vorschlag, den der Rundentyp etwa nur dem eigenen Team zeigt), `ACCEPT_ANSWER` (der Raum-Admin erkennt eine Eingabe nachträglich an); Methode `roomAdminOnly()`, wahr nur für `ACCEPT_ANSWER` |
| `RoundInput` (neu) | – | Record `RoundInput(@Nullable String text, @Nullable Integer choice)` mit `RoundInput.none()` für Aktionen ohne Eingabe wie `BUZZ`. `choice` ist eine Nummer, die der Rundentyp in seiner Sicht angeboten hat, etwa ein Platz auf dem Brett |
| `RoundEvent.PlayerActed` | `(player, action)` | `(player, action, input, at)`; `input` nie `null` |
| `RoundEvent.TimeUp` | `()` | `(at)` |
| `RoundEvent.WakeUp` (neu) | – | `(at)` |
| `RoundEvent.PlayerLeft` (neu) | – | `(player, at)` |
| `RoundType.wakeUpAt(state)` (neu) | – | `default Optional<Instant> wakeUpAt(R state)`, leer |
| `RoundType.checkInput(state, player, action, input)` (neu) | – | `default void`, prüft nichts. Lehnt der Rundentyp eine Eingabe ab, wirft er `RejectionException` mit deutscher Meldung, etwa „Die Antwort ist zu lang.“ |
| `RoundType.checkSettings(settings)` (neu) | – | `default void`, prüft nichts (Entscheidung 3) |
| `RoundType.settingsChoices()` (neu) | – | `default Optional<Record> settingsChoices()`, leer (Entscheidung 3). Der Name des Records endet auf `Choices` |
| `start`, `handle`, `allows`, `viewFor`, `timeLimit`, `pointsOnceOver`, `RoundStart`, `TimeLimit`, `Viewer`, `RoundEffect`, `RoundStep` | | unverändert in der Form |

`handle(state, event)` behält seine Signatur; der Zeitpunkt steckt im Ereignis.

**Rundenzeit.** Jedes `at` liegt auf der Zeitachse der Runde: Serverzeit minus die in dieser Runde bisher angehaltene Dauer (`Pauses.timeShift`); im angehaltenen Spiel gilt der Beginn des Anhaltens als „jetzt“. Auf derselben Achse liegen `RoundStart.at`, jedes `TimeLimit` und `wakeUpAt`. Ein Rundentyp setzt eine Frist ab einem Ereignis also als `at + Dauer` und merkt von Pausen und Neustarts nichts. `Pauses` bekommt dafür eine Umrechnung von Serverzeit in Rundenzeit, und `Room` rechnet bei jedem Rundenereignis damit um.

| Ereignis | `at` |
|---|---|
| `PlayerActed` | Rundenzeit beim Eintreffen der Aktion |
| `TimeUp` nach Ablauf | unverschobenes Ende des Zeitlimits, auch wenn der Zeitgeber etwas später feuert |
| `TimeUp` nach dem Entfernen oder beim Fortsetzen | Rundenzeit in diesem Moment |
| `WakeUp` | unverschobener Weckzeitpunkt |
| `PlayerLeft` | Rundenzeit beim Entfernen, im angehaltenen Spiel der Beginn des Anhaltens |

**Eingaben.** Neue Client-Nachricht `actInRound` mit `action` und optional `text` und `choice`; alle Aktionen eines Rundentyps laufen darüber. `buzz` bleibt als gleichwertige Kurzform für `actInRound` mit `BUZZ`, damit Buzzer und bestehende Tests unverändert bleiben. `Room.withRoundActionBy(player, action, input, now)` prüft in dieser Reihenfolge und lehnt jeweils ohne Änderung am Raum ab:

1. Das Spiel ist nicht angehalten.
2. Bei einer `roomAdminOnly`-Aktion hat der Spieler die Rolle Raum-Admin, sonst nimmt er an der Runde teil.
3. `allows` des Rundentyps gilt („Das ist gerade nicht erlaubt.“).
4. Text wird an den Rändern gekürzt. Ist er danach leer: „Bitte gib eine Antwort ein.“; mehr als 200 Zeichen: „Die Eingabe ist zu lang.“ Das ist nur die Schutzgrenze der Plattform; engere Grenzen setzt der Rundentyp.
5. `checkInput` des Rundentyps mit dem gekürzten Text.

Danach geht `PlayerActed` mit dem gekürzten Text an die Runde.

**Raum-Admin-Aktionen.** `roomAdminOnly`-Aktionen zählen nicht für „am Zug“: `atTurn` und `everyoneAtTurn` in `RoundView` und die Frage beim Entfernen, ob der Entfernte am Zug war, betrachten nur die übrigen Aktionen. `allowedActions` enthält eine `roomAdminOnly`-Aktion nur beim Raum-Admin, nur in einer laufenden, nicht angehaltenen Runde und nur, wenn `allows` des Rundentyps sie gerade erlaubt; das gilt auch, wenn der Raum-Admin an der Runde nicht teilnimmt. Der Rundentyp entscheidet bei einer solchen Aktion nur, ob sie im Zustand gerade möglich ist; die Rolle prüft die Plattform. `Viewer` bekommt keine Rolle: Was der Raum-Admin für eine solche Aktion sehen muss, steht in der Sicht aller und darf deshalb nichts Verdecktes enthalten.

**Entfernen.** `Room.withPlayerRemovedBy` schickt der laufenden Runde zuerst `PlayerLeft`, wenn der Entfernte an ihr teilnimmt, auch im angehaltenen Spiel. Danach gilt die bisherige Regel mit einer Ergänzung: War der Entfernte vor dem Entfernen am Zug und erlaubt ihm `allows` des Rundentyps nach `PlayerLeft` noch eine Aktion, folgt `TimeUp`, im angehaltenen Spiel erst beim Fortsetzen. Hat der Rundentyp den Zug bei `PlayerLeft` schon weitergegeben, folgt kein `TimeUp`. Wer `PlayerLeft` nicht beachtet, wie die Testrunde, verhält sich wie bisher.

**Weckzeitpunkt.** `wakeUpAt` nennt den nächsten Zeitpunkt, zu dem der Rundentyp ohne Aktion eines Spielers weiterschalten will, etwa zur nächsten Aufdeckstufe. Die Plattform verschiebt ihn wie Zeitlimits um die angehaltene Dauer (`Match.wakeUpAt`, `Room.roundWakeUp`), plant ihn wie das Ende des Zeitlimits (`RoomSocketHandler.scheduleRoundWakeUpIfNew`, `Room.withRoundWakeUpIfDue`), schickt im angehaltenen Spiel nichts und plant nach Fortsetzen und Neustart neu, weil sich der verschobene Zeitpunkt dann ändert. Er steht in keiner Sicht: `RoundView` bekommt kein Feld dafür, und Restzeit und Zeitbalken zeigen weiter nur `timeLimit`. Sind Weckzeitpunkt und Ende des Zeitlimits zugleich fällig, kommt das frühere zuerst, bei Gleichstand `WakeUp`. Ist die Runde zu Ende, verfällt er.

**Einstellungen.** `RoundTypes.validSettings` ruft nach dem Konstruktor `checkSettings`. `RoundTypeView` bekommt `settingsChoices` (`null` ohne Auswahlwerte). `server/pom.xml` erzeugt TypeScript-Typen zusätzlich aus `de.friendsduel.round.**Choices`.

**Web:**

| Stelle | Neu |
|---|---|
| `PhoneViewProps` | `content`, `allowedActions: RoundAction[]`, `act(action, input?: { text?: string; choice?: number })`, `problem?: string` (eine Ablehnung, die auf ein `act` dieser Ansicht antwortet, solange dessen Aktion noch erlaubt ist; sonst zeigt die Plattform sie an ihrer eigenen Stelle, ebenso Ablehnungen von Buzzer, Antwortfeld der Plattform, Bedienleiste und Menü. Ein Rundentyp zeigt `problem` am Bedienelement seines letzten `act`) |
| `SettingsFieldsProps` | `settings`, `onChange`, `idPrefix`, `choices` (Entscheidung 3) |
| `RoundTypeBlocks` | optional `answerField: { placeholder, maxLength }` für das Antwortfeld der Plattform; ohne Angabe „Antwort eingeben“ und 200 |
| `AnswerField` (neu, `web/src/components/`) | Textfeld mit „Abschicken“, sendet über eine übergebene Funktion. Nach einer Ablehnung bleiben Text und Meldung stehen; mit der nächsten Sicht der Runde nach dem Absenden leert es sich. Rundentypen dürfen es für eigene Eingaben wie Vorschläge wiederverwenden |
| `MatchPage` | zeigt im Bereich „Eingabe“ den Buzzer bei `BUZZ` (wie bisher) und `AnswerField` bei `ANSWER`; das Feld schickt `actInRound` mit `ANSWER` und Text. `SUGGEST`, `ACCEPT_ANSWER` und Antworten per Antippen schickt der `PhoneView` selbst über `act`. Ablehnungen erscheinen unter dem Antwortfeld, auch beim Raum-Admin |
| `RoundPhoneView`, `App.tsx` | reichen `allowedActions` und `act` durch; `act` sendet `actInRound` |
| `SpectatorViewProps` | unverändert |

**Testrunde und Test-Rundentypen.** Die Testrunde erlaubt in `allows` nur noch `BUZZ`, damit bei ihr kein Antwortfeld erscheint; `WakeUp` und `PlayerLeft` lassen ihren Zustand unverändert, `at` braucht sie nicht. Ihre gespeicherten Zustände bleiben lesbar, weil sich nur Ereignisse ändern. Die Test-Rundentypen der Server-Tests (`BuzzForPointsRound`, `TimeUpForPointsRound`, `TurnForPointsRound`) bekommen dieselben Ergänzungen. Für die neuen Wege kommt ein Rundentyp nur für Tests dazu, der Antworten, Vorschläge, eine Raum-Admin-Aktion, Weckzeitpunkte und `PlayerLeft` nutzt und die Ereignisse aufzeichnet.

**Dokumentation.** `docs/rundentypen.md` beschreibt die Erweiterungen im Stil des bisherigen Vertrags: Rundenzeit, Eingaben samt Prüfreihenfolge, Raum-Admin-Aktionen, `PlayerLeft`, Weckzeitpunkt, `checkSettings`, `settingsChoices` und die neuen Props.

**Vertragsdateien.** `add-survey-board-round` und `add-poster-round` ändern nach dieser Änderung diese Dateien nicht mehr:

| Bereich | Dateien |
|---|---|
| Vertrag | `server/src/main/java/de/friendsduel/round/*.java` (`RoundType`, `RoundAction`, `RoundInput`, `RoundEvent`, `Round`, `RoundTypes`, `RoundStart`, `TimeLimit`, `Viewer`, `RoundEffect`, `RoundStep`, `RoundStarter`, `SettingsValidator`) und `round/testround/**` |
| Ablauf | `room/Room.java`, `room/Match.java`, `room/Pauses.java`, `connection/RoomSocketHandler.java`, `connection/RoomProjection.java` |
| Protokoll | `protocol/ClientMessage.java`, `ActInRound.java`, `Buzz.java`, `RoundView.java`, `RoundTypeView.java`; `server/pom.xml` |
| Tests der Plattform | die Test-Rundentypen und ihre Tests unter `server/src/test/java/de/friendsduel/room/` und `round/` |
| Web | die Typen in `web/src/rounds/roundTypes.ts` (alles außer der Tabelle `ROUND_TYPE_BLOCKS` und ihren Imports), `rounds/testRound.tsx`, `components/AnswerField.tsx`, `components/RoundPhoneView.tsx`, `components/RoundSpectatorView.tsx`, `pages/MatchPage.tsx`, `App.tsx`, `components/settings/**` |
| Dokumentation | die Abschnitte zum Vertrag in `docs/rundentypen.md` |

Braucht ein Spiel doch mehr vom Vertrag, ist das eine eigene, vorgezogene Änderung am Vertrag, nicht Teil des Spiels.

## Risks / Trade-offs

- **Bestehende Tests brechen breit:** Playlist- und Eingriffs-Tests bedienen heute Lobby und `AdminBar` direkt. → Die Umstellung gehört in dieselben Aufgaben wie der Umzug der Bedienelemente, mit gemeinsamen Hilfen in `web/e2e/lobby.ts` zum Öffnen des Menüs.
- **Einträge per Position:** Aktionen nennen Einträge über ihre Position. Ändert der Raum-Admin auf zwei Geräten gleichzeitig, kann eine Aktion den falschen Eintrag treffen. → Es gibt nur einen Raum-Admin; der Fall ist hinnehmbar und war schon bei Multiplikator und Umsortieren so.
- **Entwurf geht bei fremder Änderung verloren:** Ändert sich ein Eintrag auf dem Server, während der Raum-Admin einen Entwurf hat (etwa durch Umsortieren auf einem zweiten Gerät), setzt `GamesSection` den Entwurf zurück. → Hinnehmbar; der Entwurf ist kurzlebig.
- **Rundentyp fällt weg:** Ein Eintrag kann nach einem Neustart auf einen Rundentyp zeigen, der nicht mehr bereitsteht (etwa ohne API-Schlüssel). → Das Menü zeigt ihn als nicht verfügbar; der Start eines Abends lehnt ihn wie heute ab, weil `RoundTypes.roundType` den Typ nicht findet.
- **Daten je Runde für alle:** `rounds` und `corrections` gehen auch an Nicht-Admins. → Sie enthalten nur ohnehin öffentliche Punkte; kein verdeckter Inhalt. Der Vorteil ist eine einzige Projektion für alle Empfänger.
- **Ältere Abende ohne Übersicht:** Räume, die über das Update hinweg laufen, haben für vorher gespielte Runden keine Zeilen. → Hinnehmbar, betrifft nur Abende während des Updates.
- **Volles Handy-Menü:** Fünf Abschnitte auf 360 px Breite. → Tabs brechen um; jeder Abschnitt scrollt senkrecht im Dialog; die bestehende Prüfung auf waagerechtes Scrollen läuft auch mit geöffnetem Menü.
- **Vertrag ohne echten Nutzer:** Die Erweiterungen aus Entscheidung 8 nutzt in dieser Änderung nur ein Rundentyp für Tests; ob sie für die Spiele reichen, zeigt sich erst bei deren Umsetzung. → Die Form ist aus den Entwürfen beider Spiele abgeleitet, die je ein Szenario jeder Erweiterung brauchen. Fehlt doch etwas, wird es vor dem Spiel als eigene Änderung am Vertrag nachgezogen, nicht im Spiel, damit die parallelen Umsetzer nicht dieselben Dateien ändern.
- **Aktionswerte für noch nicht vorhandene Spiele:** `SUGGEST` und `ACCEPT_ANSWER` stehen im Vertrag, bevor ein Spiel sie nutzt. → Sie sind allgemein beschrieben (Vorschlag, nachträgliches Anerkennen), damit spätere Rundentypen sie ebenso nutzen können, und der Test-Rundentyp prüft sie.
- **Zwei Wege zum Buzzern:** `buzz` und `actInRound` mit `BUZZ` tun dasselbe. → Bewusst, damit Buzzer und vorhandene Tests unverändert bleiben; beide führen in dieselbe `Room`-Methode.
- **Grenzen für Text an zwei Stellen:** Die Plattform kürzt und begrenzt auf 200 Zeichen, der Rundentyp setzt engere Grenzen in `checkInput`. → Die Plattform schützt nur vor Missbrauch; jede spielrelevante Grenze und Meldung gehört dem Rundentyp.
