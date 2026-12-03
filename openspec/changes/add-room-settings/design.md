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
- **Nachrichten-Typen:** `web/src/generated/messages.ts` entsteht per typescript-generator aus den Java-Records.

## Goals / Non-Goals

**Goals:**

- Ein Menü für alle Admin-Funktionen, das die Seiten Lobby, Spiel, Rundenpause und Ergebnis gleich einhängen. Die Seiten selbst werden schlanker.
- Der Abschnitt Spiele kennt keinen Rundentyp. Jeder Rundentyp hängt sich allein über seinen Eintrag in `ROUND_TYPE_BLOCKS` (Web) und seine `RoundType`-Bean (Server) ein. `add-survey-board-round` und `add-poster-round` müssen am Menü nichts ändern.
- Jede Regel prüft der Server. Das Menü blendet nur aus oder sperrt, was der Server ohnehin ablehnen würde.
- Gespeicherte Räume laden nach dem Update weiter.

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

- **Server (unverändert in der Form, jetzt verbindlich genutzt):** Ein Rundentyp liefert
  - `defaultSettings()` mit spielbaren Standardwerten (Spec „Rundentypen bringen ihre Einstellungen mit“),
  - `settingsType()` als Record, dessen Konstruktor jede Einstellung prüft und bei Ungültigkeit `RejectionException` mit verständlicher deutscher Meldung wirft. Diese Meldung erscheint im Menü.
  - Zeitlimits einer Runde, die einstellbar sein sollen, sind Felder dieses Records. Die Plattform führt keine eigenen.
  - Fehlt ein Rundentyp (bedingte Bean, etwa ohne API-Schlüssel), erscheint er nicht in `roundTypes` des `RoomView` und damit nicht in der Auswahl.
- **Web:** Ein Rundentyp registriert sich in `ROUND_TYPE_BLOCKS` unter seiner Id mit `summary`, `SettingsFields`, `PhoneView` und `SpectatorView`. `SettingsFieldsProps` wird erweitert:

| Feld | Bedeutung |
|---|---|
| `settings` | aktueller Entwurf der Einstellungen dieses Eintrags (wie bisher) |
| `onChange(settings)` | meldet einen geänderten Entwurf, sendet noch nichts (wie bisher) |
| `idPrefix` (neu) | eindeutiges Präfix je Eintrag, etwa `entry-2`. Alle Element-Ids und `htmlFor` im Formular MUST damit beginnen, weil mehrere Formulare gleichzeitig im Abschnitt stehen |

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
| Projektion | `RoomProjectionTest` | `maxPlayers`, `rounds`, `corrections`, `scoreCorrected` an Spieler und Zuschaueransicht |
| Ablauf Server | Acceptance-Tests mit `BrowserConnection` (neu `RoomSettingsAcceptanceTest`; `InterventionAcceptanceTest` und `PlaylistAcceptanceTest` auf `correctScore` bzw. Standardeinstellungen umgestellt) | jedes Szenario der Specs dieser Änderung über die WebSocket-Schnittstelle, auch untergeschobene Nachrichten von Nicht-Admin und Zuschaueransicht |
| Speicherung | `PostgresRoomStoreTest` mit Testcontainers | ein Raum-JSON ohne die neuen Felder lädt mit 12 Plätzen und leeren Listen |
| Komponenten | Vitest + Testing Library | jeder Abschnitt in jeder Phase (bedienbar/gesperrt), Entwurf und Übernehmen in Spiele mit zwei Einträgen desselben Typs, Korrektur-Hinweis |
| Ende-zu-Ende | Playwright (neu `room-settings.spec.ts`; `playlist.spec.ts`, `interventions.spec.ts`, `room-admin.spec.ts` auf das Menü umgestellt) | Menü nur beim Raum-Admin, Hinweis am Fernseher, Schließen mit Rückfrage; bestehende Prüfungen auf 360 × 640 und Kontrast auch für das geöffnete Menü |

## Risks / Trade-offs

- **Bestehende Tests brechen breit:** Playlist- und Eingriffs-Tests bedienen heute Lobby und `AdminBar` direkt. → Die Umstellung gehört in dieselben Aufgaben wie der Umzug der Bedienelemente, mit gemeinsamen Hilfen in `web/e2e/lobby.ts` zum Öffnen des Menüs.
- **Einträge per Position:** Aktionen nennen Einträge über ihre Position. Ändert der Raum-Admin auf zwei Geräten gleichzeitig, kann eine Aktion den falschen Eintrag treffen. → Es gibt nur einen Raum-Admin; der Fall ist hinnehmbar und war schon bei Multiplikator und Umsortieren so.
- **Entwurf geht bei fremder Änderung verloren:** Ändert sich ein Eintrag auf dem Server, während der Raum-Admin einen Entwurf hat (etwa durch Umsortieren auf einem zweiten Gerät), setzt `GamesSection` den Entwurf zurück. → Hinnehmbar; der Entwurf ist kurzlebig.
- **Rundentyp fällt weg:** Ein Eintrag kann nach einem Neustart auf einen Rundentyp zeigen, der nicht mehr bereitsteht (etwa ohne API-Schlüssel). → Das Menü zeigt ihn als nicht verfügbar; der Start eines Abends lehnt ihn wie heute ab, weil `RoundTypes.roundType` den Typ nicht findet.
- **Daten je Runde für alle:** `rounds` und `corrections` gehen auch an Nicht-Admins. → Sie enthalten nur ohnehin öffentliche Punkte; kein verdeckter Inhalt. Der Vorteil ist eine einzige Projektion für alle Empfänger.
- **Ältere Abende ohne Übersicht:** Räume, die über das Update hinweg laufen, haben für vorher gespielte Runden keine Zeilen. → Hinnehmbar, betrifft nur Abende während des Updates.
- **Volles Handy-Menü:** Fünf Abschnitte auf 360 px Breite. → Tabs brechen um; jeder Abschnitt scrollt senkrecht im Dialog; die bestehende Prüfung auf waagerechtes Scrollen läuft auch mit geöffnetem Menü.
