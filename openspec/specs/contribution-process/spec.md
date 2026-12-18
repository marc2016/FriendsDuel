# contribution-process Specification

## Purpose

Der Beitragsweg legt die automatisch geprüften Regeln für den Weg einer Änderung vom Issue über den OpenSpec-Change bis zum Pull Request fest, damit jeder Change sein Issue nennt und erledigte Issues mit dem Archivieren geschlossen werden.

## Requirements

### Requirement: Aktive Changes nennen ihr Issue
Jeder aktive OpenSpec-Change, also jeder Ordner direkt unter `openspec/changes/` außer `archive`, SHALL ein `proposal.md` haben, das in seinen ersten zehn Zeilen eine Zeile `Issue: #<n>` oder `Issues: #<n>, #<m>, …` enthält. Die Prüfung SHALL jeden aktiven Change ohne Proposal oder ohne solche Zeile mit seinem Pfad als Verstoß melden. Archivierte Changes SHALL dabei nicht geprüft werden.

#### Scenario: Change mit Issue
- **GIVEN** das Proposal des aktiven Change `add-pixel-look` hat in Zeile 3 `Issue: #34`
- **WHEN** die Prüfung läuft
- **THEN** meldet sie für `add-pixel-look` keinen Verstoß

#### Scenario: Change mit mehreren Issues
- **GIVEN** das Proposal eines aktiven Change hat in Zeile 3 `Issues: #12, #13`
- **WHEN** die Prüfung läuft
- **THEN** meldet sie für diesen Change keinen Verstoß
- **AND** sie ordnet ihm die Issues 12 und 13 zu

#### Scenario: Issue-Zeile fehlt
- **GIVEN** das Proposal eines aktiven Change `add-quiz` enthält keine Zeile `Issue: #<n>`
- **WHEN** die Prüfung läuft
- **THEN** schlägt sie fehl
- **AND** die Meldung nennt `openspec/changes/add-quiz/proposal.md` und die erwartete Form `Issue: #<n>`

#### Scenario: Issue-Zeile zu spät
- **GIVEN** das Proposal eines aktiven Change nennt `Issue: #40` erst in Zeile 11
- **WHEN** die Prüfung läuft
- **THEN** schlägt sie für diesen Change fehl

#### Scenario: Issue nur im Text erwähnt
- **GIVEN** das Proposal eines aktiven Change erwähnt in Zeile 5 „siehe #40“, aber keine Zeile `Issue: #<n>`
- **WHEN** die Prüfung läuft
- **THEN** schlägt sie für diesen Change fehl

#### Scenario: Change ohne Proposal
- **GIVEN** ein aktiver Change enthält nur `.openspec.yaml`
- **WHEN** die Prüfung läuft
- **THEN** schlägt sie fehl und meldet das fehlende `proposal.md`

#### Scenario: Archiv ohne Issue-Zeilen
- **GIVEN** die archivierten Changes unter `openspec/changes/archive/` nennen kein Issue
- **AND** alle aktiven Changes nennen ihr Issue
- **WHEN** die Prüfung ohne PR-Angaben läuft
- **THEN** ist sie erfolgreich

#### Scenario: Mehrere Verstöße
- **GIVEN** zwei aktive Changes nennen kein Issue
- **WHEN** die Prüfung läuft
- **THEN** meldet sie beide Changes in einem Lauf

### Requirement: Archivierender PR schließt die Issues seiner Changes
Die Prüfung SHALL für einen Pull Request jeden Change bestimmen, den er gegenüber seiner Basis ins Archiv bringt. Jeder solche Change SHALL ein Issue nennen wie ein aktiver Change, und die PR-Beschreibung SHALL jedes dieser Issues mit einem schließenden Schlüsselwort von GitHub (`close`, `fix`, `resolve` und ihre Formen) direkt vor der Nummer nennen. Sonst SHALL die Prüfung fehlschlagen und Change und Issue nennen. Ein PR ohne Archivierung SHALL dafür nichts in der Beschreibung brauchen.

#### Scenario: Archivierender PR schließt sein Issue
- **GIVEN** ein PR archiviert `add-pixel-look`, dessen Proposal `Issue: #34` nennt
- **AND** die Beschreibung des PR enthält `Closes #34`
- **WHEN** die Prüfung für diesen PR läuft
- **THEN** ist sie erfolgreich

#### Scenario: Schließendes Wort fehlt
- **GIVEN** ein PR archiviert `add-pixel-look` mit `Issue: #34`
- **AND** die Beschreibung des PR nennt nur „Refs #34“
- **WHEN** die Prüfung für diesen PR läuft
- **THEN** schlägt sie fehl
- **AND** die Meldung nennt `add-pixel-look` und #34

