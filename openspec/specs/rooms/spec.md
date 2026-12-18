# rooms Specification

## Purpose

Räume sind die abgeschlossenen Spielorte von FriendsDuel: Jeder kann einen eröffnen, andere per Link oder Code einladen und nach einem Verbindungsabbruch auf seinen Platz zurückkehren. „Teilnehmer“ meint in allen Specs die Spieler und die Zuschaueransichten eines Raums zusammen.

## Requirements

### Requirement: Raum eröffnen
Das System SHALL jedem Besucher erlauben, ohne Konto einen neuen Raum zu eröffnen. Der Eröffnende gibt dabei einen Spitznamen an und wählt ein Team, wird Spieler in diesem Raum und erhält die Rolle Raum-Admin. Für den Spitznamen gelten dieselben Regeln wie beim Beitritt.

#### Scenario: Besucher eröffnet einen Raum
- **GIVEN** ein Besucher ist auf der Startseite und in keinem Raum
- **WHEN** er einen gültigen Spitznamen eingibt, ein Team wählt und einen Raum eröffnet
- **THEN** entsteht ein neuer Raum in der Lobby
- **AND** der Besucher ist darin Spieler im gewählten Team und Raum-Admin

#### Scenario: Eröffnen mit ungültigem Spitznamen
- **GIVEN** ein Besucher ist auf der Startseite und in keinem Raum
- **WHEN** er mit einem Spitznamen von weniger als 2 oder mehr als 20 Zeichen einen Raum eröffnen will
- **THEN** entsteht kein Raum
- **AND** er erhält eine Meldung mit der erlaubten Länge

#### Scenario: Mehrere Räume gleichzeitig
- **GIVEN** ein Raum besteht bereits
- **WHEN** ein anderer Besucher einen weiteren Raum eröffnet
- **THEN** bestehen beide Räume nebeneinander
- **AND** Teilnehmer, Playlist und Punktestand des einen sind im anderen nicht sichtbar

### Requirement: Raum-Code und Einladungslink
Das System SHALL jedem Raum einen eindeutigen, kurzen Code geben, der sich gut abtippen lässt, und einen Einladungslink, der diesen Code enthält. Code und Link SHALL für alle Teilnehmer des Raums sichtbar sein. Der Code SHALL unabhängig von Groß- und Kleinschreibung gelten. Solange der Raum eines geöffneten Einladungslinks gesucht wird, SHALL das Gerät einen Wartezustand mit dem Code und ohne Eingabefelder zeigen und MUST NOT die Startseite zeigen.

#### Scenario: Beitritt über den Link
- **GIVEN** ein Raum besteht
- **WHEN** jemand den Einladungslink dieses Raums öffnet
- **THEN** sieht er die Beitrittsseite genau dieses Raums, ohne den Code eintippen zu müssen

#### Scenario: Wartezustand statt Startseite beim Einladungslink
- **GIVEN** ein Raum mit dem Code „K7PQM“ besteht
- **AND** die Antwort des Servers auf die Suche nach dem Raum ist noch unterwegs
- **WHEN** jemand den Einladungslink `/r/K7PQM` öffnet
- **THEN** sieht er „Verbinde mit Raum K7PQM …“ ohne Eingabefelder
- **AND** zu keinem Zeitpunkt erscheinen „Mit Code beitreten“, „Raum eröffnen“ oder das Feld „Spitzname“ der Startseite
- **AND** sobald der Server den Raum bestätigt, erscheint die Beitrittsseite des Raums mit leerem Spitznamen oder dem gespeicherten Spitznamen des angemeldeten Kontos

#### Scenario: Sofort getippter Spitzname geht nicht verloren
- **GIVEN** jemand hat den Einladungslink eines bestehenden Raums auf einem Handy mit langsamer Verbindung geöffnet
- **WHEN** er zu tippen beginnt, sobald etwas zu sehen ist, „Marc“ als Spitzname eingibt, ein Team wählt und beitritt
- **THEN** ist er als „Marc“ Spieler in diesem Raum
- **BUT** er erhält nicht die Meldung „Der Spitzname muss 2 bis 20 Zeichen lang sein.“

