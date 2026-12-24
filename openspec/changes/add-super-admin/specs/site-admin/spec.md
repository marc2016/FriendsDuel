## MODIFIED Requirements

### Requirement: Übersicht aller Räume
Das System SHALL dem angemeldeten Hauptadmin alle bestehenden Räume zeigen, je Raum mit Code, Stand im Ablauf, Zahl der Spieler und der Verbundenen, Zeitpunkt der Eröffnung und der letzten Aktivität. Zu jedem Raum SHALL er außerdem die Spieler mit Team, Verbindung und Raum-Admin sowie im laufenden Abend das Spiel, die Stelle in der Playlist und ob angehalten ist sehen können.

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

#### Scenario: Raum mit laufendem Abend ansehen
- **GIVEN** in einem Raum läuft die zweite von drei Runden, und der Hauptadmin ist angemeldet
- **WHEN** er sich den Raum ansieht
- **THEN** sieht er den Namen des Spiels und „Spiel 2 von 3“
- **AND** er sieht jeden Spieler mit Team, Verbindung und wer Raum-Admin ist

#### Scenario: Überraschung bleibt verdeckt
- **GIVEN** ein Raum spielt mit verdeckter Playlist und ist in der Rundenpause vor einem noch verdeckten Spiel
- **WHEN** der Hauptadmin sich den Raum ansieht
- **THEN** erfährt er den Namen des verdeckten Spiels nicht

### Requirement: Kein Eingriff in laufende Spiele
Das System MUST dem Hauptadmin keine Möglichkeit geben, in einem Raum Punkte zu ändern, Runden zu überspringen, für Spieler zu handeln oder verdeckte Inhalte einer laufenden Runde einzusehen. Erlaubt sind nur die Hilfen aus „Hilfe in einem Raum“.

#### Scenario: Hauptadmin betrachtet einen laufenden Raum
- **GIVEN** in einem Raum läuft ein Abend und der Hauptadmin ist angemeldet
- **WHEN** er diesen Raum in der Übersicht ansieht
- **THEN** werden ihm keine Funktionen zum Ändern von Punkten oder zum Überspringen von Runden angeboten
- **AND** er sieht keine verdeckten Inhalte der laufenden Runde

### Requirement: Abschnitt Einstellungen
Das System SHALL dem angemeldeten Hauptadmin im Admin-Bereich einen Abschnitt „Einstellungen“ zeigen. Er enthält den TMDB-API-Schlüssel und das Sprachmodell für KI-Bots, je mit dem aktuell gültigen Stand. Die Schalter für Testrunde und Musikquiz stehen bei den Spielen. Wer nicht als Hauptadmin angemeldet ist, MUST die Einstellungen weder abrufen noch ändern können und MUST nicht erfahren, ob ein Schlüssel eingerichtet oder die Testrunde eingeschaltet ist.

#### Scenario: Hauptadmin öffnet die Einstellungen
- **GIVEN** ein TMDB-API-Schlüssel ist eingerichtet, die Testrunde ist ausgeschaltet, und der Hauptadmin ist angemeldet
- **WHEN** er im Admin-Bereich die Einstellungen und danach die Spiele öffnet
- **THEN** sieht er, dass ein TMDB-Schlüssel eingerichtet ist
- **AND** er sieht die Testrunde als ausgeschaltet

#### Scenario: Einstellungen ohne Anmeldung
- **GIVEN** jemand ist nicht als Hauptadmin angemeldet, auch nicht, wenn er mit einem Spielerkonto angemeldet oder Raum-Admin ist
- **WHEN** er die Einstellungen abrufen, einen Schlüssel speichern oder entfernen oder die Testrunde umschalten will
- **THEN** wird das abgelehnt
- **AND** die Einstellungen bleiben unverändert
- **AND** er erhält keine Angabe darüber, ob ein Schlüssel eingerichtet oder die Testrunde eingeschaltet ist

### Requirement: Testrunde ein- und ausschalten
Das System SHALL dem angemeldeten Hauptadmin erlauben, die Testrunde im Abschnitt Spiele ein- und auszuschalten. Die Änderung SHALL sofort gelten, ohne Neustart.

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

