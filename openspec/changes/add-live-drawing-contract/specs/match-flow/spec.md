# Spec Delta

## ADDED Requirements

### Requirement: Live-Bedienung einer Zeichenfläche
Das System SHALL einem Rundentyp eine Aktion `DRAW` für eine eigene Zeichenfläche anbieten, deren Text bis 2.000 Zeichen lang sein darf. Ein Rundentyp SHALL einen Schritt als leicht kennzeichnen können; für einen leichten Schritt SHALL die Plattform nur dessen Effekte schicken, keine Sichten, und den Raum spätestens 2 Sekunden danach, mit dem nächsten gewöhnlichen Schritt oder beim Herunterfahren speichern.

#### Scenario: Strichstück kommt nur als Effekt an
- **GIVEN** eine Runde mit Zeichenfläche läuft mit Anna und Ben
- **WHEN** Anna ein Strichstück zeichnet und der Rundentyp mit einem leichten Schritt antwortet
- **THEN** bekommen Anna und Ben den Effekt mit dem Strichstück
- **BUT** keine neue Sicht

#### Scenario: Nächste Sicht enthält die Striche
- **GIVEN** Anna hat zwei Strichstücke gezeichnet
- **WHEN** Ben einen Tipp abschickt und alle eine neue Sicht bekommen
- **THEN** enthält die Sicht beide Strichstücke

#### Scenario: Längere Eingabe nur zum Zeichnen
- **GIVEN** eine Runde mit Zeichenfläche läuft
- **WHEN** Anna ein Strichstück mit 2.000 Zeichen, eines mit 2.001 und eine Antwort mit 201 Zeichen schickt
- **THEN** wird das erste angenommen
- **AND** die beiden anderen werden mit „Die Eingabe ist zu lang.“ abgelehnt

#### Scenario: Gespeichert wird gebündelt
- **GIVEN** Anna zeichnet ein Strichstück und eine Sekunde später ein zweites
- **WHEN** seit dem ersten zwei Sekunden vergangen sind
- **THEN** ist der Raum mit beiden Strichstücken gespeichert
- **BUT** vorher nicht
