# Spec Delta

## ADDED Requirements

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