### Requirement: Hauptadmin ist kein Teilnehmer
Das System SHALL den Hauptadmin getrennt von den Rollen in einem Raum führen. Die Anmeldung als Hauptadmin verschafft keinen Spielerplatz und keine Rechte eines Raum-Admins, außer den Hilfen aus „Hilfe in einem Raum“. Wer mit seinem Konto Super-Admin ist, spielt mit diesem Konto wie jeder andere.

#### Scenario: Hauptadmin will mitspielen
- **GIVEN** jemand ist als Hauptadmin angemeldet
- **WHEN** er in einem Raum mitspielen möchte
- **THEN** tritt er dem Raum wie jeder andere Besucher mit Spitzname und Team bei
- **BUT** er erhält dadurch nicht die Rolle Raum-Admin

### Requirement: Liste aller Konten
Das System SHALL dem angemeldeten Hauptadmin alle Spielerkonten zeigen, je Konto mit Benutzername, gespeichertem Spitznamen, Datum der Registrierung, Zahl der gezählten Abende und ob es Super-Admin oder gesperrt ist. Wer nicht als Hauptadmin angemeldet ist, MUST die Liste nicht abrufen können.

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

#### Scenario: Rolle und Sperre in der Liste
- **GIVEN** „anna“ ist Super-Admin, und „spam123“ ist gesperrt
- **WHEN** der Hauptadmin die Konten öffnet
- **THEN** ist „anna“ als Super-Admin und „spam123“ als gesperrt erkennbar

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
- **THEN** zeigt der Admin-Bereich, dass kein Schlüssel eingerichtet ist

## ADDED Requirements

### Requirement: Zugriff nur für Hauptadmin und Super-Admins
Das System MUST jede Anfrage an den Admin-Bereich ablehnen, die nicht von einem angemeldeten Hauptadmin oder Super-Admin kommt. Das gilt für Hilfe in Räumen, Rollen, Sperren, Stand des Servers, Durchsage, Wartungsmodus, Spiele und Protokoll.

#### Scenario: Unberechtigte Anfrage
- **GIVEN** jemand ist gar nicht, mit einem gewöhnlichen Konto oder als Raum-Admin angemeldet
- **WHEN** er eine Funktion des Admin-Bereichs aufruft
- **THEN** wird das abgelehnt
- **AND** nichts ändert sich
- **AND** er erhält keine Angaben über Räume, Konten, Server oder Protokoll

### Requirement: Super-Admins mit eigenem Konto
Das System SHALL dem Hauptadmin erlauben, einem Spielerkonto die Rolle Super-Admin zu geben und zu entziehen. Ein Super-Admin meldet sich im Admin-Bereich mit Benutzername und Passwort an und hat dort dieselben Rechte wie der Hauptadmin. Die Rolle MUST bei jeder Anfrage auf dem Server geprüft werden. Ist kein Geheimnis festgelegt, MUST der Admin-Bereich auch für Super-Admins geschlossen sein. Nach Fehlversuchen gilt dieselbe Sperre wie bei der Anmeldung mit einem Konto.

#### Scenario: Super-Admin meldet sich an
- **GIVEN** das Konto „anna“ hat die Rolle Super-Admin
- **WHEN** Anna sich im Admin-Bereich mit Benutzername und Passwort anmeldet
- **THEN** sieht sie die Übersicht der Räume und dass sie als „anna“ angemeldet ist

#### Scenario: Konto ohne Rolle
- **GIVEN** das Konto „ben“ hat die Rolle nicht
- **WHEN** Ben sich im Admin-Bereich mit richtigem Passwort anmeldet
- **THEN** wird das abgelehnt
- **AND** er erhält keinerlei Angaben über Räume

#### Scenario: Rolle entzogen
- **GIVEN** Anna ist als Super-Admin im Admin-Bereich angemeldet
- **WHEN** jemand anderes ihr die Rolle entzieht
- **THEN** landet Anna bei der Anmeldung des Admin-Bereichs
- **AND** jede weitere Anfrage von ihr an den Admin-Bereich wird abgelehnt

