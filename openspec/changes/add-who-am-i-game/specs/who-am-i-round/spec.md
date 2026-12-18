# Spec Delta

## Purpose

„Wer bin ich?“ ist ein Rundentyp, in dem jeder teilnehmende Spieler einen geheimen Begriff bekommt, den alle anderen kennen, nur er selbst nicht, und ihn reihum mit Ja/Nein-Fragen an die anderen errät. Er legt Einstellungen, Zuteilung der Begriffe, Ablauf der Züge, Abstimmung, Tipps, Wertung, Sichten in beiden Spielmodi und das Verbergen der Begriffe fest.

Begriffe in dieser Spec: Der **eigene Begriff** eines Spielers ist der Begriff, den er erraten muss; sein **Inhaber** ist dieser Spieler. Ein **Zug** ist die Zeit, in der ein Spieler am Zug ist und genau eine Frage stellt oder einen Tipp abgibt. Die **Abstimmenden** sind alle teilnehmenden, nicht entfernten Spieler außer dem, der am Zug ist. Eine **verbrauchte Frage** ist eine gestellte Frage, ein falscher Tipp oder ein Zug, dessen Zeit ohne Frage und Tipp abgelaufen ist. Ein Spieler ist **fertig**, wenn er seinen Begriff erraten hat oder nach dem letzten Tipp ausgeschieden ist. Die **Auflösung** ist der Abschnitt am Ende der Runde, in dem alle Begriffe zu sehen sind. Als Beispiel dienen Team Rot mit Anna („Angela Merkel“) und Ben („Pinguin“) und Team Blau mit Carla („Pumuckl“) und Dirk („Toaster“).

## ADDED Requirements

### Requirement: „Wer bin ich?“ in der Auswahl
Das System SHALL den Rundentyp „Wer bin ich?“ in der Auswahl der Rundentypen anbieten, solange der Katalog der Begriffe mindestens einen auswählbaren Begriff hat. Ein neuer Eintrag SHALL mit den Standardeinstellungen beginnen.

#### Scenario: „Wer bin ich?“ aufnehmen
- **GIVEN** ein Raum ist in der Lobby, und der Katalog hat auswählbare Begriffe
- **WHEN** der Raum-Admin „Wer bin ich?“ zur Playlist hinzufügt
- **THEN** steht am Ende der Playlist ein Eintrag „Wer bin ich?“ mit Begriffen aus allen Paketen, 5 Fragen je Spieler, 60 Sekunden je Zug, 20 Sekunden je Abstimmung, höchstens 15 Minuten, 5 Grundpunkten und 3 Punkten je übriger Frage

#### Scenario: Leerer Katalog
- **GIVEN** kein Begriff des Katalogs ist auswählbar
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** wird „Wer bin ich?“ nicht angeboten
- **BUT** ein Eintrag „Wer bin ich?“, der schon in der Playlist steht, bleibt

### Requirement: Einstellungen von „Wer bin ich?“
Das System SHALL je Playlist-Eintrag von „Wer bin ich?“ diese Einstellungen führen, Standard und erlaubte Werte in Klammern: Paket (alle Pakete oder ein Paket des Katalogs), Fragen je Spieler (5; 2 bis 15), Sekunden je Zug (60; 20 bis 180), Sekunden je Abstimmung (20; 10 bis 60), Höchstdauer in Minuten (15; 5 bis 60), Grundpunkte (5; 0 bis 50) und Punkte je übriger Frage (3; 0 bis 20). Ungültige Werte SHALL mit einer Meldung abgelehnt werden, die den Grund nennt.
#### Scenario: Einstellungen ändern
- **GIVEN** die Playlist enthält einen Eintrag „Wer bin ich?“ mit Standardeinstellungen
- **WHEN** der Raum-Admin das Paket „Tierreich“, 8 Fragen je Spieler, 90 Sekunden je Zug, 15 Sekunden je Abstimmung, 20 Minuten, 10 Grundpunkte und 2 Punkte je übriger Frage einstellt
- **THEN** zeigen alle Teilnehmer diese Einstellungen in der Kurzbeschreibung des Eintrags
- **AND** die Runde dieses Eintrags wird genau so gespielt

