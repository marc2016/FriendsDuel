# Spec Delta

## MODIFIED Requirements

### Requirement: Eingaben in einer Runde
Das System SHALL einem Rundentyp erlauben, getippten Text oder eine angetippte Auswahl als Eingabe eines Spielers zu empfangen und mit eigener Meldung abzulehnen. Dem Spieler, der gerade antworten darf, SHALL das Handy ein Antwortfeld anbieten. Leere Eingaben und Eingaben über 200 Zeichen SHALL die Plattform selbst mit Meldung ablehnen, ohne sie zu werten.

Ein Rundentyp SHALL ein Zahlenfeld anfordern können; ohne Angabe SHALL es ein Textfeld sein.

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

#### Scenario: Ohne Angabe bleibt das Antwortfeld ein Textfeld
- **GIVEN** eine Runde des Umfragebretts läuft, und Anna darf antworten
- **WHEN** sie in das Antwortfeld tippt
- **THEN** bietet ihr Handy die gewohnte Tastatur mit Buchstaben an
- **AND** das Feld zeigt ihren Text so, wie sie ihn tippt

## ADDED Requirements

### Requirement: Antwortfeld als Zahlenfeld
Fordert ein Rundentyp das Antwortfeld als Zahlenfeld an, SHALL es auf dem Handy eine Zifferntastatur anbieten, nur Ziffern annehmen, führende Nullen weglassen und die Zahl schon beim Tippen mit Punkten in Dreiergruppen anzeigen. Eingefügter Text aus Ziffern mit Punkten oder Leerzeichen SHALL als Zahl gelten; anderer Text SHALL das Feld nicht ändern. Die Höchstlänge SHALL Ziffern zählen.

#### Scenario: Zahlenfeld mit Zifferntastatur und Platzhalter
- **GIVEN** ein Rundentyp fordert das Antwortfeld als Zahlenfeld mit dem Platzhalter „Deine Schätzung“ an, und Anna darf antworten
- **WHEN** sie ihr Handy ansieht und in das Feld tippt
- **THEN** zeigt das leere Feld „Deine Schätzung“
- **AND** ihr Handy bietet eine Zifferntastatur an

#### Scenario: Tausendertrennung beim Tippen
- **GIVEN** Anna darf in ein Zahlenfeld antworten
- **WHEN** sie nacheinander 2, 4, 0, 0, 0, 0 und 0 tippt
- **THEN** zeigt das Feld nach der vierten Ziffer „2.400“
- **AND** am Ende „2.400.000“

#### Scenario: Nur Ziffern im Zahlenfeld
- **GIVEN** im Zahlenfeld steht „2.400“
- **WHEN** Anna einen Buchstaben, ein Komma oder ein Minus tippt
- **THEN** steht im Feld weiter „2.400“

#### Scenario: Zahl mit Trennung einfügen
- **GIVEN** Anna darf in ein leeres Zahlenfeld antworten
- **WHEN** sie „2 400“ oder „2.400“ einfügt
- **THEN** zeigt das Feld „2.400“

#### Scenario: Anderen Text einfügen
- **GIVEN** im Zahlenfeld steht „12“
- **WHEN** Anna „2,5“, „-3“ oder „etwa 2000“ einfügt
- **THEN** steht im Feld weiter „12“

#### Scenario: Führende Nullen fallen weg
- **GIVEN** Anna darf in ein leeres Zahlenfeld antworten
- **WHEN** sie 0 und dann 7 tippt
- **THEN** zeigt das Feld „7“

#### Scenario: Ziffer mitten in der Zahl löschen
- **GIVEN** im Zahlenfeld steht „2.400.000“
- **WHEN** Anna mit der Rücktaste die Ziffer 4 löscht
- **THEN** zeigt das Feld „200.000“
- **AND** ihre nächste getippte Ziffer erscheint an der Stelle der gelöschten

#### Scenario: Rücktaste direkt hinter einem Trennpunkt
- **GIVEN** im Zahlenfeld steht „2.400“, und der Cursor steht direkt hinter dem Punkt
- **WHEN** Anna die Rücktaste drückt
- **THEN** zeigt das Feld „400“

#### Scenario: Höchstlänge zählt Ziffern
- **GIVEN** ein Rundentyp fordert ein Zahlenfeld mit höchstens 4 Ziffern an, und im Feld steht „2.400“
- **WHEN** Anna eine weitere Ziffer tippt
- **THEN** steht im Feld weiter „2.400“

### Requirement: Zahl aus dem Zahlenfeld beim Rundentyp
Beim Abschicken aus dem Zahlenfeld SHALL der Rundentyp die Ziffern ohne Trennzeichen bekommen. Ablehnen, Leeren nach dem Absenden und Zurückholen des Texts nach einer Ablehnung SHALL wie im Textfeld gelten; ein zurückgeholter Text SHALL wieder mit Trennung erscheinen.

#### Scenario: Zahl kommt ohne Trennzeichen beim Rundentyp an
- **GIVEN** im Zahlenfeld steht „2.400.000“
- **WHEN** Anna auf „Abschicken“ tippt
- **THEN** bekommt der Rundentyp „2400000“ als Antwort

#### Scenario: Die Null allein bleibt
- **GIVEN** Anna darf in ein leeres Zahlenfeld antworten
- **WHEN** sie 0 tippt und abschickt
- **THEN** bekommt der Rundentyp „0“ als Antwort

#### Scenario: Abgelehnte Zahl kommt mit Trennung zurück
- **GIVEN** Anna hat im Zahlenfeld „1.000.000.000.000“ abgeschickt
- **WHEN** der Rundentyp die Zahl mit seiner Meldung ablehnt
- **THEN** sieht sie die Meldung unter dem Feld
- **AND** im Feld steht wieder „1.000.000.000.000“

#### Scenario: Leeres Zahlenfeld abschicken
- **GIVEN** Anna darf in ein leeres Zahlenfeld antworten
- **WHEN** sie auf „Abschicken“ tippt
- **THEN** wird die Eingabe mit einer Meldung abgelehnt, ohne gewertet zu werden
- **AND** Anna darf weiter antworten

#### Scenario: Zahlenfeld nach dem Absenden geleert
- **GIVEN** Anna hat im Zahlenfeld „2.400“ abgeschickt
- **WHEN** die nächste Sicht der Runde eintrifft
- **THEN** ist das Feld leer und zeigt wieder den Platzhalter
