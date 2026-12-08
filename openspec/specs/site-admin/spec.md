# site-admin Specification

## Purpose

Der Hauptadmin ist der Betreiber der ganzen FriendsDuel-Seite: Er behält den Überblick über alle Räume und kann Räume schließen, ohne selbst in laufende Spiele einzugreifen.

## Requirements

### Requirement: Anmeldung des Hauptadmins
Das System SHALL den Hauptadmin über ein Geheimnis anmelden, das der Betreiber in der Server-Konfiguration festlegt. Ist kein Geheimnis festgelegt, MUST der Admin-Bereich für niemanden zugänglich sein.

#### Scenario: Richtiges Geheimnis
- **GIVEN** der Betreiber hat ein Geheimnis festgelegt
- **WHEN** jemand im Admin-Bereich dieses Geheimnis eingibt
- **THEN** ist er als Hauptadmin angemeldet
- **AND** er sieht die Übersicht der Räume

#### Scenario: Falsches Geheimnis
- **GIVEN** der Betreiber hat ein Geheimnis festgelegt
- **WHEN** jemand im Admin-Bereich ein anderes Geheimnis eingibt
- **THEN** wird die Anmeldung abgelehnt
- **AND** er erhält keinerlei Angaben über Räume

#### Scenario: Kein Geheimnis festgelegt
- **GIVEN** der Betreiber hat kein Geheimnis festgelegt
- **WHEN** jemand den Admin-Bereich öffnet und irgendein Geheimnis eingibt
- **THEN** wird die Anmeldung abgelehnt

### Requirement: Schutz vor Durchprobieren
Das System SHALL nach 5 fehlgeschlagenen Anmeldeversuchen von derselben Herkunft weitere Versuche von dort für 5 Minuten ablehnen. Herkunft ist die Netzadresse des anfragenden Geräts, nicht die eines vorgeschalteten Proxys.

#### Scenario: Zu viele Fehlversuche
- **GIVEN** von derselben Herkunft wurden 5 falsche Geheimnisse hintereinander eingegeben
- **WHEN** von dort innerhalb von 5 Minuten das richtige Geheimnis eingegeben wird
- **THEN** wird die Anmeldung abgelehnt

#### Scenario: Andere Herkunft bleibt unberührt
- **GIVEN** eine Herkunft ist wegen 5 Fehlversuchen gesperrt
- **WHEN** von einem Gerät mit anderer Netzadresse das richtige Geheimnis eingegeben wird
- **THEN** gelingt die Anmeldung

#### Scenario: Sperre läuft ab
- **GIVEN** eine Herkunft ist wegen 5 Fehlversuchen gesperrt
- **WHEN** 5 Minuten vergangen sind und von dort das richtige Geheimnis eingegeben wird
- **THEN** gelingt die Anmeldung

### Requirement: Übersicht aller Räume
Das System SHALL dem angemeldeten Hauptadmin alle bestehenden Räume zeigen, je Raum mit Code, Stand im Ablauf, Zahl der Spieler und der Verbundenen, Zeitpunkt der Eröffnung und der letzten Aktivität.

#### Scenario: Zwei Räume laufen
- **GIVEN** zwei Räume bestehen und der Hauptadmin ist angemeldet
- **WHEN** er die Übersicht öffnet
- **THEN** sieht er beide Räume mit ihren Angaben

#### Scenario: Übersicht ohne Anmeldung
- **GIVEN** jemand ist nicht als Hauptadmin angemeldet
- **WHEN** er die Übersicht der Räume abrufen oder einen Raum schließen will
- **THEN** wird das abgelehnt
- **AND** er erhält keinerlei Angaben über Räume

#### Scenario: Übersicht bleibt aktuell
- **GIVEN** der Hauptadmin hat die Übersicht geöffnet
- **WHEN** ein neuer Raum eröffnet wird
- **THEN** erscheint der neue Raum in der Übersicht, ohne dass er die Seite neu laden muss

### Requirement: Raum schließen
Das System SHALL dem Hauptadmin erlauben, einen Raum zu schließen. Der Raum wird dabei gelöscht, und alle Teilnehmer SHALL darüber informiert werden.