#### Scenario: Ungültige Werte
- **GIVEN** ein Eintrag „Wer bin ich?“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 1 oder 16 Fragen je Spieler, 19 oder 181 Sekunden je Zug, 9 oder 61 Sekunden je Abstimmung, 4 oder 61 Minuten, 51 Grundpunkte oder 21 Punkte je übriger Frage einstellen will
- **THEN** wird die Eingabe mit einer Meldung abgelehnt, die den Grund nennt
- **AND** der Eintrag behält seine bisherigen Einstellungen

#### Scenario: Unbekanntes Paket
- **GIVEN** ein Eintrag „Wer bin ich?“
- **WHEN** ein Paket eingestellt werden soll, das es im Katalog nicht gibt
- **THEN** wird die Eingabe abgelehnt

#### Scenario: Pakete zur Auswahl
- **GIVEN** der Katalog nennt 5 Pakete mit auswählbaren Begriffen
- **WHEN** der Raum-Admin die Einstellungen eines Eintrags „Wer bin ich?“ öffnet
- **THEN** kann er „Alle Pakete“ oder eines dieser 5 Pakete mit seinem Anzeigenamen wählen

### Requirement: Ein richtiger Tipp bringt Punkte
Das System SHALL Einstellungen ablehnen, in denen Grundpunkte und Punkte je übriger Frage beide 0 sind.

#### Scenario: Keine Punkte für einen richtigen Tipp
- **GIVEN** ein Eintrag „Wer bin ich?“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 0 Grundpunkte und 0 Punkte je übriger Frage einstellen will
- **THEN** wird die Eingabe mit „Ein richtiger Tipp muss Punkte bringen.“ abgelehnt

### Requirement: Begriffe zu Beginn der Runde
Das System SHALL zu Beginn einer Runde „Wer bin ich?“ jedem teilnehmenden Spieler einen eigenen Begriff aus dem Katalog zuteilen, aus dem eingestellten Paket oder allen Paketen, keinen Begriff doppelt, und jeden zugeteilten Begriff als gespielt vermerken. Nehmen weniger als 2 Spieler teil oder liefert der Katalog weniger Begriffe als teilnehmende Spieler, SHALL die Runde sofort ohne Punkte enden.

#### Scenario: Begriffe aus einem Paket
- **GIVEN** ein Eintrag „Wer bin ich?“ mit dem Paket „Tierreich“, und Anna, Ben, Carla und Dirk nehmen teil
- **WHEN** diese Runde beginnt
- **THEN** hat jeder der vier einen anderen Begriff aus „Tierreich“
- **AND** alle 4 Begriffe sind im Katalog als gespielt vermerkt

#### Scenario: Keine Wiederholung im selben Abend
- **GIVEN** eine Playlist mit zwei Einträgen „Wer bin ich?“ und ein Katalog mit genug auswählbaren Begriffen
- **WHEN** beide Runden gespielt werden
- **THEN** kommt kein Begriff der ersten Runde in der zweiten vor

#### Scenario: Zu wenige Begriffe
- **GIVEN** der Katalog hat nur noch 3 auswählbare Begriffe, und vier Spieler nehmen teil
- **WHEN** eine Runde „Wer bin ich?“ beginnt
- **THEN** endet die Runde sofort ohne Punkte
- **AND** der Abend geht mit der Rundenpause oder dem Ergebnis weiter

#### Scenario: Nur ein Spieler
- **GIVEN** beim Start der Runde ist nur Anna verbunden
- **WHEN** eine Runde „Wer bin ich?“ beginnt
- **THEN** endet die Runde sofort ohne Punkte

### Requirement: Reihenfolge der Züge
Das System SHALL die teilnehmenden Spieler reihum an den Zug lassen, abwechselnd einen aus Team Rot und einen aus Team Blau, beginnend mit Team Rot, je Team in der Reihenfolge, die die Plattform für diese Runde nennt. Die übrigen Spieler eines größeren Teams SHALL am Ende jedes Durchgangs folgen. Fertige und entfernte Spieler SHALL übersprungen werden. Ein Zug SHALL mit einer Frage, einem Tipp oder dem Ablauf der Zeit je Zug enden.
#### Scenario: Abwechselnd
- **GIVEN** Team Rot sind Anna und Ben, Team Blau sind Carla, Dirk und Emil
- **WHEN** die Runde läuft und niemand fertig wird
- **THEN** sind sie in der Reihenfolge Anna, Carla, Ben, Dirk, Emil am Zug und danach wieder Anna

