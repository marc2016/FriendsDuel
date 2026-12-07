# Tasks

## 1. Der Hauptadmin schaltet die Testrunde im Admin-Bereich ein und aus, und jede offene Lobby bietet sie sofort an oder nicht mehr an

- [x] 1.1 Gespeicherte Einstellungen mit Startwerten.
  - Flyway V6 legt `site_settings` mit `CREATE TABLE IF NOT EXISTS` an. Dazu kommen `PostgresSiteSettingsStore` im Paket `storage` und `SiteSettings` im Paket `siteadmin`.
  - `SiteSettings` hält den gültigen Stand im Speicher: gespeicherter Wert vor dem Startwert aus `friendsduel.test-round.enabled`.
  - Es schreibt zuerst in die Datenbank, ersetzt dann den Stand und meldet `SiteSettingsChanged`. Änderungen laufen nacheinander und werden ohne Wert geloggt.
  - Deckt „Einstellungen überstehen einen Neustart“ und für die Testrunde „Startwerte aus der Server-Konfiguration“ ab.
  - Prüfbar: Einheitstests für Startwert und gespeicherten Wert, Speichertest mit `TestDatabase.createFresh()`, auch für V6 auf einer Datenbank, in der `site_settings` schon besteht.
- [x] 1.2 Rundentypen werden zur Laufzeit angeboten.
  - `RoundType.offered()` kommt als optionale Methode mit der Vorgabe `true` dazu.
  - `TestRoundType` ist immer registriert, ohne `@ConditionalOnBooleanProperty`, und fragt `SiteSettings`.
  - `RoomView.roundTypes` behält alle registrierten Typen, und jeder `RoundTypeView` trägt `offered`. `requireOffered` lehnt `AddPlaylistEntry` eines nicht angebotenen Typs mit „Dieser Rundentyp wird gerade nicht angeboten.“ ab.
  - Bestehende Einträge lassen sich weiter verschieben, einstellen, entfernen und spielen, auch während eines Abends.
  - Deckt in `match-flow` die geänderte „Testrunde zur Prüfung der Plattform“, „Nur angebotene Rundentypen kommen neu in die Playlist“ und „Bestehende Einträge abgeschalteter Rundentypen bleiben“ ab.
  - `docs/rundentypen.md` beschreibt `offered()`.
  - Prüfbar: Akzeptanztests über den WebSocket.
- [x] 1.3 Räume mit ausgeschalteter Testrunde überstehen einen Neustart.
  - Ein Raum mit Testrunde in der Playlist ist bei ausgeschalteter Testrunde nach dem Neustart unter seinem Code da, und seine Spieler kehren auf ihre Plätze zurück.
  - Deckt „Räume mit abgeschalteten Rundentypen überstehen einen Neustart“ für die Testrunde ab.
  - Prüfbar: Erweiterung von `RestartAcceptanceTest` mit einem Startwert „an“ beim ersten Start und einer im Admin-Bereich ausgeschalteten Testrunde.
- [x] 1.4 Testrunde im Admin-Bereich umschalten, und die Auswahl folgt live.
  - Neue Nachrichten `ShowSiteSettings` und `SwitchTestRound` mit der Antwort `SiteSettingsView`. Beide verlangen zuerst `SiteAdmins.require`, auch gegenüber Raum-Admins und Spielerkonten.
  - Auf `SiteSettingsChanged` zeigt der Server jedem Raum in dessen Zug den `RoomView` neu.
  - Im Web kommt der Abschnitt „Einstellungen“ in `SiteAdminPage` und `useSiteAdminConnection`, nur nach der Anmeldung, mit dem Schalter für die Testrunde.
  - `PlaylistSection` bietet nur Typen mit `offered` an und springt auf den ersten angebotenen Typ, wenn der gewählte nicht mehr angeboten wird. Bestehende Einträge behalten Namen und Einstellungen.
  - Deckt in `site-admin` „Abschnitt Einstellungen“ und „Testrunde ein- und ausschalten“ und in `room-settings` „Auswahl der Rundentypen folgt den Einstellungen sofort“ ab.
  - Prüfbar: Akzeptanztests (ohne Anmeldung abgelehnt, zwei offene Räume, Rückkehr in die Lobby nach dem Abend), Vitest für Seite und Auswahl.