#### Scenario: Getippter Spitzname übersteht eine kurz abgerissene Verbindung
- **GIVEN** jemand ist über den Einladungslink auf der Beitrittsseite und hat „Marc“ als Spitznamen getippt
- **WHEN** die Verbindung abreißt und sich von selbst wieder aufbaut
- **THEN** bleibt die Beitrittsseite mit „Marc“ stehen
- **BUT** der Wartezustand erscheint nicht erneut

#### Scenario: Beitritt über den Code
- **GIVEN** ein Raum besteht
- **WHEN** jemand auf der Startseite den Code dieses Raums eingibt
- **THEN** gelangt er zur Beitrittsseite dieses Raums

#### Scenario: Code in anderer Schreibweise
- **GIVEN** ein Raum besteht, dessen Code Großbuchstaben enthält
- **WHEN** jemand denselben Code in Kleinbuchstaben eingibt
- **THEN** gelangt er zur Beitrittsseite dieses Raums

#### Scenario: Unbekannter Code
- **GIVEN** es gibt keinen Raum mit einem bestimmten Code
- **WHEN** jemand diesen Code eingibt oder einen Link mit diesem Code öffnet
- **THEN** erhält er eine verständliche Meldung, dass der Raum nicht existiert
- **AND** er kann einen anderen Code eingeben oder selbst einen Raum eröffnen

#### Scenario: Startseite nach unbekanntem Einladungslink bleibt stehen
- **GIVEN** jemand hat einen Einladungslink zu einem Code geöffnet, zu dem es keinen Raum gibt, und sieht die Startseite mit der Meldung, dass es den Raum nicht gibt
- **WHEN** er auf der Startseite zu tippen beginnt und die Verbindung kurz abreißt und sich wieder aufbaut
- **THEN** bleibt die Startseite mit seiner Eingabe stehen
- **AND** die Adresse ist die der Startseite, nicht mehr die des Einladungslinks

#### Scenario: Einladungslink auf einem Gerät mit eigenem Platz
- **GIVEN** ein Spieler sitzt in einem Raum
- **WHEN** er auf demselben Gerät den Einladungslink dieses Raums öffnet
- **THEN** sitzt er ohne erneute Eingabe wieder auf seinem Platz
- **BUT** weder Startseite noch Beitrittsseite erscheinen dazwischen

### Requirement: Als Spieler beitreten
Das System SHALL einem Besucher erlauben, einem bestehenden Raum mit einem Spitznamen als Spieler beizutreten. Der Spitzname MUST ohne Leerzeichen am Anfang und Ende 2 bis 20 Zeichen lang und im Raum eindeutig sein. Beim Vergleich SHALL Groß- und Kleinschreibung unberücksichtigt bleiben.

#### Scenario: Erfolgreicher Beitritt
- **GIVEN** ein Raum mit freien Plätzen besteht
- **WHEN** ein Besucher auf der Beitrittsseite einen gültigen, im Raum noch freien Spitznamen eingibt
- **THEN** ist er Spieler in diesem Raum
- **AND** alle anderen Teilnehmer sehen ihn

#### Scenario: Spitzname vergeben
- **GIVEN** im Raum gibt es einen Spieler mit dem Spitznamen „Marc“
- **WHEN** ein Besucher mit dem Spitznamen „Marc“ beitreten will
- **THEN** wird der Beitritt abgelehnt
- **AND** er erhält die Meldung, dass der Name vergeben ist

#### Scenario: Gleicher Name in anderer Schreibweise
- **GIVEN** im Raum gibt es einen Spieler mit dem Spitznamen „Marc“
- **WHEN** ein Besucher mit dem Spitznamen „marc “ beitreten will
- **THEN** wird der Beitritt als vergebener Name abgelehnt

#### Scenario: Spitzname zu kurz oder zu lang
- **GIVEN** ein Raum mit freien Plätzen besteht
- **WHEN** ein Besucher einen Spitznamen mit weniger als 2 oder mehr als 20 Zeichen eingibt
- **THEN** wird der Beitritt abgelehnt
- **AND** er erhält eine Meldung mit der erlaubten Länge

#### Scenario: Spitzname nur aus Leerzeichen
- **GIVEN** ein Raum mit freien Plätzen besteht
- **WHEN** ein Besucher einen Spitznamen eingibt, der nur aus Leerzeichen besteht
- **THEN** wird der Beitritt abgelehnt
- **AND** er erhält eine Meldung mit der erlaubten Länge