#### Scenario: Neues Passwort beendet die Anmeldung
- **GIVEN** Anna ist als Super-Admin im Admin-Bereich angemeldet
- **WHEN** ihr Passwort geändert oder zurückgesetzt wird
- **THEN** landet sie bei der Anmeldung des Admin-Bereichs

#### Scenario: Eigenes Konto
- **GIVEN** Anna ist als Super-Admin angemeldet
- **WHEN** sie im Admin-Bereich ihre eigene Rolle entziehen oder ihr eigenes Konto sperren oder löschen will
- **THEN** wird das abgelehnt

#### Scenario: Abmelden
- **GIVEN** jemand ist im Admin-Bereich angemeldet
- **WHEN** er sich abmeldet
- **THEN** sieht er die Anmeldung
- **AND** weitere Anfragen an den Admin-Bereich werden abgelehnt

### Requirement: Konto sperren
Das System SHALL dem Hauptadmin erlauben, ein Konto zu sperren und wieder zu entsperren. Ein gesperrtes Konto MUST auf allen Geräten abgemeldet sein und sich nicht anmelden können. Statistik, Verlauf, Spitzname und Figur bleiben erhalten. Das Sperren nimmt dem Konto die Rolle Super-Admin. Vor dem Sperren fragt die Oberfläche nach.

#### Scenario: Sperren abgebrochen
- **GIVEN** der Hauptadmin will „anna“ sperren
- **WHEN** er die Rückfrage abbricht
- **THEN** ist „anna“ nicht gesperrt

#### Scenario: Gesperrtes Konto
- **GIVEN** „spam123“ ist auf einem Handy angemeldet
- **WHEN** der Hauptadmin das Konto sperrt
- **THEN** ist das Handy abgemeldet
- **AND** eine Anmeldung mit dem richtigen Passwort wird mit dem Hinweis auf die Sperre abgelehnt

#### Scenario: Entsperrt
- **GIVEN** „spam123“ ist gesperrt
- **WHEN** der Hauptadmin das Konto entsperrt
- **THEN** gelingt die Anmeldung wieder
- **AND** seine Abende sind unverändert

#### Scenario: Gesperrtes Konto sitzt in einem Raum
- **GIVEN** „spam123“ sitzt in einem Raum, dessen Abend läuft
- **WHEN** der Hauptadmin das Konto sperrt
- **THEN** spielt der Spieler auf seinem Platz als Gast weiter

#### Scenario: Falsches Passwort verrät die Sperre nicht
- **GIVEN** „spam123“ ist gesperrt
- **WHEN** sich jemand mit einem falschen Passwort anmelden will
- **THEN** sieht er dieselbe Meldung wie bei einem nicht gesperrten Konto

### Requirement: Hilfe in einem Raum
Das System SHALL dem Hauptadmin erlauben, in einem Raum einen verbundenen Spieler zum Raum-Admin zu machen, einen Spieler zu entfernen und einen laufenden Abend anzuhalten und fortzusetzen. Es gelten dieselben Regeln wie für den Raum-Admin. Vor dem Entfernen fragt die Oberfläche nach. Alle Geräte des Raums SHALL kurz einen Hinweis auf den Eingriff zeigen.

#### Scenario: Neuer Raum-Admin
- **GIVEN** Lena ist Raum-Admin und verbunden, tut aber nichts
- **WHEN** der Hauptadmin Tom zum Raum-Admin macht
- **THEN** ist nur noch Tom Raum-Admin
- **AND** alle Geräte des Raums zeigen den Hinweis

#### Scenario: Abwesender oder Bot als Raum-Admin
- **GIVEN** Mia ist nicht verbunden, und „Byte“ ist ein Bot
- **WHEN** der Hauptadmin Mia oder „Byte“ zum Raum-Admin machen will
- **THEN** wird das abgelehnt

#### Scenario: Raum-Admin entfernen
- **GIVEN** Lena ist Raum-Admin, und Tom ist verbunden
- **WHEN** der Hauptadmin Lena entfernt und das bestätigt
- **THEN** ist Lena nicht mehr im Raum und erfährt davon
- **AND** Tom ist Raum-Admin

