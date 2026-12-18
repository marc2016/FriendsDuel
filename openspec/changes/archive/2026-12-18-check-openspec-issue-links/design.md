# Design

## Context

Siehe proposal.md – Why und die Spec `contribution-process` für das verlangte Verhalten. Ausgangslage:

- Aktive Changes liegen unter `openspec/changes/<name>/`, archivierte unter `openspec/changes/archive/<datum>-<name>/`. `openspec archive` verschiebt den Ordner; in Git erscheint das als Umbenennung bzw. mit `--no-renames` als gelöschte und neu hinzugefügte Dateien unter `archive/`.
- Die aktiven Changes auf `main` (`add-broadcast-primetime-look`, `add-pixel-look`) beginnen mit `# Proposal`, Leerzeile, `Issue: #18` bzw. `Issue: #34`. Die elf archivierten Changes haben keine solche Zeile.
- `openspec new change` legt zunächst nur `.openspec.yaml` an; das Proposal folgt im nächsten Schritt.
- CI: `.github/workflows/build.yml` mit den Jobs `test`, `compose`, `images`, ausgelöst von `push` (main, Tags), `pull_request` (Standardtypen, also nicht bei geänderter Beschreibung) und `workflow_dispatch`, Rechte `contents: read`. Node 22 ist im Projekt gesetzt (`actions/setup-node` mit `node-version: '22'`).
- Im Wurzelverzeichnis gibt es kein `package.json`; `web/` und `server/` haben eigene Werkzeuge.
- PRs werden mit `Closes #<n>` in der Beschreibung verknüpft (z. B. PR #36).

## Goals / Non-Goals

**Goals:**

- Eine Prüfung, die in der CI und lokal dasselbe Ergebnis liefert.
- Keine neuen Abhängigkeiten, keine Netzwerkzugriffe, keine Rechte über `contents: read` hinaus.
- Eine geänderte PR-Beschreibung wird neu geprüft, ohne die langen Tests aus `build.yml` erneut zu starten.

**Non-Goals:**

- Keine Abfrage der GitHub-API (ob ein Issue existiert oder offen ist).
- Keine Nachpflege des Archivs.
- Keine Änderung an `build.yml`.

## Decisions

### 1. Skript `scripts/check-openspec-issues.mjs` in Node

Ein einzelnes ES-Modul im neuen Ordner `scripts/` im Wurzelverzeichnis, nur mit Node-Bordmitteln (`node:fs`, `node:path`, `node:child_process`, `node:util` `parseArgs`). Node ist im Projekt ohnehin vorausgesetzt (README „Voraussetzungen für die Entwicklung“), ein Shell-Skript wäre bei den Mustern der Schlüsselwörter schwerer zu testen, und ein Platz unter `web/` würde eine Prüfung des ganzen Repositories an die Oberfläche binden.

| Aufruf | Prüft |
|---|---|
| `node scripts/check-openspec-issues.mjs` | nur die aktiven Changes |
| `node scripts/check-openspec-issues.mjs --base <ref> --pr-body <datei>` | aktive Changes und die Changes, die der Stand gegenüber `<ref>` archiviert, gegen die Beschreibung in `<datei>` |

Das Skript sammelt alle Verstöße, gibt jeden in einer Zeile mit Pfad aus und endet mit Code 1, wenn es mindestens einen gibt, sonst mit einer Zeile „OpenSpec-Issues: alles verknüpft“ und Code 0. Falsche Aufrufe (nur eines der beiden Argumente, Datei fehlt, `<ref>` unbekannt) enden mit Code 2 und einer Meldung.

Aufbau: reine, exportierte Funktionen für die Regeln und eine dünne Hülle für Dateisystem, Git und Ausgabe:

| Funktion | Aufgabe |
|---|---|
| `issuesOfProposal(text)` | Issue-Nummern aus einer Zeile `Issue: #n` oder `Issues: #n, #m` in den ersten zehn Zeilen; leere Liste, wenn keine passt |
| `closedIssues(body)` | Nummern, die die Beschreibung mit einem Schlüsselwort schließt |
| `activeChangeProblems(changesDir)` | Verstöße der aktiven Changes |
| `archivedChanges(base)` | Ordner unter `openspec/changes/archive/`, deren `proposal.md` gegenüber `<base>` neu ist (`git diff --no-renames --diff-filter=A --name-only <base>...HEAD`) |
| `archiveProblems(archived, body)` | fehlende Issue-Zeilen und nicht geschlossene Issues der archivierten Changes |

### 2. Muster

| Was | Regel |
|---|---|
| Issue-Zeile | eine ganze Zeile `Issue: #<n>` oder `Issues: #<n>, #<m>, …`, Groß-/Kleinschreibung von „Issue“ egal, Leerzeichen um Komma und Doppelpunkt erlaubt, in den Zeilen 1 bis 10 |
| Schließendes Schlüsselwort | die Wörter, die GitHub versteht: `close`, `closes`, `closed`, `fix`, `fixes`, `fixed`, `resolve`, `resolves`, `resolved`, Groß-/Kleinschreibung egal, optional mit Doppelpunkt, dann `#<n>` oder `marc2016/friendsduel#<n>`; jedes Schlüsselwort schließt genau die Nummer direkt dahinter, wie bei GitHub |
| Nicht schließend | `#<n>` ohne Schlüsselwort und `Refs #<n>`. Code-Blöcke unterscheidet die Prüfung nicht; sie liest den Text, wie er ist, denn ein Schlüsselwort in einem Code-Block ist in der Praxis nicht zu erwarten. |

Die Regel für aktive Changes betrachtet nur Ordner direkt unter `openspec/changes/` außer `archive`; Dateien dort werden übergangen.

### 3. Eigener Workflow `.github/workflows/openspec.yml`

| Auslöser | Schritte |
|---|---|
| `pull_request` mit Typen `opened`, `edited`, `synchronize`, `reopened` | Checkout mit voller Historie (`fetch-depth: 0`), Node 22, Tests des Skripts (`node --test scripts/`), Prüfung mit `--base origin/<basis-branch>` und der Beschreibung als Datei |
| `push` auf `main` | Checkout, Node 22, Tests des Skripts, Prüfung nur der aktiven Changes |

Die Beschreibung kommt über eine Umgebungsvariable aus `github.event.pull_request.body` in eine Datei und nie direkt in eine Shell-Zeile, damit Text der Beschreibung nicht als Befehl ausgeführt werden kann. Eine leere Beschreibung wird zu einer leeren Datei. Rechte: `contents: read`. `concurrency` je PR mit Abbruch älterer Läufe, wie in `build.yml`.

Ein eigener Workflow statt eines Jobs in `build.yml`, weil `edited` dort bei jeder geänderten Beschreibung die ganze Testkette mit Browser- und Compose-Tests starten würde. Ob der Job in der Branch-Regel von `main` Pflicht wird, entscheidet der Besitzer des Repositories in den Einstellungen; das liegt außerhalb dieser Änderung.

### 4. README

Ein kurzer Abschnitt „Änderungen planen mit OpenSpec“ bei den Entwicklungsthemen nennt die beiden Regeln, den Workflow und den lokalen Aufruf mit Beispiel für `--base origin/main --pr-body`.

### 5. Tests

| Ebene | Gegenstand | Infrastruktur |
|---|---|---|
| Unit | `issuesOfProposal`, `closedIssues`: alle Formen der Spec, auch Grenzfälle (Zeile 11, `Refs`, ein Schlüsselwort vor zwei Nummern) | `node:test`, `node:assert` |
| Unit | `activeChangeProblems`, `archiveProblems` gegen Ordner, die der Test in einem temporären Verzeichnis anlegt | `node:test`, `fs.mkdtemp` |
| Integration | Aufruf des Skripts in einem temporären Git-Repository mit einem Commit, der einen Change archiviert; Codes 0, 1 und 2 | `node:test`, `git` |
| CI | Der Workflow läuft auf diesem PR grün, weil die Beschreibung `Closes #2` enthält und die aktiven Changes ihr Issue nennen | GitHub Actions |

## Risks / Trade-offs

- [Ein PR archiviert einen Change, dessen Issue absichtlich offen bleiben soll (Teilarbeit)] → Dann gehört die Restarbeit in ein eigenes Issue; alternativ bleibt der Change aktiv. Eine Ausnahme-Markierung baut diese Änderung nicht ein (YAGNI); kommt der Fall vor, ist das eine eigene Änderung.
- [Ein Schlüsselwort steht nur im Commit, nicht in der Beschreibung] → GitHub schließt auch dann, die Prüfung verlangt aber die Beschreibung, weil die Commits beim Squash-Merge zusammengefasst werden; so ist die Regel an einer Stelle sichtbar.
- [Flache Checkouts finden die Basis nicht] → Der Workflow holt die volle Historie; lokal meldet das Skript eine unbekannte Basis mit Code 2 statt eines falschen Ergebnisses.
- [Text der PR-Beschreibung als Angriff auf die Shell] → Die Beschreibung erreicht das Skript nur als Datei aus einer Umgebungsvariable.
- [Ein Change wird im selben PR angelegt und archiviert] → Er erscheint nur als archivierter Change und wird nach der Archiv-Regel geprüft.
