# Spec Delta

## MODIFIED Requirements

### Requirement: Playlist zusammenstellen
Das System SHALL dem Raum-Admin in der Lobby erlauben, eine Playlist aus Runden zusammenzustellen: Einträge hinzufügen, entfernen und umsortieren. Jeder Eintrag besteht aus einem Rundentyp, dessen Einstellungen und einem Multiplikator. Ein neuer Eintrag erhält die Standardeinstellungen seines Rundentyps.

#### Scenario: Eintrag hinzufügen
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin einen Rundentyp auswählt und zur Playlist hinzufügt
- **THEN** erscheint der Eintrag am Ende der Playlist
- **AND** alle Teilnehmer sehen die neue Abfolge

#### Scenario: Neuer Eintrag mit Standardeinstellungen
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin einen Rundentyp zur Playlist hinzufügt
- **THEN** hat der neue Eintrag die Standardeinstellungen dieses Rundentyps und den Multiplikator 1

#### Scenario: Eintrag entfernen
- **GIVEN** ein Raum ist in der Lobby und die Playlist hat zwei Einträge
- **WHEN** der Raum-Admin einen Eintrag entfernt
- **THEN** sehen alle Teilnehmer die Playlist mit dem verbleibenden Eintrag

#### Scenario: Reihenfolge ändern
- **GIVEN** ein Raum ist in der Lobby und die Playlist hat mehrere Einträge
- **WHEN** der Raum-Admin einen Eintrag an eine andere Stelle verschiebt
- **THEN** sehen alle Teilnehmer die Playlist in der neuen Reihenfolge
- **AND** jeder Eintrag behält seine Einstellungen und seinen Multiplikator

#### Scenario: Änderung durch Nicht-Admin
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** ein Spieler ohne die Rolle Raum-Admin versucht, die Playlist zu ändern
- **THEN** wird die Änderung abgelehnt

#### Scenario: Änderung während des Abends
- **GIVEN** der Abend ist gestartet
- **WHEN** der Raum-Admin versucht, die Playlist zu ändern
- **THEN** wird die Änderung abgelehnt

### Requirement: Raum-Admin greift in den Ablauf ein
Das System SHALL dem Raum-Admin erlauben, die laufende Runde ohne Wertung zu überspringen und den Punktestand eines Teams während eines laufenden Abends zu korrigieren, indem er einen ganzzahligen Betrag ungleich 0 dazugibt oder abzieht. Der Punktestand MUST danach zwischen 0 und 99 999 liegen. Jeder Eingriff SHALL für alle Teilnehmer sichtbar sein; eine Korrektur SHALL allen Teilnehmern, auch den Zuschaueransichten, im Moment der Korrektur mit Team und Betrag angezeigt werden.

#### Scenario: Runde überspringen
- **GIVEN** eine Runde läuft, die nicht die letzte der Playlist ist
- **WHEN** der Raum-Admin die Runde überspringt
- **THEN** endet die Runde ohne Punkte für ein Team
- **AND** der Ablauf geht mit der Rundenpause weiter

#### Scenario: Letzte Runde überspringen
- **GIVEN** die letzte Runde der Playlist läuft
- **WHEN** der Raum-Admin die Runde überspringt
- **THEN** endet die Runde ohne Punkte für ein Team
- **AND** alle Teilnehmer sehen das Ergebnis des Abends

#### Scenario: Punktestand korrigieren
- **GIVEN** ein Abend läuft und Team Rot steht bei 120 Punkten
- **WHEN** der Raum-Admin Rot um +20 korrigiert
- **THEN** sehen alle Teilnehmer Rot bei 140 Punkten
- **AND** alle Teilnehmer sehen den Hinweis „Punkte korrigiert: Rot +20“

#### Scenario: Punkte abziehen
- **GIVEN** ein Abend läuft und Team Blau steht bei 120 Punkten
- **WHEN** der Raum-Admin Blau um −20 korrigiert
- **THEN** sehen alle Teilnehmer Blau bei 100 Punkten
- **AND** alle Teilnehmer sehen den Hinweis „Punkte korrigiert: Blau −20“

#### Scenario: Korrektur am Fernseher
- **GIVEN** eine Zuschaueransicht ist mit einem laufenden Abend verbunden
- **WHEN** der Raum-Admin den Punktestand eines Teams korrigiert
- **THEN** zeigt die Zuschaueransicht den neuen Punktestand und den Hinweis auf die Korrektur mit Team und Betrag

#### Scenario: Hinweis kommt nach Neuladen nicht wieder
- **GIVEN** der Raum-Admin hat den Punktestand korrigiert und alle haben den Hinweis gesehen
- **WHEN** ein Teilnehmer die Seite neu lädt oder sich neu verbindet
- **THEN** sieht er den korrigierten Punktestand
- **BUT** der Hinweis auf die Korrektur erscheint nicht erneut

