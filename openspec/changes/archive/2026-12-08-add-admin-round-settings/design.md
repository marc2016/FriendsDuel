# Design

## Context

Motivation und Umfang: siehe proposal.md, Anforderungen: siehe die Delta-Specs dieser Änderung.

- **Zuschalten heute nur beim Start:**
  - `TestRoundType` hängt an `@ConditionalOnBooleanProperty("friendsduel.test-round.enabled")`.
  - Im Paket `round/posterround` hängen `PosterRoundType`, `TmdbClient`, `MoviePool`, `PosterImages`, `PosterImageTokens` und `PosterImageController` an `@ConditionalOnTmdbApiKey`, also an der Eigenschaft `friendsduel.tmdb.api-key`.
  - Was beim Start fehlt, gibt es als Bean nicht.
  - `RoundTypes` bekommt die Liste der vorhandenen Beans, `available()` geht über `RoomProjection` als `roundTypes` in jeden `RoomView`, und `roundType(id)` lehnt unbekannte Typen mit „Diesen Rundentyp gibt es nicht.“ ab.
- **Neustart:** `RoomJson` liest den gespeicherten Rundenzustand über `roundTypes.roundType(...)`.
  - Fehlt der Typ, lässt `PostgresRoomStore` den Raum beim Wiederherstellen aus und reserviert nur seinen Code.
  - Ein Platz dieses Raums bekommt bei `ReturnToSeat` „Dieser Raum ist gerade nicht verfügbar.“
  - Das ist das im README beschriebene Verhalten bei abgeschalteter Testrunde.
- **TMDB:**
  - `TmdbClient` bekommt den Schlüssel einmal im Konstruktor. Ein v4-Token (enthält einen Punkt) geht als `Authorization: Bearer`, ein v3-Schlüssel als Abfrageparameter `api_key`.
  - `MoviePool` lädt den Vorrat beim Start, erneuert ihn täglich und versucht es nach einem Fehler alle 5 Minuten wieder.
  - `PosterImages` holt Originale über die Bild-Adresse von TMDB, die keinen Schlüssel braucht. Plakate ohne Schrift sucht es über die API (mit Schlüssel) und fällt bei einem Fehler auf das normale Plakat zurück.
  - `PosterRoundType.start` wählt alle Filme der Runde auf einmal. Ist der Vorrat leer, beginnt die Runde im Zustand `Unavailable`, und alle sehen den Hinweis.
  - Fehler von TMDB loggt `MoviePool` heute mit `getMessage()`. Bei einer `ResourceAccessException` enthält diese Meldung die angefragte Adresse und bei einem v3-Schlüssel damit den Schlüssel.
- **Hauptadmin:**
  - `SignInAsSiteAdmin` nimmt eine WebSocket-Sitzung in `SiteAdmins` auf.
  - Jede Admin-Nachricht ruft zuerst `SiteAdmins.require(session)` auf (Muster des Abschnitts „Konten“: `ShowAccounts`, `ResetPassword`, `DeleteAccount` in `RoomSocketHandler`).
  - Abgelehnt wird mit `RejectionException`, das Web zeigt die Meldung.
  - Im Web ist der Admin-Bereich `SiteAdminPage` mit `useSiteAdminConnection`.
- **Speicher:** PostgreSQL mit Flyway V1–V5 und JDBC-Stores im Paket `storage`.
  - Server-Tests legen über `TestDatabase.createFresh()` je Server eine frische Datenbank an.
  - Die Browser-Tests starten zwei Server-Paare (8080/5173 und mit Schlüssel 8082/5174). Beide nutzen über `server/compose.yaml` dieselbe lokale Entwicklungsdatenbank `friendsduel-dev`.
- **Einstellungen heute:** Es gibt keine `application.yaml`. `friendsduel.tmdb.api-key` und `friendsduel.test-round.enabled` kommen über Umgebungsvariablen herein.

## Goals / Non-Goals

**Goals:**

