# player-accounts Specification

## Purpose

Spieler können freiwillig ein Konto mit Benutzername und Passwort anlegen, damit ihr Spitzname und ihre Figur auf jedem Gerät und in jedem Raum erhalten bleiben. Gäste spielen weiter ohne Konto.

## Requirements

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

### Requirement: Schutz vor Durchprobieren bei Konten
Das System SHALL nach 5 hintereinander fehlgeschlagenen Anmeldeversuchen bei Konten von derselben Herkunft weitere Anmeldeversuche von dort für 5 Minuten ablehnen. Eine erfolgreiche Anmeldung beginnt die Zählung neu. Die Zählung ist von der des Hauptadmins getrennt. Herkunft ist die Netzadresse des anfragenden Geräts, nicht die eines vorgeschalteten Proxys.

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

### Requirement: Gespeicherter Spitzname und gespeicherte Figur
Das System SHALL zu jedem Konto einen Spitznamen und eine Figur speichern. Der angemeldete Spieler SHALL beides im Profil ändern können. Für den gespeicherten Spitznamen gelten dieselben Regeln wie für einen Spitznamen im Raum (2 bis 20 Zeichen ohne Leerzeichen am Anfang und Ende). Für die Figur gilt der Baukasten. Eine Änderung SHALL ab dann auf jedem Gerät gelten.

#### Scenario: Spitzname im Profil ändern
- **GIVEN** ein angemeldeter Spieler hat den gespeicherten Spitznamen „marc_l“
- **WHEN** er im Profil den Spitznamen „Marc“ speichert
- **THEN** ist „Marc“ sein gespeicherter Spitzname
- **AND** sein Benutzername zum Anmelden bleibt „marc_l“

#### Scenario: Ungültiger Spitzname im Profil
- **WHEN** ein angemeldeter Spieler im Profil einen Spitznamen mit 1 Zeichen oder nur aus Leerzeichen speichern will
- **THEN** wird das mit einem Hinweis auf die Regeln abgelehnt
- **AND** der bisherige Spitzname bleibt gespeichert

#### Scenario: Figur auf einem anderen Gerät
- **GIVEN** ein Spieler hat auf seinem Handy im Profil eine Figur mit Krone gespeichert
- **WHEN** er sich auf einem Laptop anmeldet und die Beitrittsseite eines Raums öffnet
- **THEN** zeigt der Baukasten die Figur mit Krone

### Requirement: Beitreten und Eröffnen mit Konto
Das System SHALL einem angemeldeten Spieler beim Beitreten und beim Eröffnen eines Raums seinen gespeicherten Spitznamen und seine gespeicherte Figur vorschlagen. Den Spitznamen SHALL er nur für diesen Raum ändern können, ohne dass sich der gespeicherte ändert. Die Figur, mit der er den Platz nimmt, SHALL zur gespeicherten Figur des Kontos werden. Der Platz SHALL dem Konto zugeordnet sein.

#### Scenario: Beitritt mit gespeicherten Angaben
- **GIVEN** ein angemeldeter Spieler hat den Spitznamen „Marc“ und eine Figur mit Krone gespeichert
- **WHEN** er die Beitrittsseite eines Raums öffnet
- **THEN** sind der Spitzname „Marc“ und die Figur mit Krone vorausgefüllt
- **AND** nach dem Beitritt sitzt er mit diesem Spitznamen und dieser Figur im Raum

#### Scenario: Eröffnen mit gespeicherten Angaben
- **GIVEN** ein angemeldeter Spieler hat den Spitznamen „Marc“ und eine Figur mit Krone gespeichert
- **WHEN** er auf der Startseite einen Raum eröffnen will
- **THEN** sind der Spitzname „Marc“ und die Figur mit Krone vorausgefüllt

#### Scenario: Spitzname im Raum vergeben
- **GIVEN** in einem Raum sitzt ein Gast mit dem Spitznamen „Marc“
- **AND** ein angemeldeter Spieler hat den Spitznamen „Marc“ gespeichert
- **WHEN** er mit „Marc“ beitreten will
- **THEN** wird das wie bei jedem Beitritt als vergebener Spitzname abgelehnt

