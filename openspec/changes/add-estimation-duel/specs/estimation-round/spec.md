# Spec Delta

## Purpose

Das Schätzduell ist ein Rundentyp, in dem alle Spieler beider Teams zu Fragen mit einer Zahl als Antwort gleichzeitig und geheim schätzen und das Team der besten Schätzung die Punkte bekommt. Es legt Einstellungen, Ablauf, Wertung, Sichten in beiden Spielmodi und das Verbergen von Schätzungen und Lösung fest.

Begriffe in dieser Spec: Eine **Schätzung** ist die ganze Zahl, die ein Spieler zu einer Frage abgibt. Ihr **Abstand** ist der Betrag des Unterschieds zur richtigen Zahl, darüber und darunter gleich. Ein **Volltreffer** ist eine Schätzung mit Abstand 0. Die **Auflösung** ist der Abschnitt nach der Schätzzeit einer Frage, in dem alle Schätzungen und die richtige Zahl zu sehen sind. Als Beispiel dient die Frage „Wie viele Brücken hat Hamburg?“ mit der richtigen Zahl 2.500, Einheit „Brücken“. Team Rot sind Anna und Ben, Team Blau Carla und Dirk.

## ADDED Requirements

### Requirement: Schätzduell in der Auswahl
Das System SHALL den Rundentyp „Schätzduell“ in der Auswahl der Rundentypen anbieten, solange der Katalog der Schätzfragen mindestens eine auswählbare Frage hat. Ein neuer Eintrag SHALL mit den Standardeinstellungen beginnen.

#### Scenario: Schätzduell aufnehmen
- **GIVEN** ein Raum ist in der Lobby, und der Katalog hat auswählbare Schätzfragen
- **WHEN** der Raum-Admin „Schätzduell“ zur Playlist hinzufügt
- **THEN** steht am Ende der Playlist ein Eintrag „Schätzduell“ mit 5 Fragen aus allen Paketen, 30 Sekunden zum Schätzen, 10 Punkten je Frage und 5 Punkten Bonus für einen Volltreffer

#### Scenario: Leerer Katalog
- **GIVEN** keine Schätzfrage des Katalogs ist auswählbar
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** wird „Schätzduell“ nicht angeboten
- **BUT** ein Eintrag „Schätzduell“, der schon in der Playlist steht, bleibt

### Requirement: Einstellungen des Schätzduells
Das System SHALL je Playlist-Eintrag des Schätzduells diese Einstellungen führen, Standard in Klammern: Zahl der Fragen (5, erlaubt 1 bis 10), Paket (alle Pakete oder ein Paket des Katalogs), Sekunden zum Schätzen (30, erlaubt 10 bis 120), Punkte je Frage (10, erlaubt 1 bis 100) und Bonus für einen Volltreffer (5, erlaubt 0 bis 100). Ungültige Werte SHALL mit einer Meldung abgelehnt werden, die den Grund nennt.

#### Scenario: Einstellungen ändern
- **GIVEN** die Playlist enthält einen Eintrag „Schätzduell“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 3 Fragen aus „Welt & Natur“, 45 Sekunden, 20 Punkte und keinen Bonus einstellt
- **THEN** zeigen alle Teilnehmer diese Einstellungen in der Kurzbeschreibung des Eintrags
- **AND** die Runde dieses Eintrags wird genau so gespielt

#### Scenario: Ungültige Werte
- **GIVEN** ein Eintrag „Schätzduell“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 0 oder 11 Fragen, 9 oder 121 Sekunden, 0 oder 101 Punkte oder einen Bonus von 101 einstellen will
- **THEN** wird die Eingabe mit einer Meldung abgelehnt, die den Grund nennt
- **AND** der Eintrag behält seine bisherigen Einstellungen

#### Scenario: Unbekanntes Paket
- **GIVEN** ein Eintrag „Schätzduell“
- **WHEN** ein Paket eingestellt werden soll, das es im Katalog nicht gibt
- **THEN** wird die Eingabe abgelehnt

#### Scenario: Paket ohne auswählbare Frage
- **GIVEN** ein Eintrag „Schätzduell“ mit 3 Fragen aus „Welt & Natur“, und alle Fragen dieses Pakets sind inzwischen abgeschaltet
- **WHEN** der Raum-Admin die Zeit des Eintrags ändert oder die Runde beginnt
- **THEN** wird die Änderung angenommen
- **AND** die Runde spielt 3 Fragen aus den übrigen Paketen