- [x] 1.5 Im Browser erscheint die eingeschaltete Testrunde in einer offenen Lobby ohne Neuladen, und das README beschreibt den Schalter.
  - Das Server-Paar mit Schlüssel (8082/5174) bekommt über `spring.docker.compose.file` eine eigene Datenbank, damit dort gespeicherte Einstellungen weder das Paar auf 8080 noch die lokale Entwicklung verändern.
  - Ein Playwright-Test schaltet auf diesem Paar die Testrunde ein, sieht sie in einer offenen Lobby und schaltet sie danach wieder aus.
  - README: `FRIENDSDUEL_TEST_ROUND_ENABLED` und `friendsduel.test-round.enabled` werden als optionaler Startwert beschrieben, der Text über nicht verfügbare Räume nach dem Neustart entfällt, und der Admin-Bereich bekommt einen Absatz zum Abschnitt „Einstellungen“ mit dem Vorrang gespeicherter Werte. Die Zeile zu `npm run e2e` unter „Prüfen“ nennt die eigene Datenbank des zweiten Paars.
  - Prüfbar: `npm run e2e` grün, Kontrast und 360 × 640 ohne waagerechtes Scrollen für den neuen Abschnitt.

## 2. Der Hauptadmin trägt einen geprüften TMDB-Schlüssel ein, ersetzt oder entfernt ihn, und „Filmplakate“ wird ohne Neustart angeboten oder nicht mehr angeboten, ohne dass der Schlüssel einen Browser oder ein Log erreicht

- [x] 2.1 TMDB-Bausteine folgen dem gültigen Schlüssel.
  - `@ConditionalOnTmdbApiKey` entfällt. `PosterRoundType`, `TmdbClient`, `MoviePool`, `PosterImages`, `PosterImageTokens` und `PosterImageController` sind immer registriert.
  - `SiteSettings` führt den Schlüssel mit dem Startwert aus `friendsduel.tmdb.api-key`. Ein leerer Startwert gilt als keiner.
  - `TmdbClient` liest den Schlüssel je Anfrage und wählt je Anfrage zwischen Bearer und `api_key`. Ohne Schlüssel baut er keine Verbindung zur API auf.
  - `MoviePool` verwirft auf `SiteSettingsChanged` den Vorrat und lädt mit neuem Schlüssel neu. Ohne Schlüssel lädt er nicht, auch nicht nachträglich.
  - `PosterRoundType.offered()` fragt, ob ein Schlüssel da ist.
  - Deckt die geänderte Anforderung „Verfügbar nur mit TMDB-Schlüssel“ ab.
  - Prüfbar: Einheitstests mit `FakeTmdb` (keine Anfrage ohne Schlüssel, Neuladen mit neuem Schlüssel). Die bestehenden Akzeptanztests für angebotene, leere und abgelehnte Schlüssel bleiben grün.
- [x] 2.2 Schlüssel eintragen, ersetzen und entfernen mit Prüfung bei TMDB.
  - `TmdbClient.check` stellt eine Anfrage an `GET /authentication` und unterscheidet angenommen, abgelehnt und nicht erreichbar.
  - Neue Nachrichten `SaveTmdbApiKey` und `RemoveTmdbApiKey`, nur nach `SiteAdmins.require`. Die Prüfung läuft außerhalb jedes Zugs eines Raums.
  - Leerzeichen an den Enden werden entfernt. Eine leere Eingabe wird ohne Anfrage abgelehnt, und die deutschen Meldungen sind die aus dem Design.
  - Ein abgelehnter Ersatz lässt den alten Schlüssel stehen. Entfernen speichert ausdrücklich „kein Schlüssel“ und schlägt den Startwert.
  - `FakeTmdb` und `web/e2e/fakeTmdb.ts` beantworten `/3/authentication`.
  - Deckt in `site-admin` „TMDB-API-Schlüssel eintragen und ersetzen“, „TMDB-API-Schlüssel entfernen“ und für den Schlüssel „Startwerte aus der Server-Konfiguration“ ab.
  - Prüfbar: Akzeptanztests mit `FakeTmdb`, auch dafür, dass die Auswahl offener Räume nach Speichern und Entfernen live folgt.