#### Scenario: Fertige werden übersprungen
- **GIVEN** Carla hat ihren Begriff erraten
- **WHEN** nach Annas Zug der nächste Zug beginnt
- **THEN** ist Ben am Zug

#### Scenario: Zeit je Zug läuft ab
- **GIVEN** Anna ist am Zug, und die Zeit je Zug ist 60 Sekunden
- **WHEN** 60 Sekunden vergehen, ohne dass Anna fragt oder tippt
- **THEN** hat Anna eine Frage verbraucht, und ihr Frageverlauf zeigt „Zeit abgelaufen“
- **AND** Carla ist am Zug

### Requirement: Frage stellen
Das System SHALL dem Spieler am Zug erlauben, eine Frage zu tippen und abzuschicken oder mit „Frage gestellt“ anzuzeigen, dass er sie laut gestellt hat. Eine getippte Frage SHALL höchstens 120 Zeichen haben, sonst SHALL sie mit „Die Frage ist zu lang.“ abgelehnt werden. Eine Frage SHALL sofort die Abstimmung beginnen und eine Frage verbrauchen. Hat der Spieler alle Fragen verbraucht, SHALL er keine Frage mehr stellen können, nur noch einen Tipp abgeben.

#### Scenario: Getippte Frage
- **GIVEN** Anna ist am Zug
- **WHEN** sie „Bin ich eine echte Person?“ abschickt
- **THEN** beginnt die Abstimmung über diese Frage
- **AND** alle Teilnehmer sehen die Frage

#### Scenario: Gesprochene Frage
- **GIVEN** Anna ist am Zug, und alle sitzen am Tisch
- **WHEN** sie die Frage laut stellt und „Frage gestellt“ antippt
- **THEN** beginnt die Abstimmung, und ihr Frageverlauf zeigt die Frage als „gesprochene Frage“

#### Scenario: Zu lange Frage
- **GIVEN** Anna ist am Zug
- **WHEN** sie eine Frage mit 121 Zeichen abschickt
- **THEN** sieht sie „Die Frage ist zu lang.“
- **AND** sie ist weiter am Zug

#### Scenario: Keine Frage mehr übrig
- **GIVEN** Anna hat alle 5 Fragen verbraucht und ist am Zug
- **WHEN** sie auf ihr Handy schaut
- **THEN** kann sie nur einen Tipp abgeben
- **AND** eine trotzdem geschickte Frage wird abgelehnt

### Requirement: Abstimmung über eine Frage
Das System SHALL während der Abstimmung jedem Abstimmenden genau eine Stimme „Ja“, „Nein“ oder „Weiß nicht“ erlauben, die er nicht ändern kann. Die Abstimmung SHALL enden, sobald alle Abstimmenden gestimmt haben, spätestens mit Ablauf der Zeit je Abstimmung. Es SHALL die Antwort mit den meisten Stimmen gelten, bei Gleichstand oder ohne Stimme „unklar“. Antwort und Zahl der Stimmen je Antwort SHALL in den Frageverlauf des Fragenden kommen; danach ist der Nächste am Zug.
#### Scenario: Mehrheit
- **GIVEN** Anna fragt „Bin ich eine echte Person?“
- **WHEN** Ben, Carla und Dirk mit „Ja“ stimmen
- **THEN** endet die Abstimmung sofort mit „Ja (3)“
- **AND** Carla ist am Zug

#### Scenario: Gleichstand
- **GIVEN** Anna fragt „Bin ich jung?“
- **WHEN** Ben mit „Ja“, Carla mit „Nein“ und Dirk mit „Weiß nicht“ stimmt
- **THEN** ist die Antwort „unklar“ mit je einer Stimme

#### Scenario: Zeit je Abstimmung läuft ab
- **GIVEN** Anna fragt, und Ben und Carla haben mit „Nein“ gestimmt
- **WHEN** die Zeit je Abstimmung abläuft, ohne dass Dirk stimmt
- **THEN** ist die Antwort „Nein (2)“

#### Scenario: Niemand stimmt
- **GIVEN** Anna fragt
- **WHEN** die Zeit je Abstimmung abläuft, ohne dass jemand stimmt
- **THEN** ist die Antwort „unklar“
- **AND** die Frage ist verbraucht

#### Scenario: Wer am Zug ist, stimmt nicht
- **GIVEN** Anna fragt
- **WHEN** Anna selbst abstimmen will
- **THEN** bietet ihr Handy keine Knöpfe zum Abstimmen an, und eine trotzdem geschickte Stimme wird abgelehnt

