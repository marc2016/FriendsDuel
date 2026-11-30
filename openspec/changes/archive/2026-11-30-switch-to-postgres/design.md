# Design

## Context

Siehe proposal.md – Why. Ausgangslage im Code:

- Der Server speichert über zwei schmale Schnittstellen: `RoomStore` (Raum als Ganzes speichern, löschen, alle lesen, `holds`) und `SeatKeyStore` (Sitzplatz-Schlüssel speichern, löschen, je Raum löschen, alle lesen). Der Rest des Servers kennt nur diese Schnittstellen.
- Die beiden Umsetzungen `H2RoomStore` und `H2SeatKeyStore` in `de.friendsduel.storage` nutzen `JdbcClient`. Sie legen ihre Tabellen im Konstruktor per `CREATE TABLE IF NOT EXISTS` an und schreiben mit dem H2-eigenen `MERGE … KEY`. Ein Raum ist ein JSON-Dokument (`RoomJson`) in einer `CLOB`-Spalte. Räume, deren Rundentyp gerade nicht angeboten wird, werden beim Lesen übersprungen, bleiben aber gespeichert.
- `RoomRegistry` speichert nach jeder Änderung innerhalb der Abarbeitung des Raums (`inTurnOf` in `RoomSocketHandler`) und beim Herunterfahren noch einmal alle Räume. Beim Start liest `RoomRegistry` alle Räume und `Participants` alle Sitzplatz-Schlüssel. Ein Fehler beim Speichern läuft heute als Ausnahme durch diese Abarbeitung.
- Tests: Jeder `@SpringBootTest`-Kontext bekommt heute über `src/test/resources/application.properties` eine eigene H2-Datenbank im Speicher (`jdbc:h2:mem:${random.uuid}`). `RestartAcceptanceTest` startet zweimal einen Server auf derselben H2-Datei in einem `@TempDir`. Die Speichertests bauen sich eine eigene H2-Datenbank im Speicher.
- Betrieb: `compose.yaml` hat die Dienste `server` und `web`, Netze `internal` (intern) und `public` sowie das Volume `data` für `/data` des Servers. Das Server-Abbild legt `/data` für den Benutzer 10001 an. Die Compose-Ende-zu-Ende-Tests (`web/e2e-compose`) starten den Stapel unter dem Projektnamen `friendsduel-e2e` und starten unter anderem den Server-Container neu.
- Spring Boot 4.2, Java 21, Docker ist in der Entwicklungsumgebung vorhanden.

## Goals / Non-Goals

**Goals:**

- Die Schnittstellen `RoomStore` und `SeatKeyStore` bleiben unverändert. Nur ihre Umsetzungen und die Konfiguration wechseln.
- Jeder Test und jeder lokale Start läuft gegen PostgreSQL derselben Hauptversion wie im Betrieb. Es gibt keine zweite Datenbankart nur für Tests.
- Tests bleiben voneinander isoliert wie heute: Jeder Spring-Kontext sieht eine leere Datenbank.
- Der Server-Container wird zustandslos. Alle Daten liegen im Datenbank-Container.

**Non-Goals:**

- Kein Verbindungspool-Tuning, keine Lese-Replikate, keine eigene Wiederholungslogik beim Speichern.
- Keine Änderungen an `RoomJson`, am gespeicherten Raumformat oder an `RoomRegistry`.
- Keine Werkzeuge zum Ansehen oder Bearbeiten der Daten über das hinaus, was PostgreSQL selbst mitbringt.

## Decisions

### 1. Bibliotheken

| Zweck | Bibliothek | Begründung |
|---|---|---|
| Treiber | `org.postgresql:postgresql` (Version aus Spring Boot) | Offizieller JDBC-Treiber, von Spring Boot verwaltet |
| Schema | `spring-boot-starter-flyway` + `org.flywaydb:flyway-database-postgresql` | Flyway ist in Spring Boot fest eingebunden und läuft vor den Stores. Reine SQL-Migrationen passen zum vorhandenen `JdbcClient`-Stil. |
| Tests | `org.testcontainers:testcontainers-postgresql` (Version aus Spring Boot), nur im Testbaum | Echte PostgreSQL-Instanz derselben Version in Docker, also dieselbe Datenbank wie im Betrieb. |
| Lokale Entwicklung | `spring-boot-docker-compose` (optional, nur Entwicklung) | Startet beim lokalen Start die Datenbank selbst und verbindet den Server damit. Das Spring-Boot-Maven-Plugin lässt diese Abhängigkeit aus dem ausgelieferten JAR heraus. |