- Optionale Rundentypen werden zur Laufzeit an- und abgeboten, ohne Neustart und ohne bedingte Beans.
- Alle Rundentypen sind immer registriert. Damit lassen sich Räume und laufende Runden jedes Typs nach einem Neustart immer lesen.
- Eine einzige Quelle für den gültigen Stand der beiden Einstellungen: gespeicherter Wert vor Startwert, im Speicher gehalten und bei jeder Änderung allen Beteiligten gemeldet.
- Der TMDB-Schlüssel erscheint in keiner Nachricht an einen Browser und in keinem Log.
- Der Vertrag für Rundentypen bleibt allgemein. Die Plattform kennt keine Kennungen bestimmter Rundentypen.

**Non-Goals:**

- Eine allgemeine Einstellungs-Plattform mit Schema, Typen oder Verlauf. Es gibt genau zwei Einstellungen.
- Verschlüsselung des Schlüssels in der Datenbank.
- Live-Abgleich zwischen mehreren gleichzeitig angemeldeten Hauptadmins. Jede Sitzung sieht den Stand beim Öffnen und nach eigener Änderung.
- Kennzeichnung von Playlist-Einträgen abgeschalteter Rundentypen, eigene Einstellungen je Raum, Fragenkatalog im Admin-Bereich.

## Decisions

### 1. Architektur: immer registrierte Rundentypen, die zur Laufzeit gefragt werden, ob sie angeboten werden

```
 Admin-Bereich (Web)                Server (Spring Boot)                                  PostgreSQL
 +----------------------+  WS   +------------------------------------------------+     +-----------------+
 | Abschnitt            |------>| RoomSocketHandler                              |     | site_settings   |
 | „Einstellungen“      |       |   SiteAdmins.require → TmdbClient.check(key)   |     |   NEU (V6)      |
 |  Schlüssel: ja/nein  |<------|   → SiteSettings.save...                       |---->| name | value    |
 |  Testrunde: an/aus   |       |                                                |     +-----------------+
 +----------------------+       | SiteSettings (NEU, Paket siteadmin)            |
                                |   gültiger Stand im Speicher                   |
 Raum (Web)                     |   = gespeicherter Wert, sonst Startwert        |
 +----------------------+       |   meldet SiteSettingsChanged                   |
 | Abschnitt Playlist:  |<------|        |                    |                  |
 | Auswahl der          |  WS   |        v                    v                  |
 | Rundentypen (live)   |       | RoomSocketHandler        MoviePool              |
 +----------------------+       |  zeigt jedem Raum         verwirft Vorrat,      |
                                |  in seinem Zug den        lädt mit neuem        |
                                |  RoomView neu             Schlüssel oder ruht   |
                                |                                                 |
                                | RoundTypes: available() = alle registrierten   |
                                | TestRoundType.offered()  → Testrunde an        |
                                | PosterRoundType.offered() → Schlüssel da       |
                                | TmdbClient: Schlüssel je Anfrage aus           |
                                |             SiteSettings                       |
                                +------------------------------------------------+
```

- **Keine bedingten Beans mehr:** `@ConditionalOnTmdbApiKey` entfällt samt Annotation, und `TestRoundType` verliert `@ConditionalOnBooleanProperty`. Alle Rundentypen und die TMDB-Bausteine sind immer da.
- **Neue optionale Methode im Vertrag:** `RoundType.offered()` mit der Vorgabe `true`. Die Testrunde antwortet mit dem Schalter, „Filmplakate“ damit, ob ein Schlüssel eingerichtet ist. `RoomProjection` trägt die Antwort als `offered` in jeden `RoundTypeView`, und `RoundTypes.requireOffered` prüft sie beim Hinzufügen. Die Plattform bleibt so frei von Kennungen wie `testRound` oder `posterRound`, und ein künftiger optionaler Rundentyp nutzt denselben Weg.
- **Alternative:** Bei jeder Änderung den Spring-Kontext neu starten. Verworfen, weil das alle WebSocket-Verbindungen trennt und laufende Abende anhält, also genau das, was der Neustart heute anrichtet.
- **Alternative:** `RoundTypes` mit einer festen Liste optionaler Kennungen. Verworfen, weil sie den Vertrag für Rundentypen durchbricht.

### 2. Bausteine