#### Scenario: Pakete zur Auswahl
- **GIVEN** der Katalog nennt 4 Pakete mit auswählbaren Fragen
- **WHEN** der Raum-Admin die Einstellungen eines Eintrags „Schätzduell“ öffnet
- **THEN** kann er „Alle Pakete“ oder eines dieser 4 Pakete mit seinem Anzeigenamen wählen

### Requirement: Fragen der Runde aus dem Katalog
Das System SHALL zu Beginn einer Runde Schätzduell so viele Fragen aus dem Katalog der Schätzfragen auswählen, wie eingestellt sind, aus dem eingestellten Paket oder allen Paketen, und jede ausgewählte Frage als gestellt vermerken. Liefert der Katalog weniger Fragen, SHALL die Runde nur diese spielen; liefert er keine, SHALL die Runde sofort ohne Punkte enden.

#### Scenario: Fragen aus einem Paket
- **GIVEN** ein Eintrag „Schätzduell“ mit 3 Fragen aus „Deutschland in Zahlen“
- **WHEN** diese Runde beginnt
- **THEN** spielt sie nacheinander 3 Fragen aus „Deutschland in Zahlen“
- **AND** alle 3 sind im Katalog als gestellt vermerkt

#### Scenario: Keine Wiederholung im selben Abend
- **GIVEN** eine Playlist mit zwei Einträgen „Schätzduell“ und ein Katalog mit genug auswählbaren Fragen
- **WHEN** beide Runden gespielt werden
- **THEN** kommt keine Frage der ersten Runde in der zweiten vor

#### Scenario: Katalog reicht nicht
- **GIVEN** der Katalog hat nur noch 2 auswählbare Schätzfragen
- **WHEN** eine Runde „Schätzduell“ mit 5 Fragen beginnt
- **THEN** spielt sie diese 2 Fragen und endet danach

#### Scenario: Katalog leer beim Start
- **GIVEN** ein Eintrag „Schätzduell“ steht in der Playlist, und keine Schätzfrage ist mehr auswählbar
- **WHEN** seine Runde beginnt
- **THEN** endet die Runde sofort ohne Punkte
- **AND** der Abend geht mit der Rundenpause oder dem Ergebnis weiter

### Requirement: Gleichzeitig und geheim schätzen
Das System SHALL zu Beginn jeder Frage allen Spielern, die an der Runde teilnehmen, gleichzeitig erlauben, eine Schätzung abzugeben, bis die eingestellte Zeit abläuft. Jeder Spieler SHALL genau eine Schätzung abgeben können; eine abgegebene Schätzung SHALL nicht mehr geändert werden können. Haben alle teilnehmenden Spieler geschätzt, SHALL die Auflösung sofort beginnen, sonst mit Ablauf der Zeit.

#### Scenario: Alle schätzen
- **GIVEN** die Hamburg-Frage läuft mit 30 Sekunden zum Schätzen
- **WHEN** Anna, Ben, Carla und Dirk innerhalb von 12 Sekunden eine Schätzung abgeben
- **THEN** beginnt nach der vierten Schätzung sofort die Auflösung

#### Scenario: Zeit läuft ab
- **GIVEN** die Hamburg-Frage läuft, und Anna, Ben und Carla haben geschätzt
- **WHEN** die Zeit abläuft, ohne dass Dirk geschätzt hat
- **THEN** beginnt die Auflösung mit den drei Schätzungen
- **AND** Dirk hat bei dieser Frage keine Schätzung

#### Scenario: Zweite Schätzung
- **GIVEN** Anna hat bei der Hamburg-Frage 800 geschätzt
- **WHEN** sie eine weitere Schätzung abschicken will
- **THEN** bietet ihr Handy keine Eingabe mehr an, und eine trotzdem geschickte Schätzung wird abgelehnt
- **AND** ihre Schätzung bleibt 800

#### Scenario: Niemand schätzt
- **GIVEN** die Hamburg-Frage läuft
- **WHEN** die Zeit abläuft, ohne dass jemand geschätzt hat
- **THEN** beginnt die Auflösung ohne Schätzungen
- **AND** kein Team bekommt Punkte für diese Frage

### Requirement: Eingabe der Zahl
Das System SHALL eine Schätzung nur als ganze Zahl von 0 bis 999.999.999.999 annehmen. Punkte oder Leerzeichen als Tausendertrennung SHALL erlaubt sein und übergangen werden. Andere Eingaben SHALL mit „Bitte gib eine ganze Zahl ein.“ abgelehnt werden, zu große mit „Die Zahl ist zu groß.“; eine abgelehnte Eingabe SHALL nicht als Schätzung zählen.

