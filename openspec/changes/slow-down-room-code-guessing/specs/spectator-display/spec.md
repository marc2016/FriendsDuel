## ADDED Requirements

### Requirement: Spieler sehen, wie viele Geräte zuschauen
Das System SHALL allen Spielern eines Raums zeigen, wie viele Zuschaueransichten gerade verbunden sind, und die Zahl bei jeder Änderung anpassen. Ohne Zuschaueransicht SHALL nichts dazu erscheinen.

#### Scenario: Fernseher kommt dazu
- **GIVEN** Anna spielt am Handy und niemand schaut zu
- **WHEN** ein Fernseher die Zuschaueransicht ihres Raums öffnet
- **THEN** steht in Annas Menü „1 Gerät schaut zu“

#### Scenario: Fernseher geht
- **GIVEN** ein Fernseher schaut zu
- **WHEN** er die Verbindung beendet
- **THEN** verschwindet die Angabe