| Baustein | Ort | Aufgabe |
|---|---|---|
| `SiteSettings` | Server, Paket `siteadmin`, NEU | hält den gültigen Stand (`tmdbApiKey(): Optional<String>`, `testRoundEnabled(): boolean`) als unveränderlichen Schnappschuss im Speicher. Lädt beim Start die gespeicherten Werte und nimmt für jede nie gespeicherte Einstellung den Startwert aus `friendsduel.tmdb.api-key` bzw. `friendsduel.test-round.enabled`; ein leerer Startwert gilt als kein Schlüssel. Bietet `saveTmdbApiKey(key)`, `removeTmdbApiKey()` und `switchTestRound(enabled)`. Schreibt zuerst in die Datenbank, ersetzt dann den Schnappschuss und meldet `SiteSettingsChanged`. Änderungen laufen nacheinander unter einer Sperre. |
| `SiteSettingsStore`, `PostgresSiteSettingsStore` | Server, Paket `storage`, NEU | liest und schreibt die Tabelle `site_settings` |
| `SiteSettingsChanged` | Server, Paket `siteadmin`, NEU | Spring-Anwendungsereignis ohne Inhalt. Wer es hört, fragt `SiteSettings` selbst nach dem neuen Stand, damit der Schlüssel nicht in einem Ereignis herumgereicht wird. |
| `RoundType.offered()` | Server, `round` | neue optionale Methode des Vertrags, Vorgabe `true` |
| `RoundTypes` | Server, `round` | `available()` bleibt die Liste aller registrierten Typen und dient `roundType(id)`, dem Start einer Runde, der Prüfung von Einstellungen und `RoomJson`. Neu ist `requireOffered(id)`, das einen Typ, dessen `offered()` gerade `false` ist, mit „Dieser Rundentyp wird gerade nicht angeboten.“ ablehnt. |
| `TestRoundType` | Server, `round/testround` | immer registriert. `offered()` fragt `SiteSettings.testRoundEnabled()`. |
| `PosterRoundType` | Server, `round/posterround` | immer registriert. `offered()` fragt, ob `SiteSettings.tmdbApiKey()` vorhanden ist. Start und Spiel bleiben unverändert. |
| `TmdbClient` | Server, `round/posterround/tmdb` | liest den Schlüssel bei jeder API-Anfrage aus `SiteSettings` und entscheidet je Anfrage zwischen Bearer und `api_key`. Ohne Schlüssel wirft er `TmdbKeyMissing`, eine `RestClientException`, ohne eine Verbindung aufzubauen. Neu ist `check(candidateKey)`, das genau eine Anfrage `GET /authentication` mit dem Kandidaten stellt und `ACCEPTED`, `REJECTED` (401) oder `UNREACHABLE` (Netzfehler, Zeitüberschreitung, 5xx, unerwartete Antwort) liefert. Die Bild-Adresse bleibt ohne Schlüssel. |
| `MoviePool` | Server, `round/posterround/tmdb` | hört auf `SiteSettingsChanged`. Mit neuem oder ersetztem Schlüssel verwirft er den Vorrat und plant sofort ein neues Laden. Ohne Schlüssel verwirft er den Vorrat und lädt nicht, auch nicht über `loadSoon` oder die geplante Erneuerung: `loadIfStillPlannedFor` und `loadSoon` prüfen vorher, ob ein Schlüssel da ist. `shownAt` bleibt erhalten. |
| `TmdbFailures` | Server, `round/posterround/tmdb`, NEU | beschreibt einen Fehler von TMDB für das Log nur mit Art (nicht erreichbar, abgelehnt, HTTP-Status), nie mit Adresse, Abfrage oder Meldungstext der Ausnahme. `MoviePool` und `PosterImages` loggen nur noch darüber. |
| Nachrichten | Server, `protocol` | Client: `ShowSiteSettings`, `SaveTmdbApiKey(apiKey)`, `RemoveTmdbApiKey`, `SwitchTestRound(enabled)`. Server: `SiteSettingsView(tmdbApiKeySet, testRoundEnabled)`. Die TypeScript-Typen erzeugt wie bisher der typescript-generator. |
| `RoomSocketHandler` | Server, `connection` | Die vier Admin-Nachrichten verlangen zuerst `SiteAdmins.require` und antworten mit `SiteSettingsView` an die anfragende Sitzung. `AddPlaylistEntry` ruft vor allem anderen `roundTypes.requireOffered(id)` auf. Auf `SiteSettingsChanged` zeigt er jedem Raum in dessen Zug (`inTurnOfRoomIfStillThere`) den `RoomView` neu. |
| `RoomProjection` | Server, `connection` | füllt `RoomView.roundTypes` weiter aus `available()`, also mit allen registrierten Typen. Jeder `RoundTypeView` bekommt das Feld `offered` aus `roundType.offered()`. So behalten bestehende Einträge eines abgeschalteten Typs im Web ihren Namen und ihr Einstellungsformular. (Alternative: nur angebotene Typen in `roundTypes`. Verworfen, weil das Web daraus auch Namen und Einstellungen bestehender Einträge liest.) |
| Abschnitt „Einstellungen“ | Web, `SiteAdminPage` und `useSiteAdminConnection` | wird nach der Anmeldung wie „Konten“ angezeigt und lädt mit `ShowSiteSettings`. Er zeigt „TMDB-Schlüssel eingerichtet“ oder „Kein TMDB-Schlüssel eingerichtet“. Ein Passwortfeld ohne Autovervollständigen dient zum Eintragen oder Ersetzen, dazu „Speichern“ und, wenn ein Schlüssel eingerichtet ist, „Entfernen“. Für die Testrunde gibt es einen Schalter. Während der Prüfung bei TMDB ist „Speichern“ gesperrt. Ablehnungen erscheinen als Meldung am Feld. Das Feld wird nach jedem Speichern geleert und nie vorbelegt. |
| Auswahl der Rundentypen | Web, `PlaylistSection` | bietet nur die Typen aus `roundTypes` mit `offered` an, jeweils aus dem neuesten `RoomView`. Ist der gerade gewählte Typ nicht mehr angeboten, springt die Auswahl auf den ersten angebotenen Typ. Namen und Einstellungen bestehender Einträge kommen weiter aus allen `roundTypes`. |
| `docs/rundentypen.md` | Doku | beschreibt `offered()` als optionale Methode |