#### Scenario: Zahl mit Tausendertrennung
- **GIVEN** Anna darf bei der Hamburg-Frage schätzen
- **WHEN** sie „2.400“ oder „2 400“ abschickt
- **THEN** zählt ihre Schätzung als 2400

#### Scenario: Keine ganze Zahl
- **GIVEN** Anna darf bei der Hamburg-Frage schätzen
- **WHEN** sie „etwa 2000“, „2,5“ oder „-3“ abschickt
- **THEN** sieht sie „Bitte gib eine ganze Zahl ein.“
- **AND** sie darf weiter schätzen

#### Scenario: Zu große Zahl
- **GIVEN** Anna darf schätzen
- **WHEN** sie „1.000.000.000.000“ abschickt
- **THEN** sieht sie „Die Zahl ist zu groß.“
- **AND** sie darf weiter schätzen

#### Scenario: Zahlenfeld auf dem Handy
- **GIVEN** Anna darf schätzen
- **WHEN** sie in das Feld für die Schätzung tippt
- **THEN** bietet ihr Handy eine Zifferntastatur an
- **AND** beim Tippen von 2400000 zeigt das Feld „2.400.000“

### Requirement: Wertung einer Frage
Das System SHALL bei der Auflösung die Schätzung mit dem geringsten Abstand zur richtigen Zahl bestimmen. Das Team ihres Spielers SHALL die eingestellten Punkte der Frage bekommen. Haben Spieler beider Teams denselben geringsten Abstand, SHALL jedes der beiden Teams die Punkte bekommen, aber jedes nur einmal. Jedes Team mit mindestens einem Volltreffer SHALL zusätzlich einmal den Bonus bekommen.

#### Scenario: Nächste Schätzung gewinnt
- **GIVEN** bei der Hamburg-Frage haben Anna 800, Ben 3.000, Carla 1.500 und Dirk 2.200 geschätzt
- **WHEN** die Frage aufgelöst wird
- **THEN** hat Dirk mit 300 den geringsten Abstand
- **AND** Team Blau bekommt 10 Punkte, Team Rot 0

#### Scenario: Darüber zählt wie darunter
- **GIVEN** bei der Hamburg-Frage haben Ben 2.700 und Carla 2.300 geschätzt, sonst niemand
- **WHEN** die Frage aufgelöst wird
- **THEN** liegen beide 200 daneben
- **AND** Team Rot und Team Blau bekommen je 10 Punkte

#### Scenario: Gleichstand im selben Team
- **GIVEN** bei der Hamburg-Frage haben Anna 2.400 und Ben 2.600 geschätzt, Carla und Dirk weiter weg
- **WHEN** die Frage aufgelöst wird
- **THEN** bekommt Team Rot 10 Punkte, nicht 20
- **AND** Team Blau bekommt 0 Punkte

#### Scenario: Volltreffer
- **GIVEN** bei der Hamburg-Frage hat Carla genau 2.500 geschätzt
- **WHEN** die Frage aufgelöst wird
- **THEN** bekommt Team Blau 10 Punkte und 5 Punkte Bonus

#### Scenario: Volltreffer ohne Bonus
- **GIVEN** ein Eintrag mit Bonus 0, und bei der Hamburg-Frage hat Carla genau 2.500 geschätzt
- **WHEN** die Frage aufgelöst wird
- **THEN** bekommt Team Blau 10 Punkte
- **AND** die Auflösung zeigt Carlas Schätzung als Volltreffer

### Requirement: Auflösung einer Frage
Das System SHALL bei der Auflösung allen Teilnehmern gleichzeitig alle Schätzungen mit Namen und Team, die richtige Zahl mit Einheit, Quelle und Stand, den Abstand jeder Schätzung und die Gewinner der Frage zeigen. Die Zuschaueransicht nennt den Abstand in Prozent der richtigen Zahl, die eigene Ansicht eines Spielers als Zahl. Nach 12 Sekunden SHALL die nächste Frage beginnen, nach der letzten Frage SHALL die Runde enden.

#### Scenario: Was die Auflösung zeigt
- **GIVEN** bei der Hamburg-Frage haben Anna 800, Ben 3.000, Carla 1.500 und Dirk 2.200 geschätzt
- **WHEN** die Frage aufgelöst wird
- **THEN** sehen alle Teilnehmer die vier Schätzungen mit Namen auf einem Zahlenstrahl und die richtige Zahl „2.500 Brücken“ mit ihrer Quelle
- **AND** Dirks Schätzung ist als nächste markiert, auf der Zuschaueransicht mit „12 % daneben“, auf den Geräten der Spieler mit „300 daneben“