#### Scenario: Anderer Spitzname nur für diesen Raum
- **GIVEN** ein angemeldeter Spieler hat den Spitznamen „Marc“ gespeichert
- **WHEN** er auf der Beitrittsseite den Spitznamen „Marc L“ eingibt und beitritt
- **THEN** sitzt er als „Marc L“ im Raum
- **BUT** sein gespeicherter Spitzname bleibt „Marc“

#### Scenario: Geänderte Figur wird gespeichert
- **GIVEN** ein angemeldeter Spieler hat eine Figur mit Krone gespeichert
- **WHEN** er auf der Beitrittsseite die Krone gegen eine Mütze tauscht und beitritt
- **THEN** sitzt er mit Mütze im Raum
- **AND** seine gespeicherte Figur trägt ab dann die Mütze

### Requirement: Platz zieht auf ein anderes Gerät um
Das System SHALL einem Konto in einem Raum höchstens einen Platz geben. Tritt ein Konto einem Raum bei, in dem es schon einen Platz hat, SHALL der Platz mit Spitzname, Team, Figur, Punkten und Rolle auf das neue Gerät übergehen, und das bisherige Gerät verliert ihn.

#### Scenario: Wechsel auf ein anderes Handy
- **GIVEN** ein angemeldeter Spieler sitzt mit seinem Handy als Raum-Admin im Team Rot eines laufenden Abends
- **WHEN** er sich auf einem zweiten Handy mit demselben Konto anmeldet und demselben Raum beitritt
- **THEN** sitzt er auf dem zweiten Handy auf demselben Platz im Team Rot und ist weiter Raum-Admin
- **AND** das erste Handy hat keinen Platz mehr im Raum
- **AND** im Raum gibt es weiterhin nur einen Platz für dieses Konto

#### Scenario: Konto in zwei verschiedenen Räumen
- **GIVEN** ein angemeldeter Spieler sitzt in Raum A
- **WHEN** er mit einem anderen Gerät und demselben Konto Raum B beitritt
- **THEN** hat er in beiden Räumen je einen Platz

### Requirement: Kontozuordnung des Platzes beim Beitritt
Das System SHALL einen Platz nur beim Beitritt einem Konto zuordnen. Anmelden, Abmelden und das Löschen des Kontos SHALL Spitzname, Team, Figur, Punkte und Rolle eines bestehenden Platzes nicht verändern. Ein Gastplatz SHALL auch durch späteres Anmelden nicht nachträglich einem Konto zugeordnet werden.

#### Scenario: Gast meldet sich während des Abends an
- **GIVEN** ein Gast sitzt in einem Raum, dessen Abend läuft
- **WHEN** er sich auf seinem Handy anmeldet
- **THEN** spielt er auf demselben Platz weiter
- **BUT** sein Platz ist diesem Konto nicht zugeordnet

### Requirement: Ende der Kontozuordnung
Die Zuordnung eines Platzes zu einem Konto MUST nur enden, wenn sich der Spieler auf dem Gerät mit dem Platz selbst abmeldet oder das Konto gelöscht wird. Danach SHALL der Platz für den Rest seines Bestehens ein Gastplatz sein. Abmeldungen anderer Geräte und Abmeldungen durch Passwort ändern oder zurücksetzen MUST die Zuordnung nicht beenden.

#### Scenario: Abmelden während des Abends
- **GIVEN** ein angemeldeter Spieler sitzt mit seinem Handy in einem Raum, dessen Abend läuft
- **WHEN** er sich auf diesem Handy abmeldet
- **THEN** spielt er auf demselben Platz als Gast weiter
- **AND** meldet er sich wieder an, bleibt der Platz ein Gastplatz

#### Scenario: Abmelden auf einem anderen Gerät
- **GIVEN** ein angemeldeter Spieler sitzt mit seinem Handy in einem Raum, dessen Abend läuft
- **WHEN** er sich auf seinem Laptop abmeldet, der keinen Platz im Raum hat
- **THEN** bleibt sein Platz auf dem Handy seinem Konto zugeordnet

#### Scenario: Passwort wird während des Abends zurückgesetzt
- **GIVEN** ein angemeldeter Spieler sitzt mit seinem Handy in einem Raum, dessen Abend läuft
- **WHEN** der Hauptadmin sein Passwort zurücksetzt und das Handy dadurch abgemeldet wird
- **THEN** spielt er auf demselben Platz weiter
- **AND** sein Platz bleibt seinem Konto zugeordnet

