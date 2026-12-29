# FriendsDuel betreiben

Wie man FriendsDuel auf einem eigenen Rechner oder Server dauerhaft betreibt. Für den Einstieg reicht der [Schnellstart im README](../README.md#selbst-betreiben); hier stehen alle Einzelheiten. Wie man es zum Entwickeln startet, steht in [Entwicklung](entwicklung.md).

## Betrieb per Compose

FriendsDuel läuft in drei Containern: `web` liefert die Oberfläche aus und reicht die Spielverbindungen unter `/ws` die Plakatbilder unter `/poster-images/` und die Bilder des Bildzooms unter `/picture-images/` an `server` weiter, und `server` speichert Räume und Plätze in der PostgreSQL-Datenbank im Container `db`. Nur `web` ist von außen erreichbar; `db` hängt allein in einem internen Netz, `server` zusätzlich in einem ausgehenden Netz für TMDB und Wikimedia Commons (siehe [Rundentyp „Filmplakate“](#rundentyp-filmplakate) und [Rundentyp „Bildzoom“](#rundentyp-bildzoom)), und die Daten der Datenbank liegen auf einem Volume.

Voraussetzung ist Docker mit dem Compose-Plugin (`docker compose version`). Java und Node braucht es dafür nicht: Die Abbilder von `server` und `web` baut GitHub und legt sie in der GitHub-Registry ab (siehe [Abbilder aus GitHub](#abbilder-aus-github)); Compose lädt sie von dort, für `amd64` und `arm64`, also auch für einen Raspberry Pi. Wer stattdessen selbst bauen will, siehe [Abbilder selbst bauen](#abbilder-selbst-bauen).

1. Im Wurzelverzeichnis des Repositories eine Datei `.env` mit den Einstellungen anlegen (siehe [Einstellungen im Compose-Betrieb](#einstellungen-im-compose-betrieb)). Am einfachsten aus der Vorlage `cp .env.example .env` und dann die Geheimnisse ersetzen. Das Wichtigste sieht so aus:

   ```
   FRIENDSDUEL_DB_PASSWORD=ein-anderes-langes-geheimnis
   FRIENDSDUEL_SITE_ADMIN_SECRET=ein-langes-geheimnis
   FRIENDSDUEL_TEST_ROUND_ENABLED=true
   FRIENDSDUEL_PORT=8000
   ```

   Compose liest `.env` von selbst. Die Datei enthält Geheimnisse und gehört nicht ins Repository. Ohne `FRIENDSDUEL_DB_PASSWORD` bricht `docker compose up` mit einer Meldung ab, die die Variable nennt.

2. Abbilder laden und starten:

   ```
   docker compose pull
   docker compose up --detach --wait
   ```

   `--wait` kehrt zurück, sobald alle drei Container bereit sind. Der Server startet erst, wenn die Datenbank bereit ist, und legt beim ersten Start ihre Tabellen an.

3. <http://localhost:8000> öffnen (bzw. die Adresse des Rechners mit dem gewählten Port). Alle Handys und Bildschirme nutzen diese eine Adresse. Den Abend spielt man wie unter [Lokal starten](entwicklung.md#lokal-starten) beschrieben; ohne eingeschaltete Testrunde steht das Umfragebrett zur Auswahl, mit TMDB-Schlüssel auch „Filmplakate“.

Weitere Befehle, ebenfalls im Wurzelverzeichnis:

| Befehl                                                               | Wirkung                                                                                                                                                                                                                                                          |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `docker compose ps`                                                  | Zeigt, ob alle drei Container laufen und bereit sind                                                                                                                                                                                                             |
| `docker compose logs -f server`                                      | Zeigt die Ausgaben des Servers (`web` für die Oberfläche)                                                                                                                                                                                                        |
| `docker compose pull` und danach `docker compose up --detach --wait` | Holt die neuesten Abbilder der eingestellten Version und tauscht die Container aus, deren Abbild sich geändert hat. Räume, Plätze und Punktestände bleiben; ein laufender Abend ist danach angehalten, behält seine Restzeit, und der Raum-Admin setzt ihn fort. |
| `docker compose up --detach --wait --no-deps web`                    | Startet nur die Oberfläche neu. Laufende Spiele bleiben bestehen; die Handys verbinden sich von selbst wieder. Weil dabei kurz alle Verbindungen abreißen, hält ein laufender Abend an, und der Raum-Admin setzt ihn fort.                                       |
| `docker compose up --detach --wait --no-deps server`                 | Startet nur den Server neu. Räume, Plätze und Punktestände bleiben; ein laufender Abend ist danach angehalten, behält seine Restzeit, und der Raum-Admin setzt ihn fort.                                                                                         |
| `docker compose down`                                                | Hält alle Container an und entfernt sie. Die Daten bleiben im Volume erhalten.                                                                                                                                                                                   |
| `docker compose down --volumes`                                      | Wie oben, löscht aber auch alle Räume unwiderruflich                                                                                                                                                                                                             |

Nach einer Änderung an `.env` übernimmt `docker compose up --detach --wait` die neuen Werte.

### Abbilder aus GitHub

Der Workflow `.github/workflows/build.yml` prüft jeden Pull Request und jeden Push auf `main` mit allen Tests: Server-Tests, Prüfungen der Oberfläche und Browser-Tests laufen als drei Jobs nebeneinander, danach die Compose-Tests gegen die drei Container. Danach baut er die Abbilder für `linux/amd64` und `linux/arm64` und legt sie in der GitHub-Registry ab:

| Abbild                                | Tags                                                                                                |
| ------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `ghcr.io/marc2016/friendsduel-server` | `latest` und `sha-<commit>` bei jedem Push auf `main`; `1.2.0` und `1.2` bei einem Git-Tag `v1.2.0` |
| `ghcr.io/marc2016/friendsduel-web`    | ebenso                                                                                              |

Bei Pull Requests werden die Abbilder nur zur Probe gebaut (für `amd64`) und nicht abgelegt. Eine neue Version entsteht mit einem Git-Tag, etwa `git tag v1.2.0 && git push origin v1.2.0`.

Lädt `docker compose pull` die Abbilder nicht (`denied` oder `unauthorized`), sind die Pakete in der Registry noch privat. Entweder in den Paket-Einstellungen auf GitHub die Sichtbarkeit auf „Public“ stellen oder sich vorher mit einem Token mit dem Recht `read:packages` anmelden: `docker login ghcr.io -u <github-name>`.

### Abbilder selbst bauen

Wer aus dem eigenen Arbeitsstand bauen will, nimmt `compose.build.yaml` dazu. Sie baut beide Abbilder aus diesem Repository und nennt sie `friendsduel-server:local` und `friendsduel-web:local`:

```
docker compose -f compose.yaml -f compose.build.yaml up --detach --build --wait
```

Der erste Bau lädt Maven- und npm-Pakete und Godot für den Look „3D-Show“ (etwa 76 MB von GitHub) und dauert einige Minuten. Alle übrigen Befehle dieses Abschnitts gelten dann ebenso, jeweils mit `-f compose.yaml -f compose.build.yaml`; bequemer ist `COMPOSE_FILE=compose.yaml:compose.build.yaml` in `.env`.

### Einstellungen im Compose-Betrieb

| Umgebungsvariable in `.env`              | Standard                  | Wirkung                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ---------------------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `FRIENDSDUEL_DB_PASSWORD`                | keiner, muss gesetzt sein | Passwort, mit dem sich `server` bei der Datenbank in `db` anmeldet. Die Datenbank übernimmt es nur, wenn ihr Volume neu angelegt wird; wer es danach in `.env` ändert, muss es auch in der Datenbank ändern, sonst startet der Server nicht. Für Sonderzeichen gilt dasselbe wie beim Geheimnis für den Admin-Bereich.                                                                                                                                                                                                         |
| `FRIENDSDUEL_SITE_ADMIN_SECRET`          | leer                      | Geheimnis für den Admin-Bereich unter `/admin`, siehe [Einstellungen des Betreibers](#einstellungen-des-betreibers). Es sollte mindestens 16 Zeichen lang sein, sonst warnt der Server beim Start. Ohne Geheimnis kann sich niemand anmelden. Umlaute und andere Zeichen außerhalb von ASCII sind erlaubt; `.env` muss dafür als UTF-8 gespeichert sein. Enthält das Geheimnis `$`, `#`, Leerzeichen oder Anführungszeichen, gehört es in einfache Anführungszeichen, etwa `FRIENDSDUEL_SITE_ADMIN_SECRET='Sesam öffne dich'`. |
| `FRIENDSDUEL_TEST_ROUND_ENABLED`         | `false`                   | Optionaler Startwert: `true` bietet die Testrunde in der Auswahl der Rundentypen an, solange der Hauptadmin sie im Admin-Bereich nie umgeschaltet hat. Danach gilt die dort gespeicherte Einstellung, siehe [Lokal starten](entwicklung.md#lokal-starten).                                                                                                                                                                                                                                                                     |
| `FRIENDSDUEL_INTRO_ENABLED`              | `true`                    | `false` schaltet den Einzug über den roten Teppich vor der ersten Runde ab; der Abend beginnt dann sofort mit Runde 1.                                                                                                                                                                                                                                                                                                                                                                                                         |
| `FRIENDSDUEL_SHOW_ADVANCE`               | `MANUAL`                  | Wie neue Räume die Show weiterführen: `MANUAL` wartet nach jeder Frage und nach der Begrüßung, bis der Raum-Admin „Weiter“ drückt, `AUTOMATIC` geht von selbst weiter. Der Raum-Admin kann es im Raum-Menü unter „Raum“ jederzeit umstellen.                                                                                                                                                                                                                                                                                   |
| `FRIENDSDUEL_THINKINGBOTS_DAILYREQUESTS` | `1000`                    | Höchstzahl der Anfragen der KI-Bots an das Sprachmodell pro Tag, siehe [KI-Bots](#ki-bots).                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `FRIENDSDUEL_SPEECH_URL`                 | leer                      | Basisadresse eines eigenen Servers, der gesprochene Antworten versteht, siehe [Antworten per Sprache](#antworten-per-sprache). Dazu gehören `FRIENDSDUEL_SPEECH_MODEL`, `FRIENDSDUEL_SPEECH_API_KEY` und `FRIENDSDUEL_SPEECH_DAILY_RECORDINGS`, siehe [Einstellungen des Betreibers](#einstellungen-des-betreibers).                                                                                                                                                                                                           |
| `FRIENDSDUEL_PORT`                       | `8000`                    | Port des Rechners, unter dem `web` erreichbar ist                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `FRIENDSDUEL_PROXIES_IN_FRONT`           | `0`                       | Zahl der weiteren Proxys vor `web`, etwa `1` bei einem Proxy für HTTPS, siehe [Sperre nach Fehlanmeldungen](#sperre-nach-fehlanmeldungen).                                                                                                                                                                                                                                                                                                                                                                                     |
| `FRIENDSDUEL_LIMITS_…`                   | siehe rechts              | Obergrenzen gegen Überlastung, siehe [Obergrenzen](#obergrenzen).                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `FRIENDSDUEL_VERSION`                    | `latest`                  | Welche Abbilder Compose aus der GitHub-Registry lädt: `latest` ist der neueste Stand von `main`, eine Versionsnummer wie `1.2.0` oder `1.2` hält den Betrieb auf einer Version fest.                                                                                                                                                                                                                                                                                                                                           |
| `FRIENDSDUEL_TMDB_API_KEY`               | leer                      | Optionaler Startwert für den API-Schlüssel von TMDB, siehe [Rundentyp „Filmplakate“](#rundentyp-filmplakate). Er gilt, solange der Hauptadmin im Admin-Bereich nie einen Schlüssel gespeichert oder entfernt hat; danach gilt der dort gespeicherte Stand. Leer oder nicht gesetzt gilt wie kein Schlüssel. Der Startwert wird nicht bei TMDB geprüft.                                                                                                                                                                         |

Ablageort der Daten: Räume, Plätze, der Fragenkatalog und der Katalog von „Wer bin ich?“ liegen in der Datenbank `friendsduel` im Container `db`, deren Dateien auf dem Docker-Volume `friendsduel_db`. Es übersteht Neustarts, Neubauten und `docker compose down`. Der Container `server` speichert selbst nichts.

Der Fragenkatalog besteht aus den Tabellen `categories` (Kategorien mit Anzeigenamen und Reihenfolge), `questions` (eine Zeile je Frage: Kategorie, ob sie eingeschaltet ist, und in `content` Fragetext und Antworten mit Punkten und Synonymen) und `question_usage` (wann jede Frage zuletzt gestellt wurde und wie oft). Beim ersten Start legt der Server ihn mit 571 Startfragen in 9 Kategorien an; spätere Starts und Updates setzen ihn nicht zurück. Bis es eine Pflege-Seite gibt, lassen sich Fragen nur direkt in der Datenbank ändern, zum Beispiel abschalten:

```
docker compose exec -T db psql -U friendsduel -d friendsduel -c "UPDATE questions SET enabled = false WHERE id = 'q0001'"
```

Eine Frage, die gegen die Regeln für Fragen verstößt oder deren `content` sich nicht lesen lässt, bleibt in der Datenbank, wird aber nicht verwendet; das Log des Servers (`docker compose logs server`) nennt sie mit Kennung und Grund.

Die Mehrheitsfragen für „Mehrheit gewinnt“ liegen ebenso in der Datenbank, in den Tabellen `majority_packs` (Pakete mit Anzeigenamen und Reihenfolge), `majority_questions` (eine Zeile je Frage: Paket, ob sie eingeschaltet ist, und in `content` Fragetext, Schwierigkeit und wahrscheinliche Antworten mit Anteil und Formen) und `majority_usage` (wann jede Frage zuletzt gestellt wurde und wie oft). Beim ersten Start legt der Server sie mit den 765 geprüften Fragen in 4 Paketen an; spätere Starts und Updates setzen sie nicht zurück. Abschalten geht wie beim Fragenkatalog, etwa mit `UPDATE majority_questions SET enabled = false WHERE id = 'maj-al-0001'`, und ungültige Fragen nennt ebenso das Log. Die Sicherung per `pg_dump` unten umfasst die Mehrheitsfragen samt ihrer Nutzung.

Die Schätzfragen für das „Schätzduell“ liegen in den Tabellen `estimation_packs` (Pakete mit Anzeigenamen und Reihenfolge), `estimation_questions` (eine Zeile je Frage: Paket, ob sie eingeschaltet ist, und in `content` Fragetext, richtige Zahl, Einheit, Quelle, Stand und Schwierigkeit) und `estimation_usage` (wann jede Frage zuletzt gestellt wurde und wie oft). Beim ersten Start legt der Server sie mit den 1.052 geprüften Fragen in 4 Paketen an; spätere Starts und Updates setzen sie nicht zurück. Abschalten geht wie beim Fragenkatalog, etwa mit `UPDATE estimation_questions SET enabled = false WHERE id = 'est-de-0001'`, und ungültige Fragen nennt das Log. Die Sicherung per `pg_dump` unten umfasst die Schätzfragen samt ihrer Nutzung.

Die Fragen der „Quiztorte“ liegen in den Tabellen `quiz_topics` (Themen mit Anzeigenamen und Reihenfolge), `quiz_questions` (eine Zeile je Frage: Thema, ob sie eingeschaltet ist, und in `content` Fragetext, richtige und drei falsche Antworten und Schwierigkeit) und `quiz_usage` (wann jede Frage zuletzt gestellt wurde und wie oft). Beim ersten Start legt der Server sie mit 1.092 Fragen in 17 Themen an; spätere Starts und Updates setzen sie nicht zurück. Abschalten geht wie beim Fragenkatalog oder im Admin-Bereich unter „Inhalte“, und ungültige Fragen nennt das Log. Die Sicherung per `pg_dump` unten umfasst auch sie.

Die Karten für den „Zeitstrahl“ liegen in den Tabellen `timeline_packs` (Pakete mit Anzeigenamen und Reihenfolge), `timeline_cards` (eine Zeile je Karte: Paket, ob sie eingeschaltet ist, und in `content` Titel, Ereignis, Jahr, Satz zur Auflösung, Quelle und Bild) und `timeline_usage` (wann jede Karte zuletzt gespielt wurde und wie oft). Beim ersten Start legt der Server sie mit 834 geprüften Karten in 8 Paketen an; spätere Starts und Updates setzen sie nicht zurück. Abschalten geht wie beim Fragenkatalog, etwa mit `UPDATE timeline_cards SET enabled = false WHERE id = 'zeit-mu-0001'`, und ungültige Karten nennt das Log. Die Sicherung per `pg_dump` unten umfasst auch sie.

Der Katalog von „Wer bin ich?“ besteht ebenso aus den Tabellen `whoami_packs` (Pakete mit Anzeigenamen und Reihenfolge), `whoami_terms` (eine Zeile je Begriff: Paket, ob er eingeschaltet ist, und in `content` Begriff, Kategorie, Schwierigkeit, gültige Formen und Eigenschaften) und `whoami_usage` (wann jeder Begriff zuletzt gespielt wurde und wie oft). Beim ersten Start legt der Server ihn mit 1.385 geprüften Begriffen in 5 Paketen an; spätere Starts und Updates setzen ihn nicht zurück. Begriffe lassen sich wie Fragen nur direkt in der Datenbank ändern, zum Beispiel abschalten:

```
docker compose exec -T db psql -U friendsduel -d friendsduel -c "UPDATE whoami_terms SET enabled = false WHERE id = 'wer-pr-0001'"
```

Ein Begriff, der gegen die Regeln für Begriffe verstößt oder dessen `content` sich nicht lesen lässt, bleibt in der Datenbank, wird aber nicht verwendet; das Log des Servers nennt ihn mit Kennung und Grund.

Die Wortpaare für „Undercover“ liegen ebenso in der Datenbank, in den Tabellen `undercover_packs` (Pakete mit Anzeigenamen und Reihenfolge), `undercover_pairs` (eine Zeile je Paar: Paket, ob es eingeschaltet ist, und in `content` Wort der Mehrheit, Wort des Spions und Schwierigkeit) und `undercover_usage` (wann jedes Paar zuletzt gespielt wurde und wie oft). Beim ersten Start legt der Server sie mit den 631 geprüften Paaren in 5 Paketen an; spätere Starts und Updates setzen sie nicht zurück. Abschalten geht wie beim Fragenkatalog, etwa mit `UPDATE undercover_pairs SET enabled = false WHERE id = 'uc-et-0001'`, und ungültige Paare nennt ebenso das Log. Die Sicherung per `pg_dump` unten umfasst die Wortpaare samt ihrer Nutzung.

Die Karten für „Tabu“ liegen ebenso in der Datenbank, in den Tabellen `taboo_packs` (Pakete mit Anzeigenamen und Reihenfolge), `taboo_cards` (eine Zeile je Karte: Paket, ob sie eingeschaltet ist, und in `content` Begriff, richtige Varianten, fünf verbotene Wörter mit ihren Wortformen, bei zusammengesetzten Begriffen in `termParts` die ebenfalls verbotenen Wortteile, die nicht auf der Karte stehen, und Schwierigkeit) und `taboo_usage` (wann jede Karte zuletzt gezogen wurde und wie oft). Beim ersten Start legt der Server sie mit 1.582 geprüften Karten in 5 Paketen an; spätere Starts und Updates setzen sie nicht zurück. Abschalten geht wie beim Fragenkatalog, etwa mit `UPDATE taboo_cards SET enabled = false WHERE id = 'tab-al-0001'`, und ungültige Karten nennt ebenso das Log. Die Sicherung per `pg_dump` unten umfasst die Karten samt ihrer Nutzung.

Die Kategorien von „Stadt, Land, Fluss“ liegen ebenso in der Datenbank, in den Tabellen `word_packs` (Pakete mit Anzeigenamen und Reihenfolge), `word_categories` (eine Zeile je Kategorie: Paket, Reihenfolge, ob sie eingeschaltet ist, und in `content` Name, Beschreibung und je Buchstabe die bekannten Antworten mit ihren gültigen Formen) und `word_category_usage` (wann jede Kategorie zuletzt gespielt wurde und wie oft). Beim ersten Start legt der Server sie mit 41 geprüften Kategorien und 10.514 Antworten in 4 Paketen an; spätere Starts und Updates setzen sie nicht zurück. Abschalten geht wie beim Fragenkatalog, etwa mit `UPDATE word_categories SET enabled = false WHERE id = 'slf-kl-stadt'`, und ungültige Kategorien nennt ebenso das Log. Die Sicherung per `pg_dump` unten umfasst die Kategorien samt ihrer Nutzung.

Der Bildkatalog für den „Bildzoom“ liegt ebenso in der Datenbank, in den Tabellen `picture_packs` (Pakete mit Anzeigenamen und Reihenfolge), `pictures` (eine Zeile je Bild: Paket, ob es eingeschaltet ist, und in `content` Lösung, richtige, zu allgemeine und verwechselte Antworten, Schwierigkeit, Commons-Datei, Urheber, Lizenz und Verweis auf den Lizenztext) und `picture_usage` (wann jedes Bild zuletzt gezeigt wurde und wie oft). Beim ersten Start legt der Server ihn mit 816 geprüften Bildern in 6 Paketen an; spätere Starts und Updates setzen ihn nicht zurück. Abschalten geht wie beim Fragenkatalog, etwa mit `UPDATE pictures SET enabled = false WHERE id = 'pic-ti-0001'`, und ungültige Bilder, etwa unter einer nicht erlaubten Lizenz, nennt das Log. Die Bilddateien selbst liegen nicht in der Datenbank. Die Sicherung per `pg_dump` unten umfasst den Bildkatalog samt seiner Nutzung.

Die Fragen des „Bluff-Quiz“ liegen ebenso in der Datenbank, in den Tabellen `bluff_packs` (Pakete mit Anzeigenamen und Reihenfolge), `bluff_questions` (eine Zeile je Frage: Paket, ob sie eingeschaltet ist, und in `content` Fragetext, richtige Antwort, gleichwertige Formen, Köder, Quelle und Schwierigkeit) und `bluff_usage` (wann jede Frage zuletzt gestellt wurde und wie oft). Beim ersten Start legt der Server sie mit den 659 geprüften Fragen in 4 Paketen an; spätere Starts und Updates setzen sie nicht zurück. Abschalten geht wie beim Fragenkatalog, etwa mit `UPDATE bluff_questions SET enabled = false WHERE id = 'bl-sp-0001'`, und ungültige Fragen nennt ebenso das Log. Die Sicherung per `pg_dump` unten umfasst die Bluff-Fragen samt ihrer Nutzung.

Die Begriffe für „Zeichnen & Raten“ liegen ebenso in der Datenbank, in den Tabellen `drawing_packs` (Pakete mit Anzeigenamen und Reihenfolge), `drawing_terms` (eine Zeile je Begriff: Paket, ob er eingeschaltet ist, Schwierigkeit und in `content` Begriff, Varianten, die als richtig gelten, und „knapp daneben“-Tipps) und `drawing_usage` (wann jeder Begriff zuletzt gezeichnet wurde und wie oft). Beim ersten Start legt der Server sie mit 923 geprüften Begriffen in 7 Paketen an; spätere Starts und Updates setzen sie nicht zurück. Abschalten geht wie beim Fragenkatalog, etwa mit `UPDATE drawing_terms SET enabled = false WHERE id = 'draw-ti-0001'`, und ungültige Begriffe nennt ebenso das Log. Die Sicherung per `pg_dump` unten umfasst die Zeichenbegriffe samt ihrer Nutzung.

Die Startsätze für die „Stille Post“ liegen ebenso in der Datenbank, in den Tabellen `whisper_packs` (Pakete mit Anzeigenamen und Reihenfolge), `whisper_sentences` (eine Zeile je Satz: Paket, ob er eingeschaltet ist, und der Satz) und `whisper_usage` (wann jeder Satz zuletzt zur Wahl stand und wie oft). Beim ersten Start legt der Server sie mit 582 geprüften Sätzen in 6 Paketen an; spätere Starts und Updates setzen sie nicht zurück. Abschalten geht wie beim Fragenkatalog, etwa mit `UPDATE whisper_sentences SET enabled = false WHERE id = 'whisper-ti-0001'`. Die Sicherung per `pg_dump` unten umfasst die Sätze samt ihrer Nutzung.

Die Skalen für „Gleiche Welle“ liegen ebenso in der Datenbank, in den Tabellen `wavelength_packs` (Pakete mit Anzeigenamen und Reihenfolge), `wavelength_scales` (eine Zeile je Skala: Paket, ob sie eingeschaltet ist, und in `content` die beiden Enden und fünf Beispielhinweise von links nach rechts, die Bots benutzen) und `wavelength_usage` (wann jede Skala zuletzt gespielt wurde und wie oft). Beim ersten Start legt der Server sie mit 413 geprüften Skalen in 5 Paketen an; spätere Starts und Updates setzen eigene Änderungen nicht zurück.

Die Orte für „Wo liegt das?“ liegen in den Tabellen `map_place_packs` (Pakete mit Anzeigenamen und Reihenfolge), `map_places` (eine Zeile je Ort: Paket, ob er eingeschaltet ist, und in `content` die Frage, der Name, das Bundesland, die Koordinaten und die Quelle) und `map_place_usage` (wann jeder Ort zuletzt gespielt wurde und wie oft). Beim ersten Start legt der Server sie mit 993 geprüften Orten in 6 Paketen an; spätere Starts und Updates setzen eigene Änderungen nicht zurück.

Die Umrisse für „Ländersache“ liegen ebenso in der Datenbank, in den Tabellen `outline_packs` (Pakete mit Anzeigenamen und Reihenfolge), `outline_entries` (eine Zeile je Umriss: Paket, ob er eingeschaltet ist, und in `content` Name, weitere Schreibweisen, Verwechslungen, Hauptstadt oder größter Ort und ein Satz) und `outline_usage` (wann jeder Umriss zuletzt gespielt wurde und wie oft). Beim ersten Start legt der Server sie mit 320 geprüften Umrissen in 9 Paketen an; spätere Starts und Updates setzen eigene Änderungen nicht zurück. Abschalten geht etwa mit `UPDATE outline_entries SET enabled = false WHERE id = 'IT'`. Die Karten und Flaggen selbst liegen im Server unter `countries`.

Eine Sicherung legt dieser Befehl im laufenden Betrieb als `friendsduel.sql` im aktuellen Verzeichnis an; der Server und laufende Spiele werden dabei nicht unterbrochen:

```
docker compose exec -T db pg_dump --clean --if-exists -U friendsduel friendsduel > friendsduel.sql
```

Zum Wiederherstellen den Server anhalten, die Sicherung einspielen und den Server wieder starten:

```
docker compose stop server
docker compose exec -T db psql -v ON_ERROR_STOP=1 -U friendsduel -d friendsduel < friendsduel.sql
docker compose start server
```

Die Sicherung umfasst auch den Fragenkatalog samt der Angaben, wann welche Frage gestellt wurde, den Katalog von „Wer bin ich?“ samt der Angaben, wann welcher Begriff gespielt wurde, die Lieder des Musikquiz (ohne Hörproben), und die Einstellungen des Admin-Bereichs, darunter einen dort gespeicherten TMDB-Schlüssel im Klartext; eine Sicherung gehört deshalb nicht in fremde Hände. Passwörter, Anmeldungen und die Schlüssel zu den Plätzen stehen darin nur als Hash. Beim Einspielen löscht die Sicherung zuerst die vorhandenen Tabellen. Danach gilt genau der gesicherte Stand; Räume, die erst nach der Sicherung entstanden sind, gibt es nicht mehr, und Änderungen am Fragenkatalog seit der Sicherung sind verloren. Der Server muss dabei angehalten sein, weil er seine Räume im Speicher hält und beim Herunterfahren noch einmal alle speichert.

Eine Sicherung von vor dem Update auf die Version mit Fragenkatalog löscht beim Einspielen nur die Tabellen, die sie selbst enthält. Die Tabellen des Fragenkatalogs bleiben dann zurück, während die Datenbank wieder als Stand ohne Fragenkatalog gilt, und der nächste Start des Servers scheitert beim Anlegen des Katalogs. Deshalb nach dem Einspielen einer solchen Sicherung und vor `docker compose start server` die Tabellen des Katalogs löschen; der Server legt ihn beim Start mit den Startfragen neu an:

```
docker compose exec -T db psql -v ON_ERROR_STOP=1 -U friendsduel -d friendsduel -c "DROP TABLE question_usage, questions, categories"
```

Für eine Sicherung von vor der Version mit „Wer bin ich?“ gilt dasselbe für dessen Katalog:

```
docker compose exec -T db psql -v ON_ERROR_STOP=1 -U friendsduel -d friendsduel -c "DROP TABLE whoami_usage, whoami_terms, whoami_packs"
```

Umstieg von einer Version, die die Daten im Volume `friendsduel_data` des Servers gespeichert hat: `FRIENDSDUEL_DB_PASSWORD` in `.env` eintragen und `docker compose pull` sowie `docker compose up --detach --wait` ausführen. Vorhandene Räume und Plätze werden dabei nicht übernommen, das Spiel beginnt ohne Räume. Das alte Volume wird nicht mehr eingebunden, bleibt aber liegen; wer nicht zur alten Version zurückkehren will, entfernt es mit:

```
docker volume rm friendsduel_data
```

### Betrieb mit HTTPS

FriendsDuel selbst spricht nur HTTP. Im eigenen WLAN genügt das. Sobald der Server aus dem Internet erreichbar ist, gehört HTTPS davor, sonst gehen Passwörter und das Geheimnis des Admin-Bereichs unverschlüsselt durchs Netz.

**Ohne eigenen Proxy:** `compose.https.yaml` stellt [Caddy](https://caddyserver.com) davor, das sich sein Zertifikat selbst holt und erneuert.

1. Eine Domain auf den Rechner zeigen lassen und die Ports 80 und 443 von außen freigeben.
2. In `.env` eintragen: `FRIENDSDUEL_DOMAIN=spiel.example.de` und `COMPOSE_FILE=compose.yaml:compose.https.yaml`.
3. `docker compose up --detach --wait` ausführen und `https://spiel.example.de` öffnen.

`web` ist dann nur noch über Caddy erreichbar, `FRIENDSDUEL_PORT` hat keine Wirkung, und die Zahl der Proxys steht schon richtig. Browser merken sich 30 Tage lang, dass die Domain nur per HTTPS zu öffnen ist.

**Mit eigenem Proxy** (nginx, Traefik, Caddy, ein Tunnel):

- An den Port `FRIENDSDUEL_PORT` weiterleiten, auch die WebSocket-Verbindung unter `/ws`, die ganze Abende offen bleibt.
- Den Host der Anfrage unverändert weitergeben, sonst lehnt der Server die Spielverbindung ab.
- `FRIENDSDUEL_PROXIES_IN_FRONT=1` in `.env` setzen (siehe [Sperre nach Fehlanmeldungen](#sperre-nach-fehlanmeldungen)).
- Den Port von `web` von außen sperren. Läuft der Proxy auf demselben Rechner, reicht `FRIENDSDUEL_PORT=127.0.0.1:8000`.

Für nginx sieht das so aus:

```
location / {
    proxy_pass http://127.0.0.1:8000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header Host $http_host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_read_timeout 1h;
}
```

### Rechte und Speicher der Container

Alle Container laufen mit schreibgeschütztem Dateisystem, ohne Sonderrechte und mit begrenztem Speicher: `server` mit 1,5 GB, `db` mit 1 GB und `web` mit 256 MB. Das sind Obergrenzen, belegt wird meist viel weniger. Schreiben können sie nur in ihr Volume und in flüchtige Verzeichnisse im Arbeitsspeicher. Meldet `docker compose up` auf einem Raspberry Pi, dass der Kernel keine Speichergrenzen unterstützt, läuft alles ohne diese Grenzen.

### Sperre nach Fehlanmeldungen

- **Je Gerät:** Nach 5 falschen Anmeldungen nimmt der Server von dort 5 Minuten lang keine weiteren an. Admin-Bereich und Konten zählen getrennt. Geräte hinter demselben Internetanschluss teilen sich eine Adresse und zählen als eines.
- **Je Konto:** Nach 10 falschen Passwörtern für denselben Benutzernamen, egal von wie vielen Geräten, wartet die nächste Anmeldung 30 Sekunden, danach je Fehlversuch doppelt so lange, höchstens 5 Minuten. Wer schon angemeldet ist, merkt davon nichts.
- **Vergessen:** Fehlversuche eines Geräts verfallen nach 5 Minuten, die eines Kontos nach einer Stunde. Ein Neustart des Servers löscht alle.

Eine Anmeldung mit Konto läuft ab, wenn das Gerät ein Jahr lang nicht vorbeischaut, eine Anmeldung im Admin-Bereich nach 90 Tagen; jeder Besuch beginnt die Frist neu. Ein neues Geheimnis beendet alle Anmeldungen im Admin-Bereich.

Damit die Sperre nur das richtige Gerät trifft, muss der Server dessen Adresse kennen: `web` hängt sie an `X-Forwarded-For` an, und der Server glaubt dieser Angabe nur, wenn sie von `web` kommt (`FRIENDSDUEL_TRUSTED_PROXY=web`, fest in `compose.yaml`). Läuft vor `web` ein weiterer Proxy, etwa für HTTPS, gehört `FRIENDSDUEL_PROXIES_IN_FRONT=1` in `.env`, bei zweien hintereinander `2`. Ohne diese Angabe hält der Server alle Besucher für ein einziges Gerät, und eine Sperre trifft alle; sein Log warnt dann einmal davor. Der weitere Proxy muss die Adresse des Geräts in `X-Forwarded-For` weitergeben; Caddy und Traefik tun das von selbst, nginx mit `proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;`. Die Zahl darf nicht zu hoch sein und `web` nicht zusätzlich am Proxy vorbei erreichbar, sonst kann ein Gerät eine fremde Adresse vortäuschen.

### Bremse beim Raten von Raum-Codes

Wer innerhalb von 10 Minuten 20 verschiedene falsche Raum-Codes versucht, wartet vor dem nächsten Versuch 10 Sekunden, danach je falschem Code doppelt so lange, höchstens eine Minute. Das gilt je Gerät wie bei der [Sperre nach Fehlanmeldungen](#sperre-nach-fehlanmeldungen) und nur für das Suchen, Beitreten und Zuschauen; wer schon spielt, merkt davon nichts. Außerdem sehen alle Spieler, wie viele Geräte dem Raum zuschauen: am Handy im Menü, sonst unten in der Leiste.

### Obergrenzen

Damit ein einzelnes Gerät den Server nicht lahmlegt, gelten Grenzen, die weit über einem normalen Abend liegen. „Je Gerät“ heißt wieder je Netzadresse, also oft für alle Handys einer Wohnung zusammen.

| Umgebungsvariable in `.env`                 | Standard | Grenze                                                        |
| ------------------------------------------- | -------- | ------------------------------------------------------------- |
| `FRIENDSDUEL_LIMITS_ROOMS`                  | `5000`   | Räume auf dem ganzen Server                                   |
| `FRIENDSDUEL_LIMITS_ROOMS_PER_HOUR`         | `60`     | neue Räume je Gerät und Stunde, auch Schnellspiele gegen Bots |
| `FRIENDSDUEL_LIMITS_REGISTRATIONS_PER_HOUR` | `40`     | Versuche je Gerät und Stunde, ein Konto anzulegen             |
| `FRIENDSDUEL_LIMITS_CONNECTIONS`            | `200`    | gleichzeitige Spielverbindungen je Gerät                      |

Fest eingestellt sind 50 Spiele je Playlist und 150 Nachrichten pro Sekunde je Verbindung; wer dauerhaft mehr schickt, wird getrennt. `web` nimmt je Gerät 100 Anfragen pro Sekunde (nach einem Schub von 2000) und 400 gleichzeitige Verbindungen an und antwortet darüber mit 429.

Hinter einem weiteren Proxy muss dafür `FRIENDSDUEL_PROXIES_IN_FRONT` stimmen (siehe [Sperre nach Fehlanmeldungen](#sperre-nach-fehlanmeldungen)), sonst teilen sich alle Besucher die Grenzen eines einzigen Geräts.

### Sicherheits-Header

`web` liefert die Oberfläche mit einer Content-Security-Policy aus: Browser laden Skripte, Bilder und Töne nur von der Adresse des Spiels, und keine fremde Seite kann das Spiel in einem Rahmen einbinden. Für die 3D-Engine des Looks „3D-Show“ erlaubt sie zusätzlich WebAssembly (`wasm-unsafe-eval`). Diese Engine ist 32 MB groß, gepackt 9,6 MB, und nur Geräte, die den Look zeigen, laden sie. Ein vorgeschalteter Proxy darf keine eigenen Skripte in die Seite einfügen, sonst blockiert der Browser sie.

### Rundentyp „Filmplakate“

Der Rundentyp „Filmplakate“ bringt 159 eigene Plakate mit und braucht dafür weder Schlüssel noch Verbindung nach außen. Mit einem TMDB-Schlüssel kann der Raum-Admin je Eintrag stattdessen echte Plakate von [TMDB](https://www.themoviedb.org) wählen. So richtet man ihn ein:

1. Bei TMDB ein kostenloses Konto anlegen und unter Einstellungen → API (<https://www.themoviedb.org/settings/api>) einen API-Schlüssel beantragen. Der API-Schlüssel (v3) und das Lesezugriffs-Token (v4) gehen beide.
2. Als Hauptadmin unter `/admin` anmelden und den Schlüssel im Abschnitt „Einstellungen“ eintragen und speichern. Der Server fragt einmal bei TMDB nach, ob der Schlüssel gilt, und speichert ihn nur dann. Lehnt TMDB ihn ab, steht am Feld „TMDB hat diesen Schlüssel nicht angenommen.“; ist TMDB nicht erreichbar, steht dort „TMDB ist gerade nicht erreichbar. Der Schlüssel wurde nicht gespeichert.“, und in beiden Fällen bleibt der bisherige Stand. Leerzeichen am Anfang und Ende zählen nicht.
3. In den Einstellungen eines Eintrags „Filmplakate“ steht sofort „Echte Plakate von TMDB“ zur Wahl, ohne Neustart, auch in einem schon geöffneten Einstellungsmenü.

Ein eingerichteter Schlüssel lässt sich dort jederzeit durch einen anderen ersetzen, der ebenso geprüft wird, oder mit „Entfernen“ entfernen; danach bietet kein neuer Eintrag mehr TMDB an, und der Server stellt keine neuen Anfragen an die TMDB-API mehr. Einträge mit Plakaten von TMDB, die schon in einer Playlist stehen, bleiben dort und lassen sich auf eigene Plakate umstellen.

Alternativ trägt man den Schlüssel als Startwert in `.env` ein, etwa `FRIENDSDUEL_TMDB_API_KEY=0123456789abcdef`, und führt `docker compose up --detach --wait` aus. Der Startwert wird nicht geprüft und gilt nur, solange der Hauptadmin im Admin-Bereich nie einen Schlüssel gespeichert oder entfernt hat; danach wirkt eine Änderung in `.env` nicht mehr, auch nicht nach einem Neustart.

Mit Schlüssel verbindet sich `server` von selbst mit `api.themoviedb.org`: Er lädt beim Start einen Vorrat bekannter Filme, erneuert ihn täglich und versucht es nach einem Fehler alle 5 Minuten wieder. Dafür hängt `server` zusätzlich am Netz `egress`, das ins Internet führt; `db` bleibt allein im internen Netz, und von außen erreichbar ist weiterhin nur `web`. Ohne Schlüssel baut der Server keine Verbindung nach außen auf, außer für die Plakatbilder einer Runde „Filmplakate“, die beim Entfernen des Schlüssels schon lief (über `image.tmdb.org`, ohne Schlüssel); sonst ist das Netz `egress` nur angelegt. Lehnt TMDB den Schlüssel später ab, etwa einen ungeprüften Startwert oder einen bei TMDB widerrufenen Schlüssel, oder ist TMDB nicht erreichbar, steht das in `docker compose logs server`, beim abgelehnten Schlüssel mit dem Hinweis, ihn im Admin-Bereich zu ersetzen; eine Runde mit Plakaten von TMDB zeigt dann allen kurz „Gerade können keine Filmplakate geladen werden.“ und endet ohne Punkte, und der Abend geht weiter.

Die Daten der API sind für nicht kommerzielle Nutzung frei, wenn TMDB als Quelle genannt wird. Wer seinen Schlüssel einträgt, stimmt selbst den [Nutzungsbedingungen von TMDB](https://www.themoviedb.org/api-terms-of-use) zu. Kommen die Plakate von dort, nennt FriendsDuel die Quelle bei den Einstellungen des Rundentyps, in der Fußzeile des Fernsehers und auf den Handys mit dem Hinweis „Diese Anwendung verwendet die TMDB-API, wird aber von TMDB weder unterstützt noch zertifiziert.“

Wird der Schlüssel entfernt, spielt eine Runde mit Plakaten von TMDB, die schon läuft, ihre schon gewählten Plakate zu Ende und vergibt die Punkte wie sonst; ihre Plakatbilder erscheinen weiter, und muss der Server eines davon neu laden, nimmt er statt eines Plakats ohne Schrift das normale Plakat. Eine Runde mit Plakaten von TMDB, die erst danach beginnt, zeigt allen kurz „Gerade können keine Filmplakate geladen werden.“ und endet ohne Punkte, und der Abend geht weiter. Räume mit einer Runde „Filmplakate“ in der Playlist überstehen auch einen Neustart ohne Schlüssel wie jeder andere Raum: Sie sind unter ihrem Code da, ihre Spieler kehren auf ihre Plätze zurück, und die Runde steht weiter in der Playlist.

### Rundentyp „Musikquiz“

Das Musikquiz spielt Hörproben von [Deezer](https://www.deezer.com) und ist deshalb zunächst ausgeschaltet. Der Hauptadmin schaltet es unter `/admin` im Abschnitt „Spiele“ mit dem Schalter „Musikquiz“ ein und stimmt damit für seinen Betrieb den [Nutzungsbedingungen der Deezer-API](https://developers.deezer.com/guidelines) zu. Einen Schlüssel braucht es nicht. Alternativ gilt der Startwert `FRIENDSDUEL_MUSIC_QUIZ_ENABLED=true` in `.env`, solange der Hauptadmin den Schalter nie umgelegt hat.

Die Lieder stehen in der Datenbank (Tabellen `music_packs`, `music_songs`, `music_usage`) und kommen mit jeder Sicherung mit, die Hörproben nicht: Jedes Lied kennt seine Nummer bei Deezer (`music_songs.deezer_track_id`); fehlt sie, sucht der Server beim ersten Spielen über die Suche von Deezer die Originalaufnahme und merkt sich die Nummer. Er lädt die Hörprobe (30 Sekunden MP3) und das Cover bei jeder Runde neu. Er schneidet daraus die Ausschnitte und reicht sie unter `/music-snippets/` und `/music-covers/` über `web` an die Geräte weiter; die Geräte sprechen nie selbst mit Deezer, nur der Link „Deezer“ in der Auflösung führt dorthin. Dafür verbindet sich `server` über das Netz `egress` mit `api.deezer.com` und den Servern, auf denen Deezer die Hörproben ablegt.

Hat Deezer zu einem Lied keine Hörprobe, nimmt der Server ein anderes und lässt dieses Lied 30 Tage lang aus. Ist Deezer beim Start einer Runde nicht erreichbar, zeigt die Runde allen kurz „Gerade können keine Hörproben geladen werden.“ und endet ohne Punkte, und der Abend geht weiter. Wird der Schalter ausgeschaltet, spielt eine laufende Runde zu Ende; danach bietet keine Lobby das Musikquiz mehr an, Einträge in einer Playlist bleiben stehen.

### Rundentyp „Bildzoom“

Der „Bildzoom“ zeigt Bilder von [Wikimedia Commons](https://commons.wikimedia.org) und braucht keinen Schlüssel. Der Server lädt die Bilder einer Runde beim Start von `upload.wikimedia.org` (als Vorschaubild mit 1.280 Bildpunkten Breite), hält einige im Speicher, schneidet jede Zoomstufe selbst zu und gibt sie nur über versiegelte Adressen unter `/picture-images/` an die Geräte. So kann kein Gerät vorab ein größeres Bild oder den Dateinamen lesen. Dafür hängt `server` am Netz `egress`. Ist Commons nicht erreichbar, wird ein einzelnes Bild übersprungen; geht gar keines, zeigt die Runde allen kurz „Gerade können keine Bilder geladen werden.“ und endet ohne Punkte.

Im Katalog stehen nur Bilder unter einer freien Lizenz, die Zeigen und Bearbeiten erlaubt: gemeinfrei, CC0, CC BY und CC BY-SA. Nach jedem Bild nennt die Auflösung Urheber, Lizenz mit Verweis, „Ausschnitt“ und die Dateiseite auf Commons; während der Runde steht „Bilder: Wikimedia Commons“ im Fuß, und die Einstellungen des Rundentyps nennen die Quelle. Die Angaben im Katalog wurden einmalig mit `scripts/bildzoom-commons.py` aus Commons übernommen, der Startbestand mit `scripts/bildzoom-startbestand.py` erzeugt.

### Musik und Klänge im Studio

Der Fernseher spielt in der Rundenpause leise Talkshow-Musik, Applaus bei Punkten, ein „Oooh“
bei Fehlern und ein Rauschen, wenn die Kamera durchs Studio fährt. Wenn die Limousine vorfährt, läuft
Gala-Musik, die Kameras klicken zu ihren Blitzen, und die Menge jubelt jedem Gast zu; im Studio
klatscht das Publikum für jeden Kandidaten, den der Moderator begrüßt. Die Dateien liegen fertig unter
`web/public/sounds/` und brauchen im Betrieb weder Schlüssel noch Netz:

| Datei                  | Herkunft                                                                         |
| ---------------------- | -------------------------------------------------------------------------------- |
| `talk-show-music.mp3`  | erzeugt mit Google Lyria über die Gemini API (enthält ein SynthID-Wasserzeichen) |
| `applause.mp3`         | erzeugt mit Google Lyria, auf 3,5 Sekunden gekürzt                               |
| `ooh.mp3`              | selbst synthetisiert mit `docs/ui-vorschlaege/publikum/ooh.py`                   |
| `camera-move.mp3`      | selbst synthetisiert mit `docs/ui-vorschlaege/studio-raum/klang.py`              |
| `arrival-music.mp3`    | erzeugt mit Google Lyria, als Schleife von 24 Sekunden geschnitten               |
| `arrival-cheer.mp3`    | erzeugt mit Google Lyria, auf 4 Sekunden gekürzt                                 |
| `arrival-applause.mp3` | erzeugt mit Google Lyria, auf 4 Sekunden gekürzt                                 |
| `camera-click.mp3`     | selbst synthetisiert mit `scripts/arrival-sounds/camera_click.py`                |

Die Stimme des Moderators liegt als rund 75 kurze Dateien unter `web/public/sounds/host/`, erzeugt mit
der Sprachausgabe von Google Gemini (KI-Stimme, Wasserzeichen SynthID). Ihre Texte stehen in
`web/src/sound/hostLines.ts`; `scripts/host-voice/generate.mjs` erzeugt fehlende Aufnahmen neu und
hört jede gegen. Nur dafür braucht es einen Gemini-Schlüssel.

Der Fernseher lädt sie erst, wenn der Ton an ist. Fehlt eine Datei, bleibt es bei den einfachen
Tönen.

### Titelmusik

Die Musik der Startseite ist eine eigene Komposition für FriendsDuel und keiner bekannten Melodie
nachgebaut. Es gibt keine Audiodatei: `web/src/sound/titleTheme.ts` enthält die Noten, und der
Browser berechnet daraus die 30 Sekunden lange Schleife. Für sie gilt dasselbe wie für den übrigen
Code des Projekts; Lizenzkosten oder Nennungspflichten gibt es nicht.

### KI-Bots

Neben den Bots mit fester Stärke (Leicht, Mittel, Schwer) kann ein Raum-Admin KI-Bots dazuholen: „Quiz-Ass“, „Spaßvogel“ und „Bluffer“. Hinter ihnen steht ein Sprachmodell. Es denkt in diesen Spielen:

| Spiel              | Was das Sprachmodell übernimmt                                                                                        |
| ------------------ | --------------------------------------------------------------------------------------------------------------------- |
| Wer bin ich?       | Fragen stellen, raten und Fragen anderer beantworten                                                                  |
| Undercover         | Hinweise geben, abstimmen und als Spion raten                                                                         |
| Stadt, Land, Fluss | Wörter schreiben                                                                                                      |
| Bluff-Quiz         | Bluffs erfinden und für die Antwort stimmen, die es für echt hält                                                     |
| Tabu               | Begriffe erklären und raten, nur bei getippten Hinweisen; bei gesprochenen setzen sie aus                             |
| Zeichnen & Raten   | zeichnen und Zeichnungen erkennen; fürs Erkennen muss das Modell Bilder verstehen                                     |
| Bildzoom           | den Ausschnitt ansehen, den alle sehen, und buzzern, sobald es etwas erkennt; braucht ein Modell, das Bilder versteht |
| Umfragebrett       | die häufigsten Antworten nennen, ohne das Brett zu kennen                                                             |
| Schätzduell        | schätzen, ohne die Zahl zu kennen                                                                                     |
| Mehrheit gewinnt   | sagen, was die meisten antworten                                                                                      |
| Gleiche Welle      | Hinweise geben, den Zeiger stellen und die Seite tippen                                                               |
| Quiztorte          | die Frage beantworten, ohne die richtige Antwort zu kennen                                                            |
| Zeitstrahl         | die Lücke für die neue Karte wählen, ohne ihr Jahr zu kennen                                                          |
| Wo liegt das?      | sagen, wo der gesuchte Ort liegt                                                                                      |
| Ländersache        | den Umriss ansehen und das Land nennen; braucht ein Modell, das Bilder versteht                                       |

In den übrigen Spielen, in denen Bots mitspielen, folgen sie festen Regeln wie ein mittlerer (Spaßvogel, Bluffer) oder schwerer Bot (Quiz-Ass): Dort zählen Reaktion, Bewegung, Sehen oder Hören, und ein Sprachmodell braucht für jeden Zug einige Sekunden.

Das Sprachmodell kommt entweder vom Raum-Admin, nur für seinen Raum, oder vom Hauptadmin für alle Räume. Hat ein Raum einen eigenen Schlüssel, gilt dieser.

#### Schlüssel eines Raums

Der Raum-Admin trägt ihn in den Einstellungen des Raums unter „Spieler“ bei „KI-Schlüssel“ ein. Das geht auch, wenn der Hauptadmin kein Sprachmodell eingerichtet oder den Schalter „KI-Bots“ ausgeschaltet hat. Zur Wahl stehen:

| Anbieter           | Vorgeschlagenes Modell | Adresse                                                   |
| ------------------ | ---------------------- | --------------------------------------------------------- |
| OpenAI (ChatGPT)   | `gpt-6-luna`           | `https://api.openai.com/v1`                               |
| Anthropic (Claude) | `claude-haiku-5-5`     | `https://api.anthropic.com/v1`                            |
| Google (Gemini)    | `gemini-flash-latest`  | `https://generativelanguage.googleapis.com/v1beta/openai` |
| Mistral            | `mistral-small-latest` | `https://api.mistral.ai/v1`                               |

- Für jeden Anbieter lässt sich ein Schlüssel speichern; die Bots benutzen den zuletzt gespeicherten oder den mit „Benutzen“ gewählten. Das Modell lässt sich ändern.
- Vor dem Speichern stellt der Server dem Anbieter mit dem Schlüssel eine winzige Frage. Lehnt er ab, wird nichts gespeichert.
- Der Schlüssel geht nur an die feste Adresse seines Anbieters. Der Server zeigt ihn niemandem, auch dem Raum-Admin nicht, und schreibt ihn in kein Log. Wechselt der Raum-Admin, kann der neue den Schlüssel benutzen, ersetzen und entfernen, aber nicht lesen.
- Er steht wie die anderen Schlüssel im Klartext in der Datenbank (Tabelle `room_ai_keys`) und damit in jeder Sicherung. Mit dem Raum wird er gelöscht.
- Die Höchstzahl der Anfragen pro Tag zählt für jeden Raum mit eigenem Schlüssel für sich. Die Kosten rechnet der Anbieter mit dem Inhaber des Schlüssels ab.
- Der Server muss die Adressen erreichen können.

#### Sprachmodell für alle Räume

1. Ein Sprachmodell mit OpenAI-kompatibler Schnittstelle (`POST <Adresse>/chat/completions`) wählen, etwa einen gehosteten Dienst oder ein eigenes [Ollama](https://ollama.com) (`http://<rechner>:11434/v1`).
2. Als Hauptadmin unter `/admin` im Abschnitt „Einstellungen“ bei „Sprachmodell für KI-Bots“ Adresse, Modell und, wenn der Dienst einen verlangt, den API-Schlüssel eintragen und speichern. Ein leeres Schlüsselfeld behält den gespeicherten Schlüssel; „Entfernen“ löscht Adresse, Modell und Schlüssel.
3. Den Schalter „KI-Bots“ einschalten. Erst dann bieten auch die Lobbys ohne eigenen Schlüssel die KI-Bots an.

Der Server spricht das Modell über [Spring AI](https://docs.spring.io/spring-ai/reference/) an und baut den Zugang aus den gespeicherten Einstellungen, sobald sie sich ändern; ein Neustart ist nicht nötig. Er schickt dem Modell nur die Spielregeln, was der Bot gerade sehen darf, und die Anzeigenamen der Mitspieler, nie andere Daten. Bei „Zeichnen & Raten“ gehört dazu die Zeichnung als Bild, nach dem 1., 3., 6., 10. und so weiter Strich, beim „Bildzoom“ der gezeigte Ausschnitt in jeder vierten Zoomstufe. Filmplakate bekommt das Modell nicht: TMDB behält sich in seinen Nutzungsbedingungen den Einsatz seiner Inhalte in KI-Anwendungen vor. Jede Frage geht einmal hinaus; die Antwort bleibt im Speicher. Antwortet das Modell nicht innerhalb von 15 Sekunden, ist die Antwort leer oder berührt sie die Themen, die FriendsDuel ausspart, nimmt der Bot einen einfachen Zug ohne Modell, damit keine Runde hängt. Pro Tag (UTC) stellt der Server höchstens `friendsduel.thinking-bots.daily-requests` Anfragen, danach spielen KI-Bots bis Mitternacht ohne Modell weiter. Der Schlüssel steht wie der TMDB-Schlüssel im Klartext in der Datenbank und damit in jeder Sicherung. Die Kosten eines gehosteten Dienstes trägt, wer ihn einträgt.

### Antworten per Sprache

Bei Umfragebrett, Filmplakate, Musikquiz und Bildzoom können Spieler ihre Antwort sprechen, statt sie zu tippen. Das Mikrofon erscheint im Antwortfeld, sobald es eine Erkennung gibt und das Gerät aufnehmen kann. Dafür muss die Seite über **HTTPS** laufen; über `http://192.168.…` geben Browser kein Mikrofon frei.

Wer die Aufnahmen in Text umwandelt, in dieser Reihenfolge:

1. ein eigener Server, wenn `FRIENDSDUEL_SPEECH_URL` gesetzt ist. Er muss die Schnittstelle `/audio/transcriptions` von OpenAI sprechen, wie es etwa manche Whisper-Server tun. Dann verlässt keine Aufnahme dein Netz.
2. ein [KI-Schlüssel des Raums](#schlüssel-eines-raums) für OpenAI, Google oder Mistral, zuerst der, mit dem die KI-Bots denken. Claude nimmt keine Aufnahmen an.
3. das [Sprachmodell für alle Räume](#sprachmodell-für-alle-räume), wenn es von einem dieser drei Anbieter kommt und „KI-Bots“ eingeschaltet ist.

Fehlt alles, tippen die Spieler wie bisher. Verwendet werden `gpt-4o-mini-transcribe`, `gemini-flash-lite-latest` und `voxtral-mini-latest`, egal welches Modell für die Bots eingetragen ist. Jede gesprochene Antwort ist eine Anfrage von höchstens acht Sekunden Ton auf Kosten des Schlüssels.

FriendsDuel speichert keine Aufnahmen und teilt der Erkennung weder Frage noch Lösung mit. Beim Anbieter gelten dessen Regeln. Vor der ersten Aufnahme steht am Antwortfeld, an wen sie geht.

## Super-Admins, Wartung und Protokoll

Wer sich unter `/admin` mit dem Geheimnis anmeldet, kann im Abschnitt „Konten“ einzelnen Spielerkonten die Rolle Super-Admin geben. Diese melden sich dort mit Benutzername und Passwort an und haben dieselben Rechte. So bleibt das Geheimnis bei einer Person, und das Protokoll nennt, wer was getan hat. Die Rolle endet sofort, wenn sie entzogen, das Konto gesperrt oder das Passwort geändert wird. Das eigene Konto kann niemand sperren, löschen oder herabstufen. Ohne `FRIENDSDUEL_SITE_ADMIN_SECRET` ist der Admin-Bereich auch für Super-Admins geschlossen.

Vor einem Neustart oder Update:

1. Unter `/admin` im Abschnitt „Server“ den Wartungsmodus einschalten. Neue Räume lassen sich dann nicht mehr öffnen; laufende Abende gehen weiter, und Mitspieler können ihnen noch beitreten.
2. Eine Durchsage an alle Räume schicken, etwa „Um 23 Uhr startet der Server kurz neu.“ Auf Handys bleibt sie, bis jemand sie schließt, auf Fernsehern eine halbe Minute.
3. Neu starten und den Wartungsmodus wieder ausschalten. Er übersteht den Neustart und schaltet sich nicht von selbst aus.

Der Abschnitt „Meldungen“ sammelt, was Spieler über „Problem melden“ schicken: Art, Text, Spiel, die Frage mit ihrer Nummer im Katalog, Spitzname, Raum, Gerät und Version. Am Menüpunkt steht die Zahl der offenen Meldungen. Die Frage einer laufenden Runde bleibt bis zu ihrem Ende verdeckt. „Eintrag bearbeiten“ öffnet die Frage unter „Inhalte“. „Als erledigt markieren“ räumt eine Meldung weg, „Wieder öffnen“ holt sie zurück; erledigte Meldungen löscht der Server nach 90 Tagen, sobald die nächste Meldung kommt oder jemand den Admin-Bereich öffnet, offene nie. Gezeigt werden je die neuesten 200. Je Raum nimmt er höchstens 20 Meldungen in einer Stunde an.

Der Abschnitt „Statistik“ zeigt für die letzten 7, 30 oder 90 Tage, wie viele Räume und Spieler es je Tag gab und wie oft jedes Spiel zu Ende gespielt, übersprungen oder abgebrochen wurde. Tage gelten nach deutscher Zeit. Gezählt wird ab dem Update, das die Statistik mitbringt; Räume und Spiele von davor fehlen. Die Tabellen `usage_rooms` und `usage_games` enthalten keine Spitznamen, Konten oder Raum-Codes und werden nicht automatisch geleert.

Der Abschnitt „Spiele“ zeigt neben jedem Spiel den Durchschnitt der Sterne, die Spieler nach dem Spiel vergeben haben, und die Zahl der Bewertungen. Gefragt wird nur in Räumen, in denen der Raum-Admin „Spiele bewerten“ einschaltet. Die Tabelle `game_ratings` enthält nur Spiel, Sterne und Zeitpunkt, keine Spitznamen, Konten oder Raum-Codes, und wird nicht automatisch geleert.

Der Abschnitt „Protokoll“ zeigt alle Eingriffe der letzten 90 Tage mit Zeitpunkt und Benutzername, bei einer Anmeldung mit dem Geheimnis steht dort „Geheimnis“. Passwörter und Schlüssel stehen nie darin.

Im Abschnitt „Inhalte“ lassen sich Fragen, Begriffe und Karten der Spiele suchen, korrigieren, ausschalten und ergänzen. Änderungen gelten ab der nächsten Runde; laufende Runden spielen mit dem alten Stand zu Ende. Löschen gibt es nicht, ein ausgeschalteter Eintrag lässt sich jederzeit wieder einschalten. Neue Umrisse für „Ländersache“ und die Plakate von „Filmplakate“ gehören nicht dazu. Alles liegt in der Datenbank und damit auch in der Sicherung. Ein Update kann einen mitgelieferten Eintrag verbessern und überschreibt dann die eigene Korrektur daran; selbst angelegte Einträge bleiben unberührt.

## Einstellungen des Betreibers

| Einstellung                                | Umgebungsvariable                        | Standard                                          | Wirkung                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ------------------------------------------ | ---------------------------------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `friendsduel.site-admin.secret`            | `FRIENDSDUEL_SITE_ADMIN_SECRET`          | leer                                              | Geheimnis, mit dem sich der Hauptadmin unter `/admin` anmeldet. Ohne Geheimnis kann sich niemand anmelden. Nach 5 falschen Geheimnissen hintereinander lehnt der Server weitere Versuche von derselben Netzadresse 5 Minuten lang ab; als Netzadresse zählt die zuletzt in `X-Forwarded-For` angehängte, wenn die Verbindung vom vertrauenswürdigen Proxy kommt, sonst die der Verbindung.                                                                                                                 |
| `friendsduel.trusted-proxy`                | `FRIENDSDUEL_TRUSTED_PROXY`              | `localhost`                                       | Name oder Adresse des Proxys, dessen Angabe in `X-Forwarded-For` der Server glaubt. Lokal ist das der Entwicklungsserver der Oberfläche, im Compose-Betrieb der Container `web`. Von jedem anderen Absender zählt die Adresse der Verbindung, eine mitgeschickte Angabe wird übergangen. Der Name wird bei jeder Anmeldung neu aufgelöst; das Server-Abbild schaltet dafür den DNS-Zwischenspeicher der JVM ab (`-Dsun.net.inetaddr.ttl=0`), damit ein neu erstelltes `web` mit neuer Adresse sofort gilt. |
| `friendsduel.test-round.enabled`           | `FRIENDSDUEL_TEST_ROUND_ENABLED`         | `false`                                           | Optionaler Startwert für die Testrunde („wer zuerst buzzert, bekommt die Punkte“), die nur der Prüfung der Plattform dient. `true` bietet sie in der Auswahl der Rundentypen an, solange der Hauptadmin sie im Admin-Bereich nie umgeschaltet hat; danach gilt die dort gespeicherte Einstellung, siehe [Lokal starten](entwicklung.md#lokal-starten).                                                                                                                                                     |
| `friendsduel.intro.enabled`                | `FRIENDSDUEL_INTRO_ENABLED`              | `true`                                            | Spielt vor der ersten Runde eines Abends den Einzug der Gäste über den roten Teppich. Die Tests schalten ihn ab.                                                                                                                                                                                                                                                                                                                                                                                           |
| `friendsduel.break.way-back`               | `FRIENDSDUEL_BREAK_WAY_BACK`             | `3s`                                              | Wie lange nach „Fortsetzen“ alle Figuren aus der Talkshow-Ecke zurückgehen, bevor die Zeiten weiterlaufen. Die Szene im Browser ist auf 3 Sekunden ausgelegt; die Server-Tests setzen `0s`.                                                                                                                                                                                                                                                                                                                |
| `friendsduel.show.advance`                 | `FRIENDSDUEL_SHOW_ADVANCE`               | `MANUAL`                                          | Standard der Raum-Einstellung „Automatisch weiter“: `MANUAL` (aus) wartet nach jeder Frage und nach der Begrüßung auf „Weiter“ des Raum-Admins, `AUTOMATIC` (an) geht von selbst weiter. Die Tests stellen `AUTOMATIC` ein.                                                                                                                                                                                                                                                                                |
| `friendsduel.pace.reading`                 | `FRIENDSDUEL_PACE_READING`               | `4s`                                              | Lesezeit: So lange steht eine neue Frage da, bevor die Zeit läuft und Antworten zählen. `0s` schaltet sie ab, ebenso bei den beiden folgenden Werten. Die Tests setzen alle drei auf `0s`.                                                                                                                                                                                                                                                                                                                 |
| `friendsduel.pace.suspense`                | `FRIENDSDUEL_PACE_SUSPENSE`              | `6s`                                              | Spannung: Wie lange Schätzungen, Antworten und Stimmen vor der Auflösung höchstens einzeln aufgedeckt werden, je Antwort höchstens 1,5 Sekunden.                                                                                                                                                                                                                                                                                                                                                           |
| `friendsduel.pace.standings`               | `FRIENDSDUEL_PACE_STANDINGS`             | `5s`                                              | Zwischenstand: Wie lange die Show nach der Auflösung stehen bleibt, wenn sie automatisch weitergeht. Führt der Raum-Admin weiter, wartet sie auf „Weiter“.                                                                                                                                                                                                                                                                                                                                                 |
| `friendsduel.tmdb.api-key`                 | `FRIENDSDUEL_TMDB_API_KEY`               | leer                                              | Optionaler Startwert für den API-Schlüssel (v3) oder das Lesezugriffs-Token (v4) von TMDB. Er gilt, solange der Hauptadmin im Admin-Bereich nie einen Schlüssel gespeichert oder entfernt hat; danach gilt der dort gespeicherte Stand, auch „kein Schlüssel“. Nur mit Schlüssel bietet der Server den Rundentyp „Filmplakate“ an und verbindet sich mit TMDB; ein leerer Wert gilt wie keiner. Siehe [Rundentyp „Filmplakate“](#rundentyp-filmplakate).                                                   |
| `friendsduel.thinking-bots.daily-requests` | `FRIENDSDUEL_THINKINGBOTS_DAILYREQUESTS` | `1000`                                            | Höchstzahl der Anfragen der KI-Bots an das Sprachmodell pro Tag (UTC), für die ganze Seite und für jeden Raum mit eigenem Schlüssel getrennt. Siehe [KI-Bots](#ki-bots).                                                                                                                                                                                                                                                                                                                                   |
| `friendsduel.speech.url`                   | `FRIENDSDUEL_SPEECH_URL`                 | leer                                              | Basisadresse eines eigenen Servers für [Antworten per Sprache](#antworten-per-sprache), zum Beispiel `http://whisper:8000/v1`. Gilt vor allen KI-Schlüsseln.                                                                                                                                                                                                                                                                                                                                               |
| `friendsduel.speech.model`                 | `FRIENDSDUEL_SPEECH_MODEL`               | `whisper-1`                                       | Name des Modells auf diesem Server.                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `friendsduel.speech.api-key`               | `FRIENDSDUEL_SPEECH_API_KEY`             | leer                                              | Schlüssel für diesen Server, falls er einen verlangt.                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `friendsduel.speech.daily-recordings`      | `FRIENDSDUEL_SPEECH_DAILY_RECORDINGS`    | `1000`                                            | Höchstzahl gesprochener Antworten pro Tag (UTC), für die ganze Seite und für jeden Raum mit eigenem Schlüssel getrennt.                                                                                                                                                                                                                                                                                                                                                                                    |
| `friendsduel.ai-providers.test-url`        | `FRIENDSDUEL_AIPROVIDERS_TESTURL`        | leer                                              | Nur für Tests: eine Adresse, die alle Anbieter der KI-Schlüssel nachbildet. Im Betrieb nicht setzen.                                                                                                                                                                                                                                                                                                                                                                                                       |
| `friendsduel.music-quiz.enabled`           | `FRIENDSDUEL_MUSIC_QUIZ_ENABLED`         | `false`                                           | Optionaler Startwert für den Schalter „Musikquiz“. Er gilt, solange der Hauptadmin den Schalter im Admin-Bereich nie umgelegt hat. Siehe [Rundentyp „Musikquiz“](#rundentyp-musikquiz).                                                                                                                                                                                                                                                                                                                    |
| `friendsduel.deezer.base-url`              | `FRIENDSDUEL_DEEZER_BASE_URL`            | `https://api.deezer.com`                          | Nur für Tests: Basisadresse der Deezer-API, damit Tests auf eine Nachbildung zeigen können. Im Betrieb nicht setzen.                                                                                                                                                                                                                                                                                                                                                                                       |
| `friendsduel.tmdb.api-url`                 | `FRIENDSDUEL_TMDB_API_URL`               | `https://api.themoviedb.org/3`                    | Nur für Tests: Basisadresse der TMDB-API, damit Tests auf eine Nachbildung zeigen können. Im Betrieb nicht setzen.                                                                                                                                                                                                                                                                                                                                                                                         |
| `friendsduel.tmdb.image-url`               | `FRIENDSDUEL_TMDB_IMAGE_URL`             | `https://image.tmdb.org/t/p`                      | Nur für Tests: Basisadresse der Plakatbilder von TMDB, damit Tests auf eine Nachbildung zeigen können. Im Betrieb nicht setzen.                                                                                                                                                                                                                                                                                                                                                                            |
| `friendsduel.commons.upload-url`           | `FRIENDSDUEL_COMMONS_UPLOAD_URL`         | `https://upload.wikimedia.org/wikipedia/commons/` | Nur für Tests: Basisadresse der Bilddateien von Wikimedia Commons, damit Tests auf eine Nachbildung zeigen können. Im Betrieb nicht setzen.                                                                                                                                                                                                                                                                                                                                                                |

Zum Beispiel lokal mit eingeschalteter Testrunde und eingerichtetem Admin-Bereich, in `server/`:

```
FRIENDSDUEL_TEST_ROUND_ENABLED=true FRIENDSDUEL_SITE_ADMIN_SECRET=geheim ./mvnw spring-boot:run
```
