# FriendsDuel

**Zwei Teams, ein Abend, ein Sieger.** FriendsDuel ist ein Spieleabend im Browser, ein Duell zwischen Team Rot und Team Blau über mehrere Runden und verschiedene Spiele. Jemand eröffnet einen Raum, alle anderen kommen per Link oder Raum-Code dazu, und jeder spielt mit seinem eigenen Handy. Installieren muss niemand etwas.

![Das Umfragebrett auf dem Fernseher: Frage, Brett mit zwei aufgedeckten Antworten, die Figuren beider Teams, Strikes, Topf und Restzeit](docs/screenshots/tv-umfragebrett.png)

Inhalt:

- [Am Tisch oder online](#am-tisch-oder-online)
- [So läuft ein Abend](#so-läuft-ein-abend)
- [Die Spiele](#die-spiele): [Umfragebrett](#umfragebrett), [Mehrheit gewinnt](#mehrheit-gewinnt), [Wer bin ich?](#wer-bin-ich), [Filmplakate](#filmplakate)
- [Looks](#looks)
- [Figuren, Konten und Bestenliste](#figuren-konten-und-bestenliste)
- Für Betreiber und Entwickler: [Aufbau](#aufbau), [Betrieb per Compose](#betrieb-per-compose), [Lokal starten](#lokal-starten), [Einstellungen des Betreibers](#einstellungen-des-betreibers), [Prüfen](#prüfen), [Änderungen planen mit OpenSpec](#änderungen-planen-mit-openspec)

## Am Tisch oder online

Jedes Spiel lässt sich, wo es geht, auf zwei Arten spielen, und beide sind dasselbe Spiel im selben Raum (siehe [Spielmodi](docs/spielmodi.md)):

- **Am Tisch (Couch-Modus):** Alle sitzen zusammen. Ein Fernseher, Beamer oder Tablet zeigt das Spiel groß für alle, das ist die Zuschaueransicht. Die Handys sind die Steuerung: Buzzer, Antwortfeld, Abstimmung. Nur der Fernseher spielt Ton: Buzzer, Rundenstart, Punkte und eine Fanfare zum Sieg.
- **Online:** Jeder sitzt an seinem eigenen Gerät, etwa im Videocall. Es gibt keinen gemeinsamen Bildschirm; jedes Handy oder jeder Rechner zeigt selbst alles, was man zum Spielen braucht.

Den Fernseher bindet man ein, indem man dort den Einladungslink öffnet und „Zuschauen“ drückt. Er belegt keinen Spielerplatz, zeigt nur, was beide Teams sehen dürfen, und hat keine Bedienelemente.

## So läuft ein Abend

**1. Raum eröffnen.** Auf der Startseite gibt man einen Spitznamen ein, baut seine Figur, wählt ein Team und drückt „Raum eröffnen“. Wer den Raum eröffnet, ist sein Raum-Admin. Die anderen öffnen den Einladungslink oder tippen den fünfstelligen Raum-Code ein.

<p>
  <img src="docs/screenshots/phone-start.png" alt="Startseite auf dem Handy: Raum-Code suchen, Spitzname, Figur und Team wählen, Raum eröffnen" width="260">
  <img src="docs/screenshots/phone-figur.png" alt="Baukasten für die Figur: Stufe, Hautfarbe, Frisur oder Kopfbedeckung, Haarfarbe" width="260">
  <img src="docs/screenshots/phone-lobby.png" alt="Lobby auf dem Handy mit beiden Teams, der Playlist und den Knöpfen des Raum-Admins" width="260">
</p>

**2. Lobby und Playlist.** In der Lobby sammeln sich beide Teams. Der Fernseher zeigt groß den Raum-Code und die Adresse zum Mitmachen. Der Raum-Admin stellt im Menü „Einstellungen“ die Playlist des Abends zusammen: welche Spiele in welcher Reihenfolge, jedes mit eigenen Einstellungen und einem Multiplikator von ×1 bis ×5 für die Punkte. Dort wählt er auch den Look, verschiebt Spieler zwischen den Teams und kann Punkte korrigieren.

![Lobby auf dem Fernseher: Raum-Code groß in der Mitte, die Figuren von Team Rot links und Team Blau rechts](docs/screenshots/tv-lobby.png)

<p>
  <img src="docs/screenshots/phone-playlist.png" alt="Einstellungen des Raum-Admins, Abschnitt Playlist mit drei Runden" width="260">
</p>

**3. Runden spielen.** Mit „Abend starten“ geht es los. Die Runden laufen in der Reihenfolge der Playlist, und zwischen zwei Runden zeigt eine Rundenpause, was als Nächstes kommt. Die nächste Runde beginnt, sobald alle „Bereit“ gedrückt haben oder der Raum-Admin sie startet. Der Raum-Admin kann den Abend jederzeit anhalten, fortsetzen oder eine Runde überspringen. Wer die Verbindung verliert, kehrt mit demselben Browser auf seinen Platz zurück, und selbst nach einem Neustart des Servers geht der Abend dort weiter, wo er stand.

![Rundenpause auf dem Fernseher: Als Nächstes Runde 2 von 3, Mehrheit gewinnt](docs/screenshots/tv-rundenpause.png)

**4. Sieger.** Nach der letzten Runde stehen beide Teams auf dem Podium, mit Endstand. Mit „Zurück in die Lobby“ startet derselbe Raum den nächsten Abend.

![Ergebnis auf dem Fernseher: Blau gewinnt, Endstand Rot 31, Blau 88](docs/screenshots/tv-ergebnis.png)

## Die Spiele

Jedes Spiel ist ein Rundentyp, den der Raum-Admin beliebig oft in die Playlist legen kann. Die Inhalte bringt FriendsDuel selbst mit, in geprüften Katalogen, die bevorzugt noch nie gestellte Fragen wählen, damit sich über viele Abende wenig wiederholt.

### Umfragebrett

Das Duell um die häufigsten Antworten einer Umfrage, etwa „Nenne ein Emoji, das du oft verschickst.“ Die Antworten stehen verdeckt auf dem Brett, die häufigste oben.

- Je Frage treten die beiden Vorderen der Teams gegeneinander an. Wer zuerst buzzert, tippt eine Antwort, das andere Team darf kontern, und die bessere Antwort holt die Kontrolle.
- Dann tippen die Spieler dieses Teams reihum Antworten. Treffer decken ihren Platz auf und füllen den Topf, falsche Antworten und abgelaufene Zeit sind Strikes.
- Nach dem dritten Strike darf das andere Team klauen: Es berät sich über Vorschläge, einer reicht ein. Trifft er, gehört der Topf den Klauenden.
- Die Erkennung verzeiht Groß- und Kleinschreibung, Umlaute, Artikel und kleine Tippfehler. Hat sie eine richtige Antwort verkannt, wertet der Raum-Admin sie mit „Doch richtig“ nach.
- Einstellbar: Zahl der Fragen, Kategorie, Zahl der Antworten auf dem Brett, vier Zeitlimits und ob geklaut werden darf. Der Katalog bringt 400 Fragen in 8 Kategorien mit.

<p>
  <img src="docs/screenshots/phone-buzzer.png" alt="Handy im Duell: Frage, verdecktes Brett und großer Buzzer" width="260">
  <img src="docs/screenshots/phone-umfragebrett-zug.png" alt="Handy im Teamspiel: Brett mit aufgedeckten Antworten, Topf, Strikes und Antwortfeld" width="260">
</p>

### Mehrheit gewinnt

Hier gibt es kein Richtig oder Falsch, nur die Frage, wie die anderen am Tisch denken. Zu einer offenen Frage wie „Was singt man zum Geburtstag?“ schreibt jeder gleichzeitig und geheim eine kurze Antwort.

- Gleiche Antworten werden zusammengefasst, auch bei „Hund“ und „Hunde“, anderen Schreibweisen und gleichwertigen Formen aus dem Katalog.
- Bei der Auflösung erscheinen die Antwortgruppen der Größe nach mit Namen. Wer in der größten Gruppe ist, holt Punkte für sein Team, anteilig nach Teamgröße, damit ungleich große Teams fair gewertet werden.
- Hat das Spiel zwei gleich gemeinte Antworten nicht erkannt, legt der Raum-Admin die Gruppen zusammen, und die Punkte werden neu berechnet.
- Bis zur Auflösung sieht niemand fremde Antworten, auch der Fernseher nicht; sichtbar ist nur, wer schon geantwortet hat.
- Einstellbar: Zahl der Fragen, Paket, Zeit zum Antworten und Punkte je Frage. Der Katalog bringt 586 Fragen in 4 Paketen mit.

![Mehrheit gewinnt auf dem Fernseher: die Frage und wer schon geantwortet hat](docs/screenshots/tv-mehrheit-frage.png)

<p>
  <img src="docs/screenshots/phone-mehrheit.png" alt="Handy bei Mehrheit gewinnt: Frage und Antwortfeld" width="260">
</p>

![Auflösung auf dem Fernseher: die Gruppe Pizza mit drei Spielern ist die Mehrheit, Pasta hat einen Spieler](docs/screenshots/tv-mehrheit-aufloesung.png)

### Wer bin ich?

Jeder Spieler bekommt einen geheimen Begriff, eine Person, eine Figur, ein Tier oder ein Ding. Alle anderen sehen ihn auf ihrem Handy, nur er selbst nicht.

- Reihum, abwechselnd aus Rot und Blau, ist ein Spieler am Zug. Er stellt eine Ja/Nein-Frage, getippt oder am Tisch einfach laut mit „Frage gestellt“, oder er gibt einen Tipp ab.
- Alle anderen stimmen auf dem Handy mit „Ja“, „Nein“ oder „Weiß nicht“ ab; die Mehrheit gilt. Wer wie gestimmt hat, bleibt geheim.
- Ein Tipp wird mit den hinterlegten Formen des Begriffs abgeglichen, auch mit kleinen Tippfehlern. Passt er nicht, entscheiden die anderen per Abstimmung („Ist es ‚Angie‘?“).
- Je weniger Fragen man braucht, desto mehr Punkte. Jedes Team bekommt den Durchschnitt seiner Spieler.
- Der Fernseher zeigt nie einen ungeratenen Begriff, sondern wer am Zug ist, die laufende Frage und den Stand.
- Einstellbar: Paket, Fragen je Spieler, Zeit je Zug und je Abstimmung, Höchstdauer und Punkte. Der Katalog bringt 1.030 Begriffe in 5 Paketen mit, von „Promis & Stars“ bis „Dinge des Alltags“.

![Wer bin ich? auf dem Fernseher: Anna ist am Zug mit der Frage „Kann man mich essen?“, rechts der Stand aller Spieler](docs/screenshots/tv-werbinich.png)

<p>
  <img src="docs/screenshots/phone-werbinich-abstimmung.png" alt="Handy eines Mitspielers: die Frage, Annas Begriff Albert Einstein und die Knöpfe Ja, Nein, Weiß nicht" width="260">
</p>

![Auflösung auf dem Fernseher: alle Begriffe mit den Punkten jedes Spielers](docs/screenshots/tv-werbinich-aufloesung.png)

### Filmplakate

Ein Filmplakat erscheint erst unkenntlich und wird nach und nach deutlicher, verpixelt, in Kacheln oder beides. Wer den Film zuerst erkennt, buzzert und tippt den Titel; je früher, desto mehr Punkte. Ein falscher Titel sperrt den Spieler für dieses Plakat. Ab einem einstellbaren Zeitpunkt hilft eine Auswahl von Titeln, die dann nur noch wenige Punkte bringt. Filme und Plakate kommen von [TMDB](https://www.themoviedb.org); das Spiel erscheint deshalb nur, wenn der Betreiber einen TMDB-Schlüssel eingerichtet hat (siehe [Rundentyp „Filmplakate“](#rundentyp-filmplakate)).

## Looks

Der Raum-Admin wählt für seinen Raum einen von drei Looks, auch mitten im Spiel. Alle Geräte wechseln sofort mit; Punkte, Zeit und Spielzug bleiben, wie sie sind.

- **Pixel** (Standard): Retro-Arcade mit Synthwave-Sonne, Sternenhimmel und Pixel-Figuren. Alle Bilder oben zeigen ihn.
- **Primetime:** eine Samstagabend-Show auf tiefblauer Bühne mit Lichtkegeln, Gold und Podesten mit leuchtenden Ziffern.
- **Comic-Pop:** gelber Grund mit Rasterpunkten und Strahlenkranz, dicke schwarze Konturen und kräftige Comic-Schrift.

![Das Umfragebrett im Look Primetime](docs/screenshots/tv-umfragebrett-primetime.jpg)

![Das Umfragebrett im Look Comic-Pop](docs/screenshots/tv-umfragebrett-comic-pop.jpg)

<p>
  <img src="docs/screenshots/phone-umfragebrett-primetime.jpg" alt="Handy im Look Primetime" width="260">
  <img src="docs/screenshots/phone-umfragebrett-comic-pop.png" alt="Handy im Look Comic-Pop" width="260">
</p>

## Figuren, Konten und Bestenliste

Jeder Spieler baut sich eine Figur aus Stufe, Hautfarbe, Frisur oder Kopfbedeckung, Haarfarbe, Oberteil und bis zu drei Extras, oder würfelt eine mit „Zufall“. Die Figur trägt einen Schal in der Farbe ihres Teams und steht während des Abends auf der Bühne; wer am Zug ist, steht im Scheinwerferlicht.

Gäste spielen ohne Konto. Wer seine Abende gezählt haben will, registriert sich auf der Startseite mit Benutzername und Passwort, ohne E-Mail-Adresse. Das Profil merkt sich Spitzname und Figur und zeigt gespielte und gewonnene Abende mit Verlauf; die Bestenliste ordnet alle Konten nach Siegen. Details stehen unter [Konten](#konten) und [Datenschutz](#datenschutz).

---

Alles Weitere richtet sich an alle, die FriendsDuel selbst betreiben oder daran entwickeln.

Die Bilder oben liegen in `docs/screenshots/`. `node scripts/readme-screenshots.cjs <ordner>` spielt bei lokal laufendem Server und laufender Oberfläche einen Abend mit vier Handys und einem Fernseher durch und nimmt sie neu auf.

## Aufbau

```
friendsduel/
+-- server/    Java 21, Spring Boot: Räume, Spielregeln, WebSocket unter /ws
+-- web/       React, Vite, Tailwind, shadcn: die Oberfläche
+-- docs/      Beschreibungen für Entwickler, etwa der Vertrag für Rundentypen
+-- openspec/  Specs, Design und Aufgaben der Änderungen
+-- scripts/   Prüfungen für das ganze Repository
+-- compose.yaml  Betrieb in drei Containern
```

Server und Oberfläche liegen in einem Repository, weil fast jede Änderung an den Nachrichten beide Seiten betrifft.

Die Nachrichten zwischen Server und Oberfläche sind genau einmal beschrieben: als Java-Records in `server/src/main/java/de/friendsduel/protocol`. Daraus entstehen die TypeScript-Typen in `web/src/generated/messages.ts`. Die Datei wird nicht eingecheckt, sondern bei `npm run typecheck` und `npm run build` jedes Mal neu erzeugt. Ändert sich eine Nachricht nur auf der Serverseite, scheitert deshalb der Bau der Oberfläche.

## Betrieb per Compose

FriendsDuel läuft in drei Containern: `web` liefert die Oberfläche aus und reicht die Spielverbindungen unter `/ws` und die Plakatbilder unter `/poster-images/` an `server` weiter, und `server` speichert Räume und Plätze in der PostgreSQL-Datenbank im Container `db`. Nur `web` ist von außen erreichbar; `db` hängt allein in einem internen Netz, `server` zusätzlich in einem ausgehenden Netz für TMDB (siehe [Rundentyp „Filmplakate“](#rundentyp-filmplakate)), und die Daten der Datenbank liegen auf einem Volume.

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

3. <http://localhost:8000> öffnen (bzw. die Adresse des Rechners mit dem gewählten Port). Alle Handys und Bildschirme nutzen diese eine Adresse. Den Abend spielt man wie unter [Lokal starten](#lokal-starten) beschrieben; ohne eingeschaltete Testrunde steht das Umfragebrett zur Auswahl, mit TMDB-Schlüssel auch „Filmplakate“.

Weitere Befehle, ebenfalls im Wurzelverzeichnis:

| Befehl | Wirkung |
|---|---|
| `docker compose ps` | Zeigt, ob alle drei Container laufen und bereit sind |
| `docker compose logs -f server` | Zeigt die Ausgaben des Servers (`web` für die Oberfläche) |
| `docker compose pull` und danach `docker compose up --detach --wait` | Holt die neuesten Abbilder der eingestellten Version und tauscht die Container aus, deren Abbild sich geändert hat. Räume, Plätze und Punktestände bleiben; ein laufender Abend ist danach angehalten, behält seine Restzeit, und der Raum-Admin setzt ihn fort. |
| `docker compose up --detach --wait --no-deps web` | Startet nur die Oberfläche neu. Laufende Spiele bleiben bestehen; die Handys verbinden sich von selbst wieder. Weil dabei kurz alle Verbindungen abreißen, hält ein laufender Abend an, und der Raum-Admin setzt ihn fort. |
| `docker compose up --detach --wait --no-deps server` | Startet nur den Server neu. Räume, Plätze und Punktestände bleiben; ein laufender Abend ist danach angehalten, behält seine Restzeit, und der Raum-Admin setzt ihn fort. |
| `docker compose down` | Hält alle Container an und entfernt sie. Die Daten bleiben im Volume erhalten. |
| `docker compose down --volumes` | Wie oben, löscht aber auch alle Räume unwiderruflich |

Nach einer Änderung an `.env` übernimmt `docker compose up --detach --wait` die neuen Werte.

### Abbilder aus GitHub

Der Workflow `.github/workflows/build.yml` prüft jeden Pull Request und jeden Push auf `main` mit allen Tests: Server-Tests, Prüfungen und Browser-Tests der Oberfläche und die Compose-Tests gegen die drei Container. Danach baut er die Abbilder für `linux/amd64` und `linux/arm64` und legt sie in der GitHub-Registry ab:

| Abbild | Tags |
|---|---|
| `ghcr.io/marc2016/friendsduel-server` | `latest` und `sha-<commit>` bei jedem Push auf `main`; `1.2.0` und `1.2` bei einem Git-Tag `v1.2.0` |
| `ghcr.io/marc2016/friendsduel-web` | ebenso |

Bei Pull Requests werden die Abbilder nur zur Probe gebaut (für `amd64`) und nicht abgelegt. Eine neue Version entsteht mit einem Git-Tag, etwa `git tag v1.2.0 && git push origin v1.2.0`.

Lädt `docker compose pull` die Abbilder nicht (`denied` oder `unauthorized`), sind die Pakete in der Registry noch privat. Entweder in den Paket-Einstellungen auf GitHub die Sichtbarkeit auf „Public“ stellen oder sich vorher mit einem Token mit dem Recht `read:packages` anmelden: `docker login ghcr.io -u <github-name>`.

### Abbilder selbst bauen

Wer aus dem eigenen Arbeitsstand bauen will, nimmt `compose.build.yaml` dazu. Sie baut beide Abbilder aus diesem Repository und nennt sie `friendsduel-server:local` und `friendsduel-web:local`:

```
docker compose -f compose.yaml -f compose.build.yaml up --detach --build --wait
```

Der erste Bau lädt Maven- und npm-Pakete und dauert einige Minuten. Alle übrigen Befehle dieses Abschnitts gelten dann ebenso, jeweils mit `-f compose.yaml -f compose.build.yaml`; bequemer ist `COMPOSE_FILE=compose.yaml:compose.build.yaml` in `.env`.

### Einstellungen im Compose-Betrieb

| Umgebungsvariable in `.env` | Standard | Wirkung |
|---|---|---|
| `FRIENDSDUEL_DB_PASSWORD` | keiner, muss gesetzt sein | Passwort, mit dem sich `server` bei der Datenbank in `db` anmeldet. Die Datenbank übernimmt es nur, wenn ihr Volume neu angelegt wird; wer es danach in `.env` ändert, muss es auch in der Datenbank ändern, sonst startet der Server nicht. Für Sonderzeichen gilt dasselbe wie beim Geheimnis für den Admin-Bereich. |
| `FRIENDSDUEL_SITE_ADMIN_SECRET` | leer | Geheimnis für den Admin-Bereich unter `/admin`, siehe [Einstellungen des Betreibers](#einstellungen-des-betreibers). Ohne Geheimnis kann sich niemand anmelden. Umlaute und andere Zeichen außerhalb von ASCII sind erlaubt; `.env` muss dafür als UTF-8 gespeichert sein. Enthält das Geheimnis `$`, `#`, Leerzeichen oder Anführungszeichen, gehört es in einfache Anführungszeichen, etwa `FRIENDSDUEL_SITE_ADMIN_SECRET='Sesam öffne dich'`. |
| `FRIENDSDUEL_TEST_ROUND_ENABLED` | `false` | Optionaler Startwert: `true` bietet die Testrunde in der Auswahl der Rundentypen an, solange der Hauptadmin sie im Admin-Bereich nie umgeschaltet hat. Danach gilt die dort gespeicherte Einstellung, siehe [Lokal starten](#lokal-starten). |
| `FRIENDSDUEL_PORT` | `8000` | Port des Rechners, unter dem `web` erreichbar ist |
| `FRIENDSDUEL_VERSION` | `latest` | Welche Abbilder Compose aus der GitHub-Registry lädt: `latest` ist der neueste Stand von `main`, eine Versionsnummer wie `1.2.0` oder `1.2` hält den Betrieb auf einer Version fest. |
| `FRIENDSDUEL_TMDB_API_KEY` | leer | Optionaler Startwert für den API-Schlüssel von TMDB, siehe [Rundentyp „Filmplakate“](#rundentyp-filmplakate). Er gilt, solange der Hauptadmin im Admin-Bereich nie einen Schlüssel gespeichert oder entfernt hat; danach gilt der dort gespeicherte Stand. Leer oder nicht gesetzt gilt wie kein Schlüssel. Der Startwert wird nicht bei TMDB geprüft. |

Ablageort der Daten: Räume, Plätze, der Fragenkatalog und der Katalog von „Wer bin ich?“ liegen in der Datenbank `friendsduel` im Container `db`, deren Dateien auf dem Docker-Volume `friendsduel_db`. Es übersteht Neustarts, Neubauten und `docker compose down`. Der Container `server` speichert selbst nichts.

Der Fragenkatalog besteht aus den Tabellen `categories` (Kategorien mit Anzeigenamen und Reihenfolge), `questions` (eine Zeile je Frage: Kategorie, ob sie eingeschaltet ist, und in `content` Fragetext und Antworten mit Punkten und Synonymen) und `question_usage` (wann jede Frage zuletzt gestellt wurde und wie oft). Beim ersten Start legt der Server ihn mit 400 Startfragen in 8 Kategorien an; spätere Starts und Updates setzen ihn nicht zurück. Bis es eine Pflege-Seite gibt, lassen sich Fragen nur direkt in der Datenbank ändern, zum Beispiel abschalten:

```
docker compose exec -T db psql -U friendsduel -d friendsduel -c "UPDATE questions SET enabled = false WHERE id = 'q0001'"
```

Eine Frage, die gegen die Regeln für Fragen verstößt oder deren `content` sich nicht lesen lässt, bleibt in der Datenbank, wird aber nicht verwendet; das Log des Servers (`docker compose logs server`) nennt sie mit Kennung und Grund.

Die Mehrheitsfragen für „Mehrheit gewinnt“ liegen ebenso in der Datenbank, in den Tabellen `majority_packs` (Pakete mit Anzeigenamen und Reihenfolge), `majority_questions` (eine Zeile je Frage: Paket, ob sie eingeschaltet ist, und in `content` Fragetext, Schwierigkeit und wahrscheinliche Antworten mit Anteil und Formen) und `majority_usage` (wann jede Frage zuletzt gestellt wurde und wie oft). Beim ersten Start legt der Server sie mit den 586 geprüften Fragen in 4 Paketen an; spätere Starts und Updates setzen sie nicht zurück. Abschalten geht wie beim Fragenkatalog, etwa mit `UPDATE majority_questions SET enabled = false WHERE id = 'maj-al-0001'`, und ungültige Fragen nennt ebenso das Log. Die Sicherung per `pg_dump` unten umfasst die Mehrheitsfragen samt ihrer Nutzung.

Der Katalog von „Wer bin ich?“ besteht ebenso aus den Tabellen `whoami_packs` (Pakete mit Anzeigenamen und Reihenfolge), `whoami_terms` (eine Zeile je Begriff: Paket, ob er eingeschaltet ist, und in `content` Begriff, Kategorie, Schwierigkeit, gültige Formen und Eigenschaften) und `whoami_usage` (wann jeder Begriff zuletzt gespielt wurde und wie oft). Beim ersten Start legt der Server ihn mit 1.030 geprüften Begriffen in 5 Paketen an; spätere Starts und Updates setzen ihn nicht zurück. Begriffe lassen sich wie Fragen nur direkt in der Datenbank ändern, zum Beispiel abschalten:

```
docker compose exec -T db psql -U friendsduel -d friendsduel -c "UPDATE whoami_terms SET enabled = false WHERE id = 'wer-pr-0001'"
```

Ein Begriff, der gegen die Regeln für Begriffe verstößt oder dessen `content` sich nicht lesen lässt, bleibt in der Datenbank, wird aber nicht verwendet; das Log des Servers nennt ihn mit Kennung und Grund.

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

Die Sicherung umfasst auch den Fragenkatalog samt der Angaben, wann welche Frage gestellt wurde, den Katalog von „Wer bin ich?“ samt der Angaben, wann welcher Begriff gespielt wurde, und die Einstellungen des Admin-Bereichs, darunter einen dort gespeicherten TMDB-Schlüssel im Klartext; eine Sicherung gehört deshalb nicht in fremde Hände. Beim Einspielen löscht die Sicherung zuerst die vorhandenen Tabellen. Danach gilt genau der gesicherte Stand; Räume, die erst nach der Sicherung entstanden sind, gibt es nicht mehr, und Änderungen am Fragenkatalog seit der Sicherung sind verloren. Der Server muss dabei angehalten sein, weil er seine Räume im Speicher hält und beim Herunterfahren noch einmal alle speichert.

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

Die Sperre nach Fehlanmeldungen im Admin-Bereich trifft im Compose-Betrieb nur das Gerät, das sie ausgelöst hat: `web` hängt die Adresse des Geräts an `X-Forwarded-For` an, und der Server glaubt dieser Angabe nur, wenn sie von `web` kommt (`FRIENDSDUEL_TRUSTED_PROXY=web`, fest in `compose.yaml`). Läuft vor `web` ein weiterer Proxy, etwa für HTTPS, sieht der Server dessen Adresse als die des Geräts, und eine Sperre trifft alle, die über diesen Proxy kommen.

### Rundentyp „Filmplakate“

Der Rundentyp „Filmplakate“ holt Filme und Plakate von [TMDB](https://www.themoviedb.org) und erscheint nur, wenn ein TMDB-Schlüssel eingerichtet ist. So schaltet man ihn ein:

1. Bei TMDB ein kostenloses Konto anlegen und unter Einstellungen → API (<https://www.themoviedb.org/settings/api>) einen API-Schlüssel beantragen. Der API-Schlüssel (v3) und das Lesezugriffs-Token (v4) gehen beide.
2. Als Hauptadmin unter `/admin` anmelden und den Schlüssel im Abschnitt „Einstellungen“ eintragen und speichern. Der Server fragt einmal bei TMDB nach, ob der Schlüssel gilt, und speichert ihn nur dann. Lehnt TMDB ihn ab, steht am Feld „TMDB hat diesen Schlüssel nicht angenommen.“; ist TMDB nicht erreichbar, steht dort „TMDB ist gerade nicht erreichbar. Der Schlüssel wurde nicht gespeichert.“, und in beiden Fällen bleibt der bisherige Stand. Leerzeichen am Anfang und Ende zählen nicht.
3. „Filmplakate“ steht sofort in der Auswahl der Rundentypen, ohne Neustart, auch in einem schon geöffneten Einstellungsmenü.

Ein eingerichteter Schlüssel lässt sich dort jederzeit durch einen anderen ersetzen, der ebenso geprüft wird, oder mit „Entfernen“ entfernen; danach bietet keine Lobby „Filmplakate“ mehr an, und der Server stellt keine neuen Anfragen an die TMDB-API mehr. Einträge „Filmplakate“, die schon in einer Playlist stehen, bleiben dort.

Alternativ trägt man den Schlüssel als Startwert in `.env` ein, etwa `FRIENDSDUEL_TMDB_API_KEY=0123456789abcdef`, und führt `docker compose up --detach --wait` aus. Der Startwert wird nicht geprüft und gilt nur, solange der Hauptadmin im Admin-Bereich nie einen Schlüssel gespeichert oder entfernt hat; danach wirkt eine Änderung in `.env` nicht mehr, auch nicht nach einem Neustart.

Mit Schlüssel verbindet sich `server` von selbst mit `api.themoviedb.org`: Er lädt beim Start einen Vorrat bekannter Filme, erneuert ihn täglich und versucht es nach einem Fehler alle 5 Minuten wieder. Dafür hängt `server` zusätzlich am Netz `egress`, das ins Internet führt; `db` bleibt allein im internen Netz, und von außen erreichbar ist weiterhin nur `web`. Ohne Schlüssel baut der Server keine Verbindung nach außen auf, außer für die Plakatbilder einer Runde „Filmplakate“, die beim Entfernen des Schlüssels schon lief (über `image.tmdb.org`, ohne Schlüssel); sonst ist das Netz `egress` nur angelegt. Lehnt TMDB den Schlüssel später ab, etwa einen ungeprüften Startwert oder einen bei TMDB widerrufenen Schlüssel, oder ist TMDB nicht erreichbar, steht das in `docker compose logs server`, beim abgelehnten Schlüssel mit dem Hinweis, ihn im Admin-Bereich zu ersetzen; eine Runde „Filmplakate“ zeigt dann allen kurz „Gerade können keine Filmplakate geladen werden.“ und endet ohne Punkte, und der Abend geht weiter.

Die Daten der API sind für nicht kommerzielle Nutzung frei, wenn TMDB als Quelle genannt wird. Wer seinen Schlüssel einträgt, stimmt selbst den [Nutzungsbedingungen von TMDB](https://www.themoviedb.org/api-terms-of-use) zu. FriendsDuel nennt die Quelle bei den Einstellungen des Rundentyps, in der Fußzeile des Fernsehers und auf den Handys mit dem Hinweis „Diese Anwendung verwendet die TMDB-API, wird aber von TMDB weder unterstützt noch zertifiziert.“

Wird der Schlüssel entfernt, spielt eine Runde „Filmplakate“, die schon läuft, ihre schon gewählten Plakate zu Ende und vergibt die Punkte wie sonst; ihre Plakatbilder erscheinen weiter, und muss der Server eines davon neu laden, nimmt er statt eines Plakats ohne Schrift das normale Plakat. Eine Runde „Filmplakate“, die erst danach beginnt, zeigt allen kurz „Gerade können keine Filmplakate geladen werden.“ und endet ohne Punkte, und der Abend geht weiter. Räume mit einer Runde „Filmplakate“ in der Playlist überstehen auch einen Neustart ohne Schlüssel wie jeder andere Raum: Sie sind unter ihrem Code da, ihre Spieler kehren auf ihre Plätze zurück, und die Runde steht weiter in der Playlist.

## Voraussetzungen für die Entwicklung

- Java 21
- Node 22 mit npm 10
- Docker mit dem Compose-Plugin (`docker compose version`), für die Datenbank beim lokalen Start und für die Server-Tests
- Linux oder macOS (die npm-Skripte rufen `./mvnw` auf)

Maven muss nicht installiert sein, `server/mvnw` lädt es selbst.

## Lokal starten

Zwei Terminals, beide vom Wurzelverzeichnis des Repositories aus.

Terminal 1, der Server auf Port 8080:

```
cd server
./mvnw spring-boot:run
```

Der Server startet dabei seine PostgreSQL-Datenbank aus `server/compose.yaml` selbst als Docker-Container `friendsduel-dev-db-1` und verbindet sich mit ihr; einzurichten ist nichts. Die Datenbank ist nur von diesem Rechner aus erreichbar, auf einem zufälligen Port. Beim Beenden des Servers hält er den Container an; Räume und Plätze bleiben darin bis zum nächsten Start erhalten. Wer lokal mit leerer Datenbank beginnen will, entfernt den Container samt Daten bei beendetem Server mit `docker compose down --volumes` in `server/`. Das gilt auch für Testkonten (`e2e_…`) und Räume, die Browser-Tests vor ihren eigenen Testdatenbanken hier hinterlassen haben. Ohne laufendes Docker startet der Server nicht.

Terminal 2, die Oberfläche auf Port 5173:

```
cd web
npm install
npm run dev
```

Dann <http://localhost:5173> im Browser öffnen, Spitzname eingeben, Figur bauen, Team wählen und „Raum eröffnen“ drücken. Die Lobby zeigt den Raum-Code, den Einladungslink und beide Teams.

Wer mitspielen will, öffnet in einem anderen Browser oder in einem privaten Fenster den Einladungslink oder gibt dort auf der Startseite den Raum-Code ein und drückt „Raum suchen“. Ein zweites normales Fenster desselben Browsers eignet sich dafür nicht: Der Browser merkt sich seinen Platz und kehrt in jedem seiner Fenster auf ihn zurück, statt die Beitrittsseite zu zeigen. Auf der Beitrittsseite Spitzname eingeben, Figur bauen, Team wählen und „Beitreten“ drücken. Im Baukasten für die Figur wählt man Stufe, Hautfarbe, Frisur oder Kopfbedeckung, Haarfarbe, Oberteil mit Farbe und bis zu drei Extras; die Vorschau zeigt jede Wahl sofort, mit einem Schal in der Farbe des gewählten Teams, und „Zufall“ würfelt eine ganze Figur. Das Gerät merkt sich die Figur und wählt sie beim nächsten Eröffnen oder Beitreten wieder vor, sonst steht dort eine Zufallsfigur. Nach dem Beitritt bleibt die Figur fest; alle Teilnehmer und die Zuschaueransicht sehen sie. In der Lobby kann jeder das Team wechseln oder den Raum verlassen; alle sehen jede Änderung sofort.

Der Raum-Admin verwaltet den Raum über den Knopf „Einstellungen“, den er in jeder Phase hat. Das Menü hat fünf Abschnitte:

- **Raum:** Raum-Code und Einladungslink, in der Lobby die Zahl der Spielerplätze, in jeder Phase der Look des Raums und „Raum schließen“ nach einer Rückfrage; alle landen dann mit einer Meldung auf der Startseite. Als Look stehen „Pixel“, „Primetime“ und „Comic-Pop“ zur Wahl, der aktuelle ist markiert. Ein Wechsel ändert nur das Aussehen, nicht Punkte, Zeit oder Spielzug, auch mitten in einer Runde; alle Geräte des Raums folgen sofort ohne Neuladen, auch wer später beitritt. Ein neuer Raum beginnt mit dem Standard-Look Pixel, Startseite und Admin-Bereich zeigen immer Pixel, die Beitrittsseite den Look des Raums.
- **Playlist:** in der Lobby Rundentyp wählen und „Zur Playlist hinzufügen“ drücken; Einträge lassen sich verschieben, entfernen und mit einem Multiplikator von ×1 bis ×5 versehen. Während des Abends steht die Playlist fest.
- **Spiele:** die Einstellungen jeder Runde der Playlist, in der Lobby änderbar.
- **Spieler:** Spieler ins andere Team verschieben (nicht während einer Runde), entfernen und zum Raum-Admin machen.
- **Punkte:** die Punkte je Runde mit Multiplikator, übersprungene Runden und alle Korrekturen; während des Abends lässt sich der Punktestand eines Teams korrigieren.

Alle anderen sehen die Playlist in der Lobby, ändern können sie nichts. Zur Auswahl steht immer das Umfragebrett, dazu „Filmplakate“, wenn ein TMDB-Schlüssel eingerichtet ist, und die Testrunde, wenn sie eingeschaltet ist (siehe unten).

Das **Umfragebrett** spielt Fragen aus dem Fragenkatalog wie „Nenne etwas, das man morgens als Erstes macht.“: Die Antworten einer Umfrage stehen verdeckt auf dem Brett, die häufigste oben. Im Abschnitt „Spiele“ stellt der Raum-Admin je Runde die Zahl der Fragen (1 bis 10), eine Kategorie oder den ganzen Katalog, die Zahl der Antworten auf dem Brett, die vier Zeitlimits (Buzzern, Antwort im Duell, Zug im Teamspiel, Klauen; je 5 bis 300 Sekunden) und ob geklaut werden darf ein. Je Frage buzzern die beiden Vorderen der Teams; wer zuerst buzzert, tippt eine Antwort, das andere Team darf kontern, und wer die bessere Antwort hat, bekommt die Kontrolle. Dann tippen die Spieler dieses Teams reihum Antworten: Treffer decken ihren Platz auf und kommen in den Topf, falsche Antworten und abgelaufene Zeit sind Strikes. Nach dem dritten Strike darf das andere Team klauen: Alle seine Spieler schlagen Antworten vor, einer reicht ein; trifft er, gehört dem klauenden Team der Topf, sonst dem Team mit der Kontrolle. Danach deckt die Auflösung die übrigen Antworten von unten nach oben auf. Die Erkennung verzeiht Groß- und Kleinschreibung, Umlaute, Artikel und kleine Tippfehler; hat sie eine richtige Antwort verkannt, wählt der Raum-Admin auf seinem Handy „Doch richtig“ und den Platz, bis die nächste Eingabe gewertet ist. Die gewonnenen Töpfe zählen am Ende der Runde als ihre Punkte. Der Fernseher zeigt das Brett groß, aber nie verdeckte Antworten oder die Vorschläge des klauenden Teams. Ein entfernter Spieler fällt aus der Reihenfolge der Runde, wer während der Runde beitritt, spielt ab der nächsten mit, und nach einem Neustart des Servers geht die Runde mit demselben Brett weiter.

Hat die Playlist mindestens eine Runde und jedes Team einen verbundenen Spieler, startet der Raum-Admin mit „Abend starten“. Ab dann ist die Playlist gesperrt, die Runden laufen in ihrer Reihenfolge, und die Punkte jeder Runde zählen mal ihrem Multiplikator. Nach jeder Runde außer der letzten folgt die Rundenpause: Sie zeigt, welche Runde als Nächstes kommt und wie oft sie zählt; die nächste Runde beginnt, sobald alle verbundenen Spieler „Bereit“ gedrückt haben, auch wenn sich der letzte, der noch nicht bereit war, dafür trennt, oder sobald der Raum-Admin „Nächste Runde starten“ drückt. Nach der letzten Runde sehen alle das Ergebnis, und der Raum-Admin führt mit „Zurück in die Lobby“ alle in die Lobby desselben Raums zurück; Spieler, Teams und Playlist bleiben, der nächste Abend beginnt wieder bei 0 Punkten.

Während des Abends hat nur der Raum-Admin unter dem Spiel eine Bedienleiste mit „Anhalten“, „Fortsetzen“ und „Runde überspringen“. Mit „Anhalten“ und „Fortsetzen“ hält er den Abend in einer Runde oder in der Rundenpause an; solange angehalten ist, stehen alle Zeitlimits still, niemand kann buzzern oder sich bereit melden, und alle sehen statt „Am Zug“ den Hinweis. Ist bei einem Team kein Spieler mehr verbunden, weil er sich getrennt hat, entfernt oder verschoben wurde, hält das Spiel von selbst an und nennt das fehlende Team als Grund; fehlt ein Team erst, während das Spiel schon angehalten ist, etwa nach „Anhalten“ oder einem Neustart des Servers, nennt der Hinweis es zusätzlich; weiter geht es erst, wenn der Raum-Admin fortsetzt, auch ohne das Team. Überspringen beendet die laufende Runde ohne Punkte. Eine Korrektur im Abschnitt „Punkte“ ändert den Stand eines Teams um einen Betrag, nach dem er zwischen 0 und 99 999 liegen muss; alle Teilnehmer, auch der Fernseher, sehen sie kurz als Hinweis wie „Punkte korrigiert: Rot +20“. Wird ein Spieler entfernt, der gerade an der Reihe war und nicht bloß einer von allen, die gerade handeln dürfen, zählt das wie ein abgelaufenes Zeitlimit. Verschobene Spieler stehen am Ende der Reihenfolge ihres neuen Teams.

Für einen Fernseher oder einen zweiten Bildschirm gibt es die Zuschaueransicht: Einladungslink öffnen oder auf der Startseite den Raum-Code suchen und auf der Beitrittsseite „Zuschauen“ drücken, ohne Spitznamen und ohne Team. Sie belegt keinen Platz, auch nicht im vollen Raum, und mehrere Bildschirme können denselben Raum zeigen. Sie ist für ein großes Querformat gebaut: in der Lobby Raum-Code, Beitrittsadresse und die Spieler nach Teams, während des Abends Punktestand, Runde, Inhalt der Runde, wer am Zug ist, Restzeit und weiterhin den Raum-Code, am Ende das Ergebnis. Sie zeigt nur, was beide Teams sehen dürfen, bietet außer dem Lautsprecher-Knopf für den Ton keine Bedienelemente und zählt bei der Bereitschaft nicht mit. Ihre Adresse endet auf `/zuschauen`; nach einem Verbindungsabbruch oder Neuladen zeigt sie von selbst wieder den aktuellen Stand.

Nur die Zuschaueransicht spielt Ton, die Handys der Spieler bleiben stumm: ein Buzzer-Klang, wenn jemand buzzert, ein Klang zum Start jeder Runde, ein heller Ton, wenn ein Team Punkte bekommt, und eine Fanfare beim Sieg. Die Klänge spielen nur, wenn es gerade passiert, nie nachträglich nach einem Verbindungsabbruch oder Neuladen. Der Ton ist von Anfang an eingeschaltet. Erlaubt der Browser Ton erst nach einer Berührung, zeigt die Zuschaueransicht nach jedem Öffnen oder Neuladen unten das Band „🔊 Ton an – einmal klicken oder tippen“: einmal irgendwo auf die Ansicht klicken oder tippen, dann verschwindet das Band, und ab da ist alles Folgende zu hören. Bis dahin läuft das Spiel auf dem Bildschirm ganz normal weiter, nur ohne Ton. Der runde Lautsprecher-Knopf unten rechts schaltet den Ton stumm (🔇) und wieder ein (🔊); das Gerät merkt sich das auch über ein Neuladen hinaus, und stumm geschaltet erscheint kein Band. Der Knopf ändert nichts am Spiel und wirkt nur auf diesem Bildschirm.

Während des Abends kann niemand selbst das Team wechseln oder den Raum verlassen. Wer das Spiel schließt, gilt als getrennt und behält Platz und Team; derselbe Browser kehrt auf seinen Platz zurück. Wer während einer Runde beitritt, sieht sofort mit und spielt ab der nächsten Runde mit. Wie ein Rundentyp in den Ablauf eingehängt wird, beschreibt `docs/rundentypen.md`.

Der Server speichert jeden Raum mit Spielern, Teams, Playlist, Punktestand und Stelle im Ablauf sowie die Plätze, auf die Browser zurückkehren. Nach einem Neustart des Servers besteht jeder Raum weiter; die Browser kehren von selbst auf ihre Plätze zurück. Ein laufender Abend ist danach angehalten, seine Zeitlimits behalten die Restzeit vom Zeitpunkt des Neustarts, und der Raum-Admin setzt ihn fort. Ein Raum, in dem 24 Stunden lang kein Spieler verbunden war, wird gelöscht, auch wenn noch eine Zuschaueransicht verbunden ist; sein Code führt dann zur Meldung, dass es den Raum nicht gibt, und eine verbliebene Zuschaueransicht kehrt mit der Meldung „Diesen Raum gibt es nicht mehr.“ auf die Startseite zurück.

Der Hauptadmin öffnet <http://localhost:5173/admin> und meldet sich mit dem Geheimnis aus der Server-Konfiguration an (siehe unten). Er sieht alle Räume mit Code, Stand im Ablauf, Zahl der Spieler und der Verbundenen, Eröffnung und letzter Aktivität; die Übersicht aktualisiert sich von selbst. Mit „Schließen“ und der Bestätigung „Ja, schließen“ löscht er einen Raum: Alle Spieler und Zuschaueransichten kehren mit der Meldung „Dieser Raum wurde geschlossen.“ auf die Startseite zurück, und der Code gilt nicht mehr. In laufende Spiele greift er nicht ein und sieht keine verdeckten Inhalte; wer mitspielen will, tritt einem Raum wie jeder andere bei.

Im Abschnitt „Einstellungen“ des Admin-Bereichs sieht der Hauptadmin, ob ein TMDB-Schlüssel eingerichtet ist, trägt ihn ein, ersetzt oder entfernt ihn, siehe [Rundentyp „Filmplakate“](#rundentyp-filmplakate). Den Schlüssel selbst zeigt der Admin-Bereich nie, auch nicht nach dem Speichern; das Feld ist ein leeres Passwortfeld. Dort schaltet der Hauptadmin auch die Testrunde ein und aus. Das gilt sofort, ohne Neustart: Jede Lobby bietet sie gleich an oder nicht mehr an, auch in einem schon geöffneten Einstellungsmenü, und ein Raum mitten im Abend bei der Rückkehr in die Lobby. Testrunden, die schon in einer Playlist stehen, bleiben dort, lassen sich weiter einstellen, verschieben und entfernen und werden gespielt, auch nach einem Neustart. Der Server speichert die Einstellung dauerhaft. Ein gespeicherter Wert hat Vorrang vor dem Startwert aus `FRIENDSDUEL_TEST_ROUND_ENABLED` bzw. `friendsduel.test-round.enabled`; der Startwert gilt nur, solange der Hauptadmin die Testrunde nie umgeschaltet hat, und eine spätere Änderung des Startwerts wirkt dann nicht mehr.

Die Oberfläche reicht `/ws` an den Server auf Port 8080 weiter und hängt dabei wie im Compose-Betrieb die Adresse des Browsers an `X-Forwarded-For` an. Läuft der Server nicht, meldet die Startseite beim Eröffnen „Keine Verbindung zum Server“.

### Konten

Gäste spielen wie bisher ohne Konto. Wer seine Abende gezählt haben will, gibt auf der Startseite Benutzername und Passwort ein und drückt „Registrieren“. Der Benutzername hat 3 bis 20 Zeichen aus den Buchstaben A bis Z, Ziffern, `-` und `_` und ist eindeutig, ohne Unterschied zwischen Groß- und Kleinschreibung; das Passwort hat mindestens 8 Zeichen. Auf einem anderen Gerät meldet man sich mit „Anmelden“ an. Das Gerät bleibt angemeldet, auch über ein Schließen des Browsers hinaus, bis man sich abmeldet. Nach 5 falschen Anmeldungen hintereinander lehnt der Server weitere Versuche von derselben Netzadresse 5 Minuten lang ab, getrennt von der Sperre des Admin-Bereichs.

- **Profil:** unter `/profil`, auf der Startseite über „Profil“. Hier speichert man Spitzname und Figur, die beim Eröffnen und Beitreten vorgewählt sind, und sieht gespielte und gewonnene Abende, die Siegquote und den Verlauf mit Datum, Endstand und den Spitznamen beider Teams. „Passwort ändern“ verlangt das bisherige Passwort; danach sind alle anderen Geräte abgemeldet. „Konto löschen“ verlangt das Passwort zur Bestätigung und entfernt Anmeldung, Spitzname, Figur, Zahlen und Verlauf; alle Geräte sind abgemeldet, und der Benutzername ist wieder frei. In den Verläufen der anderen bleibt der Spitzname von damals stehen.
- **Bestenliste:** unter `/bestenliste`, nur für Angemeldete. Sie zeigt alle Konten mit mindestens einem gezählten Abend, geordnet nach Siegen, dann Siegquote, dann gespielten Abenden; Gleichstand teilt sich einen Platz.
- **Im Raum:** Wer angemeldet eröffnet oder beitritt, sitzt auf einem Platz seines Kontos. Jeder Abend, der bis zum Ergebnis gespielt wird, zählt für jeden Platz mit Konto genau einmal, auch wenn der Spieler beim Ergebnis gerade getrennt ist; für Gäste wird nichts gezählt. Tritt dasselbe Konto von einem zweiten Gerät bei, zieht der Platz dorthin um, und das erste Gerät kehrt mit einer Meldung auf die Startseite zurück. Jeder Spieler hat im Raum den Knopf „Konto“ zum Anmelden und Abmelden, ohne den Platz zu verlassen. Eine Anmeldung dort gilt erst beim nächsten Beitritt. Wer sich auf dem Gerät mit dem Platz abmeldet oder sein Konto löscht, spielt auf demselben Platz als Gast weiter, und der Abend zählt für ihn nicht mehr. Abmeldungen auf anderen Geräten, durch „Passwort ändern“ oder durch den Hauptadmin lassen den Platz beim Konto.

Im Admin-Bereich zeigt der Abschnitt „Konten“ jedes Konto mit Benutzername, Spitzname, Datum der Registrierung und Zahl der gezählten Abende, aber nie ein Passwort. Hat jemand sein Passwort vergessen, drückt der Hauptadmin bei dessen Konto „Passwort zurücksetzen“, gibt ein neues Passwort mit mindestens 8 Zeichen ein und drückt „Festlegen“; das bisherige kennt er nicht und braucht es nicht. Danach sind alle Geräte des Kontos abgemeldet, Zahlen, Verlauf, Spitzname und Figur bleiben, und ein Platz in einem Raum bleibt beim Konto. Das neue Passwort gibt er dem Spieler selbst weiter, der es im Profil gleich ändern kann. Mit „Löschen“ und der Bestätigung „Ja, löschen“ löscht er ein Konto mit derselben Wirkung wie der Spieler selbst; ein Platz des Kontos in einem laufenden Raum spielt als Gast weiter.

### Datenschutz

Der Server speichert für ein Konto nur Benutzername, Spitzname, Figur, Registrierungsdatum, das Passwort als BCrypt-Hash und die SHA-256-Hashes der Anmelde-Schlüssel angemeldeter Geräte; weder Passwort noch Schlüssel lassen sich daraus oder aus einer Datensicherung zurückgewinnen. Dazu kommen die gezählten Abende mit Raum-Code, Zeitpunkt, Endstand und je Platz Spitzname und Team. Darin stehen auch die Spitznamen der Gäste, die mitgespielt haben, als reiner Text, und sie bleiben dort, auch wenn ein Konto gelöscht wird. E-Mail-Adressen, Netzadressen oder Geräteangaben speichert der Server nicht; die Zählung der Fehlanmeldungen liegt nur im Speicher und beginnt nach einem Neustart neu. Der Anmelde-Schlüssel liegt im Browser im `localStorage`, wie der Platz-Schlüssel.

Einen im Admin-Bereich gespeicherten TMDB-Schlüssel speichert der Server im Klartext in der Tabelle `site_settings` der Datenbank, weil er ihn für jede Anfrage an TMDB braucht; damit steht er auch in jeder Sicherung mit `pg_dump`. An einen Browser geht er nie, auch nicht an den Hauptadmin, und ins Log des Servers schreibt der Server ihn nicht, auch nicht bei Fehlern von TMDB.

## Einstellungen des Betreibers

| Einstellung | Umgebungsvariable | Standard | Wirkung |
|---|---|---|---|
| `friendsduel.site-admin.secret` | `FRIENDSDUEL_SITE_ADMIN_SECRET` | leer | Geheimnis, mit dem sich der Hauptadmin unter `/admin` anmeldet. Ohne Geheimnis kann sich niemand anmelden. Nach 5 falschen Geheimnissen hintereinander lehnt der Server weitere Versuche von derselben Netzadresse 5 Minuten lang ab; als Netzadresse zählt die zuletzt in `X-Forwarded-For` angehängte, wenn die Verbindung vom vertrauenswürdigen Proxy kommt, sonst die der Verbindung. |
| `friendsduel.trusted-proxy` | `FRIENDSDUEL_TRUSTED_PROXY` | `localhost` | Name oder Adresse des Proxys, dessen Angabe in `X-Forwarded-For` der Server glaubt. Lokal ist das der Entwicklungsserver der Oberfläche, im Compose-Betrieb der Container `web`. Von jedem anderen Absender zählt die Adresse der Verbindung, eine mitgeschickte Angabe wird übergangen. Der Name wird bei jeder Anmeldung neu aufgelöst; das Server-Abbild schaltet dafür den DNS-Zwischenspeicher der JVM ab (`-Dsun.net.inetaddr.ttl=0`), damit ein neu erstelltes `web` mit neuer Adresse sofort gilt. |
| `friendsduel.test-round.enabled` | `FRIENDSDUEL_TEST_ROUND_ENABLED` | `false` | Optionaler Startwert für die Testrunde („wer zuerst buzzert, bekommt die Punkte“), die nur der Prüfung der Plattform dient. `true` bietet sie in der Auswahl der Rundentypen an, solange der Hauptadmin sie im Admin-Bereich nie umgeschaltet hat; danach gilt die dort gespeicherte Einstellung, siehe [Lokal starten](#lokal-starten). |
| `friendsduel.tmdb.api-key` | `FRIENDSDUEL_TMDB_API_KEY` | leer | Optionaler Startwert für den API-Schlüssel (v3) oder das Lesezugriffs-Token (v4) von TMDB. Er gilt, solange der Hauptadmin im Admin-Bereich nie einen Schlüssel gespeichert oder entfernt hat; danach gilt der dort gespeicherte Stand, auch „kein Schlüssel“. Nur mit Schlüssel bietet der Server den Rundentyp „Filmplakate“ an und verbindet sich mit TMDB; ein leerer Wert gilt wie keiner. Siehe [Rundentyp „Filmplakate“](#rundentyp-filmplakate). |
| `friendsduel.tmdb.api-url` | `FRIENDSDUEL_TMDB_API_URL` | `https://api.themoviedb.org/3` | Nur für Tests: Basisadresse der TMDB-API, damit Tests auf eine Nachbildung zeigen können. Im Betrieb nicht setzen. |
| `friendsduel.tmdb.image-url` | `FRIENDSDUEL_TMDB_IMAGE_URL` | `https://image.tmdb.org/t/p` | Nur für Tests: Basisadresse der Plakatbilder von TMDB, damit Tests auf eine Nachbildung zeigen können. Im Betrieb nicht setzen. |

Zum Beispiel lokal mit eingeschalteter Testrunde und eingerichtetem Admin-Bereich, in `server/`:

```
FRIENDSDUEL_TEST_ROUND_ENABLED=true FRIENDSDUEL_SITE_ADMIN_SECRET=geheim ./mvnw spring-boot:run
```

## Prüfen

Server, in `server/`:

| Befehl | Prüft |
|---|---|
| `./mvnw test` | Tests. Braucht Docker: Die Tests starten einmal je Lauf einen eigenen PostgreSQL-Container und legen darin für jeden Spring-Kontext und jeden Speichertest eine frische, leere Datenbank an; die Datenbank aus `server/compose.yaml` bleibt dabei unberührt. |
| `./mvnw spotless:check` | Formatierung (`./mvnw spotless:apply` behebt sie) |
| `./mvnw verify` | Vollständiger Bau; Warnungen des Compilers gelten als Fehler |

Oberfläche, in `web/`:

| Befehl | Prüft |
|---|---|
| `npm run test` | Tests der Bausteine (Vitest) |
| `npm run lint` | ESLint |
| `npm run format:check` | Formatierung (`npm run format` behebt sie) |
| `npm run typecheck` | Erzeugt die Nachrichtentypen neu und prüft die Typen |
| `npm run build` | Erzeugt die Nachrichtentypen neu und baut die Oberfläche |
| `npm run e2e` | Browser-Tests (Playwright); startet Server (mit eingeschalteter Testrunde und dem Geheimnis `sesam-oeffne-dich` für den Admin-Bereich) und Oberfläche selbst, dazu für den Rundentyp „Filmplakate“ eine Nachbildung von TMDB auf Port 8091 und ein zweites Paar aus Server und Oberfläche mit einem Schlüssel für diese Nachbildung und demselben Geheimnis auf den Ports 8082 und 5174. Jedes Paar hat eine eigene Testdatenbank, auch wenn von außen eine Datenbank vorgegeben ist: das erste über `web/e2e/compose.db.yaml` (Compose-Projekt `friendsduel-e2e-db`), das zweite über `web/e2e/compose.poster-db.yaml` (Compose-Projekt `friendsduel-e2e-poster`), damit Einstellungen, die die Tests im Admin-Bereich des einen Paars speichern, das andere nicht sieht. Die Entwicklungsdatenbank `friendsduel-dev-db-1` bleibt unberührt. Die Testdatenbanken halten ihre Daten nur im Speicher, und jeder Lauf entfernt vor dem Start ihre Container: Jeder Lauf beginnt leer, auch nach einem abgebrochenen, und hinterlässt keine Daten, höchstens je einen angehaltenen, leeren Container; die Ports 8080, 5173, 8091, 8082 und 5174 müssen frei sein; braucht Docker, weil der Server dabei wie unter [Lokal starten](#lokal-starten) seine Datenbank startet |
| `npm run e2e:compose` | Browser-Tests gegen die drei Container: Abend über die eine Adresse, Neustart von `server` und von `web`, Sperre nur für das auslösende Gerät, ein Plakat der Runde „Filmplakate“ samt Plakatbildern über `/poster-images/` von `web`. Dafür startet `web/e2e-compose/compose.fake-tmdb.yaml` eine Nachbildung von TMDB als Dienst `tmdb` und richtet `server` mit Schlüssel und Basisadressen darauf ein; das echte TMDB wird nie gefragt. Baut die Abbilder aus dem Arbeitsstand mit `compose.build.yaml` (`docker compose build`), startet die Container als eigenes Compose-Projekt `friendsduel-e2e` auf Port 8090 und entfernt sie samt Volume danach wieder, auch wenn der Start scheitert. Braucht Docker; als zweites Gerät dient ein Container aus dem Abbild `node:22.23.5-bookworm-slim`. |

Für die Browser-Tests braucht Playwright einmalig einen Chromium: `npx playwright install chromium`.

## Änderungen planen mit OpenSpec

Jede Änderung beginnt mit einem Issue und wird als OpenSpec-Change unter `openspec/changes/<name>/` geplant. Zwei Regeln prüft der Workflow `.github/workflows/openspec.yml` bei jedem Pull Request (auch wenn nur die Beschreibung geändert wird) und bei jedem Push auf `main`:

- Jeder aktive Change, also jeder Ordner unter `openspec/changes/` außer `archive`, hat ein `proposal.md`, das in seinen ersten zehn Zeilen eine Zeile `Issue: #<n>` enthält, bei mehreren Issues `Issues: #<n>, #<m>`. Das Archiv wird nicht geprüft.
- Archiviert ein Pull Request einen Change, schließt seine Beschreibung jedes Issue dieses Change mit einem Schlüsselwort von GitHub, etwa `Closes #<n>` (auch `Fixes`, `Resolves` und ihre Formen). Ein Schlüsselwort gilt nur für die Nummer direkt dahinter: `Closes #12, #13` schließt nur #12, also `Closes #12, closes #13`. `Refs #<n>` schließt nichts.

Lokal, im Wurzelverzeichnis des Repositories, ohne Installation:

| Befehl | Prüft |
|---|---|
| `node scripts/check-openspec-issues.mjs` | nur die aktiven Changes |
| `node scripts/check-openspec-issues.mjs --base origin/main --pr-body pr.md` | dazu die Changes, die der Stand gegenüber `origin/main` archiviert, gegen die geplante PR-Beschreibung in `pr.md` |
| `node --test 'scripts/*.test.mjs'` | Tests des Skripts |

Das Skript endet mit Code 0 und „OpenSpec-Issues: alles verknüpft“, mit Code 1 und einer Zeile je Verstoß, oder mit Code 2 bei falschem Aufruf, fehlender Datei oder unbekannter Basis.