H2 (`com.h2database:h2`) fällt ganz weg.

### 2. Datenbankschema per Flyway

Eine erste Migration `V1__rooms_and_seat_keys.sql` unter `server/src/main/resources/db/migration` legt beide Tabellen an:

| Tabelle | Spalten | Schlüssel |
|---|---|---|
| `rooms` | `code varchar(16)`, `saved jsonb not null` | `code` |
| `seat_keys` | `session_key varchar(64)`, `room_code varchar(16) not null`, `nickname varchar(64) not null`, `of_removed_player boolean not null` | `session_key` |

- Die Spaltenbreiten bleiben wie heute.
- Es gibt keinen Fremdschlüssel von `seat_keys` auf `rooms`, wie bisher. Die Reihenfolge der Speicheraufrufe zwischen beiden Stores ist nicht abgestimmt, und `deleteKeysOfRoom` räumt bereits auf.
- `saved` ist `jsonb`. Damit kann man den Inhalt mit SQL ansehen, etwa `saved->'match'`, und PostgreSQL weist kaputtes JSON schon beim Schreiben ab. `jsonb` ordnet Schlüssel neu und speichert Leerraum nicht. Das stört nicht, weil `RoomJson` nach Namen liest.
- Die Stores legen keine Tabellen mehr selbst an. Spätere Rundentypen bringen ihre eigenen Migrationen `V2…`, `V3…` mit.

### 3. Stores

`PostgresRoomStore` und `PostgresSeatKeyStore` ersetzen die H2-Klassen im selben Paket `de.friendsduel.storage`, mit derselben Sichtbarkeit und denselben Konstruktor-Abhängigkeiten, nur ohne `CREATE TABLE`.

- Speichern ist ein Upsert: `INSERT … ON CONFLICT (code) DO UPDATE SET saved = excluded.saved`, für Schlüssel entsprechend auf `session_key`.
- Beim Schreiben wird der JSON-Text mit `CAST(? AS jsonb)` umgewandelt, beim Lesen kommt er über `saved::text` als Text zurück. `RoomJson` und das Überspringen nicht lesbarer Räume bleiben unverändert.
- `holds` fragt `SELECT EXISTS(…)`.

### 4. Konfiguration

- **Haupt-`application.properties`:** Die Zeilen `friendsduel.data-directory` und die H2-URL entfallen. Es gibt keine eingebaute Standard-URL. Der Server bekommt die Verbindung aus der Umgebung (Betrieb), aus Docker Compose (lokale Entwicklung) oder aus Testcontainers (Tests). Ohne eine davon bricht der Start mit Springs Meldung zur fehlenden Datenquelle ab.
- **Betrieb:** In `compose.yaml` setzt der Server die Standardvariablen `SPRING_DATASOURCE_URL=jdbc:postgresql://db:5432/friendsduel`, `SPRING_DATASOURCE_USERNAME=friendsduel` und `SPRING_DATASOURCE_PASSWORD=${FRIENDSDUEL_DB_PASSWORD:?…}`. Wer eine andere Datenbank nutzen will, überschreibt diese Variablen. Das wird aber nicht eigens unterstützt (siehe proposal.md).
- **Lokale Entwicklung:** Eine eigene kleine `server/compose.yaml` enthält nur die Datenbank, mit demselben Abbild und einem zufälligen Port nur auf `127.0.0.1`. `spring-boot-docker-compose` findet sie, weil der Server lokal aus `server/` gestartet wird, startet sie und setzt die Verbindung. So startet lokal nur die Datenbank, während der Server aus der IDE oder per `./mvnw spring-boot:run` läuft. In Tests ist die Compose-Unterstützung von Spring Boot standardmäßig aus.

### 5. Compose-Dienst `db`

