# Spec Delta

## Purpose

Der Katalog hält die Orte für „Wo liegt das?“ bereit, geordnet in Paketen.

## ADDED Requirements

### Requirement: Startbestand

Das System SHALL beim ersten Start mehrere hundert geprüfte Orte in Paketen nach Thema anlegen. Keiner SHALL gegen die Inhaltsregel in `AGENTS.md` verstoßen.

#### Scenario: Erster Start

- **WHEN** der Server zum ersten Mal startet
- **THEN** stehen 743 Orte in 6 Paketen bereit

### Requirement: Regeln für Orte

Das System SHALL nur Orte verwenden, die Aufgabe, Namen, Bundesland und Quelle haben und auf der Karte liegen. Andere SHALL es übergehen und im Log mit Kennung und Grund nennen.

#### Scenario: Ein Ort neben der Karte

- **GIVEN** ein Ort mit der Breite 60 Grad
- **THEN** wird er nicht gefragt, und das Log nennt ihn

### Requirement: Auswahl

Das System SHALL Orte zuerst ziehen, die noch nie gefragt wurden, danach die, die am längsten zurückliegen, und in einer Runde keinen zweimal.

#### Scenario: Noch nie gefragt

- **GIVEN** in einem Paket wurde nur ein Ort noch nie gefragt
- **WHEN** eine Runde mit diesem Paket beginnt
- **THEN** ist dieser Ort dabei
