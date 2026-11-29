# FriendsDuel

Ein Spieleabend für zwei Teams im Browser: Jemand eröffnet einen Raum, die anderen kommen per Link oder Code dazu, jeder spielt am eigenen Handy.

## Aufbau

```
friendsduel/
+-- server/    Java 21, Spring Boot: Räume, Spielregeln, WebSocket unter /ws
+-- web/       React, Vite, Tailwind, shadcn: die Oberfläche
+-- docs/      Beschreibungen für Entwickler, etwa der Vertrag für Rundentypen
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

Der Raum-Admin stellt in der Lobby die Playlist für den Abend zusammen: Rundentyp wählen, dessen Einstellungen festlegen, „Zur Playlist hinzufügen“ drücken; Einträge lassen sich verschieben, entfernen und mit einem Multiplikator von ×1 bis ×5 versehen. Alle anderen sehen die Playlist, ändern können sie sie nicht. Solange es keinen echten Rundentyp gibt, ist die Auswahl leer, es sei denn, die Testrunde ist eingeschaltet (siehe unten).

Hat die Playlist mindestens eine Runde und jedes Team einen verbundenen Spieler, startet der Raum-Admin mit „Abend starten“. Ab dann ist die Playlist gesperrt, die Runden laufen in ihrer Reihenfolge, und die Punkte jeder Runde zählen mal ihrem Multiplikator. Nach jeder Runde außer der letzten folgt die Rundenpause: Sie zeigt, welche Runde als Nächstes kommt und wie oft sie zählt; die nächste Runde beginnt, sobald alle verbundenen Spieler „Bereit“ gedrückt haben, auch wenn sich der letzte, der noch nicht bereit war, dafür trennt, oder sobald der Raum-Admin „Nächste Runde starten“ drückt. Nach der letzten Runde sehen alle das Ergebnis, und der Raum-Admin führt mit „Zurück in die Lobby“ alle in die Lobby desselben Raums zurück; Spieler, Teams und Playlist bleiben, der nächste Abend beginnt wieder bei 0 Punkten.

Während des Abends hat nur der Raum-Admin unter dem Spiel eine Bedienleiste. Mit „Anhalten“ und „Fortsetzen“ hält er den Abend in einer Runde oder in der Rundenpause an; solange angehalten ist, stehen alle Zeitlimits still, niemand kann buzzern oder sich bereit melden, und alle sehen den Hinweis. Ist bei einem Team kein Spieler mehr verbunden, weil er sich getrennt hat, entfernt oder verschoben wurde, hält das Spiel von selbst an und nennt das fehlende Team; weiter geht es erst, wenn der Raum-Admin fortsetzt, auch ohne das Team. Außerdem kann er die laufende Runde ohne Punkte überspringen, den Punktestand eines Teams auf 0 bis 99 999 setzen und Spieler entfernen; wer gerade an der Reihe war und nicht bloß einer von allen, die gerade handeln dürfen, zählt dabei wie ein abgelaufenes Zeitlimit. Spieler verschieben kann er in der Rundenpause; sie stehen dann am Ende der Reihenfolge ihres neuen Teams.

Für einen Fernseher oder einen zweiten Bildschirm gibt es die Zuschaueransicht: Einladungslink öffnen oder auf der Startseite den Raum-Code suchen und auf der Beitrittsseite „Zuschauen“ drücken, ohne Spitznamen und ohne Team. Sie belegt keinen Platz, auch nicht im vollen Raum, und mehrere Bildschirme können denselben Raum zeigen. Sie ist für ein großes Querformat gebaut: in der Lobby Raum-Code, Beitrittsadresse und die Spieler nach Teams, während des Abends Punktestand, Runde, Inhalt der Runde, wer am Zug ist, Restzeit und weiterhin den Raum-Code, am Ende das Ergebnis. Sie zeigt nur, was beide Teams sehen dürfen, bietet keine Bedienelemente und zählt bei der Bereitschaft nicht mit. Ihre Adresse endet auf `/zuschauen`; nach einem Verbindungsabbruch oder Neuladen zeigt sie von selbst wieder den aktuellen Stand.

Während des Abends kann niemand selbst das Team wechseln oder den Raum verlassen. Wer das Spiel schließt, gilt als getrennt und behält Platz und Team; derselbe Browser kehrt auf seinen Platz zurück. Wer während einer Runde beitritt, sieht sofort mit und spielt ab der nächsten Runde mit. Wie ein Rundentyp in den Ablauf eingehängt wird, beschreibt `docs/rundentypen.md`.

Der Server speichert jeden Raum mit Spielern, Teams, Playlist, Punktestand und Stelle im Ablauf sowie die Plätze, auf die Browser zurückkehren. Nach einem Neustart des Servers besteht jeder Raum weiter; die Browser kehren von selbst auf ihre Plätze zurück. Ein laufender Abend ist danach angehalten, seine Zeitlimits behalten die Restzeit vom Zeitpunkt des Neustarts, und der Raum-Admin setzt ihn fort. Ein Raum, in dem 24 Stunden lang kein Spieler verbunden war, wird gelöscht, auch wenn noch eine Zuschaueransicht verbunden ist; sein Code führt dann zur Meldung, dass es den Raum nicht gibt, und eine verbliebene Zuschaueransicht kehrt mit der Meldung „Diesen Raum gibt es nicht mehr.“ auf die Startseite zurück.

Der Hauptadmin öffnet <http://localhost:5173/admin> und meldet sich mit dem Geheimnis aus der Server-Konfiguration an (siehe unten). Er sieht alle Räume mit Code, Stand im Ablauf, Zahl der Spieler und der Verbundenen, Eröffnung und letzter Aktivität; die Übersicht aktualisiert sich von selbst. Mit „Schließen“ und der Bestätigung „Ja, schließen“ löscht er einen Raum: Alle Spieler und Zuschaueransichten kehren mit der Meldung „Dieser Raum wurde geschlossen.“ auf die Startseite zurück, und der Code gilt nicht mehr. In laufende Spiele greift er nicht ein und sieht keine verdeckten Inhalte; wer mitspielen will, tritt einem Raum wie jeder andere bei.

Die Oberfläche reicht `/ws` an den Server auf Port 8080 weiter. Läuft der Server nicht, meldet die Startseite beim Eröffnen „Keine Verbindung zum Server“.

## Einstellungen des Betreibers

| Einstellung | Umgebungsvariable | Standard | Wirkung |
|---|---|---|---|
| `friendsduel.data-directory` | `FRIENDSDUEL_DATA_DIRECTORY` | `./data` | Verzeichnis, in dem der Server Räume und Plätze als Datenbankdatei (`friendsduel.mv.db`, H2) speichert. Ein absoluter Pfad oder einer, der mit `./` beginnt; `./data` liegt im Verzeichnis, aus dem der Server gestartet wird, lokal also `server/data`. |
| `friendsduel.site-admin.secret` | `FRIENDSDUEL_SITE_ADMIN_SECRET` | leer | Geheimnis, mit dem sich der Hauptadmin unter `/admin` anmeldet. Ohne Geheimnis kann sich niemand anmelden. Nach 5 falschen Geheimnissen hintereinander lehnt der Server weitere Versuche von derselben Netzadresse 5 Minuten lang ab; als Netzadresse zählt die zuletzt in `X-Forwarded-For` angehängte, sonst die der Verbindung. |
| `friendsduel.test-round.enabled` | `FRIENDSDUEL_TEST_ROUND_ENABLED` | `false` | Bietet die Testrunde („wer zuerst buzzert, bekommt die Punkte“) in der Auswahl der Rundentypen an. Sie dient nur der Prüfung der Plattform. |

Zum Beispiel lokal mit eingeschalteter Testrunde und eingerichtetem Admin-Bereich, in `server/`:

```
FRIENDSDUEL_TEST_ROUND_ENABLED=true FRIENDSDUEL_SITE_ADMIN_SECRET=geheim ./mvnw spring-boot:run
```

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
| `npm run e2e` | Browser-Tests (Playwright); startet Server (mit eingeschalteter Testrunde und dem Geheimnis `sesam-oeffne-dich` für den Admin-Bereich) und Oberfläche selbst, die Ports 8080 und 5173 müssen frei sein |

Für die Browser-Tests braucht Playwright einmalig einen Chromium: `npx playwright install chromium`.