#### Scenario: Korrektur bei angehaltenem Spiel
- **GIVEN** der Abend ist angehalten
- **WHEN** der Raum-Admin den Punktestand eines Teams korrigiert
- **THEN** gilt die Korrektur
- **AND** das Spiel bleibt angehalten

#### Scenario: Punktestand außerhalb des Bereichs
- **GIVEN** ein Abend läuft und ein Team steht bei 120 Punkten
- **WHEN** der Raum-Admin dieses Team um −121 oder um +99 880 korrigieren will
- **THEN** wird die Korrektur abgelehnt
- **AND** das Team steht weiter bei 120 Punkten

#### Scenario: Korrektur um 0
- **GIVEN** ein Abend läuft
- **WHEN** der Raum-Admin ein Team um 0 Punkte korrigieren will
- **THEN** wird die Korrektur abgelehnt
- **AND** niemand sieht einen Hinweis auf eine Korrektur

#### Scenario: Korrektur außerhalb des Abends
- **GIVEN** ein Raum ist in der Lobby oder zeigt das Ergebnis eines Abends
- **WHEN** der Raum-Admin den Punktestand eines Teams korrigieren will
- **THEN** wird die Korrektur abgelehnt

#### Scenario: Eingriff durch Nicht-Admin
- **GIVEN** ein Abend läuft
- **WHEN** ein Spieler ohne die Rolle Raum-Admin versucht, das Spiel anzuhalten, eine Runde zu überspringen oder Punkte zu korrigieren
- **THEN** wird die Aktion abgelehnt
- **AND** das Spiel bleibt unverändert

### Requirement: Vertrag für Rundentypen
Das System SHALL Rundentypen über einen einheitlichen Vertrag einbinden, sodass ein neuer Rundentyp ohne Änderung am Ablauf des Abends und am Einstellungsmenü spielbar wird. Ein Rundentyp bestimmt, wer gerade handeln darf, was jeder Empfänger sieht, welche Einstellungen er hat und wie viele Punkte jedes Team am Ende der Runde erhält. Punktestand, Multiplikator, Zeitüberwachung und Reihenfolge der Runden SHALL allein die Plattform führen.

#### Scenario: Neuer Rundentyp erscheint in der Auswahl
- **GIVEN** ein weiterer Rundentyp wurde bereitgestellt
- **WHEN** der Raum-Admin im Einstellungsmenü die Auswahl der Rundentypen öffnet
- **THEN** kann er den neuen Rundentyp in die Playlist aufnehmen
- **AND** im Abschnitt Spiele erscheint für diesen Eintrag das Formular des neuen Rundentyps

#### Scenario: Gemischte Playlist
- **GIVEN** eine Playlist mit Runden zweier verschiedener Rundentypen
- **WHEN** der Abend gespielt wird
- **THEN** zählen die Punkte aller Runden in denselben Punktestand der beiden Teams

#### Scenario: Nur erlaubte Spieler handeln
- **GIVEN** in einer Runde erlaubt der Rundentyp einem bestimmten Spieler gerade keine Aktion
- **WHEN** dieser Spieler dennoch eine Aktion ausführt
- **THEN** wird die Aktion nicht gewertet

## ADDED Requirements

### Requirement: Rundentypen bringen ihre Einstellungen mit
Das System SHALL von jedem Rundentyp verlangen, dass er seine Einstellungen selbst mitbringt: sinnvolle Standardwerte, eine Prüfung, welche Einstellungen erlaubt sind, mit verständlicher Meldung bei Ablehnung, und ein Formular zum Einstellen. Zeitlimits einer Runde SHALL zu diesen Einstellungen gehören, wenn der Rundentyp sie einstellbar macht.

#### Scenario: Standardwerte sind spielbar
- **GIVEN** ein Rundentyp ist bereitgestellt
- **WHEN** der Raum-Admin ihn mit den Standardeinstellungen in die Playlist aufnimmt und den Abend startet
- **THEN** lässt sich die Runde ohne weitere Einstellung spielen

#### Scenario: Rundentyp lehnt Einstellungen ab
- **GIVEN** ein Rundentyp erlaubt für eine Einstellung nur bestimmte Werte
- **WHEN** jemand für einen Eintrag dieses Rundentyps einen anderen Wert übermittelt, auch am Formular vorbei
- **THEN** wird die Änderung mit der Meldung des Rundentyps abgelehnt
- **AND** der Eintrag behält seine bisherigen Einstellungen

