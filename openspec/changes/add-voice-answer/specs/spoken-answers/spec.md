# Spec Delta

## Purpose

Spieler sagen ihre Antwort nach dem Buzzern, statt sie zu tippen. Was verstanden wurde, zählt wie eine getippte Antwort.

Begriffe in dieser Spec: Das **Antwortfeld** ist das gemeinsame Textfeld für Antworten bei Umfragebrett, Filmplakate, Musikquiz und Bildzoom. Die **Erkennung** ist der Dienst, der eine Aufnahme in Text umwandelt.

## ADDED Requirements

### Requirement: Mikrofon am Antwortfeld

Das System SHALL im Antwortfeld ein Mikrofon anbieten, wenn der Raum eine Erkennung hat und das Gerät aufnehmen kann. Sonst SHALL das Antwortfeld unverändert bleiben.

#### Scenario: Raum mit Erkennung

- **GIVEN** ein Raum mit einem KI-Schlüssel, der Sprache versteht
- **WHEN** ein Spieler antworten darf
- **THEN** zeigt sein Antwortfeld das Mikrofon

#### Scenario: Spiel mit Zahlen

- **GIVEN** ein Raum mit Erkennung
- **WHEN** ein Spieler im Schätzduell schätzt
- **THEN** zeigt sein Eingabefeld kein Mikrofon

#### Scenario: Raum ohne Erkennung

- **GIVEN** ein Raum ohne KI-Schlüssel auf einer Seite ohne Erkennung
- **WHEN** ein Spieler antworten darf
- **THEN** zeigt sein Antwortfeld kein Mikrofon

#### Scenario: Seite ohne HTTPS

- **GIVEN** ein Raum mit Erkennung
- **AND** das Gerät hat die Seite ohne HTTPS geöffnet
- **WHEN** der Spieler antworten darf
- **THEN** zeigt sein Antwortfeld kein Mikrofon

### Requirement: Antwort sprechen

Das System SHALL eine gesprochene Antwort ohne Rückfrage wie eine getippte werten. Es SHALL die Aufnahme beenden, wenn der Spieler nach dem Sprechen still ist, „Fertig“ antippt oder die Antwortzeit fast abgelaufen ist. Fülllaute und Einleitungen wie „ähm“ und „ich sag mal“ SHALL es weglassen.

#### Scenario: Ende durch Stille

- **GIVEN** ein Spieler hat das Mikrofon angetippt
- **WHEN** er „Ähm, Kaffee kochen“ sagt und dann schweigt
- **THEN** wird „Kaffee kochen“ als seine Antwort gewertet
- **AND** alle sehen sie wie eine getippte Antwort

#### Scenario: Ende mit „Fertig“

- **GIVEN** das Handy eines Spielers hört zu
- **WHEN** er „Fertig“ antippt
- **THEN** wird das bis dahin Gesagte gewertet

#### Scenario: Antwortzeit fast abgelaufen

- **GIVEN** ein Spieler spricht noch
- **WHEN** nur noch drei Sekunden Antwortzeit übrig sind
- **THEN** wird das bis dahin Gesagte gewertet

#### Scenario: Antwortzeit läuft ab

- **GIVEN** das Handy eines Spielers hört zu
- **WHEN** er nicht mehr antworten darf
- **THEN** wird die Aufnahme verworfen
- **AND** das Mikrofon geht aus

### Requirement: Zuhören gleich nach dem Buzzer

Das System SHALL sich auf dem Gerät merken, ob ein Spieler seine Antworten spricht, und dann nach seinem Buzzern sofort zuhören.

#### Scenario: Wer spricht

- **GIVEN** ein Spieler hat auf diesem Gerät schon eine Antwort gesprochen
- **WHEN** er als Erster buzzert
- **THEN** hört sein Handy sofort zu

#### Scenario: Wer lieber tippt

- **GIVEN** das Handy eines Spielers hört zu
- **WHEN** er „Lieber tippen“ wählt
- **THEN** erscheint das Textfeld
- **AND** beim nächsten Buzzern bleibt das Mikrofon zu

### Requirement: Rückfall auf das Tippen

Das System SHALL dem Spieler das Textfeld mit einem Hinweis zurückgeben, wenn keine brauchbare Antwort zustande kommt. Es SHALL dann keine Antwort werten.

#### Scenario: Nichts zu verstehen

- **GIVEN** das Handy eines Spielers hört zu
- **WHEN** nichts Verständliches gesagt wird
- **THEN** erscheint das Textfeld mit dem Hinweis, dass nichts zu verstehen war
- **AND** keine Antwort wird gewertet

#### Scenario: Mikrofon nicht freigegeben

- **GIVEN** ein Spieler hat das Mikrofon angetippt
- **WHEN** er die Freigabe ablehnt
- **THEN** bleibt das Textfeld mit dem Hinweis, dass das Mikrofon nicht freigegeben ist

#### Scenario: Erkennung fällt aus

- **GIVEN** ein Spieler hat seine Antwort gesprochen
- **WHEN** die Erkennung nicht antwortet
- **THEN** erscheint das Textfeld mit einem Hinweis

### Requirement: Wahl der Erkennung

Das System SHALL die vom Betreiber eingerichtete Erkennung verwenden, sonst einen KI-Schlüssel des Raums, sonst das Sprachmodell der Seite, solange KI-Bots dort eingeschaltet sind. Anbieter, die keine Sprache verstehen, SHALL es überspringen.

#### Scenario: Schlüssel des Raums

- **GIVEN** ein Raum mit Schlüsseln für Anthropic und Mistral
- **WHEN** ein Spieler seine Antwort spricht
- **THEN** geht die Aufnahme an Mistral

#### Scenario: Erkennung des Betreibers

- **GIVEN** der Betreiber hat eine eigene Erkennung eingerichtet
- **AND** der Raum hat einen Schlüssel für Google
- **WHEN** ein Spieler seine Antwort spricht
- **THEN** geht die Aufnahme an die Erkennung des Betreibers

### Requirement: Umgang mit Aufnahmen

Das System SHALL vor der ersten Aufnahme am Antwortfeld sagen, an wen sie geht. Es SHALL Aufnahmen nicht speichern und der Erkennung weder Frage noch erwartete Antworten mitteilen.

#### Scenario: Hinweis vor der ersten Aufnahme

- **GIVEN** ein Spieler hat auf diesem Gerät noch nie gesprochen
- **WHEN** er antworten darf und das Mikrofon sieht
- **THEN** steht am Antwortfeld, an wen die Aufnahme geht

### Requirement: Schutz vor fremder Nutzung

Das System SHALL nur Aufnahmen von Spielern annehmen, die gerade antworten dürfen, und SHALL ihre Länge und ihre Zahl je Tag begrenzen.

#### Scenario: Aufnahme außerhalb der Reihe

- **GIVEN** ein Spieler, der gerade nicht antworten darf
- **WHEN** sein Gerät eine Aufnahme schickt
- **THEN** wird sie abgelehnt
- **AND** sie geht an keine Erkennung

#### Scenario: Tagesgrenze erreicht

- **GIVEN** für den Schlüssel des Raums ist die Tagesgrenze erreicht
- **WHEN** ein Spieler seine Antwort spricht
- **THEN** erscheint das Textfeld mit einem Hinweis