#### Scenario: Hauptadmin schließt einen Raum
- **GIVEN** ein Raum mit verbundenen Spielern und einer Zuschaueransicht
- **WHEN** der Hauptadmin diesen Raum schließt und die Rückfrage bestätigt
- **THEN** landen alle Spieler und Zuschaueransichten dieses Raums auf der Startseite mit der Meldung, dass der Raum geschlossen wurde
- **AND** der Code des Raums ist nicht mehr gültig

#### Scenario: Rückfrage abgebrochen
- **GIVEN** der Hauptadmin hat das Schließen eines Raums angestoßen
- **WHEN** er die Rückfrage abbricht
- **THEN** besteht der Raum unverändert weiter

### Requirement: Kein Eingriff in laufende Spiele
Das System MUST dem Hauptadmin keine Möglichkeit geben, in einem Raum Punkte zu ändern, Runden zu steuern oder verdeckte Inhalte einer laufenden Runde einzusehen. Diese Eingriffe bleiben dem Raum-Admin vorbehalten oder sind niemandem möglich.

#### Scenario: Hauptadmin betrachtet einen laufenden Raum
- **GIVEN** in einem Raum läuft ein Abend und der Hauptadmin ist angemeldet
- **WHEN** er diesen Raum in der Übersicht ansieht
- **THEN** werden ihm keine Funktionen zum Ändern von Punkten oder zum Steuern von Runden angeboten
- **AND** er sieht keine verdeckten Inhalte der laufenden Runde

### Requirement: Hauptadmin ist kein Teilnehmer
Das System SHALL den Hauptadmin getrennt von den Rollen in einem Raum führen. Die Anmeldung als Hauptadmin verschafft keinen Spielerplatz und keine Rechte eines Raum-Admins.

#### Scenario: Hauptadmin will mitspielen
- **GIVEN** jemand ist als Hauptadmin angemeldet
- **WHEN** er in einem Raum mitspielen möchte
- **THEN** tritt er dem Raum wie jeder andere Besucher mit Spitzname und Team bei
- **BUT** er erhält dadurch nicht die Rolle Raum-Admin

### Requirement: Liste aller Konten
Das System SHALL dem angemeldeten Hauptadmin alle Spielerkonten zeigen, je Konto mit Benutzername, gespeichertem Spitznamen, Datum der Registrierung und Zahl der gezählten Abende. Wer nicht als Hauptadmin angemeldet ist, MUST die Liste nicht abrufen können.

#### Scenario: Zwei Konten
- **GIVEN** es gibt die Konten „marc_l“ und „anna“, und der Hauptadmin ist angemeldet
- **WHEN** er im Admin-Bereich die Konten öffnet
- **THEN** sieht er beide Konten mit Benutzername, Spitzname, Datum der Registrierung und Zahl der Abende

#### Scenario: Noch keine Konten
- **GIVEN** es gibt kein Spielerkonto, und der Hauptadmin ist angemeldet
- **WHEN** er die Konten öffnet
- **THEN** sieht er den Hinweis, dass es noch keine Konten gibt

#### Scenario: Kontenliste ohne Anmeldung
- **GIVEN** jemand ist nicht als Hauptadmin angemeldet, auch nicht, wenn er mit einem Spielerkonto angemeldet ist
- **WHEN** er die Kontenliste abrufen, ein Passwort zurücksetzen oder ein Konto löschen will
- **THEN** wird das abgelehnt
- **AND** er erhält keinerlei Angaben über Konten

### Requirement: Passwort zurücksetzen
Das System SHALL dem angemeldeten Hauptadmin erlauben, für ein Konto ein neues Passwort festzulegen, ohne das bisherige zu kennen. Für das neue Passwort gelten die Regeln der Registrierung. Danach MUST jedes Gerät, auf dem das Konto angemeldet war, abgemeldet sein. Statistik, Verlauf, Spitzname und Figur bleiben unverändert.

#### Scenario: Vergessenes Passwort
- **GIVEN** „marc_l“ hat sein Passwort vergessen und ist auf seinem Laptop noch angemeldet
- **WHEN** der Hauptadmin für „marc_l“ ein neues Passwort mit 9 Zeichen festlegt
- **THEN** kann sich „marc_l“ mit dem neuen Passwort anmelden
- **AND** das bisherige Passwort wird abgelehnt
- **AND** der Laptop ist abgemeldet
- **AND** seine Abende und sein Verlauf sind unverändert