- **Alternative für die Prüfung:** `GET /configuration` statt `/authentication`. Verworfen, weil `/authentication` genau die Gültigkeit des Schlüssels beantwortet und sowohl v3-Schlüssel als auch v4-Token annimmt.
- **Neue Bibliotheken:** keine. Ereignisse kommen aus Spring, HTTP aus dem vorhandenen `RestClient`.

### 3. Datenfluss und Zustand

**Speichern eines Schlüssels**

1. `SaveTmdbApiKey` kommt an. `SiteAdmins.require(session)` lässt nur den angemeldeten Hauptadmin durch.
2. Der Schlüssel wird an beiden Enden von Leerzeichen befreit. Ist er danach leer, folgt die Ablehnung „Bitte einen TMDB-Schlüssel eingeben.“, ohne TMDB zu fragen.
3. `TmdbClient.check(key)` läuft im Thread der Admin-Sitzung, nie im Zug eines Raums, mit den vorhandenen Zeitgrenzen (3 s Verbindung, 5 s Lesen).
4. `REJECTED` führt zu „TMDB hat diesen Schlüssel nicht angenommen.“ und `UNREACHABLE` zu „TMDB ist gerade nicht erreichbar. Der Schlüssel wurde nicht gespeichert.“ In beiden Fällen bleibt der Stand unverändert.
5. Bei `ACCEPTED` speichert `SiteSettings.saveTmdbApiKey(key)` den Wert, ersetzt den Schnappschuss und meldet `SiteSettingsChanged`. Die Sitzung bekommt `SiteSettingsView`.
6. Auf das Ereignis verwirft `MoviePool` den Vorrat und lädt mit dem neuen Schlüssel neu. `RoomSocketHandler` zeigt allen Räumen den neuen `RoomView`.

**Entfernen und Umschalten** laufen ab Schritt 5 gleich, ohne Prüfung bei TMDB.