| Punkt | Festlegung |
|---|---|
| Abbild | offizielles `postgres`, auf eine genaue 17er-Patch-Version gepinnt (Debian-Variante), wie die übrigen Abbilder genau gepinnt sind |
| Netz | nur `internal`, kein veröffentlichter Port |
| Daten | neues Volume `db` auf `/var/lib/postgresql/data` |
| Zugang | `POSTGRES_DB=friendsduel`, `POSTGRES_USER=friendsduel`, `POSTGRES_PASSWORD=${FRIENDSDUEL_DB_PASSWORD:?…}` |
| Bereitschaft | Healthcheck `pg_isready -h 127.0.0.1 -U friendsduel -d friendsduel`, also über TCP. Über den Unix-Socket meldet `pg_isready` schon den vorläufigen Init-Server eines neuen Volumes als bereit, der noch nicht auf TCP lauscht. Dann würde der Server zu früh starten. |
| Start des Servers | `server.depends_on.db.condition: service_healthy` |
| Neustart | `restart: unless-stopped` |

- Ohne gesetztes `FRIENDSDUEL_DB_PASSWORD` bricht `docker compose up` mit einer klaren Meldung ab. Es gibt bewusst keinen Standardwert, damit keine Installation mit einem bekannten Passwort läuft.
- Der Dienst `server` verliert das Volume `data`, und das Server-Abbild verliert `FRIENDSDUEL_DATA_DIRECTORY`, `mkdir /data` und `VOLUME /data`. Der Benutzer 10001 bleibt.
- Das alte Volume `friendsduel_data` wird nicht mehr eingebunden, aber auch nicht automatisch gelöscht. Das README sagt, wie man es entfernt.

### 6. Datenfluss und Fehlerverhalten

- Der Datenfluss ist unverändert: `RoomRegistry` speichert nach jeder Änderung synchron innerhalb der Abarbeitung des Raums und speichert beim Herunterfahren noch einmal alles. Beim Start lesen `RoomRegistry` und `Participants` je einmal alle Räume bzw. Schlüssel.
- Wegen `depends_on` hält Compose beim Herunterfahren zuerst `server` und dann `db` an. Das letzte Speichern in `RoomRegistry.close()` erreicht die Datenbank also noch.
- Der Zugriff geht jetzt übers Netz. Ein Speichern dauert damit eher Millisekunden statt Mikrosekunden. Bei einem Raum mit wenigen Spielern und Änderungen im Sekundentakt reicht das.
- **Datenbank beim Start nicht erreichbar:** Flyway und der erste Zugriff schlagen fehl, und der Server startet nicht. In Compose verhindert `depends_on … service_healthy` das im Normalfall, und `restart: unless-stopped` versucht es danach erneut.
- **Datenbank im laufenden Betrieb weg:** Ein Speichern wirft wie bisher eine Ausnahme durch die Abarbeitung des Raums, und die Änderung bleibt nur im Speicher. Der Verbindungspool (HikariCP) baut die Verbindung wieder auf, sobald die Datenbank zurück ist, und das nächste Speichern sichert den ganzen Raum wieder. Es gibt keine eigene Wiederholungslogik, weil jedes Speichern den vollständigen Raum schreibt.

### 7. Tests

| Ebene | Datenbank | Isolation |
|---|---|---|
| Store-Tests (`PostgresRoomStoreTest`, `PostgresSeatKeyStoreTest`, ersetzen die H2-Tests) | gemeinsamer PostgreSQL-Container | je Test eine frisch angelegte Datenbank mit ausgeführten Flyway-Migrationen |
| `@SpringBootTest`-Abnahmetests | derselbe gemeinsame Container | je Spring-Kontext eine frisch angelegte Datenbank, wie heute je Kontext eine eigene H2-Datenbank |
| `RestartAcceptanceTest` | derselbe gemeinsame Container | eine eigene Datenbank für beide Server-Starts des Tests |
| Compose-Ende-zu-Ende (`web/e2e-compose`) | echter `db`-Dienst | eigener Compose-Projektname wie bisher |

