# Spec Delta

## ADDED Requirements

### Requirement: Spiele nach Stufe filtern und suchen
Das System SHALL in der Spielebibliothek auf jeder Karte und in den Details die Stufe des Spiels zeigen. Es SHALL die Karten auf eine Stufe einschränken lassen und nach Wörtern in Name und Beschreibung suchen, ohne Groß- und Kleinschreibung, Akzente und Umlautpunkte zu unterscheiden. Filter und Suche SHALL zusammen gelten und beim Blick in die Details eines Spiels erhalten bleiben.

#### Scenario: Nur eine Stufe
- **WHEN** ein Besucher in der Spielebibliothek „Experte“ wählt
- **THEN** sieht er „Turmverteidigung“
- **BUT** kein Spiel der Stufen Anfänger und Mittel

#### Scenario: Suche ohne Umlaut
- **WHEN** ein Besucher „schatz“ sucht
- **THEN** sieht er „Schätzduell“

#### Scenario: Kein Treffer
- **GIVEN** ein Besucher hat „Anfänger“ gewählt
- **WHEN** er „Schätzduell“ sucht
- **THEN** sieht er „Kein Spiel passt dazu.“
- **AND** er kann mit einem Klick wieder alle Spiele zeigen

#### Scenario: Zurück aus den Details
- **GIVEN** ein Besucher hat „Experte“ gewählt und die Details von „Turmverteidigung“ geöffnet
- **WHEN** er „Alle Spiele“ wählt
- **THEN** ist „Experte“ weiter gewählt
