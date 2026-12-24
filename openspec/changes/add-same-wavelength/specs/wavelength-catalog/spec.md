# Spec Delta

## Purpose

Der Katalog hält die Skalen für „Gleiche Welle“ bereit, geordnet in Paketen.

## ADDED Requirements

### Requirement: Startbestand
Das System SHALL beim ersten Start mindestens 300 geprüfte Skalen in Paketen nach Thema anlegen. Keine SHALL gegen die Inhaltsregel in `AGENTS.md` verstoßen.

#### Scenario: Erster Start
- **WHEN** der Server zum ersten Mal startet
- **THEN** stehen 310 Skalen in 5 Paketen bereit

### Requirement: Regeln für Skalen
Das System SHALL nur Skalen verwenden, die zwei verschiedene Enden und fünf erlaubte Beispielhinweise haben. Andere SHALL es übergehen und im Log mit Kennung und Grund nennen.

#### Scenario: Beispielhinweis mit einem Wort der Enden
- **GIVEN** eine Skala „süß“ bis „salzig“ mit dem Beispielhinweis „Salziges Karamell“
- **THEN** wird sie nicht gespielt, und das Log nennt sie

### Requirement: Auswahl
Das System SHALL Skalen zuerst ziehen, die noch nie gespielt wurden, danach die, die am längsten zurückliegen, und in einer Runde keine zweimal.

#### Scenario: Noch nie gespielt
- **GIVEN** in einem Paket ist nur noch eine Skala nie gespielt
- **WHEN** eine Runde mit diesem Paket beginnt
- **THEN** ist diese Skala dabei