#### Scenario: Andere Schreibweisen
- **GIVEN** ein PR archiviert zwei Changes mit `Issue: #18` und `Issue: #34`
- **AND** die Beschreibung enthält „fixes: #18“ und „Resolved #34“
- **WHEN** die Prüfung für diesen PR läuft
- **THEN** ist sie erfolgreich

#### Scenario: Ein Schlüsselwort für zwei Issues
- **GIVEN** ein PR archiviert einen Change mit `Issues: #12, #13`
- **AND** die Beschreibung enthält nur „Closes #12, #13“
- **WHEN** die Prüfung für diesen PR läuft
- **THEN** schlägt sie fehl und nennt #13, weil GitHub damit nur #12 schließt

#### Scenario: Archivierter Change ohne Issue-Zeile
- **GIVEN** ein PR archiviert einen Change, dessen Proposal kein Issue nennt
- **WHEN** die Prüfung für diesen PR läuft
- **THEN** schlägt sie fehl und nennt den Change

#### Scenario: PR ohne Archivierung
- **GIVEN** ein PR legt einen neuen aktiven Change mit `Issue: #2` an und archiviert nichts
- **AND** seine Beschreibung ist leer
- **WHEN** die Prüfung für diesen PR läuft
- **THEN** ist sie erfolgreich

#### Scenario: Früher archivierte Changes
- **GIVEN** die Basis des PR enthält schon archivierte Changes ohne Issue-Zeile
- **AND** der PR archiviert keinen weiteren Change
- **WHEN** die Prüfung für diesen PR läuft
- **THEN** ist sie erfolgreich

### Requirement: Prüfung lokal
Die Prüfung SHALL sich lokal mit einem Befehl ohne zusätzliche Installation starten lassen und dasselbe Ergebnis liefern wie in der CI. Ohne PR-Angaben SHALL sie nur die aktiven Changes prüfen; mit einer Basis und einer Datei mit der PR-Beschreibung SHALL sie auch die archivierten Changes des Stands prüfen. Ein falscher Aufruf SHALL mit einer Meldung abbrechen, statt Erfolg zu melden.

#### Scenario: Lokaler Lauf ohne Verstoß
- **GIVEN** alle aktiven Changes nennen ihr Issue
- **WHEN** ein Entwickler die Prüfung lokal ohne Angaben startet
- **THEN** meldet sie, dass alles verknüpft ist, und endet erfolgreich

#### Scenario: Lokaler Lauf für einen PR
- **GIVEN** der lokale Stand archiviert gegenüber `origin/main` den Change `add-pixel-look` mit `Issue: #34`
- **AND** eine Datei enthält die geplante PR-Beschreibung ohne `Closes #34`
- **WHEN** der Entwickler die Prüfung mit Basis `origin/main` und dieser Datei startet
- **THEN** schlägt sie fehl und nennt #34

#### Scenario: Unvollständiger Aufruf
- **WHEN** die Prüfung nur mit einer Basis, aber ohne Datei mit der Beschreibung gestartet wird
- **THEN** bricht sie mit einer Meldung zum Aufruf ab
- **BUT** sie meldet keinen Erfolg

#### Scenario: Unbekannte Basis
- **WHEN** die Prüfung mit einer Basis gestartet wird, die es im Repository nicht gibt
- **THEN** bricht sie mit einer Meldung ab, die die Basis nennt

### Requirement: Prüfung in der CI
Die CI SHALL die Prüfung bei jedem Pull Request ausführen, auch wenn nur seine Beschreibung geändert wurde, und bei jedem Push auf `main`. Ein Verstoß SHALL den Lauf fehlschlagen lassen. Text aus der PR-Beschreibung SHALL nie als Befehl ausgeführt werden.

#### Scenario: Beschreibung nachträglich ergänzt
- **GIVEN** die Prüfung ist bei einem archivierenden PR fehlgeschlagen, weil `Closes #34` fehlte
- **WHEN** der Autor `Closes #34` in die Beschreibung schreibt, ohne neuen Commit
- **THEN** läuft die Prüfung erneut und ist erfolgreich
- **BUT** die übrigen Tests des Builds laufen dafür nicht erneut

#### Scenario: Beschreibung mit Shell-Zeichen
- **GIVEN** die Beschreibung eines PR enthält `$(rm -rf ~)` und Backticks
- **WHEN** die Prüfung in der CI läuft
- **THEN** wird dieser Text nur gelesen und nicht ausgeführt

### Requirement: Regel ist beschrieben
Das README SHALL beide Regeln, den Workflow der CI und den lokalen Aufruf der Prüfung mit und ohne PR-Angaben nennen.

#### Scenario: Neuer Beitrag
- **GIVEN** jemand plant eine Änderung mit OpenSpec
- **WHEN** er im README nachliest
- **THEN** findet er die Form `Issue: #<n>`, die Pflicht zu `Closes #<n>` beim Archivieren und den Befehl für die lokale Prüfung
