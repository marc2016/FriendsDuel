## ADDED Requirements

### Requirement: Nahaufnahme beim Interview
Spricht der Moderator in der Pause einen Gast an, der im Bild sitzt, SHALL er zu ihm gehen und die Kamera SHALL acht Sekunden lang nah bei diesem Gast sein. Auf breiten Bildschirmen SHALL eine Bauchbinde Name und Team nennen, am Handy SHALL der Name am Sofa hervorgehoben sein.

#### Scenario: Der Moderator fragt einen Gast
- **GIVEN** der Abend ist angehalten und alle sitzen auf den Sofas
- **WHEN** der Moderator Anna etwas fragt
- **THEN** geht er zu Anna und die Kamera fährt nah heran
- **AND** eine Bauchbinde nennt Anna und ihr Team

#### Scenario: Zurück zu allen
- **GIVEN** die Kamera ist nah bei Anna
- **WHEN** acht Sekunden vergangen sind
- **THEN** zeigt sie wieder beide Sofas mit allen Namen
- **AND** der Satz des Moderators steht noch da

#### Scenario: Satz an alle
- **GIVEN** der Abend ist angehalten
- **WHEN** der Moderator den Punktestand nennt oder auf ein fehlendes Team wartet
- **THEN** bleibt die Kamera bei allen

#### Scenario: Gast des anderen Teams am Handy
- **GIVEN** ein Handy zeigt das Sofa von Team Blau
- **WHEN** der Moderator einen Gast aus Team Rot fragt
- **THEN** bleibt das ganze Sofa von Team Blau im Bild

#### Scenario: Reduzierte Bewegung
- **GIVEN** ein Gerät mit reduzierter Bewegung
- **WHEN** der Moderator Anna fragt
- **THEN** wechselt das Bild ohne Fahrt zur Nahaufnahme

### Requirement: Weg zu den Pulten
Nach der Begrüßung SHALL das System auf allen Bildschirmen zeigen, wie alle Figuren von den Sofas aufstehen und mit dem Moderator zum Spielbereich gehen, höchstens drei Sekunden lang.

#### Scenario: Begrüßung ist zu Ende
- **GIVEN** der Moderator hat den letzten Gast begrüßt
- **WHEN** die Begrüßung endet
- **THEN** gehen alle Figuren von den Sofas zu den Pulten
- **AND** danach steht die Ankündigung des ersten Spiels da

#### Scenario: Roter Teppich übersprungen
- **GIVEN** der Einzug der Gäste läuft und niemand saß auf den Sofas
- **WHEN** der Raum-Admin das Intro überspringt
- **THEN** erscheint sofort die Ankündigung

#### Scenario: Runde beginnt früher
- **GIVEN** die Figuren sind auf dem Weg
- **WHEN** die erste Runde beginnt
- **THEN** ist der Weg sofort vorbei

#### Scenario: Reduzierte Bewegung beim Weg
- **GIVEN** ein Gerät mit reduzierter Bewegung
- **WHEN** die Begrüßung endet
- **THEN** erscheint die Ankündigung ohne den Weg

### Requirement: Moderator in Bewegung
Auf breiten Bildschirmen SHALL der Moderator neben der Ankündigung eines Spiels von der Seite der Sofas herüberkommen und danach ab und zu einige Schritte gehen, während seine Sprechblase stehen bleibt. Auf Geräten mit reduzierter Bewegung SHALL er stehen.

#### Scenario: Neues Spiel wird angekündigt
- **GIVEN** ein Fernseher im Raum
- **WHEN** die Ankündigung des nächsten Spiels erscheint
- **THEN** kommt der Moderator von links zu seinem Platz zwischen den Pulten
- **BUT** er verdeckt dabei weder Namen noch Punkte