- Entfernen speichert ausdrücklich „kein Schlüssel“, damit der Startwert danach nicht wieder greift.
- Der Schalter speichert `true` oder `false`.

**Gespeicherte Form:** Tabelle `site_settings(name VARCHAR(40) PRIMARY KEY, value TEXT NOT NULL)` mit höchstens zwei Zeilen.

| name | value | fehlt die Zeile |
|---|---|---|
| `tmdb.api-key` | der Schlüssel, oder `''` für ausdrücklich entfernt | Startwert aus `friendsduel.tmdb.api-key` |
| `test-round.enabled` | `true` oder `false` | Startwert aus `friendsduel.test-round.enabled` (Vorgabe `false`) |

- Zwei unabhängige Zeilen bilden ab, dass der Hauptadmin jede Einstellung für sich übernimmt. Speichert er nur den Schalter, gilt für den Schlüssel weiter der Startwert.
- **Alternative:** eine Zeile mit zwei Spalten, die `NULL` sein dürfen. Verworfen, weil die Unterscheidung zwischen „nie gespeichert“ und „entfernt“ dann an `NULL` gegenüber `''` hängt und schwerer zu lesen ist.

**Wo der Zustand liegt:**

- Gültiger Stand: im Schnappschuss von `SiteSettings`.
- Dauerhaft: in `site_settings`.
- Vorrat an Filmen: in `MoviePool`.
- Angebotene Rundentypen: werden bei jedem `RoomView` aus dem Schnappschuss abgeleitet, nicht im Raum gespeichert.
- Playlist-Einträge: speichern wie bisher nur die Kennung des Typs. Sie bleiben deshalb unberührt, und eine Runde eines abgeschalteten Typs startet über `roundType(id)` wie jede andere.

**Laufende Runde „Filmplakate“ beim Entfernen:**

- Die Filme der Runde stehen schon in ihrem Zustand. Die Runde spielt also weiter.
- Ihre Stufenbilder rendert `PosterImages` aus Originalen, die beim Rundenstart vorgeladen wurden. Fehlt eines, lädt er es über die Bild-Adresse ohne Schlüssel nach.
- Die Suche nach dem Plakat ohne Schrift scheitert ohne Schlüssel mit `TmdbKeyMissing`, und `PosterImages` nimmt das normale Plakat, wie heute bei einem Fehler.
- Ohne Schlüssel gehen also nur noch Anfragen an die Bild-Adresse, und nur für Plakate einer Runde, die schon begonnen hat.

**Neustart:**

- `SiteSettings` lädt den gespeicherten Stand beim Erzeugen. `TmdbClient` und `MoviePool` hängen davon ab und sehen deshalb vom ersten geplanten Laden an den gültigen Stand. Ohne Schlüssel lädt `MoviePool` beim Start nichts.
- Weil alle Rundentypen registriert sind, liest `RoomJson` jeden gespeicherten Raum. Der Zweig „Dieser Raum ist gerade nicht verfügbar.“ bleibt nur noch für Räume, die sich aus anderen Gründen nicht lesen lassen.

### 4. Fehlerfälle

| Fall | Verhalten |
|---|---|
| Nicht als Hauptadmin angemeldet | `SiteAdmins.require` lehnt mit „Das darf nur der Hauptadmin.“ ab. Es gibt keine Antwort mit Einstellungen und keine Änderung. |
| Leerer Schlüssel | Ablehnung ohne Anfrage an TMDB |
| TMDB lehnt ab (401) | Ablehnung, der bisherige Stand gilt weiter, auch ein bisheriger Schlüssel |
| TMDB nicht erreichbar, Zeitüberschreitung, 5xx | Ablehnung mit dem Hinweis, dass nichts gespeichert wurde |
| Schreiben in die Datenbank scheitert | Ausnahme vor dem Ersetzen des Schnappschusses. Der gültige Stand bleibt der alte, und der Fehler wird ohne Schlüssel geloggt. Der Hauptadmin bekommt die allgemeine Fehlermeldung der Verbindung. |
| Raum-Admin fügt einen nicht mehr angebotenen Typ hinzu, etwa aus einer veralteten Ansicht | `requireOffered` lehnt ab, die Playlist bleibt |
| Runde „Filmplakate“ beginnt ohne Schlüssel | `MoviePool.pick` findet einen leeren Vorrat und lädt nicht nach. Die Runde beginnt als `Unavailable` mit dem bekannten Hinweis und endet nach 5 Sekunden ohne Punkte. |
| Ein eingerichteter Schlüssel wird später von TMDB abgelehnt, etwa ein ungeprüfter Startwert oder ein bei TMDB widerrufener Schlüssel | wie heute: Fehler im Log ohne Schlüssel, Wiederholung alle 5 Minuten. Die Logzeile verweist auf den Admin-Bereich statt auf `FRIENDSDUEL_TMDB_API_KEY`. |
| Zwei Hauptadmins ändern gleichzeitig | Die Sperre in `SiteSettings` ordnet die Änderungen nacheinander, und die letzte gilt. Die Prüfung bei TMDB läuft vor der Sperre, damit ein langsames TMDB das Umschalten der Testrunde nicht aufhält. |