#### Scenario: Prozent bei der richtigen Zahl 0
- **GIVEN** eine Frage hat die richtige Zahl 0, und Ben hat 3 geschätzt
- **WHEN** die Frage aufgelöst wird
- **THEN** zeigt auch die Zuschaueransicht Bens Abstand als „3 daneben“ statt in Prozent

#### Scenario: Weiter zur nächsten Frage
- **GIVEN** die erste von 3 Fragen wird aufgelöst
- **WHEN** 12 Sekunden vergangen sind
- **THEN** beginnt die zweite Frage, und alle dürfen wieder schätzen

#### Scenario: Letzte Frage
- **GIVEN** die letzte Frage der Runde wird aufgelöst
- **WHEN** 12 Sekunden vergangen sind
- **THEN** endet die Runde, und der Abend geht mit der Rundenpause oder dem Ergebnis weiter

### Requirement: Schätzungen und Lösung bleiben verdeckt
Das System MUST die Schätzung eines Spielers vor der Auflösung keinem anderen Teilnehmer, auch nicht dem Raum-Admin, seinem eigenen Team oder einer Zuschaueransicht übermitteln. Die richtige Zahl, Quelle und Stand einer Frage MUST vor ihrer Auflösung kein Gerät erreichen, der Text einer Frage erst mit ihrem Beginn. Vor der Auflösung SHALL für alle sichtbar sein, wer schon geschätzt hat.

#### Scenario: Daten der Mitspieler
- **GIVEN** bei der Hamburg-Frage hat Anna 800 geschätzt, und die Zeit läuft noch
- **WHEN** Ben, Carla, der Raum-Admin oder eine Zuschaueransicht die Daten untersuchen, die ihr Gerät empfängt
- **THEN** finden sie darin weder Annas Zahl noch die richtige Zahl, die Quelle oder die Texte späterer Fragen
- **BUT** sie sehen, dass Anna geschätzt hat

#### Scenario: Eigene Schätzung
- **GIVEN** Anna hat 800 geschätzt, und die Zeit läuft noch
- **WHEN** Anna auf ihr Handy schaut
- **THEN** sieht sie ihre Schätzung 800

### Requirement: Sichten in beiden Spielmodi
Das System SHALL die Runde ohne gemeinsamen Bildschirm spielbar machen: Jedes Handy SHALL Frage, Einheit, Nummer der Frage, wer schon geschätzt hat, die eigene Eingabe und die vollständige Auflösung zeigen. Frage, Zeit und Eingabe SHALL dort zusammen in einem Kasten stehen, darunter die Figuren groß mit einer Blase, die zeigt, wer schon geschätzt hat: auf großen Bildschirmen beide Teams, auf dem Handy das eigene Team und für das andere, wie viele fertig sind. In der Auflösung SHALL jede Figur auf dem Zahlenstrahl bei ihrer Schätzung stehen, ohne eine andere zu verdecken, darunter eine Rangliste aller Schätzungen. Eine Zuschaueransicht SHALL dasselbe Spielgeschehen groß und ohne Eingabe zeigen, mit dem Zahlenstrahl der Auflösung als Mittelpunkt.

#### Scenario: Handy während der Schätzzeit
- **GIVEN** die zweite von 5 Fragen läuft, und Anna hat noch nicht geschätzt
- **WHEN** Anna auf ihr Handy schaut
- **THEN** sieht sie die Frage, „Frage 2 von 5“, die Einheit, wer schon geschätzt hat und das Feld für ihre Schätzung

#### Scenario: Online ohne Hauptbildschirm
- **GIVEN** vier Spieler spielen jeder an seinem eigenen Gerät, und keine Zuschaueransicht ist geöffnet
- **WHEN** eine Frage aufgelöst wird
- **THEN** zeigt jedes Gerät den Zahlenstrahl mit allen Schätzungen, die richtige Zahl, die Quelle und die Gewinner

#### Scenario: Hauptbildschirm am Tisch
- **GIVEN** eine Zuschaueransicht ist auf einem Bildschirm mit 1920 × 1080 Bildpunkten geöffnet
- **WHEN** die Hamburg-Frage läuft und danach aufgelöst wird
- **THEN** zeigt sie ohne Scrollen erst die Frage und wer schon geschätzt hat, dann den Zahlenstrahl mit allen Schätzungen und der richtigen Zahl
- **BUT** keine Eingabe

