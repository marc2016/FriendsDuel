# Spec Delta

## ADDED Requirements

### Requirement: Stufe eines Spiels
Das System SHALL zu jedem registrierten Rundentyp genau eine Stufe führen: „Anfänger“, „Mittel“ oder „Experte“. Angezeigt SHALL sie als Wort mit einem, zwei oder drei gefüllten Balken werden. Sie SHALL sich nicht mit den Einstellungen eines Eintrags ändern. Fehlt einem Rundentyp die Stufe, MUST der Bau fehlschlagen.

#### Scenario: Von Marc festgelegte Stufen
- **WHEN** ein Teilnehmer die Stufen der Spiele ansieht
- **THEN** ist „Wer bin ich?“ Anfänger, „Undercover“ Mittel und „Turmverteidigung“ Experte

#### Scenario: Neues Spiel ohne Stufe
- **GIVEN** ein neuer Rundentyp ohne Stufe
- **WHEN** der Build läuft
- **THEN** schlägt er fehl