### Requirement: Einstellungen je Playlist-Eintrag
Das System SHALL dem Raum-Admin erlauben, die Einstellungen eines Playlist-Eintrags in der Lobby jederzeit zu ändern. Die Einstellungen gelten nur für diesen Eintrag und werden mit seinem Rundentyp geprüft. Mit dem Start des Abends SHALL die Einstellungen aller Einträge bis zur Rückkehr in die Lobby feststehen, damit sich die Regeln einer Runde nicht ändern.

#### Scenario: Einstellungen ändern
- **GIVEN** ein Raum ist in der Lobby und die Playlist hat einen Eintrag mit Standardeinstellungen
- **WHEN** der Raum-Admin für diesen Eintrag erlaubte neue Einstellungen übernimmt
- **THEN** wird die Runde dieses Eintrags mit den neuen Einstellungen gespielt
- **AND** alle Teilnehmer sehen die geänderte Kurzbeschreibung in der Playlist

#### Scenario: Unbekannter Eintrag
- **GIVEN** ein Raum ist in der Lobby und die Playlist hat zwei Einträge
- **WHEN** der Raum-Admin Einstellungen für einen dritten Eintrag übermittelt
- **THEN** wird die Änderung abgelehnt
- **AND** die Playlist bleibt unverändert

#### Scenario: Änderung während des Abends
- **GIVEN** der Abend ist gestartet und eine spätere Runde ist noch nicht gespielt
- **WHEN** der Raum-Admin die Einstellungen dieser Runde ändern will
- **THEN** wird die Änderung abgelehnt
- **AND** die Runde wird mit ihren bisherigen Einstellungen gespielt

#### Scenario: Änderung durch Nicht-Admin
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** ein Spieler ohne die Rolle Raum-Admin die Einstellungen eines Eintrags ändern will
- **THEN** wird die Änderung abgelehnt

#### Scenario: Einstellungen bleiben für den nächsten Abend
- **GIVEN** ein Raum zeigt das Ergebnis eines Abends, dessen Runden geänderte Einstellungen hatten
- **WHEN** der Raum-Admin einen neuen Abend vorbereitet
- **THEN** hat jeder Eintrag der Playlist weiterhin seine geänderten Einstellungen

### Requirement: Eingaben in einer Runde
Das System SHALL einem Rundentyp erlauben, getippten Text oder eine angetippte Auswahl als Eingabe eines Spielers zu empfangen und mit eigener Meldung abzulehnen. Dem Spieler, der gerade antworten darf, SHALL das Handy ein Antwortfeld anbieten. Leere Eingaben und Eingaben über 200 Zeichen SHALL die Plattform selbst mit Meldung ablehnen, ohne sie zu werten.

#### Scenario: Antwortfeld für den Spieler, der antworten darf
- **GIVEN** in einer Runde darf gerade nur Anna eine Antwort tippen
- **WHEN** Anna und Ben ihre Handys ansehen
- **THEN** sieht Anna ein Antwortfeld mit „Abschicken“
- **BUT** Ben sieht keines

#### Scenario: Leere oder überlange Eingabe
- **GIVEN** Anna darf in einer Runde gerade eine Antwort tippen
- **WHEN** sie nur Leerzeichen oder mehr als 200 Zeichen abschickt
- **THEN** wird die Eingabe mit einer Meldung abgelehnt, ohne gewertet zu werden
- **AND** Anna darf weiter antworten, und ihr getippter Text steht noch im Feld

#### Scenario: Rundentyp lehnt Eingabe ab
- **GIVEN** ein Rundentyp erlaubt Antworten nur bis 80 Zeichen, und Anna darf gerade antworten
- **WHEN** Anna 90 Zeichen abschickt
- **THEN** sieht sie die Meldung des Rundentyps
- **AND** die Eingabe wird nicht gewertet

#### Scenario: Testrunde ohne Antwortfeld
- **GIVEN** eine Testrunde läuft
- **WHEN** ein Spieler sein Handy ansieht
- **THEN** sieht er den Buzzer
- **BUT** kein Antwortfeld

### Requirement: Aktionen nur für den Raum-Admin
Das System SHALL einem Rundentyp erlauben, eine Aktion nur dem Raum-Admin zu erlauben. Eine solche Aktion SHALL niemandem sonst angeboten oder abgenommen werden, im angehaltenen Spiel auch dem Raum-Admin nicht, und SHALL den Raum-Admin nicht als „am Zug“ ausweisen.

#### Scenario: Aktion nur für den Raum-Admin
- **GIVEN** in einer Runde ist gerade eine Aktion möglich, die der Rundentyp nur dem Raum-Admin erlaubt
- **WHEN** ein anderer Spieler diese Aktion ausführt
- **THEN** wird die Aktion abgelehnt und nicht gewertet
- **AND** nur dem Raum-Admin wird die Aktion angeboten
- **BUT** der Raum-Admin erscheint deswegen nicht als „am Zug“