- [x] 2.3 Der Schlüssel bleibt geheim.
  - `SiteSettingsView` trägt nur `tmdbApiKeySet`. Keine Ablehnung und kein `RoomView` enthält den Schlüssel.
  - Fehler von TMDB loggen `MoviePool` und `PosterImages` nur noch über `TmdbFailures`, ohne Adresse und Meldungstext. Die Logzeile verweist auf den Admin-Bereich.
  - Deckt „TMDB-API-Schlüssel bleibt geheim“ ab.
  - Prüfbar: ein Akzeptanztest, der alle an den Hauptadmin gesendeten Nachrichten nach dem Schlüssel durchsucht, und einer mit `OutputCaptureExtension`, der beim Speichern, Ablehnen, Entfernen und bei einer abgelehnten Anfrage mit v3-Schlüssel keinen Schlüssel im Log findet.
- [x] 2.4 Schlüssel im Abschnitt „Einstellungen“ des Web.
  - Der Abschnitt zeigt „TMDB-Schlüssel eingerichtet“ oder „Kein TMDB-Schlüssel eingerichtet“.
  - Ein Passwortfeld ohne Vorbelegung und Autovervollständigen dient zum Eintragen und Ersetzen. Es wird nach dem Speichern geleert.
  - „Speichern“ ist während der Prüfung gesperrt. „Entfernen“ erscheint nur mit eingerichtetem Schlüssel. Meldungen stehen am Feld.
  - Prüfbar: Vitest für die Seite. Ein Playwright-Test auf dem Paar mit Schlüssel trägt einen ungültigen Schlüssel ein und sieht die Meldung. Danach speichert er `fake-tmdb-key` und sieht „eingerichtet“. Den Schlüssel entfernt er dort nie.
- [x] 2.5 README für den Schlüssel.
  - `FRIENDSDUEL_TMDB_API_KEY` und `friendsduel.tmdb.api-key` werden als optionaler Startwert beschrieben.
  - „Rundentyp ‚Filmplakate‘“ nennt das Eintragen im Admin-Bereich als ersten Weg, mit Prüfung bei TMDB.
  - Datenschutz und Sicherung sagen, dass der Schlüssel im Klartext in der Datenbank und damit in `pg_dump`-Sicherungen liegt und nie an Browser oder ins Log geht.
  - Prüfbar: Die README-Abschnitte stimmen mit dem Verhalten der Akzeptanztests überein.

## 3. Runden „Filmplakate“, die schon in einer Playlist stehen, bleiben nach dem Entfernen des Schlüssels spielbar und überstehen einen Neustart

- [ ] 3.1 Runde „Filmplakate“ ohne Schlüssel.
  - Beginnt eine Runde „Filmplakate“ ohne Schlüssel, startet sie über den leeren Vorrat als `Unavailable`. Alle sehen den Hinweis, dass gerade keine Filmplakate geladen werden können, und die Runde endet ohne Punkte. Der Abend geht weiter.
  - Deckt die geänderte Anforderung „TMDB nicht erreichbar“ ab.
  - Prüfbar: Akzeptanztest mit einem Eintrag, der vor dem Entfernen hinzugefügt wurde, ohne Anfrage an `FakeTmdb`.
- [ ] 3.2 Laufende Runde beim Entfernen.
  - Eine Runde, die beim Entfernen schon läuft, spielt alle gewählten Plakate zu Ende und vergibt die Punkte wie sonst.
  - Ihre Stufenbilder kommen weiter. Ohne Schlüssel fällt die Suche nach dem Plakat ohne Schrift auf das normale Plakat zurück, ohne Anfrage an die API.
  - Deckt „Laufende Runde beim Entfernen des Schlüssels“ ab.
  - Prüfbar: Akzeptanztest mit `FakeTmdb`, der die Anfragen an API und Bild-Adresse getrennt zählt.
- [ ] 3.3 Neustart ohne Schlüssel.
  - Ein Raum mit einer Runde „Filmplakate“ in der Playlist ist nach einem Neustart ohne Schlüssel unter seinem Code da, und die Runde steht weiter in der Playlist.
  - Deckt „Räume mit abgeschalteten Rundentypen überstehen einen Neustart“ für „Filmplakate“ ab.
  - README: Der Absatz „wie Räume mit abgeschalteter Testrunde“ im Abschnitt „Rundentyp ‚Filmplakate‘“ wird durch das neue Verhalten ersetzt, und der Satz über Verbindungen ohne Schlüssel nennt die Plakatbilder einer schon laufenden Runde.
  - Prüfbar: Erweiterung von `RestartAcceptanceTest`, danach `./mvnw verify` in `server/`, `npm run test`, `npm run lint` und `npm run typecheck` in `web/` sowie die ganze e2e-Suite grün.
