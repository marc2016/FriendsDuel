# Spec Delta

## Purpose

Der Katalog hält die Umrisse für „Ländersache“ bereit, geordnet in Paketen.

## ADDED Requirements

### Requirement: Startbestand
Das System SHALL beim ersten Start geprüfte Umrisse in Paketen anlegen, jeder mit Karte, Ort und einem Satz. Länder mit umstrittenen Grenzen SHALL es weglassen.

#### Scenario: Erster Start
- **WHEN** der Server zum ersten Mal startet
- **THEN** stehen 265 Umrisse in 6 Paketen bereit

### Requirement: Regeln für Umrisse
Das System SHALL nur Umrisse verwenden, die eine Karte, einen Ort und einen Satz haben. Andere SHALL es übergehen und im Log mit Kennung und Grund nennen.

#### Scenario: Ohne Ort
- **GIVEN** beim Eintrag „IT“ fehlt der Ort
- **THEN** wird er nicht gespielt, und das Log nennt ihn

### Requirement: Auswahl
Das System SHALL Umrisse zuerst ziehen, die noch nie gespielt wurden, danach die, die am längsten zurückliegen, und in einer Runde keinen zweimal.

#### Scenario: Fünf Runden
- **WHEN** fünf Runden mit je 8 Umrissen aus „Länder: leicht“ gespielt sind
- **THEN** kam jedes der 40 Länder genau einmal