#### Scenario: Zweite Stimme
- **GIVEN** Ben hat bei Annas Frage mit „Ja“ gestimmt
- **WHEN** er noch einmal stimmen will
- **THEN** wird die Stimme abgelehnt, und es bleibt bei „Ja“

#### Scenario: Fertige stimmen mit
- **GIVEN** Carla hat ihren Begriff schon erraten
- **WHEN** Anna eine Frage stellt
- **THEN** stimmt Carla wie alle anderen ab

### Requirement: Tipp abgeben
Das System SHALL dem Spieler am Zug erlauben, statt einer Frage einen Tipp mit höchstens 60 Zeichen abzugeben; ein längerer SHALL mit „Der Tipp ist zu lang.“ abgelehnt werden. Passt der Tipp zu einer gültigen Form seines Begriffs, wobei Groß- und Kleinschreibung, Umlaute, Akzente, Satzzeichen, Leerzeichen, ein führender Artikel und kleine Tippfehler nicht zählen, SHALL er ohne Abstimmung richtig sein.
#### Scenario: Richtiger Tipp
- **GIVEN** Anna ist am Zug, ihr Begriff ist „Angela Merkel“, und sie hat 2 Fragen verbraucht
- **WHEN** sie „merkel“ tippt
- **THEN** ist ihr Tipp sofort richtig, ohne Abstimmung
- **AND** alle Teilnehmer sehen, dass Anna „Angela Merkel“ war

#### Scenario: Kleiner Tippfehler
- **GIVEN** Annas Begriff ist „Angela Merkel“
- **WHEN** sie „Angela Merkl“ tippt
- **THEN** ist ihr Tipp richtig

### Requirement: Nicht erkannter Tipp
Das System SHALL über einen Tipp, der zu keiner gültigen Form passt, eine Abstimmung „Ist es ‚<Tipp>‘?“ nach den Regeln der Abstimmung über eine Frage halten. Der Tipp SHALL nur richtig sein, wenn „Ja“ allein die meisten Stimmen hat.

#### Scenario: Unbekannte Form, die anderen erkennen sie an
- **GIVEN** Annas Begriff ist „Angela Merkel“, und „Mutti“ ist keine gültige Form
- **WHEN** sie „Mutti“ tippt und Ben, Carla und Dirk bei „Ist es ‚Mutti‘?“ mit „Ja“ stimmen
- **THEN** ist ihr Tipp richtig

#### Scenario: Gleichstand beim Tipp
- **GIVEN** Anna tippt „Mutti“, und die Form ist nicht hinterlegt
- **WHEN** Ben mit „Ja“ und Carla mit „Nein“ stimmt und Dirk nicht stimmt
- **THEN** ist der Tipp falsch

### Requirement: Folgen eines Tipps
Das System SHALL einen Spieler mit richtigem Tipp fertig machen und seinen Begriff allen zeigen. Ein falscher Tipp SHALL eine Frage verbrauchen. Nach jedem Tipp SHALL der nächste Spieler am Zug sein.

#### Scenario: Falscher Tipp
- **GIVEN** Annas Begriff ist „Angela Merkel“, und sie hat 2 Fragen verbraucht
- **WHEN** sie „Olaf Scholz“ tippt und die Abstimmenden mehrheitlich mit „Nein“ stimmen
- **THEN** hat sie 3 Fragen verbraucht, und ihr Frageverlauf zeigt „Tipp: Olaf Scholz – falsch“
- **AND** Carla ist am Zug
- **BUT** Annas Begriff bleibt für Anna verdeckt

### Requirement: Letzter Tipp
Das System SHALL einem Spieler, der alle Fragen verbraucht hat, beim nächsten Zug genau einen letzten Tipp erlauben. Ist dieser falsch oder läuft die Zeit je Zug ohne Tipp ab, SHALL der Spieler ohne Punkte ausscheiden und fertig sein; sein Begriff SHALL ihm erst in der Auflösung gezeigt werden.

#### Scenario: Letzter Tipp richtig
- **GIVEN** Ben hat alle 5 Fragen verbraucht und ist am Zug
- **WHEN** er „Pinguin“ tippt
- **THEN** ist er fertig und bekommt 5 Punkte