#### Scenario: Neu geladen
- **GIVEN** bei der Hamburg-Frage haben Anna und Carla geschätzt, und die Zeit läuft noch
- **WHEN** Anna ihr Handy neu lädt
- **THEN** sieht sie dieselbe Frage, ihre Schätzung und dass sie selbst und ein Spieler von Team Blau geschätzt haben

### Requirement: Punkte der Runde
Das System SHALL je Team die Punkte und Boni aller Fragen der Runde zusammenzählen und am Ende der Runde als Punkte der Runde an den Abend geben, wo sie mit dem Multiplikator des Eintrags gutgeschrieben werden. In jeder Auflösung SHALL die Sicht des Spielers die bisherigen Punkte beider Teams in dieser Runde zeigen.

#### Scenario: Summe der Fragen
- **GIVEN** eine Runde mit Standardeinstellungen, 3 Fragen und Multiplikator 2, beide Teams stehen bei 0 Punkten
- **WHEN** Team Rot die erste Frage mit Volltreffer gewinnt, Team Blau die zweite und beide Teams die dritte gleich nah
- **THEN** stehen nach der Runde Team Rot bei 50 und Team Blau bei 40 Punkten

#### Scenario: Punktestand erst am Ende der Runde
- **GIVEN** eine Runde mit 3 Fragen läuft, und Team Rot hat die erste Frage gewonnen
- **WHEN** die zweite Frage beginnt
- **THEN** zeigt der Punktestand des Abends noch den Stand vor der Runde
- **AND** die Auflösung der zweiten Frage nennt für Team Rot die 10 Punkte aus der ersten mit

### Requirement: Schätzduell im Ablauf des Abends
Das System SHALL das Schätzduell den Regeln des Abends unterwerfen: Im angehaltenen Spiel SHALL niemand schätzen, und weder Schätzzeit noch Auflösung laufen weiter. Wer während der Runde dazukommt, SHALL ab der nächsten Runde mitspielen. Wird ein Spieler entfernt, SHALL seine Schätzung der laufenden Frage nicht mehr zählen, und die Runde SHALL nicht mehr auf ihn warten.

#### Scenario: Anhalten während der Schätzzeit
- **GIVEN** die Hamburg-Frage hat noch 12 Sekunden Schätzzeit
- **WHEN** der Raum-Admin das Spiel anhält, Anna eine Schätzung abschickt und der Raum-Admin später fortsetzt
- **THEN** wird Annas Schätzung während der Pause nicht angenommen
- **AND** nach dem Fortsetzen bleiben 12 Sekunden zum Schätzen

#### Scenario: Letzter fehlender Spieler wird entfernt
- **GIVEN** bei der Hamburg-Frage haben alle außer Dirk geschätzt
- **WHEN** der Raum-Admin Dirk aus dem Raum entfernt
- **THEN** beginnt sofort die Auflösung

#### Scenario: Spieler mit Schätzung wird entfernt
- **GIVEN** bei der Hamburg-Frage hat Dirk mit 2.200 am nächsten geschätzt, und die Zeit läuft noch
- **WHEN** der Raum-Admin Dirk entfernt und die Frage danach aufgelöst wird
- **THEN** zählt Dirks Schätzung nicht, und die nächste der übrigen Schätzungen gewinnt

#### Scenario: Entfernt während der Auflösung
- **GIVEN** die erste von 3 Fragen wird aufgelöst
- **WHEN** der Raum-Admin Dirk entfernt und in der zweiten Frage Anna, Ben und Carla geschätzt haben
- **THEN** beginnt sofort die Auflösung der zweiten Frage

#### Scenario: Später Beitritt
- **GIVEN** eine Runde Schätzduell läuft
- **WHEN** Fritz Team Rot beitritt
- **THEN** darf Fritz in dieser Runde nicht schätzen
- **BUT** in der nächsten Runde spielt er mit

### Requirement: Laufende Runde übersteht einen Neustart
Das System SHALL eine laufende Runde Schätzduell nach einem Neustart des Servers mit derselben Frage, denselben abgegebenen Schätzungen, derselben Restzeit und denselben bisherigen Punkten der Runde fortsetzen, sobald der Raum-Admin den angehaltenen Abend fortsetzt.

#### Scenario: Neustart während der Schätzzeit
- **GIVEN** bei der zweiten Frage haben Anna und Carla geschätzt, und es bleiben 20 Sekunden
- **WHEN** der Server neu startet und der Raum-Admin den Abend fortsetzt
- **THEN** läuft die zweite Frage mit 20 Sekunden weiter
- **AND** Anna und Carla haben ihre Schätzungen schon abgegeben, Ben und Dirk dürfen noch schätzen