### 5. Tests

TMDB wird in keinem Test echt angesprochen.

- `FakeTmdb` (Server) und `web/e2e/fakeTmdb.ts` (Browser- und Compose-Tests) bekommen `GET /3/authentication`. Die Antwort ist 200 für `fake-tmdb-key`, für jeden anderen Schlüssel 401, und lässt sich für die Prüfung „nicht erreichbar“ abschalten.

| Ebene | Was | Werkzeug |
|---|---|---|
| Einheit | `SiteSettings`: Startwert gegenüber gespeichertem Wert, leerer Startwert, Entfernen schlägt Startwert, Ereignis erst nach erfolgreichem Schreiben. `RoundTypes.requireOffered`. `TmdbClient.check` gegen `FakeTmdb` (200, 401, nicht erreichbar) und ohne Schlüssel keine Anfrage. `MoviePool` auf Ereignis (verwirft, lädt neu, ruht ohne Schlüssel). `TmdbFailures` ohne Schlüssel in der Beschreibung. | JUnit, AssertJ, vorhandene Fakes und `RoomTimer` zum Steuern der Zeit |
| Speicher | `PostgresSiteSettingsStore` liest und schreibt beide Zeilen. Die Migration V6 läuft auch auf einer Datenbank, in der `site_settings` schon besteht. | Testcontainers mit `TestDatabase.createFresh()` |
| Akzeptanz Server | über den WebSocket wie die bestehenden Akzeptanztests. Eigene Tests nur für die Delta-Szenarien: Admin-Nachrichten ohne Anmeldung, Speichern, Ersetzen und Entfernen mit `FakeTmdb`, kein Schlüssel in empfangenen Nachrichten, Auswahl in offenen Räumen folgt live, Hinzufügen eines abgeschalteten Typs abgelehnt, bestehende Testrunde spielt abgeschaltet, Runde „Filmplakate“ ohne Schlüssel endet mit Hinweis, laufende Runde übersteht das Entfernen. Neustart mit abgeschalteter Testrunde und ohne Schlüssel stellt den Raum wieder her (Erweiterung von `RestartAcceptanceTest`, gleiche Datenbank über beide Starts). | Spring Boot Test, `BrowserConnection`, `FakeTmdb` |
| Log | Ein Akzeptanztest fängt das Log beim Speichern, Ablehnen, Entfernen und bei einer abgelehnten Anfrage an TMDB mit einem v3-Schlüssel ein und prüft, dass kein eingegebener Schlüssel darin steht. | Spring `OutputCaptureExtension` |
| Web-Einheit | `SiteAdminPage`: Abschnitt nur nach Anmeldung, Anzeige ja/nein, Feld leer und vom Typ Passwort, Meldungen, Schalter. `PlaylistSection`: Auswahl folgt `offered`, gewählter Typ wird nicht mehr angeboten. Bestehender Eintrag eines nicht angebotenen Typs behält Namen und Einstellungen. | Vitest, Testing Library |
| Browser | Hauptadmin trägt einen ungültigen Schlüssel ein und sieht die Meldung, schaltet die Testrunde ein, und in einer offenen Lobby erscheint sie ohne Neuladen. Danach stellt der Test den Ausgangsstand wieder her. | Playwright, Server-Paar mit Schlüssel (8082/5174) |