#### Scenario: Beitritt bei angehaltenem Spiel
- **GIVEN** der laufende Abend ist angehalten
- **WHEN** ein Besucher mit gültigem Spitznamen beitritt
- **THEN** ist er Spieler in diesem Raum und sieht das angehaltene Spiel

### Requirement: Obergrenze an Spielern
Das System SHALL je Raum höchstens so viele Spieler zulassen, wie der Raum-Admin als Zahl der Spielerplätze festgelegt hat. Die Zahl liegt zwischen 2 und 12 und beträgt beim Eröffnen 12. Der Raum-Admin SHALL sie nur in der Lobby ändern können und nicht unter die Zahl der Spieler setzen, die gerade im Raum sind. Zuschaueransichten zählen dabei nicht mit.

#### Scenario: Raum ist voll
- **GIVEN** in einem Raum mit 12 Spielerplätzen sind bereits 12 Spieler
- **WHEN** ein Besucher diesem Raum als Spieler beitreten will
- **THEN** wird der Beitritt abgelehnt
- **AND** er erhält die Meldung, dass der Raum voll ist

#### Scenario: Weniger Plätze festgelegt
- **GIVEN** ein Raum in der Lobby mit 4 Spielern
- **WHEN** der Raum-Admin die Zahl der Spielerplätze auf 6 setzt und danach drei Besucher nacheinander beitreten wollen
- **THEN** treten die ersten beiden bei
- **AND** der dritte erhält die Meldung, dass der Raum voll ist

#### Scenario: Weniger Plätze als Spieler
- **GIVEN** ein Raum in der Lobby mit 5 Spielern
- **WHEN** der Raum-Admin die Zahl der Spielerplätze auf 4 setzen will
- **THEN** wird die Änderung abgelehnt
- **AND** er erhält die Meldung, dass schon 5 Spieler im Raum sind

#### Scenario: Zahl außerhalb des Bereichs
- **GIVEN** ein Raum in der Lobby mit 12 Spielerplätzen
- **WHEN** der Raum-Admin die Zahl auf 1 oder auf 13 setzen will
- **THEN** wird die Änderung abgelehnt
- **AND** die Zahl bleibt 12

#### Scenario: Änderung während des Abends
- **GIVEN** in einem Raum läuft ein Abend
- **WHEN** der Raum-Admin die Zahl der Spielerplätze ändern will
- **THEN** wird die Änderung abgelehnt

#### Scenario: Änderung durch Nicht-Admin
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** ein Spieler ohne die Rolle Raum-Admin die Zahl der Spielerplätze ändern will
- **THEN** wird die Änderung abgelehnt

### Requirement: Rückkehr auf den eigenen Platz
Das System SHALL einen Spieler nach einem Verbindungsabbruch wiedererkennen und ihm denselben Platz zurückgeben, mit Spitzname und Team. Die Rolle Raum-Admin behält er nur, wenn sie in der Zwischenzeit nicht übergegangen ist. Solange er getrennt ist, SHALL er für die anderen als abwesend erkennbar sein.

#### Scenario: Wiederverbinden nach Bildschirmsperre
- **GIVEN** ein Spieler sitzt in einem Raum und sein Handy hat die Verbindung verloren
- **WHEN** derselbe Browser die Verbindung wieder aufbaut
- **THEN** sitzt der Spieler ohne erneute Eingabe wieder auf seinem Platz
- **AND** er sieht sofort den aktuellen Stand des Spiels

#### Scenario: Abwesenheit ist sichtbar
- **GIVEN** ein Spieler sitzt in einem Raum
- **WHEN** er die Verbindung verliert
- **THEN** sehen alle anderen Teilnehmer ihn als abwesend
- **AND** sein Platz bleibt erhalten

#### Scenario: Platz lässt sich nicht übernehmen
- **GIVEN** ein Spieler mit dem Spitznamen „Marc“ sitzt in einem Raum
- **WHEN** jemand mit einem anderen Browser unter dem Spitznamen „Marc“ beitreten will
- **THEN** wird das als vergebener Spitzname abgelehnt
- **AND** der vorhandene Platz bleibt unberührt

### Requirement: Raum verlassen
Das System SHALL einem Spieler in der Lobby erlauben, den Raum zu verlassen. Sein Platz wird dabei frei. Während eines laufenden Abends SHALL es kein Verlassen geben: Wer das Spiel schließt, gilt als getrennt und behält seinen Platz.