#### Scenario: Letzter Tipp falsch
- **GIVEN** Ben hat alle 5 Fragen verbraucht und ist am Zug
- **WHEN** er „Eisbär“ tippt und die Abstimmenden mehrheitlich mit „Nein“ stimmen
- **THEN** ist er ohne Punkte ausgeschieden
- **AND** er ist in den folgenden Durchgängen nicht mehr am Zug, stimmt aber weiter ab

### Requirement: Punkte je Spieler
Das System SHALL einem Spieler für einen richtigen Tipp die Grundpunkte plus die Punkte je übriger Frage mal der Zahl seiner nicht verbrauchten Fragen geben. Ein Spieler ohne richtigen Tipp SHALL 0 Punkte bekommen.
#### Scenario: Punkte eines Spielers
- **GIVEN** eine Runde mit Standardeinstellungen
- **WHEN** Anna nach 2 verbrauchten Fragen richtig tippt
- **THEN** bekommt sie 5 + 3 × 3 = 14 Punkte

#### Scenario: Richtig ohne Frage
- **GIVEN** eine Runde mit Standardeinstellungen
- **WHEN** Carla in ihrem ersten Zug richtig tippt
- **THEN** bekommt sie 20 Punkte

### Requirement: Punkte je Team
Das System SHALL jedem Team am Ende der Runde den Durchschnitt der Punkte seiner teilnehmenden, nicht entfernten Spieler geben, kaufmännisch auf ganze Punkte gerundet; ein Team ohne solche Spieler SHALL 0 Punkte bekommen. Diese Punkte SHALL als Punkte der Runde an den Abend gehen, wo sie mit dem Multiplikator des Eintrags gutgeschrieben werden.

#### Scenario: Durchschnitt je Team
- **GIVEN** Team Rot sind Anna und Ben, Team Blau sind Carla, Dirk und Emil, der Multiplikator ist 2
- **WHEN** die Runde mit Anna 14, Ben 0, Carla 20, Dirk 5 und Emil 0 Punkten endet
- **THEN** bekommt Team Rot 7 und Team Blau 8 Punkte der Runde
- **AND** im Punktestand des Abends kommen bei Team Rot 14 und bei Team Blau 16 Punkte dazu

#### Scenario: Punktestand erst am Ende der Runde
- **GIVEN** die Runde läuft, und Anna hat richtig getippt
- **WHEN** alle auf den Punktestand schauen
- **THEN** zeigt der Punktestand des Abends noch den Stand vor der Runde
- **AND** die Sicht der Runde zeigt Annas 14 Punkte

### Requirement: Ende der Runde und Auflösung
Das System SHALL die Auflösung beginnen, sobald alle teilnehmenden Spieler fertig sind, weniger als 2 übrig sind oder die Höchstdauer erreicht ist; ein laufender Zug oder eine laufende Abstimmung SHALL dann ohne Wertung enden. Die Auflösung SHALL allen Teilnehmern alle Begriffe mit Inhaber, verbrauchte Fragen, richtige Tipps und die Punkte je Spieler und Team zeigen. Nach 15 Sekunden SHALL die Runde enden.
#### Scenario: Alle fertig
- **GIVEN** Anna, Ben und Carla sind fertig
- **WHEN** Dirk richtig tippt
- **THEN** beginnt die Auflösung
- **AND** nach 15 Sekunden endet die Runde

#### Scenario: Höchstdauer erreicht
- **GIVEN** die Höchstdauer ist 15 Minuten, Ben und Dirk sind noch nicht fertig, und eine Abstimmung über Bens Frage läuft
- **WHEN** 15 Minuten seit Beginn der Runde vergangen sind
- **THEN** endet die Abstimmung ohne Antwort, und die Auflösung beginnt
- **AND** Ben und Dirk bekommen 0 Punkte und sehen jetzt ihre Begriffe

#### Scenario: Was die Auflösung zeigt
- **GIVEN** Anna hat nach 2 Fragen richtig getippt, Ben ist ausgeschieden, Carla hat ohne Frage richtig getippt, Dirk hat nach 5 verbrauchten Fragen mit dem letzten Tipp richtig getippt
- **WHEN** die Auflösung beginnt
- **THEN** sehen alle Teilnehmer „Angela Merkel“, „Pinguin“, „Pumuckl“ und „Toaster“ mit ihren Inhabern, 14, 0, 20 und 5 Punkte und die Punkte je Team