#### Scenario: Eigenes Konto während des Abends gelöscht
- **GIVEN** ein angemeldeter Spieler sitzt in einem Raum, dessen Abend läuft
- **WHEN** er sein Konto löscht
- **THEN** spielt er auf demselben Platz als Gast weiter

### Requirement: Passwort ändern
Das System SHALL einem angemeldeten Spieler erlauben, im Profil sein Passwort zu ändern, wenn er das bisherige Passwort angibt. Für das neue Passwort gelten die Regeln der Registrierung. Nach der Änderung MUST jedes andere Gerät, auf dem das Konto angemeldet war, abgemeldet sein.

#### Scenario: Passwort erfolgreich geändert
- **GIVEN** ein Spieler ist auf Handy und Laptop angemeldet
- **WHEN** er auf dem Handy das bisherige Passwort und ein neues mit 10 Zeichen angibt
- **THEN** meldet er sich ab dann mit dem neuen Passwort an
- **AND** das Handy bleibt angemeldet
- **BUT** der Laptop ist abgemeldet

#### Scenario: Bisheriges Passwort falsch
- **WHEN** ein angemeldeter Spieler beim Ändern ein falsches bisheriges Passwort angibt
- **THEN** wird die Änderung abgelehnt
- **AND** das bisherige Passwort gilt weiter

#### Scenario: Neues Passwort zu kurz
- **WHEN** ein angemeldeter Spieler ein neues Passwort mit 7 Zeichen angeben will
- **THEN** wird die Änderung mit dem Hinweis auf mindestens 8 Zeichen abgelehnt

### Requirement: Eigenes Konto löschen
Das System SHALL einem angemeldeten Spieler erlauben, sein Konto zu löschen, wenn er es mit seinem Passwort bestätigt. Mit dem Konto MUST Anmeldung, gespeicherter Spitzname, gespeicherte Figur, Statistik und Verlauf entfernt sein, und jedes Gerät des Kontos ist abgemeldet. Der Benutzername ist danach wieder frei.

#### Scenario: Konto gelöscht
- **GIVEN** ein angemeldeter Spieler „marc_l“ hat 3 gezählte Abende
- **WHEN** er im Profil das Löschen mit seinem Passwort bestätigt
- **THEN** gibt es kein Konto „marc_l“ mehr
- **AND** eine Anmeldung als „marc_l“ wird abgelehnt
- **AND** er steht nicht mehr in der Bestenliste
- **AND** ein neuer Besucher kann sich als „marc_l“ registrieren und hat keine Abende

#### Scenario: Löschen mit falschem Passwort
- **WHEN** ein angemeldeter Spieler das Löschen mit einem falschen Passwort bestätigen will
- **THEN** wird das Löschen abgelehnt
- **AND** das Konto bleibt mit allen Angaben bestehen

### Requirement: Passwörter bleiben geheim
Das System MUST Passwörter so aufbewahren, dass niemand sie wieder lesen kann, auch nicht der Hauptadmin oder wer Zugriff auf die Datensicherung hat. Kein Bildschirm und keine Antwort des Servers SHALL ein Passwort enthalten.

#### Scenario: Hauptadmin sieht kein Passwort
- **GIVEN** es gibt ein Konto „marc_l“
- **WHEN** der Hauptadmin die Kontenliste öffnet
- **THEN** sieht er kein Passwort und keine daraus ableitbare Angabe

### Requirement: Gäste spielen ohne Konto
Das System SHALL Besuchern ohne Konto weiterhin erlauben, Räume zu eröffnen und beizutreten wie bisher. Ein Konto MUST für kein Spiel, keinen Raum und keine Rolle Voraussetzung sein.

#### Scenario: Gast eröffnet einen Raum
- **GIVEN** ein Besucher ist nicht angemeldet
- **WHEN** er mit Spitzname, Team und Figur einen Raum eröffnet
- **THEN** sitzt er als Raum-Admin im Raum, wie bisher

#### Scenario: Gäste und Konten gemischt
- **GIVEN** in einem Raum sitzen zwei Gäste und ein angemeldeter Spieler
- **WHEN** der Abend gespielt wird
- **THEN** spielen alle drei mit denselben Möglichkeiten