#### Scenario: Spieler verlässt die Lobby
- **GIVEN** ein Spieler sitzt in einem Raum, der in der Lobby ist
- **WHEN** er den Raum verlässt
- **THEN** verschwindet er für alle aus dem Raum
- **AND** sein Spitzname ist wieder frei

#### Scenario: Spiel schließen während des Abends
- **GIVEN** in einem Raum läuft ein Abend
- **WHEN** ein Spieler das Spiel auf seinem Gerät schließt
- **THEN** sehen ihn die anderen als abwesend
- **AND** sein Platz, sein Team und seine Stelle in der Reihenfolge bleiben erhalten

### Requirement: Raum-Admin verwaltet Teilnehmer
Das System SHALL dem Raum-Admin erlauben, einen Spieler aus dem Raum zu entfernen. Der entfernte Spieler SHALL darüber informiert werden. Ist der entfernte Spieler gerade an der Reihe, SHALL das Spiel so weitergehen, als wäre sein Zeitlimit abgelaufen.

#### Scenario: Spieler wird entfernt
- **GIVEN** ein Raum mit einem Raum-Admin und einem weiteren Spieler
- **WHEN** der Raum-Admin diesen Spieler entfernt
- **THEN** verliert dieser seinen Platz und landet auf der Startseite
- **AND** er sieht eine Meldung, dass er entfernt wurde

#### Scenario: Entfernter Spieler war an der Reihe
- **GIVEN** in einer laufenden Runde ist ein bestimmter Spieler an der Reihe
- **WHEN** der Raum-Admin diesen Spieler entfernt
- **THEN** geht das Spiel so weiter, wie es der Rundentyp für ein abgelaufenes Zeitlimit vorsieht

#### Scenario: Nicht-Admin versucht zu entfernen
- **GIVEN** ein Spieler ohne die Rolle Raum-Admin
- **WHEN** er versucht, einen anderen Spieler zu entfernen
- **THEN** wird die Aktion abgelehnt
- **AND** der Raum bleibt unverändert

### Requirement: Übergang der Raum-Admin-Rolle
Das System SHALL die Rolle Raum-Admin an den verbundenen Spieler weitergeben, der am längsten im Raum ist, sobald der bisherige Raum-Admin den Raum in der Lobby verlässt oder 2 Minuten ununterbrochen getrennt ist. Ist dann kein anderer Spieler verbunden, geht die Rolle an den ersten Spieler, der sich danach verbindet oder beitritt. Es MUST zu jeder Zeit höchstens einen Raum-Admin je Raum geben.

#### Scenario: Raum-Admin bleibt kurz weg
- **GIVEN** der Raum-Admin hat die Verbindung verloren
- **WHEN** er innerhalb von 2 Minuten zurückkehrt
- **THEN** behält er die Rolle

#### Scenario: Raum-Admin bleibt lange weg
- **GIVEN** der Raum-Admin ist getrennt und mindestens ein anderer Spieler ist verbunden
- **WHEN** der Raum-Admin 2 Minuten ununterbrochen getrennt war
- **THEN** geht die Rolle an den verbundenen Spieler, der am längsten im Raum ist
- **AND** alle Teilnehmer sehen, wer jetzt Raum-Admin ist

#### Scenario: Raum-Admin verlässt die Lobby
- **GIVEN** ein Raum in der Lobby mit einem Raum-Admin und einem weiteren verbundenen Spieler
- **WHEN** der Raum-Admin den Raum verlässt
- **THEN** geht die Rolle sofort an den verbundenen Spieler, der am längsten im Raum ist

#### Scenario: Niemand sonst ist verbunden
- **GIVEN** der Raum-Admin ist seit mehr als 2 Minuten getrennt und kein anderer Spieler ist verbunden
- **WHEN** ein anderer Spieler sich verbindet oder dem Raum beitritt
- **THEN** erhält dieser Spieler die Rolle Raum-Admin

#### Scenario: Raum-Admin kehrt als Erster zurück
- **GIVEN** der Raum-Admin ist seit mehr als 2 Minuten getrennt und kein anderer Spieler war seither verbunden
- **WHEN** der Raum-Admin sich wieder verbindet
- **THEN** behält er die Rolle