#### Scenario: Neues Passwort zu kurz
- **WHEN** der Hauptadmin für ein Konto ein Passwort mit 7 Zeichen festlegen will
- **THEN** wird das mit dem Hinweis auf mindestens 8 Zeichen abgelehnt
- **AND** das bisherige Passwort gilt weiter

### Requirement: Konto durch den Hauptadmin löschen
Das System SHALL dem angemeldeten Hauptadmin erlauben, ein Konto nach einer Bestätigung zu löschen. Das Löschen MUST dieselbe Wirkung haben wie das Löschen durch den Spieler selbst: Anmeldung, gespeicherter Spitzname, gespeicherte Figur, Statistik und Verlauf sind entfernt, jedes Gerät des Kontos ist abgemeldet, und der Benutzername ist wieder frei.

#### Scenario: Konto gelöscht
- **GIVEN** es gibt das Konto „spam123“, und der Hauptadmin ist angemeldet
- **WHEN** er „spam123“ löscht und das Löschen bestätigt
- **THEN** steht „spam123“ nicht mehr in der Kontenliste
- **AND** eine Anmeldung als „spam123“ wird abgelehnt

#### Scenario: Löschen abgebrochen
- **GIVEN** der Hauptadmin will das Konto „anna“ löschen
- **WHEN** er die Bestätigung abbricht
- **THEN** bleibt „anna“ mit allen Angaben bestehen

#### Scenario: Gelöschtes Konto sitzt in einem Raum
- **GIVEN** „spam123“ sitzt in einem Raum, dessen Abend läuft
- **WHEN** der Hauptadmin das Konto löscht
- **THEN** spielt der Spieler auf seinem Platz als Gast weiter
- **AND** der Abend wird für ihn nicht festgehalten

### Requirement: Abschnitt Einstellungen
Das System SHALL dem angemeldeten Hauptadmin im Admin-Bereich einen Abschnitt „Einstellungen“ zeigen. Er enthält genau den TMDB-API-Schlüssel und den Schalter für die Testrunde, je mit dem aktuell gültigen Stand. Wer nicht als Hauptadmin angemeldet ist, MUST die Einstellungen weder abrufen noch ändern können und MUST nicht erfahren, ob ein Schlüssel eingerichtet oder die Testrunde eingeschaltet ist.

#### Scenario: Hauptadmin öffnet die Einstellungen
- **GIVEN** ein TMDB-API-Schlüssel ist eingerichtet, die Testrunde ist ausgeschaltet, und der Hauptadmin ist angemeldet
- **WHEN** er im Admin-Bereich die Einstellungen öffnet
- **THEN** sieht er, dass ein TMDB-Schlüssel eingerichtet ist
- **AND** er sieht die Testrunde als ausgeschaltet

#### Scenario: Einstellungen ohne Anmeldung
- **GIVEN** jemand ist nicht als Hauptadmin angemeldet, auch nicht, wenn er mit einem Spielerkonto angemeldet oder Raum-Admin ist
- **WHEN** er die Einstellungen abrufen, einen Schlüssel speichern oder entfernen oder die Testrunde umschalten will
- **THEN** wird das abgelehnt
- **AND** die Einstellungen bleiben unverändert
- **AND** er erhält keine Angabe darüber, ob ein Schlüssel eingerichtet oder die Testrunde eingeschaltet ist

### Requirement: TMDB-API-Schlüssel eintragen und ersetzen
Das System SHALL dem angemeldeten Hauptadmin erlauben, einen TMDB-API-Schlüssel einzutragen oder einen eingerichteten zu ersetzen. Vor dem Speichern MUST der Server den Schlüssel einmal bei TMDB prüfen. Lehnt TMDB ihn ab oder ist TMDB nicht erreichbar, MUST die Eingabe mit einer deutschen Meldung abgelehnt werden, und der bisherige Stand bleibt. Leerzeichen am Anfang und Ende der Eingabe zählen nicht.

