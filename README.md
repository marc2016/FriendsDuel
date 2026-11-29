# FriendsDuel

Ein Spieleabend für zwei Teams im Browser: Jemand eröffnet einen Raum, die anderen kommen per Link oder Code dazu, jeder spielt am eigenen Handy.

## Aufbau

```
friendsduel/
+-- server/    Java 21, Spring Boot: Räume, Spielregeln, WebSocket unter /ws
+-- web/       React, Vite, Tailwind, shadcn: die Oberfläche
+-- openspec/  Specs, Design und Aufgaben der Änderungen
```

Server und Oberfläche liegen in einem Repository, weil fast jede Änderung an den Nachrichten beide Seiten betrifft.

Die Nachrichten zwischen Server und Oberfläche sind genau einmal beschrieben: als Java-Records in `server/src/main/java/de/friendsduel/protocol`. Daraus entstehen die TypeScript-Typen in `web/src/generated/messages.ts`. Die Datei wird nicht eingecheckt, sondern bei `npm run typecheck` und `npm run build` jedes Mal neu erzeugt. Ändert sich eine Nachricht nur auf der Serverseite, scheitert deshalb der Bau der Oberfläche.

## Voraussetzungen

- Java 21
- Node 22 mit npm 10
- Linux oder macOS (die npm-Skripte rufen `./mvnw` auf)

Maven muss nicht installiert sein, `server/mvnw` lädt es selbst.

## Lokal starten

Zwei Terminals, beide vom Wurzelverzeichnis des Repositories aus.

Terminal 1, der Server auf Port 8080:

```
cd server
./mvnw spring-boot:run
```

Terminal 2, die Oberfläche auf Port 5173:

```
cd web
npm install
npm run dev
```

Dann <http://localhost:5173> im Browser öffnen, Spitzname eingeben, Team wählen und „Raum eröffnen“ drücken. Die Lobby zeigt den Raum-Code, den Einladungslink und beide Teams.

Wer mitspielen will, öffnet in einem anderen Browser oder in einem privaten Fenster den Einladungslink oder gibt dort auf der Startseite den Raum-Code ein und drückt „Raum suchen“. Ein zweites normales Fenster desselben Browsers eignet sich dafür nicht: Der Browser merkt sich seinen Platz und kehrt in jedem seiner Fenster auf ihn zurück, statt die Beitrittsseite zu zeigen. Auf der Beitrittsseite Spitzname eingeben, Team wählen und „Beitreten“ drücken. In der Lobby kann jeder das Team wechseln oder den Raum verlassen; alle sehen jede Änderung sofort.

Die Oberfläche reicht `/ws` an den Server auf Port 8080 weiter. Läuft der Server nicht, meldet die Startseite beim Eröffnen „Keine Verbindung zum Server“.

## Prüfen

Server, in `server/`:

| Befehl | Prüft |
|---|---|
| `./mvnw test` | Tests |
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
| `npm run e2e` | Browser-Tests (Playwright); startet Server und Oberfläche selbst, die Ports 8080 und 5173 müssen frei sein |

Für die Browser-Tests braucht Playwright einmalig einen Chromium: `npx playwright install chromium`.