#### Scenario: Raum-Admin verlässt die Lobby als Einziger
- **GIVEN** ein Raum in der Lobby, in dem der Raum-Admin der einzige Spieler ist
- **WHEN** er den Raum verlässt
- **THEN** hat der Raum keinen Raum-Admin
- **AND** der nächste Spieler, der beitritt, erhält die Rolle

#### Scenario: Früherer Raum-Admin kehrt später zurück
- **GIVEN** die Rolle Raum-Admin ist wegen langer Abwesenheit an einen anderen Spieler übergegangen
- **WHEN** der frühere Raum-Admin zurückkehrt
- **THEN** sitzt er wieder auf seinem Platz als gewöhnlicher Spieler
- **BUT** die Rolle Raum-Admin bleibt beim neuen Inhaber

### Requirement: Lebensdauer eines Raums
Das System SHALL einen Raum und seinen Spielstand über einen Neustart des Servers hinweg erhalten; ein laufender Abend ist danach angehalten, und seine Zeitlimits behalten die Restzeit vom Zeitpunkt des Neustarts. Es SHALL einen Raum löschen, in dem 24 Stunden lang kein Spieler verbunden war; Zuschaueransichten halten einen Raum nicht am Leben.

#### Scenario: Neustart während eines Spiels
- **GIVEN** in einem Raum läuft ein Abend
- **WHEN** der Server neu startet und die Teilnehmer sich wieder verbinden
- **THEN** besteht der Raum mit denselben Spielern, Teams und Punkten weiter
- **AND** das Spiel steht angehalten an derselben Stelle im Ablauf, mit der Restzeit vom Zeitpunkt des Neustarts

#### Scenario: Verlassener Raum
- **GIVEN** ein Raum besteht
- **WHEN** 24 Stunden lang kein Spieler verbunden war
- **THEN** wird der Raum gelöscht
- **AND** sein Code führt danach zur Meldung, dass der Raum nicht existiert

#### Scenario: Fernseher bleibt an
- **GIVEN** in einem Raum ist nur noch eine Zuschaueransicht verbunden
- **WHEN** 24 Stunden lang kein Spieler verbunden war
- **THEN** wird der Raum gelöscht
- **AND** die Zuschaueransicht zeigt die Startseite mit der Meldung, dass der Raum nicht mehr existiert

### Requirement: Raum-Admin schließt den Raum
Das System SHALL dem Raum-Admin erlauben, seinen Raum in jeder Phase nach einer Rückfrage zu schließen. Der Raum wird dabei gelöscht, und alle Spieler und Zuschaueransichten SHALL wie beim Schließen durch den Hauptadmin auf der Startseite mit der Meldung landen, dass der Raum geschlossen wurde.

#### Scenario: Raum-Admin schließt den Raum
- **GIVEN** ein Raum mit verbundenen Spielern und einer Zuschaueransicht
- **WHEN** der Raum-Admin den Raum schließt und die Rückfrage bestätigt
- **THEN** landen alle Spieler und Zuschaueransichten dieses Raums auf der Startseite mit der Meldung, dass der Raum geschlossen wurde
- **AND** der Code des Raums ist nicht mehr gültig

#### Scenario: Schließen während einer Runde
- **GIVEN** in einem Raum läuft eine Runde
- **WHEN** der Raum-Admin den Raum schließt und die Rückfrage bestätigt
- **THEN** endet der Abend ohne Ergebnis und der Raum ist gelöscht

#### Scenario: Rückfrage abgebrochen
- **GIVEN** der Raum-Admin hat das Schließen seines Raums angestoßen
- **WHEN** er die Rückfrage abbricht
- **THEN** besteht der Raum unverändert weiter

#### Scenario: Schließen durch Nicht-Admin
- **GIVEN** ein Spieler ohne die Rolle Raum-Admin sitzt in einem Raum
- **WHEN** er versucht, den Raum zu schließen
- **THEN** wird die Aktion abgelehnt
- **AND** der Raum besteht unverändert weiter

### Requirement: Raum-Admin übergibt die Rolle
Das System SHALL dem Raum-Admin erlauben, die Rolle Raum-Admin in jeder Phase an einen anderen verbundenen Spieler seines Raums zu übergeben. Der bisherige Raum-Admin bleibt danach als gewöhnlicher Spieler auf seinem Platz. Es MUST auch dabei zu jeder Zeit höchstens einen Raum-Admin je Raum geben.