#### Scenario: Letzten Spieler entfernen
- **GIVEN** in einem Raum ist nur noch ein Spieler verbunden
- **WHEN** der Hauptadmin ihn entfernt
- **THEN** gilt der Raum als verlassen und wird nach der üblichen Zeit gelöscht

#### Scenario: Anhalten und fortsetzen
- **GIVEN** in einem Raum läuft eine Runde
- **WHEN** der Hauptadmin den Abend anhält und später fortsetzt
- **THEN** stehen dazwischen alle Zeitlimits still
- **AND** danach geht die Runde mit der Restzeit weiter

#### Scenario: Kein laufender Abend
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Hauptadmin den Abend anhalten will
- **THEN** wird das abgelehnt

### Requirement: Stand des Servers
Das System SHALL dem Hauptadmin die Version, die Startzeit des Servers, ob die Datenbank erreichbar ist und wie groß sie ist, sowie die Zahl der Räume, der verbundenen Spieler und der Konten zeigen.

#### Scenario: Stand öffnen
- **GIVEN** zwei Räume mit zusammen fünf verbundenen Spielern bestehen
- **WHEN** der Hauptadmin die Übersicht öffnet
- **THEN** sieht er 2 Räume, 5 verbundene Spieler, die Zahl der Konten und seit wann der Server läuft

#### Scenario: Datenbank nicht erreichbar
- **GIVEN** die Datenbank ist nicht erreichbar, und jemand ist mit dem Geheimnis angemeldet
- **WHEN** er die Übersicht öffnet
- **THEN** sieht er, dass die Datenbank nicht erreichbar ist
- **AND** er sieht weiterhin die Zahl der Räume und Verbundenen

### Requirement: Durchsage an alle Räume
Das System SHALL dem Hauptadmin erlauben, eine Nachricht mit 1 bis 200 Zeichen an alle Geräte in allen Räumen zu schicken, auch an Zuschaueransichten. Auf Handys bleibt sie, bis jemand sie schließt; die Zuschaueransicht blendet sie nach einer halben Minute aus.

#### Scenario: Durchsage
- **GIVEN** ein Raum mit einem Spieler und einer Zuschaueransicht besteht
- **WHEN** der Hauptadmin „Um 23 Uhr startet der Server kurz neu.“ schickt
- **THEN** zeigen beide Geräte die Nachricht
- **AND** das laufende Spiel geht unverändert weiter

#### Scenario: Leere oder zu lange Durchsage
- **WHEN** der Hauptadmin eine Nachricht nur aus Leerzeichen oder mit 201 Zeichen schickt
- **THEN** wird sie abgelehnt
- **AND** kein Gerät zeigt etwas

### Requirement: Wartungsmodus
Das System SHALL dem Hauptadmin erlauben, einen Wartungsmodus ein- und auszuschalten. Eingeschaltet MUST niemand einen neuen Raum oder ein schnelles Spiel eröffnen können; bestehende Räume laufen weiter, und Beitreten bleibt möglich. Der Modus übersteht einen Neustart.

#### Scenario: Neuer Raum im Wartungsmodus
- **GIVEN** der Wartungsmodus ist eingeschaltet
- **WHEN** jemand einen Raum eröffnen will
- **THEN** wird das mit dem Hinweis auf die Wartung abgelehnt

#### Scenario: Schnelles Spiel im Wartungsmodus
- **GIVEN** der Wartungsmodus ist eingeschaltet
- **WHEN** jemand ein schnelles Spiel eröffnen will
- **THEN** wird das mit dem Hinweis auf die Wartung abgelehnt

#### Scenario: Neustart im Wartungsmodus
- **GIVEN** der Wartungsmodus ist eingeschaltet
- **WHEN** der Server neu startet
- **THEN** ist er weiterhin eingeschaltet