- **Datenbank der Browser-Tests:** Das Server-Paar mit Schlüssel bekommt eine eigene Compose-Datei mit eigenem Projektnamen über `spring.docker.compose.file`, also eine eigene Datenbank.
  - Sonst würde eine dort gespeicherte Einstellung beim nächsten Lauf das Paar auf 8080 und die lokale Entwicklung verändern. Beide teilen heute `friendsduel-dev`.
  - Die Browser-Tests ändern Einstellungen nur auf diesem Paar und entfernen dort nie den Schlüssel, weil die Tests der Filmplakate parallel laufen.
  - Das Entfernen deckt der Server-Akzeptanztest ab.
- **Keine Dauerschleife über alle Rundentypen:** Wie oft `offered()` gefragt wird, hängt nur an der Zahl der `RoomView`s und kostet einen Speicherzugriff.

### 6. Sicherheit und Datenschutz

- **Kein Schlüssel an Browser:** `SiteSettingsView` trägt nur `tmdbApiKeySet`. Weder `RoomView` noch eine Ablehnung enthalten den Schlüssel, und der Text einer Ablehnung kommt nie aus einer Antwort von TMDB.
- **Kein Schlüssel im Log:**
  - Fehler von TMDB beschreibt nur noch `TmdbFailures`.
  - Änderungen loggt `SiteSettings` als „TMDB-Schlüssel im Admin-Bereich gespeichert“, „entfernt“ bzw. „Testrunde ein-/ausgeschaltet“, ohne Wert.
  - Eingehende Nachrichten werden heute nicht geloggt, und das bleibt so.
  - Damit wird auch die heutige Lücke geschlossen, über die ein v3-Schlüssel in der Meldung einer `ResourceAccessException` ins Log geraten konnte.
- **Nur der Hauptadmin:** Jede der vier Nachrichten prüft `SiteAdmins.require` vor jeder anderen Arbeit, auch vor der Prüfung bei TMDB. Ein Fremder kann so TMDB nicht als Prüfdienst missbrauchen.
- **Gespeichert im Klartext:** Der Server braucht den Schlüssel im Klartext. Eine Verschlüsselung mit einem Schlüssel, der neben der Datenbank läge, brächte keinen echten Schutz. Das README sagt, dass `pg_dump`-Sicherungen den Schlüssel enthalten.
- **Eingabe im Web:** Passwortfeld ohne Autovervollständigen, kein Vorbelegen, Leeren nach dem Speichern.

### 7. Rückwärtsverträglichkeit und Doku

- **Umgebungsvariablen:** `FRIENDSDUEL_TMDB_API_KEY` und `FRIENDSDUEL_TEST_ROUND_ENABLED` werden weiter gelesen, nur noch als Startwerte. `FRIENDSDUEL_TMDB_API_URL` und `FRIENDSDUEL_TMDB_IMAGE_URL` bleiben unverändert und gelten auch für die Prüfung beim Speichern.
- **Bestehende Server-Tests:** Tests, die heute `friendsduel.test-round.enabled=true` oder einen Schlüssel als Eigenschaft setzen, funktionieren über den Startwert weiter.
  - Tests, die das Fehlen der TMDB-Beans ohne Schlüssel prüfen, prüfen künftig, dass ohne Schlüssel keine Anfrage an `FakeTmdb` geht.
  - `PosterRoundWithEmptyKeyAcceptanceTest` bleibt als Test des leeren Startwerts.
- **README:**
  - In „Einstellungen im Compose-Betrieb“ und „Einstellungen des Betreibers“ werden beide Variablen als optionale Startwerte beschrieben.
  - „Rundentyp ‚Filmplakate‘“ beschreibt das Einrichten im Admin-Bereich als ersten Weg, `.env` als Alternative. Das Verhalten nach dem Entfernen ersetzt den Absatz über „wie Räume mit abgeschalteter Testrunde“.
  - In der Zeile zur Testrunde entfällt der Text über nicht verfügbare Räume nach dem Neustart.
  - Der Admin-Bereich bekommt einen Absatz zum Abschnitt „Einstellungen“.
  - Datenschutz bzw. Sicherung nennt den gespeicherten Schlüssel.
  - Der Satz „Ohne Schlüssel baut der Server keine Verbindung nach außen auf“ wird um die Plakatbilder einer schon laufenden Runde ergänzt.