### Requirement: Begriffe bleiben verdeckt
Das System MUST den eigenen Begriff eines Spielers nicht an dessen Geräte übermitteln, bevor er ihn richtig getippt hat oder die Auflösung beginnt. Einen noch nicht erratenen Begriff MUST keine Zuschaueransicht vor der Auflösung bekommen. Die gültigen Formen MUST kein Gerät erreichen. Jeder Spieler im Raum SHALL auf seinen Geräten die Begriffe aller teilnehmenden Spieler außer seinem eigenen bekommen.
#### Scenario: Eigenes Gerät
- **GIVEN** die Runde läuft, und Anna hat ihren Begriff noch nicht erraten
- **WHEN** Anna die Daten untersucht, die ihr Gerät empfängt
- **THEN** findet sie darin weder „Angela Merkel“ noch eine gültige Form davon
- **BUT** sie findet „Pinguin“, „Pumuckl“ und „Toaster“ mit Ben, Carla und Dirk

#### Scenario: Zuschaueransicht ohne ungeratene Begriffe
- **GIVEN** die Runde läuft, Carla hat „Pumuckl“ erraten, die anderen nicht
- **WHEN** die Daten einer Zuschaueransicht untersucht werden
- **THEN** enthalten sie „Pumuckl“
- **BUT** weder „Angela Merkel“ noch „Pinguin“ noch „Toaster“

#### Scenario: Später Beigetretene sehen die Begriffe
- **GIVEN** die Runde läuft, und Fritz ist danach Team Rot beigetreten
- **WHEN** Fritz auf sein Handy schaut
- **THEN** sieht er die Begriffe von Anna, Ben, Carla und Dirk
- **BUT** er bekommt keinen eigenen Begriff und keine Knöpfe zum Abstimmen

### Requirement: Stimmen bleiben geheim
Das System MUST nicht übermitteln, wer wie abgestimmt hat, außer die eigene Stimme an den Abstimmenden. Sichtbar SHALL nur sein, wer schon gestimmt hat, und nach der Abstimmung die Zahl der Stimmen je Antwort.

#### Scenario: Geheime Stimmen
- **GIVEN** Ben hat bei Annas Frage mit „Nein“ gestimmt, Carla mit „Ja“
- **WHEN** ein Teilnehmer die Daten untersucht, die sein Gerät während und nach der Abstimmung empfängt
- **THEN** findet er, dass Ben und Carla gestimmt haben, und nach der Abstimmung die Zahl der Stimmen je Antwort
- **BUT** nicht, wer mit „Ja“ und wer mit „Nein“ gestimmt hat

### Requirement: Sicht auf dem Handy
Das System SHALL die Runde ohne gemeinsamen Bildschirm spielbar machen: Jedes Handy SHALL zeigen, wer am Zug ist, die laufende Frage oder den laufenden Tipp, wer schon gestimmt hat, die Begriffe der anderen mit ihrem Stand, den eigenen Frageverlauf, den Frageverlauf des Spielers am Zug und die Bedienelemente, die der Spieler gerade nutzen darf.
#### Scenario: Handy des Spielers am Zug
- **GIVEN** Anna ist am Zug und hat 2 Fragen verbraucht
- **WHEN** Anna auf ihr Handy schaut
- **THEN** sieht sie ihren Frageverlauf mit Antworten, „noch 3 Fragen“, das Feld für eine getippte Frage, „Frage gestellt“ und „Tipp abgeben“
- **AND** die Begriffe von Ben, Carla und Dirk

#### Scenario: Handy während einer Abstimmung
- **GIVEN** Anna hat „Bin ich ein Mensch?“ gefragt
- **WHEN** Ben auf sein Handy schaut
- **THEN** sieht er die Frage, Annas Begriff „Angela Merkel“, Annas bisherigen Frageverlauf und die Knöpfe „Ja“, „Nein“ und „Weiß nicht“

#### Scenario: Online ohne Hauptbildschirm
- **GIVEN** vier Spieler spielen jeder an seinem eigenen Gerät, und keine Zuschaueransicht ist geöffnet
- **WHEN** Anna eine Frage tippt und die anderen abstimmen
- **THEN** sieht jedes Gerät die Frage, den Fortschritt der Abstimmung und danach die Antwort im Frageverlauf

#### Scenario: Neu geladen
- **GIVEN** Anna hat gefragt, und Ben hat gestimmt
- **WHEN** Ben sein Handy neu lädt
- **THEN** sieht er dieselbe Abstimmung und dass er schon gestimmt hat

