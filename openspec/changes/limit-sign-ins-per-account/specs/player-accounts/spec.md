## MODIFIED Requirements

### Requirement: Schutz vor Durchprobieren bei Konten
Das System SHALL nach 5 hintereinander fehlgeschlagenen Anmeldeversuchen bei Konten von derselben Herkunft weitere Anmeldeversuche von dort für 5 Minuten ablehnen. Eine erfolgreiche Anmeldung SHALL nur die Fehlversuche dieser Herkunft bei diesem Konto löschen. Fehlversuche SHALL nach 5 Minuten ohne weiteren verfallen. Die Zählung ist von der des Hauptadmins getrennt. Herkunft ist die Netzadresse des anfragenden Geräts, nicht die eines vorgeschalteten Proxys; Adressen desselben IPv6-Netzes (/64) zählen als eine.

#### Scenario: Zu viele Fehlversuche
- **GIVEN** von derselben Herkunft wurden 5 falsche Anmeldungen hintereinander versucht
- **WHEN** von dort innerhalb von 5 Minuten die richtigen Anmeldedaten eingegeben werden
- **THEN** wird die Anmeldung abgelehnt

#### Scenario: Andere Herkunft bleibt unberührt
- **GIVEN** eine Herkunft ist wegen 5 Fehlversuchen gesperrt
- **WHEN** von einem Gerät mit anderer Netzadresse die richtigen Anmeldedaten eingegeben werden
- **THEN** gelingt die Anmeldung

#### Scenario: Sperre läuft ab
- **GIVEN** eine Herkunft ist wegen 5 Fehlversuchen gesperrt
- **WHEN** 5 Minuten vergangen sind und von dort die richtigen Anmeldedaten eingegeben werden
- **THEN** gelingt die Anmeldung

## ADDED Requirements

### Requirement: Wachsende Wartezeit je Konto
Das System SHALL nach 10 falschen Passwörtern für denselben Benutzernamen, unabhängig von der Herkunft, weitere Versuche für 30 Sekunden ablehnen und die Wartezeit mit jedem weiteren Fehlversuch verdoppeln, höchstens auf 5 Minuten. Das gilt auch für Benutzernamen ohne Konto und für das Passwort, mit dem ein Angemeldeter eine Änderung bestätigt. Bestehende Anmeldungen SHALL davon unberührt bleiben. Eine Stunde nach dem letzten Fehlversuch SHALL die Zählung neu beginnen.

#### Scenario: Viele Geräte raten dasselbe Passwort
- **GIVEN** von verschiedenen Herkünften kamen 10 falsche Passwörter für „marc_l“
- **WHEN** sich ein weiteres Gerät als „marc_l“ anmelden will
- **THEN** wird das mit der verbleibenden Wartezeit abgelehnt

#### Scenario: Wartezeit wächst
- **GIVEN** die Wartezeit von 30 Sekunden für „marc_l“ ist vorbei
- **WHEN** wieder ein falsches Passwort kommt
- **THEN** beträgt die nächste Wartezeit eine Minute