- **Rundentypen-Doku:** `docs/rundentypen.md` bekommt `offered()` in die Tabelle der Methoden.

## Risks / Trade-offs

- [Gespeicherter Wert schlägt den Startwert, auch nach einer Änderung in `.env`] → Ein Betreiber, der nach dem Speichern im Admin-Bereich `.env` ändert, sieht keine Wirkung. Das README sagt das ausdrücklich. Der Admin-Bereich ist der Ort für Änderungen, `.env` nur für den ersten Start.
- [Ungeprüfter Startwert] → Ein falscher Schlüssel in `.env` zeigt sich erst beim Laden des Vorrats, wie heute. Der Hauptadmin kann ihn im Admin-Bereich durch einen geprüften ersetzen.
- [Schlüssel liegt im Klartext in Datenbank und Sicherungen] → Die Datenbank ist nur im internen Netz erreichbar. Der Schlüssel gibt nur lesenden Zugriff auf öffentliche Filmdaten und lässt sich bei TMDB jederzeit neu ausstellen. Das README weist auf Sicherungen hin.
- [Prüfung bei TMDB blockiert die Admin-Sitzung bis zu etwa 8 Sekunden] → Nur die Sitzung des Hauptadmins wartet. Räume laufen in ihren eigenen Zügen weiter, und das Web sperrt „Speichern“ mit einem Hinweis, solange die Prüfung läuft.
- [Neu anzeigen aller Räume bei jeder Änderung] → Änderungen sind selten. Jeder Raum wird in seinem eigenen Zug neu angezeigt, wie bei jeder anderen Änderung des Raums. Ein Raum, der inzwischen gelöscht ist, wird übersprungen.
- [Räume mit Einträgen eines abgeschalteten Typs erscheinen dem Raum-Admin unverändert] → Bewusst ohne Kennzeichnung (Non-Goal). Eine Runde „Filmplakate“ ohne Schlüssel zeigt beim Spielen den bekannten Hinweis.
- [Gemeinsame Entwicklungsdatenbank der Browser-Tests] → Das Paar mit Schlüssel bekommt eine eigene Datenbank, siehe Entscheidung 5. Bricht ein Browser-Test mitten im Umschalten ab, bleibt dort höchstens die Testrunde eingeschaltet. Das stört die Tests der Filmplakate nicht.
- [Älterer Stand aus einer Sicherung] → Eine Sicherung von vor V6 enthält `site_settings` nicht und löscht die Tabelle beim Einspielen nicht. Die Migration V6 legt sie mit `CREATE TABLE IF NOT EXISTS` an. Der nächste Start scheitert deshalb nicht, und die gespeicherten Einstellungen bleiben erhalten.

## Migration Plan

1. **Update einspielen** (`docker compose pull`, `docker compose up --detach --wait`): Flyway legt `site_settings` leer an. Ohne gespeicherte Werte gelten die bisherigen Umgebungsvariablen, und jede Installation verhält sich wie vorher.
2. **Erste Änderung im Admin-Bereich:** Ab dann gilt die gespeicherte Einstellung. Die Umgebungsvariablen dürfen bleiben oder entfernt werden.
3. **Räume, die vor dem Update wegen einer abgeschalteten Testrunde oder eines fehlenden Schlüssels ausgelassen wurden,** sind nach dem ersten Start der neuen Version wieder da, weil alle Rundentypen registriert sind.
4. **Rückweg auf die alte Version:** Sie ignoriert `site_settings` und richtet sich wieder allein nach den Umgebungsvariablen. Räume mit einem dann abgeschalteten Typ verhalten sich wie früher (nicht verfügbar bis zum Einschalten). Die Tabelle schadet nicht. Wer sie loswerden will, löscht sie nach dem Rückweg von Hand.