#### Scenario: Gültigen Schlüssel eintragen
- **GIVEN** es ist kein TMDB-Schlüssel eingerichtet, und der Hauptadmin ist angemeldet
- **WHEN** er einen Schlüssel einträgt, den TMDB annimmt, und speichert
- **THEN** zeigt der Abschnitt, dass ein Schlüssel eingerichtet ist
- **AND** „Filmplakate“ wird ab sofort zur Auswahl angeboten

#### Scenario: Schlüssel ersetzen
- **GIVEN** ein TMDB-Schlüssel ist eingerichtet
- **WHEN** der Hauptadmin einen anderen Schlüssel einträgt, den TMDB annimmt, und speichert
- **THEN** fragt der Server TMDB von da an nur noch mit dem neuen Schlüssel

#### Scenario: Ungültiger Schlüssel
- **GIVEN** es ist kein TMDB-Schlüssel eingerichtet
- **WHEN** der Hauptadmin einen Schlüssel einträgt, den TMDB ablehnt, und speichert
- **THEN** sieht er die Meldung, dass TMDB den Schlüssel nicht angenommen hat
- **AND** es ist weiterhin kein Schlüssel eingerichtet
- **AND** „Filmplakate“ wird weiterhin nicht angeboten

#### Scenario: Ungültiger Ersatz lässt den alten Schlüssel stehen
- **GIVEN** ein gültiger TMDB-Schlüssel ist eingerichtet
- **WHEN** der Hauptadmin einen Schlüssel einträgt, den TMDB ablehnt, und speichert
- **THEN** sieht er die Meldung, dass TMDB den Schlüssel nicht angenommen hat
- **AND** der bisherige Schlüssel gilt weiter

#### Scenario: TMDB nicht erreichbar beim Speichern
- **GIVEN** TMDB ist nicht erreichbar
- **WHEN** der Hauptadmin einen Schlüssel einträgt und speichert
- **THEN** sieht er die Meldung, dass TMDB gerade nicht erreichbar ist und der Schlüssel nicht gespeichert wurde
- **AND** der bisherige Stand bleibt

#### Scenario: Leere Eingabe
- **WHEN** der Hauptadmin ohne Schlüssel oder nur mit Leerzeichen speichert
- **THEN** sieht er die Meldung, dass ein Schlüssel einzugeben ist
- **AND** TMDB wird nicht gefragt
- **AND** der bisherige Stand bleibt

#### Scenario: Leerzeichen um den Schlüssel
- **WHEN** der Hauptadmin einen gültigen Schlüssel mit einem Leerzeichen davor und danach einträgt und speichert
- **THEN** gilt der Schlüssel ohne die Leerzeichen
- **AND** TMDB nimmt ihn an

### Requirement: TMDB-API-Schlüssel entfernen
Das System SHALL dem angemeldeten Hauptadmin erlauben, den TMDB-API-Schlüssel zu entfernen. Danach ist kein Schlüssel eingerichtet, auch wenn die Server-Konfiguration einen Startwert enthält.

#### Scenario: Schlüssel entfernen
- **GIVEN** ein TMDB-Schlüssel ist eingerichtet
- **WHEN** der Hauptadmin ihn entfernt
- **THEN** zeigt der Abschnitt, dass kein Schlüssel eingerichtet ist
- **AND** „Filmplakate“ wird ab sofort nicht mehr zur Auswahl angeboten

#### Scenario: Entfernen schlägt den Startwert
- **GIVEN** die Server-Konfiguration enthält einen TMDB-Schlüssel als Startwert
- **WHEN** der Hauptadmin den Schlüssel entfernt und der Server danach neu startet
- **THEN** ist weiterhin kein Schlüssel eingerichtet

### Requirement: TMDB-API-Schlüssel bleibt geheim
Das System MUST den TMDB-API-Schlüssel nur auf dem Server halten. Er MUST an keinen Browser gehen, auch nicht an den Hauptadmin, und MUST in keinem Log des Servers erscheinen, auch nicht in Meldungen über Fehler bei TMDB.

#### Scenario: Hauptadmin sieht den Schlüssel nicht
- **GIVEN** ein TMDB-Schlüssel ist eingerichtet, und der Hauptadmin ist angemeldet
- **WHEN** er die Daten untersucht, die sein Browser beim Öffnen der Einstellungen und nach dem Speichern empfängt
- **THEN** findet er darin nur, dass ein Schlüssel eingerichtet ist
- **BUT** nicht den Schlüssel selbst und keinen Teil davon

