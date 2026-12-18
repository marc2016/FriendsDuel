# Design

## Context

Siehe proposal.md – Why und die Spec `test-setup` für das verlangte Verhalten. Ausgangslage im Code:

- `web/playwright.config.ts` startet für `npm run e2e` fünf Dienste: die TMDB-Nachbildung, den ersten Spring-Server (Port 8080) mit Testrunde und Admin-Geheimnis, die Oberfläche (5173), den zweiten Spring-Server für die Filmplakate (8082) und dessen Oberfläche (5174).
- Der erste Server bekommt keine Angabe zur Datenbank. Er läuft in `server/` und nutzt deshalb Spring Boots Docker-Compose-Unterstützung (`spring-boot-docker-compose` in `server/pom.xml`) mit der Standarddatei `server/compose.yaml`, Compose-Projekt `friendsduel-dev`. Das ist genau die Datenbank von `./mvnw spring-boot:run` (`friendsduel-dev-db-1`, README „Lokal starten“). Ursache des Fehlers ist also nur diese fehlende Angabe.
- Der zweite Server setzt `SPRING_DOCKER_COMPOSE_ENABLED=true` und `SPRING_DOCKER_COMPOSE_FILE` auf `web/e2e/compose.poster-db.yaml` (Projekt `friendsduel-e2e-poster`). Die Verbindungsdaten aus Compose haben Vorrang vor einer von außen vorgegebenen Datenbank; darauf verlässt sich der Kommentar in `playwright.config.ts` schon heute.
- Spring Boot steuert die Compose-Dienste mit `lifecycle-management=start-and-stop` und hält sie beim Beenden mit `docker compose stop` an, entfernt sie also nicht. Der Postgres-Container behält seine Daten im Volume des Abbilds. Auch die Plakat-Datenbank behält deshalb von Lauf zu Lauf, was die Tests dort gespeichert haben; „Wegwerf“ ist sie bisher nur dem Namen nach.
- Die Tests erzeugen ihre Namen eindeutig (`uniqueUsername()` in `web/e2e/lobby.ts`) und hängen nicht von Daten früherer Läufe ab. Flyway legt Schema und Startbestand (Fragenkatalog) bei jedem Start einer leeren Datenbank an.
- Die Compose-Tests (`npm run e2e:compose`, Projekt `friendsduel-e2e`) bauen ihren eigenen Stapel und entfernen ihn samt Volume; sie sind nicht betroffen. Der Projektname `friendsduel-e2e` ist dort vergeben.
- In der CI (`.github/workflows/build.yml`, Schritt „Browser tests“) läuft `npm run e2e` auf einem frischen Runner; dort fällt der Fehler nicht auf, die Änderung gilt aber ebenso.

## Goals / Non-Goals

**Goals:**

- Kein Server, den `npm run e2e` startet, verbindet sich mit der Entwicklungsdatenbank, auch nicht, wenn von außen eine Datenbank vorgegeben ist.
- Beide Paare haben je eine eigene Datenbank, die zu Beginn jedes Laufs leer ist und nach dem Lauf keine Daten zurücklässt.
- Keine Änderung an Server-Code, Tests oder Entwicklungsablauf; nur Testkonfiguration und README.

**Non-Goals:**

- Kein Aufräumen bestehender Testdaten in der Entwicklungsdatenbank.
- Keine eigene Datenbank je Test oder je Worker; die Tests teilen sich je Paar eine Datenbank wie heute.
- Keine Änderung an `npm run e2e:compose` und an den Server-Tests.

## Decisions

### 1. Eigene Compose-Datei für den ersten Server

Der erste Server bekommt dieselben Angaben wie der Plakat-Server: `SPRING_DOCKER_COMPOSE_ENABLED=true` und `SPRING_DOCKER_COMPOSE_FILE` auf eine neue Datei `web/e2e/compose.db.yaml` mit Compose-Projekt `friendsduel-e2e-db`. Der Pfad wird wie bei `POSTER_DATABASE` aus `import.meta.url` gebildet, damit er unabhängig vom Arbeitsverzeichnis stimmt.

| Server | Port | Compose-Datei | Projekt |
|---|---|---|---|
| `./mvnw spring-boot:run` (Entwicklung) | 8080 | `server/compose.yaml` | `friendsduel-dev` (unverändert) |
| erster e2e-Server | 8080 | `web/e2e/compose.db.yaml` (neu) | `friendsduel-e2e-db` |
| Plakat-Server | 8082 | `web/e2e/compose.poster-db.yaml` | `friendsduel-e2e-poster` |
| Compose-Tests | 8090 | `compose.yaml` + `compose.build.yaml` | `friendsduel-e2e` (unverändert) |

Begründung: Dasselbe Muster wie beim Plakat-Paar, ohne neue Technik, und es gilt auch bei einer von außen vorgegebenen Datenbank. Eine Datenbank für beide Paare zusammen kommt nicht in Frage, weil das Plakat-Paar Einstellungen (TMDB-Schlüssel) speichert, die das erste Paar nicht sehen soll. Testcontainers wie in den Server-Tests würde einen eigenen Startweg für den Server brauchen; Compose ist schon da.

### 2. Datenverzeichnis als `tmpfs`: leer bei jedem Start

Beide e2e-Compose-Dateien legen das Datenverzeichnis von Postgres (`/var/lib/postgresql/data`) als `tmpfs` an. Die Daten liegen damit nur im Speicher des laufenden Containers:

| Ereignis | Ergebnis |
|---|---|
| Lauf startet, Container fehlt | Compose legt ihn an, Postgres initialisiert eine leere Datenbank, Flyway legt Schema und Startbestand an. |
| Lauf endet, Spring hält den Container an | Der Inhalt des `tmpfs` ist weg; zurück bleibt ein angehaltener Container ohne Daten und ohne Volume. |
| Lauf startet, angehaltener Container vorhanden | Compose startet ihn wieder, das `tmpfs` ist leer, Postgres initialisiert neu. |
| Lauf abgebrochen (Strg+C, Absturz), Container läuft weiter | Spring Boot überspringt den Start, wenn die Dienste schon laufen, und der nächste Lauf fände die alten Daten; deshalb das Entfernen vor dem Start (unten). |

Für den letzten Fall entfernt der Befehl jedes e2e-Servers in `playwright.config.ts` vor dem Start von Maven den Container seines Projekts (`docker compose -f <datei> down`). Erst danach startet Spring Boot die Datenbank neu. Damit beginnt jeder Lauf sicher leer, gleich was vorher geschah, ohne sich darauf zu verlassen, wie Spring Boot mit schon laufenden Diensten umgeht. Beim Beenden bleibt der Standard `stop`; übrig bleibt höchstens ein angehaltener, leerer Container, nie ein Volume.

Begründung: `tmpfs` hat keine Rückstände auf der Platte, ist schneller als ein Volume und braucht keinen Aufräumschritt, der bei einem Abbruch ausfallen könnte. Ein benanntes oder anonymes Volume mit `down --volumes` beim Beenden räumt nach einem Abbruch nicht auf und hinterließe bei `down` ohne `--volumes` verwaiste anonyme Volumes.

### 3. Schutz vor der Entwicklungsdatenbank

Damit ein späterer Umbau der Konfiguration den Fehler nicht zurückbringt, prüft ein kleiner Test der Konfiguration (Vitest, ohne Browser und ohne Docker), dass jeder Spring-Server in `playwright.config.ts` Docker Compose einschaltet, `SPRING_DOCKER_COMPOSE_FILE` auf eine Datei unter `web/e2e/` setzt vor dem Start den Container seines Projekts entfernt, dass jede dieser Dateien einen Projektnamen mit `friendsduel-e2e-` und ein `tmpfs` für das Datenverzeichnis hat und dass keine Datei auf `server/compose.yaml` zeigt.

Begründung: Der Fehler entstand durch eine fehlende Angabe, nicht durch falsches Verhalten des Servers; ein Test der Konfiguration fängt genau das, schnell und ohne Docker. Ein Browser-Test, der zu Beginn eine leere Bestenliste erwartet, wäre bei `fullyParallel` unzuverlässig, weil andere Tests gleichzeitig Konten anlegen.

### 4. Tests

| Ebene | Gegenstand | Infrastruktur |
|---|---|---|
| Konfiguration | Entscheidung 3 | Vitest-Test, der `playwright.config.ts` lädt und die beiden YAML-Dateien liest |
| Browser | Die bestehenden Browser-Tests laufen gegen die leeren Datenbanken grün, lokal und in der CI | Playwright wie bisher |
| Von Hand | Ein Lauf von `npm run e2e` lässt die Zahl der Konten und Räume in `friendsduel-dev-db-1` unverändert; ein Konto aus einem Lauf ist im nächsten nicht mehr da; `docker volume ls` zeigt danach kein neues Volume | Docker und `psql`, Ergebnis im PR festgehalten |

### 5. README

Die Zeile zu `npm run e2e` nennt beide Testdatenbanken mit ihren Compose-Projekten und dass sie zu Beginn jedes Laufs leer sind und keine Daten behalten. „Lokal starten“ ergänzt einen Satz: Wer Testdaten früherer Läufe in der Entwicklungsdatenbank hat, leert sie mit `docker compose down --volumes` in `server/` (der Weg steht dort schon).

## Risks / Trade-offs

- [`tmpfs` belegt Arbeitsspeicher] → Die Testdatenbanken bleiben klein (Konten, Räume, Startbestand des Fragenkatalogs, wenige MB); auf dem CI-Runner und lokal unkritisch.
- [Das Entfernen vor dem Start verlängert den Start] → Ein neuer Postgres-Container mit leerem `tmpfs` startet in wenigen Sekunden; die Server-Zeitlimits von 120 s reichen weiter.
- [Zwei Läufe von `npm run e2e` gleichzeitig] → Schon heute ausgeschlossen, weil beide dieselben festen Ports brauchen; das Entfernen trifft deshalb nie die Datenbank eines laufenden Laufs.
- [Ein Test hing still von Daten eines früheren Laufs ab] → Die Tests erzeugen eindeutige Namen und sind nicht darauf angewiesen; ein solcher Test fiele beim ersten Lauf mit leerer Datenbank auf und wird dann repariert.
- [Ein Entwickler setzt `SPRING_DOCKER_COMPOSE_*` von außen] → Die Werte in `playwright.config.ts` stehen im `env` des Dienstes und haben Vorrang vor der Umgebung des Aufrufers.
- [Übrig gebliebene angehaltene Container `friendsduel-e2e-db-db-1` und `friendsduel-e2e-poster-db-1`] → Sie enthalten keine Daten und werden beim nächsten Lauf neu erzeugt; wer sie loswerden will, entfernt sie mit `docker compose -p <projekt> down`.
