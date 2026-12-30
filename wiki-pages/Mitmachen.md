# Mitmachen

FriendsDuel entsteht gemeinsam: mehrere Leute, oft mit eigenem KI-Agenten. Damit niemand doppelt arbeitet, gelten ein paar einfache Regeln. Die verbindliche Fassung steht in [AGENTS.md](https://github.com/marc2016/FriendsDuel/blob/main/AGENTS.md).

## Aufgaben: alles in GitHub Issues

Jede Aufgabe ist ein [Issue](https://github.com/marc2016/FriendsDuel/issues). Ihr Stand steht in den Labels:

| Stand | Woran man ihn erkennt |
|---|---|
| Offen | `status: open`, niemand zugewiesen |
| In Arbeit | `status: in progress`, mit zugewiesener Person |
| Im Review | `status: in review`, ein Pull Request schließt es |
| Fertig | Issue geschlossen, normalerweise durch den Pull Request |

Dazu hat jedes Issue einen Bereich: `area: core` (das Spiel selbst), `area: around` (Konten, Einstellungen, Look, Verwaltung) oder `area: release` (CI, Bau, Installation, Ablauf). Fehler bekommen zusätzlich `bug`.

## So läuft eine Aufgabe

1. **Erst schauen:** Gibt es schon ein Issue? Ist es „in progress“ oder „in review“, nicht parallel anfangen, sondern nachfragen.
2. **Sonst ein Issue anlegen:** kurzer englischer Titel, ein, zwei Sätze, Bereich und `status: open`.
3. **Übernehmen:** Label auf `status: in progress`, sich zuweisen, den Branch als Kommentar nennen.
4. **Ein Branch je Issue,** vom aktuellen `main`, benannt nach dem Issue: `<nummer>-<titel-in-kebab-case>`, etwa `42-export-as-pdf`.
5. **Verknüpfen:** Commits enden mit der Nummer, etwa `Add PDF export (#42)`; der Pull Request sagt `Closes #42`.
6. **Abbrechen ist erlaubt:** Dann kommentieren, was fertig ist und was fehlt, und das Label zurück auf `status: open` setzen.
7. **Neue Ideen** werden eigene Issues statt Nebenbei-Arbeit.

Ein Workflow hält die Labels mit den Pull Requests im Takt. Das Repository führt Pull Requests per Squash zusammen.

## Größere Änderungen planen: OpenSpec

Jede Änderung beginnt mit einem Issue und wird als OpenSpec-Change unter `openspec/changes/<name>/` geplant: Proposal, Design, Specs mit Szenarien und Aufgaben. Das `proposal.md` nennt in den ersten zehn Zeilen sein Issue (`Issue: #<n>`); ein Workflow prüft das bei jedem Pull Request. Fertige Specs liegen unter `openspec/specs/`. Einzelheiten in [docs/entwicklung.md](https://github.com/marc2016/FriendsDuel/blob/main/docs/entwicklung.md#änderungen-planen-mit-openspec).

## Wo was liegt

| Ordner | Inhalt |
|---|---|
| `server/` | Java 21, Spring Boot: Räume, Spielregeln, WebSocket unter `/ws`, PostgreSQL |
| `web/` | React, Vite, Tailwind: die Oberfläche |
| `stage3d/` | Godot 4.8: die Bilder des Looks „3D-Show“, mit eigenem [README](https://github.com/marc2016/FriendsDuel/blob/main/stage3d/README.md) |
| `docs/` | Betrieb, Entwicklung, Spielmodi und der Vertrag für Rundentypen |
| `openspec/` | Specs, Designs und Aufgaben der Änderungen |
| `scripts/` | Lokaler Start, Prüfungen und Werkzeuge für Inhalte, Karten und Stimme des Moderators |

Die Nachrichten zwischen Server und Oberfläche sind genau einmal beschrieben, als Java-Records in `server/…/protocol`; die TypeScript-Typen entstehen daraus beim Bau.

## Lokal starten und prüfen

Mit Java 21, Node 22 und Docker startet `scripts/lokal-starten.sh` Server und Oberfläche zusammen, danach <http://localhost:5173> öffnen. Die Server-Tests brauchen Docker. Mit `dependabot` halten wir Abhängigkeiten aktuell. Die 3D-Show exportiert `npm run stage3d` in `web/`; Godot lädt der Befehl beim ersten Mal selbst. Alle Prüfungen, von `./mvnw verify` bis zu den Browser-Tests mit Playwright, stehen in [docs/entwicklung.md](https://github.com/marc2016/FriendsDuel/blob/main/docs/entwicklung.md#prüfen).

## Ein neues Spiel einbauen

Jedes Spiel ist ein **Rundentyp**: ein Vertrag auf dem Server (Name, Kurzbeschreibung mit drei Schritten „So geht's“, Besetzung, Dauer, Stufe, Einstellungen, Zustand, Aktionen, Effekte, Punkte, optional Bots) und einer in der Oberfläche (Handy- und Fernseher-Ansicht, Cover). Jedes Spiel soll am Tisch und online spielbar sein, und am Handy wird im Spiel nie gescrollt, geprüft ab 360 × 640 und quer mit 640 × 300. Für die Ansage braucht ein neues Spiel auch eine Aufnahme des Moderators. Lesen vor dem Start:

- [docs/rundentypen.md](https://github.com/marc2016/FriendsDuel/blob/main/docs/rundentypen.md): der Vertrag im Detail
- [docs/spielmodi.md](https://github.com/marc2016/FriendsDuel/blob/main/docs/spielmodi.md): was am Tisch und online wohin gehört

## Regeln für Inhalte

Die Spiele sind für einen entspannten, schönen Abend gedacht. Fragen, Begriffe, Antworten, Hinweise und Witze enthalten deshalb nichts über:

- den Holocaust und NS-Verbrechen, auch keine Personen, die vor allem dafür bekannt sind,
- Krieg, Schlachten, Terror und Opfer von Gewalt,
- Diktatoren, Tyrannen, Eroberer, Kriegsverbrecher und Terroristen,
- Katastrophen mit vielen Opfern, Verbrechen und Suizid.

Im Zweifel bleibt ein Eintrag draußen. Ist ein schon ausgelieferter Eintrag unpassend, wird er mit einer neuen Migration abgeschaltet statt gelöscht. Auf einem laufenden Server kann der Betreiber Einträge auch im Admin-Bereich unter „Inhalte“ ausschalten oder korrigieren.

## Bilder in Issues und Pull Requests

Screenshots und Entwürfe sollen als Bild erscheinen, nicht als Link: ins Repository committen, englisch benennen (etwa `phone-lobby.png`) und als `<img>` mit einer an einen Commit gebundenen Raw-Adresse einbinden. Genaueres in [AGENTS.md](https://github.com/marc2016/FriendsDuel/blob/main/AGENTS.md).
