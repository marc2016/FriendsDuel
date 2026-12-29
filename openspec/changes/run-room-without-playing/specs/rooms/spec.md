# Spec Delta

## ADDED Requirements

### Requirement: Raum ohne Mitspielen führen
Das System SHALL beim Eröffnen eines Raums anbieten, nicht selbst mitzuspielen. Wer das wählt, SHALL Raum-Admin ohne Platz und Team sein, und sein Gerät SHALL die Zuschaueransicht mit den Knöpfen des Raum-Admins zeigen.

#### Scenario: Zwei auf der Couch
- **GIVEN** ein Fernseher hat einen Raum mit ausgeschaltetem „Ich spiele selbst mit“ eröffnet
- **AND** Anna und Ben sind mit ihren Handys in verschiedenen Teams beigetreten
- **WHEN** jemand am Fernseher den Abend startet
- **THEN** spielen genau Anna und Ben
- **AND** der Fernseher zeigt das Spiel und kann es anhalten, überspringen und weiterführen

#### Scenario: Fernseher lädt neu
- **GIVEN** ein Fernseher führt einen Raum, ohne mitzuspielen
- **WHEN** seine Seite neu lädt
- **THEN** führt er den Raum weiter

### Requirement: Mitspielen in der Lobby umschalten
Das System SHALL den Raum-Admin in der Lobby zwischen Mitspielen und Nur-Führen wechseln lassen, und nur dort.

#### Scenario: Doch mitspielen
- **GIVEN** ein Raum-Admin führt den Raum in der Lobby, ohne mitzuspielen
- **WHEN** er „Ich spiele selbst mit“ einschaltet und Spitzname, Figur und Team wählt
- **THEN** sitzt er in diesem Team und ist weiter Raum-Admin
