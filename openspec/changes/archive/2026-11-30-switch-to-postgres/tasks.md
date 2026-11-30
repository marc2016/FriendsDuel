# Tasks

## 1. Server und Compose-Stapel speichern Räume und Plätze in PostgreSQL statt in H2

- [x] 1.1 Räume werden in PostgreSQL gespeichert, überschrieben, gelöscht und wieder gelesen. Ein nicht lesbarer Raum wird wie bisher übersprungen, bleibt aber gespeichert. Das Schema entsteht über die erste Flyway-Migration (design.md, Entscheidungen 1–3: `PostgresRoomStore` ersetzt `H2RoomStore`, `saved` als `jsonb`). Prüfbar daran, dass `PostgresRoomStoreTest` gegen eine frische Datenbank im gemeinsamen Test-Container dieselben Fälle abdeckt wie bisher `H2RoomStoreTest`, einschließlich `holds` und des übersprungenen Raums.
- [x] 1.2 Sitzplatz-Schlüssel werden in PostgreSQL gespeichert, überschrieben, einzeln und je Raum gelöscht und wieder gelesen (design.md, Entscheidungen 2–3: `PostgresSeatKeyStore` ersetzt `H2SeatKeyStore`). Prüfbar daran, dass `PostgresSeatKeyStoreTest` dieselben Fälle abdeckt wie bisher `H2SeatKeyStoreTest`.
- [x] 1.3 Jeder Spring-Kontext in den Tests bekommt von selbst eine eigene, leere PostgreSQL-Datenbank im gemeinsamen Test-Container, ohne Änderung an den Abnahmetests (design.md, Entscheidung 7). Prüfbar daran, dass die vorhandenen Abnahmetests unverändert grün sind und kein Test Räume eines anderen sieht.
- [x] 1.4 Die Anforderung „Lebensdauer eines Raums“ (Spec `rooms`) gilt weiter mit PostgreSQL: Ein Raum übersteht den Neustart des Servers angehalten, mit Spielern, Teams, Punkten und Restzeit, und ein Raum ohne Spieler wird nach 24 Stunden gelöscht (design.md, Entscheidung 7). Prüfbar daran, dass `RestartAcceptanceTest` mit einer eigenen Datenbank für beide Server-Starts und `AbandonedRoomAcceptanceTest` grün sind.
- [x] 1.5 `compose.yaml` startet den Dienst `db` nur im internen Netz, mit eigenem Volume, Passwort aus `FRIENDSDUEL_DB_PASSWORD` und Healthcheck über TCP. Der Server startet erst, wenn `db` gesund ist, und verbindet sich über die Standard-Datenquellen-Variablen. Ohne gesetztes Passwort bricht der Start mit einer Meldung ab. Die Compose-Ende-zu-Ende-Hilfe setzt das Passwort (design.md, Entscheidungen 5 und 7). Prüfbar daran, dass die Compose-Ende-zu-Ende-Tests grün sind, einschließlich „Raum übersteht Neustart des Server-Containers“, und dass die Compose-Konfiguration ohne das Passwort die Variable als fehlend meldet.
- [x] 1.6 H2 und das Datenverzeichnis sind ganz weg: keine H2-Abhängigkeit, keine H2-Konfiguration und kein `friendsduel.data-directory` im Server. Das Server-Abbild hat kein Datenverzeichnis und kein Volume mehr, der Dienst `server` bindet keines mehr ein, und der Benutzer 10001 bleibt. In der Einstellungstabelle des README entfällt die Zeile zum Datenverzeichnis (design.md, Entscheidungen 1, 4 und 5). Prüfbar daran, dass weder `server/` noch `compose.yaml` noch die Einstellungstabelle auf H2 oder das Datenverzeichnis verweisen, das gebaute Server-Abbild kein Volume deklariert und Server-Testsuite und Compose-Ende-zu-Ende-Tests grün sind.

## 2. Wer den Server lokal startet, bekommt die Datenbank von selbst dazu

- [x] 2.1 Ein lokaler Start des Servers aus `server/` startet die PostgreSQL-Datenbank aus `server/compose.yaml` selbst und verbindet sich damit. Das ausgelieferte JAR enthält diese Entwicklungshilfe nicht (design.md, Entscheidungen 1 und 4). Prüfbar daran, dass der lokal gestartete Server ohne weitere Einrichtung einen Raum eröffnen lässt und das gebaute JAR keine Compose-Unterstützung enthält.
- [x] 2.2 Die README-Anleitung zum lokalen Starten und Prüfen des Servers nennt Docker als Voraussetzung für Start und Tests und beschreibt die automatisch gestartete Datenbank (design.md, Entscheidungen 4 und 7). Prüfbar daran, dass jemand allein nach dieser Anleitung den Server lokal startet und die Server-Tests ausführt.

## 3. Gastgeber sichern die Daten im laufenden Betrieb, und die PostgreSQL-Version bleibt überall gleich

- [x] 3.1 Die PostgreSQL-Version in `compose.yaml`, `server/compose.yaml` und der Test-Hilfe kann nicht auseinanderlaufen (design.md, Entscheidung 7). Prüfbar daran, dass ein Server-Test fehlschlägt, sobald eine der drei Stellen eine andere Version nennt.
- [x] 3.2 Das README beschreibt für den Betrieb die neue `.env`-Zeile `FRIENDSDUEL_DB_PASSWORD`, wo die Daten jetzt liegen, das Sichern im laufenden Betrieb, das Wiederherstellen, das Entfernen des alten Volumes und dass vorhandene Räume beim Umstieg nicht übernommen werden. Die H2-Angaben zur Datenablage und zur Sicherung bei angehaltenem Server entfallen (design.md, Migration Plan). Prüfbar daran, dass eine nach der Anleitung angelegte Sicherung eines laufenden Stapels sich nach dem Anlegen eines weiteren Raums wieder einspielen lässt und danach genau den gesicherten Stand zeigt.

## Workflow follow-up

- Die Änderung nach bestandener Prüfung archivieren.
