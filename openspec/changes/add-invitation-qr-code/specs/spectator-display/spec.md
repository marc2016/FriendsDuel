## ADDED Requirements

### Requirement: QR-Code auf dem Einladungsschild
Das System SHALL in der Zuschaueransicht in der Lobby auf dem Einladungsschild einen QR-Code mit dem Einladungslink zeigen, dazu die Schritte „Handy zücken“, „QR-Code scannen“ und „Team wählen“. Raum-Code und Adresse SHALL daneben oder darunter lesbar bleiben. Der QR-Code SHALL von 1024 × 768 bis 3840 × 2160 lesbar sein, und auf 1920 × 1080 SHALL nichts gescrollt werden müssen.

#### Scenario: Gast scannt den Fernseher
- **GIVEN** ein Fernseher zeigt die Lobby eines Raums
- **WHEN** Ben den QR-Code mit seinem Handy scannt, einen Spitznamen eingibt, ein Team wählt und beitritt
- **THEN** steht Bens Figur am Pult seines Teams
- **AND** er musste den Raum-Code nicht eintippen

#### Scenario: Gast ohne Kamera
- **GIVEN** ein Fernseher zeigt die Lobby eines Raums
- **WHEN** ein Gast nicht scannen kann
- **THEN** liest er auf demselben Schild den Raum-Code und die Adresse