### Requirement: Sicht auf dem Hauptbildschirm
Das System SHALL in einer Zuschaueransicht das Spielgeschehen groß und ohne Bedienelemente zeigen: wer am Zug ist, dessen Frageverlauf, die laufende Frage mit Fortschritt der Abstimmung, das Ergebnis der letzten Abstimmung und den Stand aller Spieler, ohne ungeratene Begriffe.

#### Scenario: Hauptbildschirm am Tisch
- **GIVEN** eine Zuschaueransicht ist auf einem Bildschirm mit 1920 × 1080 Bildpunkten geöffnet
- **WHEN** Anna am Zug ist und eine Abstimmung läuft
- **THEN** zeigt sie ohne Scrollen, dass Anna am Zug ist, Annas Frageverlauf, die laufende Frage, wer schon gestimmt hat, und den Stand aller Spieler
- **BUT** keine ungeratenen Begriffe und keine Bedienelemente

### Requirement: „Wer bin ich?“ im Ablauf des Abends
Das System SHALL „Wer bin ich?“ den Regeln des Abends unterwerfen: Im angehaltenen Spiel SHALL niemand fragen, tippen oder stimmen, und keine Zeit der Runde läuft weiter, auch nicht die Höchstdauer. Wer während der Runde dazukommt, SHALL ab der nächsten Runde mitspielen. Ein entfernter Spieler SHALL nicht mehr am Zug sein und nicht mehr abstimmen, seine laufende Stimme SHALL nicht mehr zählen, und die Runde SHALL nicht auf ihn warten.
#### Scenario: Anhalten während eines Zugs
- **GIVEN** Anna hat noch 40 Sekunden in ihrem Zug, und die Runde läuft seit 5 Minuten
- **WHEN** der Raum-Admin das Spiel anhält, Anna eine Frage abschickt und der Raum-Admin nach 10 Minuten fortsetzt
- **THEN** wird Annas Frage während der Pause nicht angenommen
- **AND** nach dem Fortsetzen hat Anna 40 Sekunden, und bis zur Höchstdauer bleiben 10 Minuten

#### Scenario: Spieler am Zug wird entfernt
- **GIVEN** Anna ist am Zug
- **WHEN** der Raum-Admin Anna entfernt
- **THEN** ist sofort Carla am Zug

#### Scenario: Fragender wird während der Abstimmung entfernt
- **GIVEN** Anna hat gefragt, und die Abstimmung läuft
- **WHEN** der Raum-Admin Anna entfernt
- **THEN** endet die Abstimmung ohne Antwort, und Carla ist am Zug

#### Scenario: Letzter fehlender Abstimmender wird entfernt
- **GIVEN** Anna hat gefragt, Ben und Carla haben gestimmt
- **WHEN** der Raum-Admin Dirk entfernt
- **THEN** endet die Abstimmung sofort mit den Stimmen von Ben und Carla

#### Scenario: Nur noch ein Spieler
- **GIVEN** nur Anna und Ben nehmen noch teil
- **WHEN** der Raum-Admin Ben entfernt
- **THEN** beginnt die Auflösung

#### Scenario: Später Beitritt
- **GIVEN** eine Runde „Wer bin ich?“ läuft
- **WHEN** Fritz Team Rot beitritt
- **THEN** ist Fritz in dieser Runde nie am Zug und stimmt nicht ab
- **BUT** in der nächsten Runde spielt er mit

### Requirement: Laufende Runde übersteht einen Neustart
Das System SHALL eine laufende Runde „Wer bin ich?“ nach einem Neustart des Servers mit denselben Begriffen, demselben Spieler am Zug, denselben Frageverläufen, derselben laufenden Abstimmung mit ihren Stimmen, denselben Restzeiten und denselben Punkten fortsetzen, sobald der Raum-Admin den angehaltenen Abend fortsetzt.

#### Scenario: Neustart während einer Abstimmung
- **GIVEN** Anna hat gefragt, Ben hat gestimmt, und es bleiben 12 Sekunden zum Abstimmen
- **WHEN** der Server neu startet und der Raum-Admin den Abend fortsetzt
- **THEN** läuft die Abstimmung mit 12 Sekunden weiter
- **AND** Ben hat schon gestimmt, Carla und Dirk dürfen noch stimmen
