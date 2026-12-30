# Selbst betreiben

FriendsDuel läuft auf jedem Rechner mit Docker und dem Compose-Plugin, auch auf einem Raspberry Pi. Diese Seite ist der Überblick. **Maßgeblich mit allen Einzelheiten ist [docs/betrieb.md](https://github.com/marc2016/FriendsDuel/blob/main/docs/betrieb.md).**

## In drei Schritten

1. Repository herunterladen und die Einstellungen anlegen: `cp .env.example .env`. In `.env` bei `FRIENDSDUEL_DB_PASSWORD` und `FRIENDSDUEL_SITE_ADMIN_SECRET` eigene, lange Geheimnisse eintragen.
2. Starten:
   ```
   docker compose pull
   docker compose up --detach --wait
   ```
3. <http://localhost:8000> öffnen, oder die Adresse des Rechners mit Port 8000. Alle Handys und Bildschirme nutzen diese eine Adresse.

Es laufen drei Container: `web` (Oberfläche, einzig von außen erreichbar), `server` (Spielregeln) und `db` (PostgreSQL). Die Abbilder baut GitHub für `amd64` und `arm64`. Für den Look 3D-Show liefert `web` eine 3D-Engine (Godot, WebAssembly) mit, gepackt etwa 9,6 MB; nur Geräte, die den Look zeigen, laden sie. Wer die Abbilder selbst baut, lädt dabei einmal Godot (etwa 76 MB). Mit `FRIENDSDUEL_VERSION` hält man den Betrieb auf einer Version fest, Standard ist `latest`, der neueste Stand von `main`.

## Im Internet: mit HTTPS

Im eigenen WLAN genügt HTTP. Sobald der Server aus dem Internet erreichbar ist, gehört HTTPS davor. Ohne HTTPS geben Browser auch kein Mikrofon für Antworten per Sprache frei.

- **Ohne eigenen Proxy:** Domain auf den Rechner zeigen lassen, Ports 80 und 443 freigeben und in `.env` `FRIENDSDUEL_DOMAIN=spiel.example.de` und `COMPOSE_FILE=compose.yaml:compose.https.yaml` eintragen. Dann holt sich Caddy das Zertifikat selbst.
- **Mit eigenem Proxy** (nginx, Traefik, Caddy, Tunnel): auch die WebSocket-Verbindung unter `/ws` weiterreichen, den Host unverändert lassen und `FRIENDSDUEL_PROXIES_IN_FRONT=1` setzen. Ein Beispiel für nginx steht in [docs/betrieb.md](https://github.com/marc2016/FriendsDuel/blob/main/docs/betrieb.md#betrieb-mit-https).

## Die wichtigsten Handgriffe

| Was | Wie |
|---|---|
| Update | Wartungsmodus an (siehe unten), `docker compose pull`, dann `docker compose up --detach --wait`. Räume und Punkte bleiben, ein laufender Abend ist danach angehalten. |
| Läuft alles? | `docker compose ps` |
| Log des Servers | `docker compose logs -f server` |
| Sicherung | `docker compose exec -T db pg_dump --clean --if-exists -U friendsduel friendsduel > friendsduel.sql` |
| Wiederherstellen | Server anhalten, Sicherung mit `psql` einspielen, Server starten; die genauen Befehle stehen in [docs/betrieb.md](https://github.com/marc2016/FriendsDuel/blob/main/docs/betrieb.md#einstellungen-im-compose-betrieb) |

Eine Sicherung enthält auch im Admin-Bereich gespeicherte Schlüssel im Klartext und gehört nicht in fremde Hände.

## Der Admin-Bereich

Eine Anmeldung im Admin-Bereich hält 90 Tage ab dem letzten Besuch, ein neues Geheimnis beendet alle.

Unter `/admin` meldet sich der **Hauptadmin** mit dem Geheimnis aus `FRIENDSDUEL_SITE_ADMIN_SECRET` an. Er kann einzelnen Konten die Rolle **Super-Admin** geben; die melden sich mit Benutzername und Passwort an und haben dieselben Rechte, und das Protokoll nennt, wer was getan hat.

| Abschnitt | Was man dort tut |
|---|---|
| Übersicht | Stand des Servers und alle Räume; Räume schließen oder bei einem hängenden Abend helfen |
| Meldungen | was Spieler über „Problem melden“ schicken, etwa eine falsche Frage |
| Statistik | Räume, Spieler und gespielte Spiele der letzten 7, 30 oder 90 Tage |
| Konten | Konten ansehen, Passwörter zurücksetzen, sperren, löschen, Super-Admins ernennen |
| Spiele | Spiele an- und abschalten, Schnitt der Sterne je Spiel |
| Inhalte | Fragen, Begriffe und Karten suchen, korrigieren, ausschalten und ergänzen |
| Server | Wartungsmodus und Durchsage an alle Räume |
| Einstellungen | TMDB-Schlüssel für echte Filmplakate, Musikquiz, KI-Bots und Sprachmodell für alle Räume, Testrunde |
| Protokoll | alle Eingriffe der letzten 90 Tage |

In laufende Spiele greift der Admin-Bereich nur ein, um zu helfen, und zeigt keine verdeckten Inhalte.

## Vor einem Neustart

1. Unter „Server“ den **Wartungsmodus** einschalten: Neue Räume lassen sich nicht mehr öffnen, laufende Abende gehen weiter.
2. Eine **Durchsage** schicken, etwa „Um 23 Uhr startet der Server kurz neu.“
3. Neu starten und den Wartungsmodus wieder ausschalten. Er schaltet sich nicht von selbst aus.

## Schutz und Grenzen

FriendsDuel bremst das Raten von Raum-Codes, sperrt nach Fehlanmeldungen, sendet Sicherheits-Header und setzt Obergrenzen gegen Überlastung, etwa 60 neue Räume je Gerät und Stunde und 50 Spiele je Playlist. Alle Werte und wie man sie ändert stehen in [docs/betrieb.md](https://github.com/marc2016/FriendsDuel/blob/main/docs/betrieb.md#obergrenzen).
