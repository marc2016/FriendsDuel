# Spec Delta

## Purpose

Der Moderator führt in der Zuschaueransicht mit gesprochenen, mitgelieferten Sätzen durch den Abend.

## ADDED Requirements

### Requirement: Der Moderator spricht am Fernseher
Das System SHALL in der Zuschaueransicht mit freigeschaltetem, nicht stumm geschaltetem Ton den Moderator sprechen lassen: bei der Begrüßung jedes Spielers, bei der Ansage des nächsten Spiels, beim Zwischenstand, zu Beginn und Ende der Pause und bei der Siegerehrung. Jeder Anlass SHALL einmal gesprochen werden. Die Ansichten der Spieler SHALL stumm bleiben.

#### Scenario: Nächstes Spiel
- **GIVEN** eine Zuschaueransicht mit eingeschaltetem Ton nach einer Runde
- **WHEN** erst der Zwischenstand und dann die Ansage von „Tabu“ erscheint
- **THEN** nennt der Moderator erst den Zwischenstand und sagt dann einmal „Als Nächstes: Tabu!“

#### Scenario: Begrüßung ohne Spitznamen
- **GIVEN** die Begrüßung auf den Sofas läuft
- **WHEN** Anna aus Team Rot an der Reihe ist
- **THEN** begrüßt der Moderator hörbar ein Mitglied von Team Rot
- **AND** die Sprechblase nennt Annas Spitznamen
- **BUT** die Stimme nennt ihn nicht

#### Scenario: Geheimes Spiel
- **GIVEN** das nächste Spiel ist als Überraschung verborgen
- **WHEN** die laufende Runde zu Ende ist
- **THEN** sagt der Moderator das Spiel nicht an

#### Scenario: Siegerehrung
- **GIVEN** die letzte Runde ist zu Ende, und Team Blau hat gewonnen
- **WHEN** das Ergebnis erscheint
- **THEN** erklingt die Fanfare
- **AND** danach gratuliert der Moderator Team Blau

#### Scenario: Neu geladener Fernseher
- **GIVEN** die Ansage des nächsten Spiels wurde schon gesprochen
- **WHEN** die Zuschaueransicht neu geladen wird
- **THEN** spricht der Moderator sie nicht noch einmal

#### Scenario: Pause
- **GIVEN** die Ansage des nächsten Spiels wurde schon gesprochen
- **WHEN** der Raum-Admin den Abend anhält und danach fortsetzt
- **THEN** führt der Moderator in die Pause und wieder hinaus
- **BUT** er wiederholt die Ansage nicht

#### Scenario: Handys bleiben stumm
- **GIVEN** ein Raum mit Spielern und einer Zuschaueransicht mit eingeschaltetem Ton
- **WHEN** der Moderator spricht
- **THEN** ist er auf keinem Gerät eines Spielers zu hören

#### Scenario: Ton stumm schalten
- **GIVEN** der Moderator spricht gerade
- **WHEN** jemand den Ton am Fernseher stumm schaltet
- **THEN** verstummt er sofort

### Requirement: Kommentare bei Punkten
Das System SHALL den Moderator während einer Runde kurz kommentieren lassen, wenn ein Team Punkte bekommt, höchstens einmal in 20 Sekunden und nie, während er noch spricht.

#### Scenario: Schnelle Punkte
- **GIVEN** eine Runde, in der alle paar Sekunden Punkte fallen
- **WHEN** Team Rot und 2 Sekunden später Team Blau Punkte bekommt
- **THEN** kommentiert der Moderator nur die Punkte von Team Rot

#### Scenario: Abzug
- **GIVEN** eine laufende Runde
- **WHEN** der Raum-Admin Team Rot Punkte abzieht
- **THEN** kommentiert der Moderator das nicht

### Requirement: Verständlich neben den anderen Klängen
Das System SHALL die Talkshow-Musik leiser spielen, solange der Moderator spricht, und nie zwei seiner Sätze zugleich abspielen. Fehlt eine Aufnahme, SHALL der Abend ohne diesen gesprochenen Satz weitergehen.

#### Scenario: Musik tritt zurück
- **GIVEN** die Talkshow-Musik läuft
- **WHEN** der Moderator das nächste Spiel ansagt
- **THEN** wird die Musik leiser
- **AND** sie wird wieder so laut wie zuvor, wenn er fertig ist

#### Scenario: Neuer Satz löst den alten ab
- **GIVEN** der Moderator spricht noch
- **WHEN** ein neuer Anlass kommt
- **THEN** endet der alte Satz, und der neue beginnt

### Requirement: Mitgelieferte Aufnahmen
Das System SHALL alle gesprochenen Sätze als Aufnahmen mitliefern und dafür im Betrieb weder einen Schlüssel noch einen fremden Dienst brauchen. Jedes angebotene Spiel SHALL eine Ansage haben.

#### Scenario: Betrieb ohne Internet
- **GIVEN** ein Betreiber ohne eingerichteten KI-Schlüssel und ohne Verbindung ins Internet
- **WHEN** ein Abend mit eingeschaltetem Ton läuft
- **THEN** spricht der Moderator alle Ansagen