#### Scenario: Kein Schlüssel im Log
- **GIVEN** der Hauptadmin hat einen Schlüssel gespeichert, einen abgelehnten eingetragen und einen entfernt
- **AND** TMDB hat eine Anfrage mit dem Schlüssel abgelehnt
- **WHEN** der Betreiber das Log des Servers liest
- **THEN** findet er darin keinen der eingegebenen Schlüssel

### Requirement: Testrunde ein- und ausschalten
Das System SHALL dem angemeldeten Hauptadmin erlauben, die Testrunde im Abschnitt Einstellungen ein- und auszuschalten. Die Änderung SHALL sofort gelten, ohne Neustart.

#### Scenario: Testrunde einschalten
- **GIVEN** die Testrunde ist ausgeschaltet
- **WHEN** der Hauptadmin sie einschaltet
- **THEN** zeigt der Abschnitt die Testrunde als eingeschaltet
- **AND** die Testrunde wird ab sofort zur Auswahl angeboten

#### Scenario: Testrunde ausschalten
- **GIVEN** die Testrunde ist eingeschaltet
- **WHEN** der Hauptadmin sie ausschaltet
- **THEN** zeigt der Abschnitt die Testrunde als ausgeschaltet
- **AND** die Testrunde wird ab sofort nicht mehr zur Auswahl angeboten

### Requirement: Einstellungen überstehen einen Neustart
Das System SHALL die im Admin-Bereich gespeicherten Einstellungen dauerhaft halten, sodass sie nach einem Neustart des Servers unverändert gelten.

#### Scenario: Neustart nach Änderung
- **GIVEN** der Hauptadmin hat einen gültigen Schlüssel gespeichert und die Testrunde eingeschaltet
- **WHEN** der Server neu startet
- **THEN** ist der Schlüssel weiter eingerichtet und die Testrunde eingeschaltet

### Requirement: Startwerte aus der Server-Konfiguration
Das System SHALL für jede der beiden Einstellungen den Wert aus der Server-Konfiguration als Startwert nehmen, solange der Hauptadmin diese Einstellung nie im Admin-Bereich gespeichert hat. Hat er sie gespeichert, MUST der gespeicherte Wert gelten, auch wenn er „kein Schlüssel“ oder „aus“ lautet. Ein Startwert wird nicht bei TMDB geprüft, und ein leerer Startwert gilt wie keiner.

#### Scenario: Bestehende Installation ohne gespeicherte Einstellungen
- **GIVEN** die Server-Konfiguration enthält einen TMDB-Schlüssel und schaltet die Testrunde ein
- **AND** der Hauptadmin hat im Admin-Bereich noch nichts gespeichert
- **WHEN** der Server startet
- **THEN** wird „Filmplakate“ angeboten und die Testrunde ebenso
- **AND** der Abschnitt Einstellungen zeigt einen eingerichteten Schlüssel und die Testrunde als eingeschaltet

#### Scenario: Gespeicherter Wert schlägt den Startwert
- **GIVEN** die Server-Konfiguration schaltet die Testrunde ein
- **AND** der Hauptadmin hat die Testrunde im Admin-Bereich ausgeschaltet
- **WHEN** der Server neu startet
- **THEN** bleibt die Testrunde ausgeschaltet

#### Scenario: Einstellungen sind unabhängig voneinander
- **GIVEN** die Server-Konfiguration enthält einen TMDB-Schlüssel und schaltet die Testrunde ein
- **WHEN** der Hauptadmin nur die Testrunde ausschaltet und der Server neu startet
- **THEN** gilt der Schlüssel aus der Server-Konfiguration weiter
- **AND** die Testrunde bleibt ausgeschaltet

#### Scenario: Leerer Startwert
- **GIVEN** die Server-Konfiguration setzt den TMDB-Schlüssel auf einen leeren Wert
- **AND** der Hauptadmin hat keinen Schlüssel gespeichert
- **WHEN** der Hauptadmin die Einstellungen öffnet
- **THEN** zeigt der Abschnitt, dass kein Schlüssel eingerichtet ist
