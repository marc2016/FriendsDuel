# Spec Delta

## MODIFIED Requirements

### Requirement: Registrieren
Das System SHALL jedem Besucher erlauben, auf der Startseite mit Benutzername und Passwort ein Konto anzulegen, ohne E-Mail. Leerzeichen am Anfang und Ende des Benutzernamens SHALL nicht zählen. Der Benutzername MUST danach 3 bis 20 Zeichen aus Buchstaben A bis Z (ohne Umlaute), Ziffern, `-` und `_` haben und auf dem Server eindeutig sein, ohne Unterschied zwischen Groß- und Kleinschreibung. Das Passwort MUST mindestens 8 Zeichen haben. Danach ist der Besucher angemeldet.

#### Scenario: Erfolgreiche Registrierung
- **GIVEN** es gibt noch kein Konto mit dem Benutzernamen „marc_l“
- **WHEN** ein Besucher sich mit dem Benutzernamen „marc_l“ und einem Passwort mit 8 Zeichen registriert
- **THEN** ist ein Konto „marc_l“ angelegt
- **AND** der Besucher ist damit angemeldet
- **AND** sein gespeicherter Spitzname ist „marc_l“

#### Scenario: Registrierung mit Leerzeichen am Rand
- **GIVEN** es gibt noch kein Konto mit dem Benutzernamen „tester1“
- **WHEN** ein Besucher sich mit dem Benutzernamen „ tester1 “ (ein Leerzeichen davor und danach) und einem Passwort mit 8 Zeichen registriert
- **THEN** ist ein Konto „tester1“ angelegt, ohne Leerzeichen
- **AND** der Besucher ist damit angemeldet
- **AND** sein gespeicherter Spitzname ist „tester1“

#### Scenario: Benutzername vergeben
- **GIVEN** es gibt ein Konto mit dem Benutzernamen „Marc_L“
- **WHEN** ein Besucher sich mit dem Benutzernamen „marc_l“ registrieren will
- **THEN** wird die Registrierung als vergebener Benutzername abgelehnt
- **AND** es entsteht kein neues Konto

#### Scenario: Benutzername mit Leerzeichen am Rand ist vergeben
- **GIVEN** es gibt ein Konto mit dem Benutzernamen „tester1“
- **WHEN** ein Besucher sich mit dem Benutzernamen „tester1 “ registrieren will
- **THEN** wird die Registrierung als vergebener Benutzername abgelehnt
- **AND** es entsteht kein neues Konto

#### Scenario: Ungültiger Benutzername
- **WHEN** ein Besucher sich mit einem Benutzernamen mit 2 Zeichen, mit 21 Zeichen, mit einem Leerzeichen zwischen zwei Zeichen oder mit einem Umlaut registrieren will
- **THEN** wird die Registrierung mit einem Hinweis auf die Regeln für den Benutzernamen abgelehnt

#### Scenario: Nach Abzug der Leerzeichen zu kurz
- **WHEN** ein Besucher sich mit dem Benutzernamen „ ab “ registrieren will
- **THEN** wird die Registrierung mit einem Hinweis auf die Regeln für den Benutzernamen abgelehnt

#### Scenario: Passwort zu kurz
- **WHEN** ein Besucher sich mit einem Passwort mit 7 Zeichen registrieren will
- **THEN** wird die Registrierung mit dem Hinweis abgelehnt, dass das Passwort mindestens 8 Zeichen braucht

### Requirement: Anmelden und Abmelden
Das System SHALL einen Spieler mit Benutzername und Passwort anmelden, ohne Unterschied zwischen Groß- und Kleinschreibung beim Benutzernamen. Leerzeichen am Anfang und Ende des eingegebenen Benutzernamens SHALL nicht zählen; das Passwort SHALL genau so geprüft werden, wie es eingegeben wurde. Ein angemeldeter Spieler MUST auf diesem Gerät angemeldet bleiben, bis er sich abmeldet, sein Passwort geändert oder zurückgesetzt wird oder sein Konto gelöscht wird.

#### Scenario: Richtige Anmeldedaten
- **GIVEN** es gibt ein Konto „marc_l“
- **WHEN** jemand auf der Startseite „MARC_L“ und das richtige Passwort eingibt
- **THEN** ist er als „marc_l“ angemeldet

#### Scenario: Benutzername mit Leerzeichen am Rand
- **GIVEN** es gibt ein Konto „tester1“
- **WHEN** jemand auf einem anderen Gerät „tester1 “ (mit Leerzeichen am Ende) oder „ tester1“ (mit Leerzeichen am Anfang) und das richtige Passwort eingibt
- **THEN** ist er als „tester1“ angemeldet
- **BUT** er erhält nicht die Meldung „Benutzername oder Passwort stimmt nicht.“
- **AND** der Versuch zählt nicht als Fehlversuch

#### Scenario: Passwort mit Leerzeichen am Rand
- **GIVEN** es gibt ein Konto „tester1“ mit einem Passwort ohne Leerzeichen
- **WHEN** jemand „tester1“ und das richtige Passwort mit einem angehängten Leerzeichen eingibt
- **THEN** wird die Anmeldung mit „Benutzername oder Passwort stimmt nicht.“ abgelehnt

#### Scenario: Falsches Passwort
- **GIVEN** es gibt ein Konto „marc_l“
- **WHEN** jemand „marc_l“ und ein falsches Passwort eingibt
- **THEN** wird die Anmeldung abgelehnt
- **AND** die Meldung verrät nicht, ob es den Benutzernamen gibt

#### Scenario: Unbekannter Benutzername
- **GIVEN** es gibt kein Konto „niemand“
- **WHEN** jemand „niemand“ und irgendein Passwort eingibt
- **THEN** wird die Anmeldung mit derselben Meldung abgelehnt wie bei einem falschen Passwort

#### Scenario: Angemeldet bleiben
- **GIVEN** ein Spieler hat sich auf seinem Handy angemeldet
- **WHEN** er den Browser schließt und die Seite Tage später wieder öffnet
- **THEN** ist er weiterhin angemeldet

#### Scenario: Abmelden
- **GIVEN** ein Spieler ist auf seinem Handy angemeldet
- **WHEN** er sich abmeldet
- **THEN** ist er auf diesem Handy nicht mehr angemeldet
- **AND** die Startseite bietet wieder Registrieren und Anmelden an