#### Scenario: Laufender Raum im Wartungsmodus
- **GIVEN** ein Raum besteht
- **WHEN** der Hauptadmin den Wartungsmodus einschaltet
- **THEN** kann ein weiterer Spieler diesem Raum beitreten

### Requirement: Spiele für den ganzen Server
Das System SHALL dem Hauptadmin erlauben, jedes Spiel für alle Räume aus- und wieder einzuschalten. Ein ausgeschaltetes Spiel MUST weder in der Spielebibliothek noch in Abstimmungen angeboten werden und sich weder einer Playlist hinzufügen noch als schnelles Spiel eröffnen lassen; der Playlist-Editor nennt den Grund. Runden, die schon in einer Playlist stehen, bleiben spielbar. Die Wahl übersteht einen Neustart.

#### Scenario: Spiel ausgeschaltet
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Hauptadmin „Schätzduell“ ausschaltet
- **THEN** lässt sich „Schätzduell“ in diesem Raum sofort nicht mehr hinzufügen
- **AND** die Spielebibliothek zeigt es nicht

#### Scenario: Schnelles Spiel
- **GIVEN** „Schätzduell“ wurde ausgeschaltet, nachdem jemand die Spielebibliothek geöffnet hat
- **WHEN** er es als schnelles Spiel eröffnen will
- **THEN** wird das abgelehnt

#### Scenario: Neustart
- **GIVEN** „Schätzduell“ ist ausgeschaltet
- **WHEN** der Server neu startet
- **THEN** ist es weiterhin ausgeschaltet

#### Scenario: Spiel wieder eingeschaltet
- **GIVEN** „Schätzduell“ ist ausgeschaltet
- **WHEN** der Hauptadmin es einschaltet
- **THEN** wird es wieder angeboten

#### Scenario: Spiel mit eigenem Hindernis
- **GIVEN** für „Filmplakate“ fehlt der TMDB-Schlüssel
- **WHEN** der Hauptadmin die Spiele öffnet
- **THEN** sieht er, warum das Spiel trotz eingeschaltetem Schalter nicht angeboten wird

### Requirement: Protokoll der Eingriffe
Das System SHALL jeden gelungenen Eingriff im Admin-Bereich mit Zeitpunkt und Handelndem festhalten und dem Hauptadmin die neuesten zuerst zeigen. Handelnder ist der Benutzername oder „Geheimnis“. Einträge MUST keine Passwörter und Schlüssel enthalten und werden nach 90 Tagen gelöscht.

#### Scenario: Eingriff im Protokoll
- **GIVEN** Anna ist als Super-Admin angemeldet
- **WHEN** sie den Raum K7PQM schließt
- **THEN** nennt das Protokoll „anna“, den Zeitpunkt und den geschlossenen Raum

#### Scenario: Abgelehnter Eingriff
- **WHEN** ein Eingriff abgelehnt wird
- **THEN** steht er nicht im Protokoll

#### Scenario: Alte Einträge
- **GIVEN** ein Eintrag ist älter als 90 Tage
- **WHEN** der Hauptadmin das Protokoll öffnet
- **THEN** fehlt der Eintrag

#### Scenario: Keine Geheimnisse
- **WHEN** der Hauptadmin ein Passwort zurücksetzt oder einen Schlüssel speichert
- **THEN** nennt das Protokoll den Vorgang, aber weder Passwort noch Schlüssel

### Requirement: Bereiche des Admin-Bereichs
Das System SHALL den Admin-Bereich in Übersicht, Konten, Spiele, Server, Einstellungen und Protokoll aufteilen. Auf einem großen Bildschirm SHALL er ein Menü am linken Rand haben und die Breite nutzen, auf einem Handy mit 360 Pixeln Breite ohne seitliches Scrollen bedienbar sein.

#### Scenario: PC
- **WHEN** der Hauptadmin den Admin-Bereich in einem 1440 Pixel breiten Fenster öffnet
- **THEN** steht das Menü links neben dem Inhalt

#### Scenario: Handy
- **WHEN** er ihn auf einem 360 Pixel breiten Handy öffnet
- **THEN** steht das Menü über dem Inhalt
- **AND** nichts ragt seitlich hinaus
