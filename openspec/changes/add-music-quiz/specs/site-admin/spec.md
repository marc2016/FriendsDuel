# Spec Delta

## ADDED Requirements

### Requirement: Musikquiz ein- und ausschalten
Das System SHALL dem angemeldeten Hauptadmin erlauben, das Musikquiz mit Hörproben von Deezer im Abschnitt Einstellungen ein- und auszuschalten. Neben dem Schalter SHALL der Hinweis stehen, dass die Hörproben von Deezer kommen, dass der Betreiber vor dem Einschalten die Nutzungsbedingungen von Deezer prüft und dass das Musikquiz für den privaten Spieleabend gedacht ist, mit einem Link zu den Bedingungen. Die Änderung SHALL sofort gelten, ohne Neustart.

#### Scenario: Musikquiz einschalten
- **GIVEN** das Musikquiz ist ausgeschaltet, und der Katalog hat auswählbare Lieder
- **WHEN** der Hauptadmin es einschaltet
- **THEN** zeigt der Abschnitt das Musikquiz als eingeschaltet
- **AND** das Musikquiz wird ab sofort zur Auswahl angeboten

#### Scenario: Musikquiz ausschalten
- **GIVEN** das Musikquiz ist eingeschaltet
- **WHEN** der Hauptadmin es ausschaltet
- **THEN** zeigt der Abschnitt das Musikquiz als ausgeschaltet
- **AND** das Musikquiz wird ab sofort nicht mehr zur Auswahl angeboten

#### Scenario: Hinweis auf Deezer
- **GIVEN** der Hauptadmin ist angemeldet
- **WHEN** er im Admin-Bereich die Einstellungen öffnet
- **THEN** sieht er neben dem Schalter für das Musikquiz den Hinweis auf Deezer und einen Link zu dessen Nutzungsbedingungen

## MODIFIED Requirements

### Requirement: Abschnitt Einstellungen
Das System SHALL dem angemeldeten Hauptadmin im Admin-Bereich einen Abschnitt „Einstellungen“ zeigen. Er enthält genau den TMDB-API-Schlüssel, den Schalter für die Testrunde und den Schalter für das Musikquiz, je mit dem aktuell gültigen Stand. Wer nicht als Hauptadmin angemeldet ist, MUST die Einstellungen weder abrufen noch ändern können und MUST nicht erfahren, ob ein Schlüssel eingerichtet, die Testrunde eingeschaltet oder das Musikquiz eingeschaltet ist.

#### Scenario: Hauptadmin öffnet die Einstellungen
- **GIVEN** ein TMDB-API-Schlüssel ist eingerichtet, die Testrunde ist ausgeschaltet, das Musikquiz ist eingeschaltet, und der Hauptadmin ist angemeldet
- **WHEN** er im Admin-Bereich die Einstellungen öffnet
- **THEN** sieht er, dass ein TMDB-Schlüssel eingerichtet ist
- **AND** er sieht die Testrunde als ausgeschaltet
- **AND** er sieht das Musikquiz als eingeschaltet

#### Scenario: Einstellungen ohne Anmeldung
- **GIVEN** jemand ist nicht als Hauptadmin angemeldet, auch nicht, wenn er mit einem Spielerkonto angemeldet oder Raum-Admin ist
- **WHEN** er die Einstellungen abrufen, einen Schlüssel speichern oder entfernen, die Testrunde umschalten oder das Musikquiz umschalten will
- **THEN** wird das abgelehnt
- **AND** die Einstellungen bleiben unverändert
- **AND** er erhält keine Angabe darüber, ob ein Schlüssel eingerichtet, die Testrunde eingeschaltet oder das Musikquiz eingeschaltet ist

### Requirement: Startwerte aus der Server-Konfiguration
Das System SHALL für jede der drei Einstellungen den Wert aus der Server-Konfiguration als Startwert nehmen, solange der Hauptadmin diese Einstellung nie im Admin-Bereich gespeichert hat. Hat er sie gespeichert, MUST der gespeicherte Wert gelten, auch wenn er „kein Schlüssel“ oder „aus“ lautet. Ein Startwert wird nicht bei TMDB geprüft, und ein leerer Startwert gilt wie keiner. Fehlt der Startwert für das Musikquiz, ist es ausgeschaltet.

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

#### Scenario: Musikquiz ohne Startwert
- **GIVEN** die Server-Konfiguration nennt keinen Startwert für das Musikquiz
- **AND** der Hauptadmin hat das Musikquiz nie umgeschaltet
- **WHEN** der Server startet
- **THEN** ist das Musikquiz ausgeschaltet und wird nicht angeboten

#### Scenario: Musikquiz per Startwert eingeschaltet
- **GIVEN** die Server-Konfiguration schaltet das Musikquiz ein
- **AND** der Hauptadmin hat das Musikquiz nie umgeschaltet
- **WHEN** der Server startet
- **THEN** zeigt der Abschnitt Einstellungen das Musikquiz als eingeschaltet