- Eine Test-Hilfe im Testbaum startet den PostgreSQL-Container einmal je Testlauf (statisch) und legt auf Anfrage eine neue, leere Datenbank mit zufälligem Namen an. Sie gibt URL, Benutzer und Passwort heraus.
- Die genaue Abbild-Version steht an drei Stellen: `compose.yaml`, `server/compose.yaml` und die Test-Hilfe. Ein kleiner Test liest beide Compose-Dateien und prüft, dass sie dieselbe Version nennen wie die Test-Hilfe. So fällt ein Auseinanderlaufen beim nächsten Patch-Update auf.
- Ein `ApplicationContextInitializer`, eingetragen über `META-INF/spring.factories` im Testbaum, setzt für jeden Spring-Kontext ohne ausdrücklich gesetzte `spring.datasource.url` eine solche neue Datenbank, mit URL, Benutzer und Passwort. So brauchen die rund zwanzig Abnahmetests keine Änderung.
- `RestartAcceptanceTest` legt sich selbst eine Datenbank an und gibt ihre URL beiden Starts mit, statt des H2-Dateipfads.
- `src/test/resources/application.properties` verliert die H2-URL.
- Die Compose-Ende-zu-Ende-Hilfe `stack.ts` setzt zusätzlich `FRIENDSDUEL_DB_PASSWORD`. Der vorhandene Test „Raum übersteht Neustart des Server-Containers“ prüft damit jetzt die Speicherung in PostgreSQL.
- Docker ist damit Voraussetzung für `./mvnw test`. In dieser Entwicklungsumgebung ist Docker vorhanden.

## Risks / Trade-offs

- [Server-Tests brauchen Docker und werden langsamer, weil der Container einmal je Lauf startet, etwa 2–5 s] → Es gibt einen einzigen gemeinsamen Container je Lauf. Pro Kontext oder Test wird nur eine Datenbank angelegt, was Millisekunden dauert.
- [Vorhandene Räume gehen beim Umstieg verloren] → Das ist so gewollt (proposal.md). Das README weist darauf hin. Räume leben ohne Spieler ohnehin höchstens 24 Stunden.
- [Ohne `FRIENDSDUEL_DB_PASSWORD` startet `docker compose up` nicht mehr, wo es vorher ohne `.env` lief] → Die Meldung von `:?` nennt die Variable, und das README zeigt die `.env`-Zeile.
- [Ein späterer Wechsel der PostgreSQL-Hauptversion braucht ein Dump/Restore, weil das Datenformat zwischen Hauptversionen nicht kompatibel ist] → Die Version ist genau gepinnt, und das README beschreibt die Sicherung per `pg_dump`. Ein Hauptversionswechsel ist eine eigene spätere Änderung.
- [Der Ausfall der Datenbank im laufenden Betrieb lässt Änderungen nur im Speicher] → Das ist dasselbe Verhalten wie bei einem Fehler heute. Das nächste Speichern holt den ganzen Raum nach.
- [Die Compose-Unterstützung für die lokale Entwicklung könnte versehentlich im JAR landen] → Die Abhängigkeit ist `optional`, und das Spring-Boot-Maven-Plugin schließt sie standardmäßig aus. Ein Start ohne Datenquelle bricht zudem sichtbar ab.

## Migration Plan

1. Der Gastgeber trägt `FRIENDSDUEL_DB_PASSWORD=<geheim>` in `.env` neben `compose.yaml` ein.
2. `docker compose up --build -d`. Der Dienst `db` startet und wird gesund. Danach startet der Server, und Flyway legt das Schema an. Das Spiel beginnt ohne Räume.
3. Optional entfernt er das alte Volume mit `docker volume rm friendsduel_data`.

**Sicherung:** im laufenden Betrieb mit `docker compose exec -T db pg_dump --clean --if-exists -U friendsduel friendsduel > friendsduel.sql`. Durch `--clean --if-exists` löscht die Sicherung beim Einspielen zuerst die vorhandenen Tabellen, samt Flyway-Verlauf.

**Wiederherstellung:** Server anhalten (`docker compose stop server`), `docker compose exec -T db psql -U friendsduel -d friendsduel < friendsduel.sql` einspielen, Server starten (`docker compose start server`).

**Rückweg:** Die Vorversion des Repositories auschecken und `docker compose up --build -d` ausführen. Das alte Volume `friendsduel_data` liegt, sofern nicht entfernt, unverändert vor. Räume, die in der Zwischenzeit in PostgreSQL entstanden sind, gehen dabei verloren.