#### Scenario: Raum-Admin-Aktion im angehaltenen Spiel
- **GIVEN** eine Aktion nur für den Raum-Admin ist gerade möglich
- **WHEN** der Raum-Admin den Abend anhält und die Aktion ausführen will
- **THEN** wird sie ihm nicht angeboten und nicht gewertet

### Requirement: Zeit der Runde für Fristen und Weiterschalten
Das System SHALL einem Rundentyp erlauben, Fristen ab einem Ereignis zu setzen, deren angezeigte Restzeit Pausen und Neustarts von selbst berücksichtigt, und zu selbst gewählten Zeitpunkten ohne Zutun eines Spielers weiterzuschalten. Für ein solches Weiterschalten SHALL keine Restzeit angezeigt werden; im angehaltenen Spiel SHALL es ausbleiben und sich um die Dauer des Anhaltens verschieben.

#### Scenario: Frist nach einer Pause
- **GIVEN** der Abend war in der laufenden Runde eine Minute lang angehalten
- **AND** der Rundentyp gibt einem Spieler ab seiner Aktion 20 Sekunden Zeit
- **WHEN** der Spieler nach dem Fortsetzen handelt
- **THEN** sehen alle Teilnehmer 20 Sekunden Restzeit für diesen Spieler

#### Scenario: Weiterschalten ohne angezeigte Restzeit
- **GIVEN** in einer Runde schaltet der Rundentyp nach 3 Sekunden von selbst zum nächsten Schritt, ohne dass jemand handeln muss
- **WHEN** die 3 Sekunden um sind
- **THEN** sehen alle Teilnehmer den nächsten Schritt
- **BUT** für diese 3 Sekunden wurde keine Restzeit angezeigt

#### Scenario: Weiterschalten im angehaltenen Spiel
- **GIVEN** ein Rundentyp will in 3 Sekunden von selbst weiterschalten
- **WHEN** der Raum-Admin den Abend vorher für eine Minute anhält und dann fortsetzt
- **THEN** schaltet die Runde während des Anhaltens nicht weiter
- **AND** sie schaltet weiter, wenn nach dem Fortsetzen die verbliebene Zeit um ist

### Requirement: Entfernte Spieler in der Runde
Das System SHALL einem Rundentyp mitteilen, dass der Raum-Admin einen Spieler der laufenden Runde entfernt hat, damit der Rundentyp ihn nicht mehr drannimmt. War der Entfernte am Zug und gibt der Rundentyp den Zug nicht selbst weiter, SHALL die Zeit dieses Spielers wie bisher als abgelaufen gelten.

#### Scenario: Entfernter Spieler kommt nicht mehr dran
- **GIVEN** in einer Runde sind die Spieler eines Teams reihum dran, und Ben ist noch nicht dran gewesen
- **WHEN** der Raum-Admin Ben aus dem Raum entfernt
- **THEN** kommt Ben in dieser Runde nicht mehr dran
- **AND** die Runde geht mit den übrigen Spielern weiter

#### Scenario: Spieler am Zug wird entfernt
- **GIVEN** Ben ist in einer Runde gerade allein am Zug, und der Rundentyp gibt den Zug beim Entfernen nicht selbst weiter
- **WHEN** der Raum-Admin Ben aus dem Raum entfernt
- **THEN** geht die Runde weiter, wie es der Rundentyp für abgelaufene Zeit vorsieht

### Requirement: Auswahlwerte für Einstellungsformulare
Das System SHALL einem Rundentyp erlauben, seinem Einstellungsformular Auswahlwerte mitzugeben, die nur der Server kennt, etwa die Kategorien eines Katalogs, und Einstellungen auch gegen solche Daten zu prüfen.

#### Scenario: Auswahlwerte des Rundentyps im Formular
- **GIVEN** ein Rundentyp bietet für eine Einstellung Werte an, die nur der Server kennt
- **WHEN** der Raum-Admin das Formular eines Eintrags dieses Rundentyps im Abschnitt Spiele öffnet
- **THEN** kann er unter genau diesen Werten wählen

#### Scenario: Wert, den der Server nicht kennt
- **GIVEN** ein Rundentyp bietet für eine Einstellung nur Werte an, die der Server kennt
- **WHEN** jemand für einen Eintrag dieses Rundentyps einen anderen Wert übermittelt, auch am Formular vorbei
- **THEN** wird die Änderung mit der Meldung des Rundentyps abgelehnt
- **AND** der Eintrag behält seine bisherigen Einstellungen
