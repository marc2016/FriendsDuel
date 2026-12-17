# Tasks

## 1. Lokal meldet die Prüfung aktive Changes ohne Issue

- [ ] 1.1 Das Skript `scripts/check-openspec-issues.mjs` liest die Issue-Zeile eines Proposals in den ersten zehn Zeilen (eine oder mehrere Nummern), prüft jeden aktiven Change unter `openspec/changes/` außer dem Archiv, meldet fehlende Proposals und Issue-Zeilen mit Pfad, alle in einem Lauf, und endet mit dem passenden Code (Spec „Aktive Changes nennen ihr Issue“, „Prüfung lokal“; design.md, Entscheidungen 1 und 2). Prüfbar an den Szenarien als `node:test`-Tests in `scripts/` gegen temporäre Ordner und daran, dass der Lauf auf `main` mit den Changes #18 und #34 erfolgreich ist.

## 2. Lokal meldet die Prüfung einen archivierenden Stand, dessen Beschreibung ein Issue nicht schließt

- [ ] 2.1 Mit Basis und Datei der PR-Beschreibung bestimmt das Skript die gegenüber der Basis archivierten Changes, verlangt ihre Issue-Zeile und für jedes Issue ein schließendes Schlüsselwort nach den Regeln von GitHub, und es bricht bei unvollständigem Aufruf, fehlender Datei oder unbekannter Basis mit Meldung ab (Spec „Archivierender PR schließt die Issues seiner Changes“, „Prüfung lokal“; design.md, Entscheidungen 1 und 2). Prüfbar an den Szenarien als Unit-Tests der Muster und als Integrationstest in einem temporären Git-Repository mit einem archivierenden Commit.

## 3. Jeder PR und jeder Push auf `main` wird in der CI geprüft, auch nach geänderter Beschreibung

- [ ] 3.1 Der Workflow `.github/workflows/openspec.yml` startet bei PRs (geöffnet, geändert, neue Commits, wieder geöffnet) die Tests des Skripts und die Prüfung mit Basis und Beschreibung, bei Pushes auf `main` die Prüfung der aktiven Changes; die Beschreibung erreicht das Skript nur als Datei aus einer Umgebungsvariable, Rechte nur `contents: read` (Spec „Prüfung in der CI“; design.md, Entscheidung 3). Prüfbar daran, dass der Workflow im PR dieser Änderung grün läuft, nach probeweisem Entfernen von `Closes #2` aus einem archivierenden Probe-Commit rot wird und eine reine Änderung der Beschreibung nur diesen Workflow erneut startet.

## 4. Das README beschreibt die Regeln und die Prüfung

- [ ] 4.1 Ein Abschnitt im README nennt die Form `Issue: #<n>`, die Pflicht zu `Closes #<n>` beim Archivieren, den Workflow und den lokalen Aufruf mit und ohne PR-Angaben (Spec „Regel ist beschrieben“; design.md, Entscheidung 4). Prüfbar am README im PR.

## Workflow follow-up

- Die Änderung nach bestandener Prüfung archivieren.
