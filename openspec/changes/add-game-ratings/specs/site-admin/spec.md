## ADDED Requirements

### Requirement: Durchschnittsbewertung je Spiel
Das System SHALL jede Bewertung ohne Spitznamen, Konto und Raum-Code in der Datenbank speichern. Der Admin-Bereich SHALL im Abschnitt „Spiele“ neben jedem Spiel den Durchschnitt aller Sterne und die Zahl der Bewertungen zeigen, oder dass es noch keine gibt.

#### Scenario: Durchschnitt
- **GIVEN** ein Spiel wurde mit 5 und mit 4 Sternen bewertet
- **WHEN** der Hauptadmin den Abschnitt „Spiele“ öffnet
- **THEN** steht neben dem Spiel „4,5 von 5 (2 Bewertungen)“

#### Scenario: Noch keine Bewertung
- **GIVEN** ein Spiel wurde noch nie bewertet
- **WHEN** der Hauptadmin den Abschnitt „Spiele“ öffnet
- **THEN** steht neben dem Spiel „Noch keine Bewertung“