#### Scenario: Rolle übergeben
- **GIVEN** ein Raum mit dem Raum-Admin „Anna“ und dem verbundenen Spieler „Marc“
- **WHEN** Anna die Rolle Raum-Admin an Marc übergibt
- **THEN** ist Marc Raum-Admin und Anna gewöhnliche Spielerin auf ihrem Platz
- **AND** alle Teilnehmer sehen, dass Marc jetzt Raum-Admin ist

#### Scenario: Übergabe während einer Runde
- **GIVEN** in einem Raum läuft eine Runde
- **WHEN** der Raum-Admin die Rolle an einen anderen verbundenen Spieler übergibt
- **THEN** ist dieser Spieler Raum-Admin
- **AND** die Runde läuft unverändert weiter

#### Scenario: Übergabe an einen abwesenden Spieler
- **GIVEN** ein Spieler des Raums ist gerade getrennt
- **WHEN** der Raum-Admin die Rolle an diesen Spieler übergeben will
- **THEN** wird die Übergabe abgelehnt
- **AND** er erhält die Meldung, dass die Rolle nur an verbundene Spieler gehen kann

#### Scenario: Übergabe durch Nicht-Admin
- **GIVEN** ein Spieler ohne die Rolle Raum-Admin sitzt in einem Raum
- **WHEN** er versucht, die Rolle an einen anderen Spieler zu übergeben
- **THEN** wird die Aktion abgelehnt
- **AND** der Raum-Admin bleibt derselbe

#### Scenario: Früherer Raum-Admin nach der Übergabe
- **GIVEN** der Raum-Admin hat die Rolle an einen anderen Spieler übergeben
- **WHEN** der frühere Raum-Admin die Verbindung verliert und zurückkehrt
- **THEN** sitzt er wieder auf seinem Platz als gewöhnlicher Spieler
- **BUT** die Rolle Raum-Admin bleibt beim neuen Inhaber

### Requirement: Suche ohne Raum-Code
Das System SHALL bei einer Suche nach einem Raum, deren Raum-Code leer ist oder nur aus Leerzeichen besteht, die Meldung „Bitte gib einen Raum-Code ein.“ zeigen und MUST NOT melden, dass es den Raum nicht gibt. Die Startseite SHALL eine solche Suche nicht an den Server schicken.

#### Scenario: Raum suchen mit leerem Feld
- **GIVEN** ein Besucher ist auf der Startseite, und das Feld „Raum-Code“ ist leer
- **WHEN** er „Raum suchen“ drückt
- **THEN** sieht er am Feld „Bitte gib einen Raum-Code ein.“
- **AND** an den Server geht keine Suche
- **BUT** er sieht nicht „Diesen Raum gibt es nicht. Prüfe den Code oder eröffne selbst einen Raum.“

#### Scenario: Raum suchen mit nur Leerzeichen
- **GIVEN** ein Besucher ist auf der Startseite, und im Feld „Raum-Code“ stehen nur Leerzeichen
- **WHEN** er „Raum suchen“ drückt
- **THEN** sieht er am Feld „Bitte gib einen Raum-Code ein.“
- **AND** an den Server geht keine Suche

#### Scenario: Leere Suche nach einem unbekannten Code
- **GIVEN** ein Besucher hat einen Code gesucht, zu dem es keinen Raum gibt, und sieht „Diesen Raum gibt es nicht. …“
- **WHEN** er das Feld leert und „Raum suchen“ drückt
- **THEN** sieht er nur noch „Bitte gib einen Raum-Code ein.“

#### Scenario: Danach mit Code suchen
- **GIVEN** ein Besucher sieht „Bitte gib einen Raum-Code ein.“, und ein Raum mit dem Code „K7PQM“ besteht
- **WHEN** er „K7PQM“ eingibt und „Raum suchen“ drückt
- **THEN** gelangt er zur Beitrittsseite dieses Raums

#### Scenario: Server erhält eine Suche ohne Code
- **GIVEN** ein Client schickt dem Server eine Suche nach einem Raum ohne Code oder mit einem Code nur aus Leerzeichen
- **WHEN** der Server die Suche beantwortet
- **THEN** lehnt er sie mit „Bitte gib einen Raum-Code ein.“ ab
- **BUT** nicht mit „Diesen Raum gibt es nicht. Prüfe den Code oder eröffne selbst einen Raum.“
