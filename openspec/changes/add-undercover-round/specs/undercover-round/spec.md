# Spec Delta

## Purpose

Undercover ist ein Rundentyp, in dem alle Spieler beider Teams ein geheimes Wort bekommen, nur der Spion ein ähnliches, anderes, und alle nach Hinweisen reihum abstimmen, wer der Spion ist. Es legt Einstellungen, Ablauf, Wertung je Team, Sichten in beiden Spielmodi und das Verbergen von Wörtern, Rolle und Stimmen fest.

Begriffe in dieser Spec: Ein **Wortpaar** besteht aus dem **Wort der Mehrheit** und dem **Wort des Spions**. Ein **Durchgang** spielt ein Wortpaar von der Verteilung der Wörter bis zur Auflösung. Der **Spion** ist der eine Spieler des Durchgangs mit dem Wort des Spions, alle anderen teilnehmenden Spieler sind die **Mehrheit**. **Entlarvt** ist der Spion, wenn er bei der Abstimmung allein die meisten Stimmen hat. Die **Auflösung** ist der Abschnitt am Ende eines Durchgangs, in dem Wörter, Spion, Stimmen und Punkte zu sehen sind. Als Beispiel dient das Wortpaar „Kaffee“ (Mehrheit) und „Tee“ (Spion). Team Rot sind Anna und Ben, Team Blau Carla und Dirk; Carla ist der Spion.

## ADDED Requirements

### Requirement: Undercover in der Auswahl
Das System SHALL den Rundentyp „Undercover“ in der Auswahl der Rundentypen anbieten, solange der Katalog der Wortpaare mindestens ein auswählbares Paar hat. Ein neuer Eintrag SHALL mit den Standardeinstellungen beginnen.

#### Scenario: Undercover aufnehmen
- **GIVEN** ein Raum ist in der Lobby, und der Katalog hat auswählbare Wortpaare
- **WHEN** der Raum-Admin „Undercover“ zur Playlist hinzufügt
- **THEN** steht am Ende der Playlist ein Eintrag „Undercover“ mit 2 Wortpaaren aus allen Paketen, 2 Hinweisrunden, 30 Sekunden je Hinweis, 45 Sekunden zum Abstimmen und 20 Punkten je Durchgang

#### Scenario: Leerer Katalog
- **GIVEN** kein Wortpaar des Katalogs ist auswählbar
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** wird „Undercover“ nicht angeboten
- **BUT** ein Eintrag „Undercover“, der schon in der Playlist steht, bleibt

### Requirement: Einstellungen von Undercover
Das System SHALL je Playlist-Eintrag von Undercover diese Einstellungen führen, Standard in Klammern: Zahl der Wortpaare (2, erlaubt 1 bis 5), Paket (alle Pakete oder ein Paket des Katalogs), Hinweisrunden je Durchgang (2, erlaubt 1 bis 3), Sekunden je Hinweis (30, erlaubt 10 bis 90), Sekunden zum Abstimmen (45, erlaubt 15 bis 120) und Punkte je Durchgang (20, erlaubt 1 bis 100). Ungültige Werte SHALL mit einer Meldung abgelehnt werden, die den Grund nennt.

#### Scenario: Einstellungen ändern
- **GIVEN** die Playlist enthält einen Eintrag „Undercover“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 3 Wortpaare aus „Essen & Trinken“, 1 Hinweisrunde, 20 Sekunden je Hinweis, 60 Sekunden zum Abstimmen und 30 Punkte einstellt
- **THEN** zeigen alle Teilnehmer diese Einstellungen in der Kurzbeschreibung des Eintrags
- **AND** die Runde dieses Eintrags wird genau so gespielt

#### Scenario: Ungültige Werte
- **GIVEN** ein Eintrag „Undercover“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 0 oder 6 Wortpaare, 0 oder 4 Hinweisrunden, 9 oder 91 Sekunden je Hinweis, 14 oder 121 Sekunden zum Abstimmen oder 0 oder 101 Punkte einstellen will
- **THEN** wird die Eingabe mit einer Meldung abgelehnt, die den Grund nennt
- **AND** der Eintrag behält seine bisherigen Einstellungen

#### Scenario: Unbekanntes Paket
- **GIVEN** ein Eintrag „Undercover“
- **WHEN** ein Paket eingestellt werden soll, das es im Katalog nicht gibt
- **THEN** wird die Eingabe abgelehnt

#### Scenario: Paket ohne auswählbares Paar
- **GIVEN** ein Eintrag „Undercover“ mit 2 Wortpaaren aus „Knifflig: feine Unterschiede“, und alle Paare dieses Pakets sind inzwischen abgeschaltet
- **WHEN** der Raum-Admin die Punkte des Eintrags ändert oder die Runde beginnt
- **THEN** wird die Änderung angenommen
- **AND** die Runde spielt 2 Wortpaare aus den übrigen Paketen

#### Scenario: Pakete zur Auswahl
- **GIVEN** der Katalog nennt 5 Pakete mit auswählbaren Paaren
- **WHEN** der Raum-Admin die Einstellungen eines Eintrags „Undercover“ öffnet
- **THEN** kann er „Alle Pakete“ oder eines dieser 5 Pakete mit seinem Anzeigenamen wählen

### Requirement: Mindestens vier Spieler
Das System SHALL eine Runde Undercover nur spielen, wenn zu ihrem Beginn mindestens 4 Spieler aus beiden Teams zusammen an ihr teilnehmen. Sonst SHALL die Runde sofort ohne Punkte enden, ohne Wortpaare aus dem Katalog zu nehmen. Sinkt die Zahl der verbliebenen Spieler während der Runde unter 3, SHALL der laufende Durchgang ohne Punkte aufgelöst werden und die Runde danach enden.

#### Scenario: Genug Spieler
- **GIVEN** Team Rot hat Anna und Ben, Team Blau Carla und Dirk, alle verbunden
- **WHEN** eine Runde Undercover beginnt
- **THEN** spielen alle vier mit

#### Scenario: Zu wenige Spieler
- **GIVEN** Team Rot hat Anna und Ben, Team Blau nur Carla, alle verbunden
- **WHEN** eine Runde Undercover beginnt
- **THEN** endet die Runde sofort ohne Punkte
- **AND** kein Wortpaar wird als gespielt vermerkt
- **AND** der Abend geht mit der Rundenpause oder dem Ergebnis weiter

#### Scenario: Zu wenige nach dem Entfernen
- **GIVEN** in einem Durchgang ist Carla Spion, und Dirk wurde schon entfernt, sodass Anna, Ben und Carla übrig sind
- **WHEN** der Raum-Admin auch Ben entfernt
- **THEN** wird der Durchgang ohne Punkte aufgelöst
- **AND** danach endet die Runde, auch wenn noch Wortpaare offen sind

### Requirement: Wortpaare der Runde aus dem Katalog
Das System SHALL zu Beginn einer Runde Undercover so viele Wortpaare aus dem Katalog auswählen, wie eingestellt sind, aus dem eingestellten Paket oder allen Paketen, und jedes ausgewählte Paar als gespielt vermerken. Liefert der Katalog weniger Paare, SHALL die Runde nur diese spielen; liefert er keine, SHALL die Runde sofort ohne Punkte enden.

#### Scenario: Paare aus einem Paket
- **GIVEN** ein Eintrag „Undercover“ mit 2 Wortpaaren aus „Essen & Trinken“
- **WHEN** diese Runde beginnt
- **THEN** spielt sie nacheinander 2 Wortpaare aus „Essen & Trinken“
- **AND** beide sind im Katalog als gespielt vermerkt

#### Scenario: Keine Wiederholung im selben Abend
- **GIVEN** eine Playlist mit zwei Einträgen „Undercover“ und ein Katalog mit genug auswählbaren Paaren
- **WHEN** beide Runden gespielt werden
- **THEN** kommt kein Wortpaar der ersten Runde in der zweiten vor

#### Scenario: Katalog reicht nicht
- **GIVEN** der Katalog hat nur noch 1 auswählbares Wortpaar
- **WHEN** eine Runde „Undercover“ mit 3 Wortpaaren beginnt
- **THEN** spielt sie dieses eine Paar und endet danach

#### Scenario: Katalog leer beim Start
- **GIVEN** ein Eintrag „Undercover“ steht in der Playlist, und kein Wortpaar ist mehr auswählbar
- **WHEN** seine Runde beginnt
- **THEN** endet die Runde sofort ohne Punkte

### Requirement: Wörter und Spion verteilen
Das System SHALL zu Beginn jedes Durchgangs genau einen teilnehmenden Spieler zufällig als Spion bestimmen, jeden mit derselben Chance, aber nicht den Spion des Durchgangs davor. Der Spion SHALL das Wort des Spions bekommen, alle anderen das Wort der Mehrheit. Jeder SHALL nur sein eigenes Wort sehen und nicht erfahren, ob er Spion ist. Vor den Hinweisen SHALL jeder 10 Sekunden Zeit haben, sein Wort anzusehen.

#### Scenario: Wörter verteilt
- **GIVEN** ein Durchgang mit dem Wortpaar „Kaffee“ und „Tee“ beginnt, und Carla wird Spion
- **WHEN** Anna, Ben, Carla und Dirk auf ihr Handy schauen
- **THEN** sehen Anna, Ben und Dirk „Kaffee“ und Carla „Tee“
- **AND** keines der Handys zeigt, ob sein Spieler der Spion ist

#### Scenario: Neuer Spion im nächsten Durchgang
- **GIVEN** eine Runde mit 2 Wortpaaren, und im ersten Durchgang war Carla Spion
- **WHEN** der zweite Durchgang beginnt
- **THEN** ist ein anderer Spieler als Carla Spion

#### Scenario: Wort ansehen
- **GIVEN** ein Durchgang hat eben begonnen
- **WHEN** 10 Sekunden vergangen sind
- **THEN** beginnt die erste Hinweisrunde

### Requirement: Reihenfolge der Hinweise
Das System SHALL in jeder Hinweisrunde jeden teilnehmenden Spieler genau einmal an die Reihe nehmen, abwechselnd zwischen den Teams und im Team in der Reihenfolge der Plattform. Das Team, das beginnt, SHALL von Durchgang zu Durchgang wechseln.

#### Scenario: Reihenfolge der Hinweise
- **GIVEN** im ersten Durchgang beginnt Team Rot
- **WHEN** die erste Hinweisrunde läuft
- **THEN** sind Anna, Carla, Ben und Dirk in dieser Reihenfolge an der Reihe
- **AND** im zweiten Durchgang beginnt Team Blau mit Carla

#### Scenario: Ungleich große Teams
- **GIVEN** Team Rot hat Anna, Ben und Emil, Team Blau Carla und Dirk, und Team Rot beginnt
- **WHEN** die erste Hinweisrunde läuft
- **THEN** sind Anna, Carla, Ben, Dirk und Emil in dieser Reihenfolge an der Reihe

### Requirement: Hinweise reihum
Nur der Spieler an der Reihe SHALL einen Hinweis abgeben können; mit dem Hinweis oder nach Ablauf seiner Zeit SHALL der nächste an die Reihe kommen, und wer keinen gibt, SHALL in dieser Hinweisrunde ohne Hinweis stehen. Nach der letzten Hinweisrunde SHALL die Abstimmung beginnen. Jeder Hinweis SHALL bis zum Ende des Durchgangs für alle sichtbar bleiben, mit Spieler und Hinweisrunde.

#### Scenario: Hinweis abgeben
- **GIVEN** Anna ist mit 30 Sekunden je Hinweis an der Reihe
- **WHEN** sie „heiß“ abschickt
- **THEN** sehen alle Teilnehmer „Anna: heiß“ im Verlauf der ersten Hinweisrunde
- **AND** Carla ist an der Reihe, mit 30 Sekunden

#### Scenario: Zeit läuft ab
- **GIVEN** Ben ist an der Reihe
- **WHEN** seine Zeit abläuft, ohne dass er einen Hinweis abgeschickt hat
- **THEN** steht Ben in dieser Hinweisrunde ohne Hinweis
- **AND** der nächste Spieler ist an der Reihe

#### Scenario: Nicht an der Reihe
- **GIVEN** Anna ist an der Reihe
- **WHEN** Dirk einen Hinweis abschicken will
- **THEN** bietet sein Handy kein Feld dafür an, und ein trotzdem geschickter Hinweis wird abgelehnt

#### Scenario: Letzter Hinweis
- **GIVEN** die letzte Hinweisrunde läuft, und Dirk ist als Letzter an der Reihe
- **WHEN** Dirk seinen Hinweis abschickt
- **THEN** beginnt die Abstimmung

### Requirement: Prüfung eines Hinweises
Das System SHALL einen Hinweis über 30 Zeichen mit „Der Hinweis ist zu lang.“ ablehnen und einen, der das eigene Wort enthält, mit „Der Hinweis darf dein Wort nicht enthalten.“; Groß- und Kleinschreibung, Umlaute, Satzzeichen und Leerzeichen zählen dabei nicht. Ein abgelehnter Hinweis SHALL nicht zählen, und der Spieler SHALL in seiner Restzeit neu abschicken können. Geprüft SHALL nur das eigene Wort werden, damit eine Ablehnung nichts über das andere verrät.

#### Scenario: Eigenes Wort im Hinweis
- **GIVEN** Anna hat das Wort „Kaffee“ und ist an der Reihe
- **WHEN** sie „Kaffeebohne“ oder „KAFFEE!“ abschickt
- **THEN** sieht sie „Der Hinweis darf dein Wort nicht enthalten.“
- **AND** sie ist weiter an der Reihe

#### Scenario: Wort des anderen im Hinweis
- **GIVEN** Anna hat das Wort „Kaffee“ und ist an der Reihe
- **WHEN** sie „kein Tee“ abschickt
- **THEN** wird der Hinweis angenommen

#### Scenario: Zu langer Hinweis
- **GIVEN** Anna ist an der Reihe
- **WHEN** sie einen Hinweis mit 31 Zeichen abschickt
- **THEN** sieht sie „Der Hinweis ist zu lang.“
- **AND** sie ist weiter an der Reihe

### Requirement: Geheime Abstimmung
Das System SHALL nach den Hinweisen allen teilnehmenden Spielern gleichzeitig erlauben, für einen anderen teilnehmenden Spieler als Spion zu stimmen, bis die eingestellte Zeit abläuft. Jeder Spieler SHALL genau eine Stimme abgeben können, nicht für sich selbst, und eine abgegebene Stimme SHALL nicht mehr geändert werden können. Auch der Spion SHALL abstimmen. Haben alle teilnehmenden Spieler abgestimmt, SHALL die Abstimmung sofort enden, sonst mit Ablauf der Zeit.

#### Scenario: Alle stimmen ab
- **GIVEN** die Abstimmung läuft mit 45 Sekunden
- **WHEN** Anna, Ben, Carla und Dirk innerhalb von 20 Sekunden abstimmen
- **THEN** endet die Abstimmung nach der vierten Stimme

#### Scenario: Für sich selbst stimmen
- **GIVEN** die Abstimmung läuft
- **WHEN** Anna für sich selbst stimmen will
- **THEN** bietet ihr Handy das nicht an, und eine trotzdem geschickte Stimme wird mit „Du kannst nicht für dich selbst stimmen.“ abgelehnt

#### Scenario: Zweite Stimme
- **GIVEN** Anna hat für Carla gestimmt
- **WHEN** sie noch für Ben stimmen will
- **THEN** bietet ihr Handy keine Abstimmung mehr an, und eine trotzdem geschickte Stimme wird abgelehnt
- **AND** ihre Stimme bleibt bei Carla

#### Scenario: Zeit läuft ab
- **GIVEN** Anna, Ben und Carla haben abgestimmt
- **WHEN** die Zeit abläuft, ohne dass Dirk abgestimmt hat
- **THEN** endet die Abstimmung mit den drei Stimmen

### Requirement: Entlarvt oder nicht
Das System SHALL nach der Abstimmung den Spieler mit den meisten Stimmen bestimmen. Hat der Spion allein die meisten Stimmen, SHALL er entlarvt sein. Hat ein anderer Spieler allein die meisten Stimmen, haben mehrere Spieler gleich viele Stimmen an der Spitze oder hat niemand abgestimmt, SHALL der Spion nicht entlarvt sein.

#### Scenario: Spion entlarvt
- **GIVEN** Anna, Ben und Dirk haben für Carla gestimmt, Carla für Ben
- **WHEN** die Abstimmung endet
- **THEN** ist Carla mit 3 Stimmen als Spion entlarvt

#### Scenario: Falscher Verdacht
- **GIVEN** Carla, Dirk und Anna haben für Ben gestimmt, Ben für Carla
- **WHEN** die Abstimmung endet
- **THEN** ist der Spion nicht entlarvt

#### Scenario: Gleichstand schützt den Spion
- **GIVEN** Anna und Ben haben für Carla gestimmt, Carla und Dirk für Ben
- **WHEN** die Abstimmung endet
- **THEN** ist der Spion nicht entlarvt

#### Scenario: Niemand stimmt ab
- **GIVEN** die Abstimmung läuft
- **WHEN** die Zeit abläuft, ohne dass jemand abgestimmt hat
- **THEN** ist der Spion nicht entlarvt

### Requirement: Tipp des entlarvten Spions
Das System SHALL dem entlarvten Spion 30 Sekunden geben, das Wort der Mehrheit einmal zu raten; erst damit SHALL allen gezeigt werden, wer der Spion ist. Ein Tipp über 40 Zeichen SHALL mit „Der Tipp ist zu lang.“ abgelehnt werden und nicht zählen. Kein Tipp SHALL als falsch gelten. Nach dem Tipp oder nach Ablauf der Zeit SHALL die Auflösung beginnen. Ist der Spion nicht entlarvt, SHALL es keinen Tipp geben, und die Auflösung SHALL gleich nach der Abstimmung beginnen.

#### Scenario: Nicht entlarvt
- **GIVEN** die Abstimmung endet, ohne dass Carla entlarvt ist
- **WHEN** die Abstimmung ausgewertet wird
- **THEN** beginnt sofort die Auflösung, ohne Tipp

#### Scenario: Richtig geraten
- **GIVEN** Carla ist als Spion entlarvt, und das Wort der Mehrheit ist „Kaffee“
- **WHEN** Carla „kaffe“ abschickt
- **THEN** gilt ihr Tipp als richtig
- **AND** die Auflösung beginnt

#### Scenario: Falsch geraten
- **GIVEN** Carla ist als Spion entlarvt
- **WHEN** Carla „Kakao“ abschickt
- **THEN** gilt ihr Tipp als falsch
- **AND** die Auflösung beginnt

#### Scenario: Nur der Spion rät
- **GIVEN** Carla ist als Spion entlarvt und rät noch
- **WHEN** Dirk ein Wort abschicken will
- **THEN** bietet sein Handy kein Feld dafür an, und ein trotzdem geschicktes Wort wird abgelehnt

#### Scenario: Kein Tipp
- **GIVEN** Carla ist als Spion entlarvt
- **WHEN** 30 Sekunden ohne Tipp vergehen
- **THEN** gilt ihr Tipp als falsch, und die Auflösung beginnt

### Requirement: Bewertung des Tipps
Das System SHALL einen Tipp als richtig werten, wenn er nach Abzug von Groß- und Kleinschreibung, Umlauten, Satzzeichen, Leerzeichen und einem führenden Artikel dem Wort der Mehrheit gleicht, sich nur durch eine Pluralendung unterscheidet oder bei einem Wort ab 5 Zeichen um höchstens einen Tippfehler abweicht. Sonst SHALL er als falsch gelten.

#### Scenario: Schreibweisen
- **GIVEN** das Wort der Mehrheit ist „Kaffee“
- **WHEN** der Spion „der Kaffee“, „KAFFEE“, „Kaffees“ oder „Kafee“ rät
- **THEN** gilt jeder dieser Tipps als richtig

#### Scenario: Kurzes Wort ohne Tippfehler
- **GIVEN** das Wort der Mehrheit ist „Tee“
- **WHEN** der Spion „Tea“ rät
- **THEN** gilt der Tipp als falsch

### Requirement: Raum-Admin erkennt den Tipp an
Das System SHALL dem Raum-Admin während der Auflösung erlauben, einen als falsch gewerteten Tipp des Spions einmal als richtig anzuerkennen. Die Punkte des Durchgangs SHALL dann neu berechnet und allen angezeigt werden. Ein fehlender Tipp SHALL nicht anerkannt werden können, und andere Spieler als der Raum-Admin SHALL nichts anerkennen können.

#### Scenario: Tipp anerkannt
- **GIVEN** Carla hat als entlarvter Spion „Espresso“ geraten, das Wort der Mehrheit ist „Kaffee“, und die Auflösung zeigt Team Rot mit 20 und Team Blau mit 20 Punkten
- **WHEN** der Raum-Admin Carlas Tipp anerkennt
- **THEN** zeigt die Auflösung Carlas Tipp als richtig
- **AND** Team Blau hat in diesem Durchgang 20 und Team Rot 0 Punkte

#### Scenario: Kein Raum-Admin
- **GIVEN** die Auflösung zeigt Carlas falschen Tipp
- **WHEN** Dirk, der nicht Raum-Admin ist, den Tipp anerkennen will
- **THEN** bietet sein Handy das nicht an, und eine trotzdem geschickte Anerkennung wird abgelehnt

### Requirement: Wertung eines Durchgangs
Das System SHALL je Durchgang so werten: Ist der Spion nicht entlarvt oder hat er das Wort der Mehrheit richtig geraten, SHALL sein Team die eingestellten Punkte bekommen und das andere keine. Sonst SHALL jedes Team die Punkte mal dem Anteil seiner verbliebenen Spieler der Mehrheit bekommen, die für den Spion gestimmt haben, kaufmännisch gerundet; ein Team ohne Spieler der Mehrheit bekommt dann nichts. Ein wegen Entfernens ohne Punkte aufgelöster Durchgang SHALL niemandem Punkte geben.

#### Scenario: Spion überlebt
- **GIVEN** ein Durchgang mit 20 Punkten, und Carla als Spion ist nicht entlarvt
- **WHEN** der Durchgang aufgelöst wird
- **THEN** bekommt Team Blau 20 Punkte und Team Rot 0

#### Scenario: Spion entlarvt und falsch geraten
- **GIVEN** ein Durchgang mit 20 Punkten, Anna, Ben und Dirk haben für Carla gestimmt, und Carla hat falsch geraten
- **WHEN** der Durchgang aufgelöst wird
- **THEN** bekommt Team Rot 20 Punkte und Team Blau 20 Punkte

#### Scenario: Nur ein Teil stimmt richtig
- **GIVEN** ein Durchgang mit 20 Punkten, Team Rot hat Anna, Ben und Emil, Team Blau Carla und Dirk, Carla ist Spion, Anna, Ben und Dirk haben für Carla gestimmt, Emil für Dirk, und Carla hat falsch geraten
- **WHEN** der Durchgang aufgelöst wird
- **THEN** bekommt Team Rot 13 Punkte (2 von 3) und Team Blau 20 Punkte (1 von 1)

#### Scenario: Spion entlarvt und richtig geraten
- **GIVEN** ein Durchgang mit 20 Punkten, Carla ist entlarvt und hat „Kaffee“ richtig geraten
- **WHEN** der Durchgang aufgelöst wird
- **THEN** bekommt Team Blau 20 Punkte und Team Rot 0

### Requirement: Auflösung eines Durchgangs
Das System SHALL bei der Auflösung allen Teilnehmern gleichzeitig zeigen: wer der Spion war, das Wort der Mehrheit und das Wort des Spions, wer für wen gestimmt hat, ob der Spion entlarvt war, seinen Tipp mit Bewertung und die Punkte des Durchgangs je Team. Nach 15 Sekunden SHALL der nächste Durchgang beginnen, nach dem letzten SHALL die Runde enden.

#### Scenario: Was die Auflösung zeigt
- **GIVEN** Carla wurde mit 3 Stimmen entlarvt und hat „Kakao“ geraten
- **WHEN** die Auflösung beginnt
- **THEN** sehen alle Teilnehmer „Carla war der Spion“, „Kaffee“ als Wort der Mehrheit und „Tee“ als Wort des Spions
- **AND** sie sehen, dass Anna, Ben und Dirk für Carla und Carla für Ben gestimmt hat, den Tipp „Kakao“ als falsch und die Punkte je Team

#### Scenario: Weiter zum nächsten Durchgang
- **GIVEN** der erste von 2 Durchgängen wird aufgelöst
- **WHEN** 15 Sekunden vergangen sind
- **THEN** beginnt der zweite Durchgang mit einem neuen Wortpaar

#### Scenario: Letzter Durchgang
- **GIVEN** der letzte Durchgang der Runde wird aufgelöst
- **WHEN** 15 Sekunden vergangen sind
- **THEN** endet die Runde, und der Abend geht mit der Rundenpause oder dem Ergebnis weiter

### Requirement: Wörter bleiben verdeckt
Das System MUST vor der Auflösung eines Durchgangs jedem Spieler nur sein eigenes Wort übermitteln und keinem Gerät, auch nicht dem Raum-Admin, dem eigenen Team oder einer Zuschaueransicht, das Wort eines anderen Spielers, das andere Wort des Paars oder die wahrscheinlichen Hinweise. Wortpaare späterer Durchgänge MUST kein Gerät vor ihrem Beginn erreichen.

#### Scenario: Daten der Mitspieler
- **GIVEN** die erste Hinweisrunde läuft, Carla ist Spion
- **WHEN** Anna, Carla, der Raum-Admin oder eine Zuschaueransicht die Daten untersuchen, die ihr Gerät empfängt
- **THEN** findet Anna darin nur „Kaffee“ und Carla nur „Tee“
- **AND** der Raum-Admin findet nur sein eigenes Wort, und die Zuschaueransicht findet kein Wort
- **AND** niemand findet darin, wer der Spion ist, oder das Wortpaar des nächsten Durchgangs

#### Scenario: Tipp des Spions am Tisch
- **GIVEN** Carla ist entlarvt und rät, und eine Zuschaueransicht ist geöffnet
- **WHEN** alle auf den Hauptbildschirm schauen
- **THEN** zeigt er, dass Carla der Spion ist und rät
- **BUT** weder „Kaffee“ noch „Tee“

### Requirement: Rolle und Stimmen bleiben verdeckt
Wer der Spion ist und wer für wen gestimmt hat, MUST vor dem Ende der Abstimmung kein Gerät erreichen, auch nicht das Gerät des Spions; was ein Spieler empfängt, MUST für den Spion dieselbe Form haben wie für die Mehrheit. Vor dem Ende der Abstimmung SHALL für alle nur sichtbar sein, wer schon abgestimmt hat, und für jeden seine eigene Stimme.

#### Scenario: Stimmen vor dem Ende
- **GIVEN** Anna hat für Carla gestimmt, und die Abstimmung läuft noch
- **WHEN** Ben, Carla, Dirk oder eine Zuschaueransicht die Daten untersuchen, die ihr Gerät empfängt
- **THEN** finden sie darin nicht, für wen Anna gestimmt hat
- **BUT** sie sehen, dass Anna abgestimmt hat

#### Scenario: Eigene Stimme
- **GIVEN** Anna hat für Carla gestimmt, und die Abstimmung läuft noch
- **WHEN** Anna auf ihr Handy schaut
- **THEN** sieht sie, dass sie für Carla gestimmt hat

### Requirement: Sichten in beiden Spielmodi
Das System SHALL die Runde ohne gemeinsamen Bildschirm spielbar machen: Jedes Handy SHALL eigenes Wort, Nummer des Durchgangs, wer an der Reihe ist, alle Hinweise, die eigene Eingabe, die Abstimmung über alle anderen Spieler, wer abgestimmt hat, und die Auflösung zeigen; das Wort SHALL sich durch Antippen verdecken und aufdecken lassen. Eine Zuschaueransicht SHALL dasselbe groß und ohne Eingabe zeigen, vor der Auflösung ohne Wort.

#### Scenario: Handy während der Hinweise
- **GIVEN** der erste von 2 Durchgängen läuft, Ben ist an der Reihe, und Anna hat „heiß“ gegeben
- **WHEN** Ben auf sein Handy schaut
- **THEN** sieht er sein Wort „Kaffee“, „Wortpaar 1 von 2“, dass er an der Reihe ist, „Anna: heiß“ im Verlauf und das Feld für seinen Hinweis

#### Scenario: Wort verdecken
- **GIVEN** Ben sieht sein Wort auf dem Handy
- **WHEN** er auf das Wort tippt
- **THEN** ist das Wort verdeckt
- **AND** ein weiteres Antippen zeigt es wieder

#### Scenario: Handy bei der Abstimmung
- **GIVEN** die Abstimmung läuft, und Ben hat noch nicht abgestimmt
- **WHEN** Ben auf sein Handy schaut
- **THEN** sieht er je einen Knopf für Anna, Carla und Dirk, aber keinen für sich selbst
- **AND** er sieht den Verlauf aller Hinweise und wer schon abgestimmt hat

#### Scenario: Online ohne Hauptbildschirm
- **GIVEN** vier Spieler spielen jeder an seinem eigenen Gerät, und keine Zuschaueransicht ist geöffnet
- **WHEN** ein Durchgang aufgelöst wird
- **THEN** zeigt jedes Gerät den Spion, beide Wörter, die Stimmen, den Tipp und die Punkte

#### Scenario: Hauptbildschirm am Tisch
- **GIVEN** eine Zuschaueransicht ist auf einem Bildschirm mit 1920 × 1080 Bildpunkten geöffnet
- **WHEN** ein Durchgang mit 4 Spielern und 2 Hinweisrunden läuft und danach aufgelöst wird
- **THEN** zeigt sie ohne Scrollen, wer an der Reihe ist, alle Hinweise, wer abgestimmt hat und danach die Auflösung
- **BUT** keine Eingabe und vor der Auflösung kein Wort

#### Scenario: Neu geladen
- **GIVEN** die zweite Hinweisrunde läuft, und Anna und Carla haben schon Hinweise gegeben
- **WHEN** Anna ihr Handy neu lädt
- **THEN** sieht sie ihr Wort, alle bisherigen Hinweise und wer an der Reihe ist

### Requirement: Punkte der Runde
Das System SHALL je Team die Punkte aller Durchgänge der Runde zusammenzählen und am Ende der Runde als Punkte der Runde an den Abend geben, wo sie mit dem Multiplikator des Eintrags gutgeschrieben werden. Während der Runde SHALL die Sicht der Runde die bisherigen Punkte beider Teams in dieser Runde zeigen.

#### Scenario: Summe der Durchgänge
- **GIVEN** eine Runde mit 2 Wortpaaren, 20 Punkten und Multiplikator 2, beide Teams stehen bei 0 Punkten
- **WHEN** im ersten Durchgang Carla als Spion überlebt und im zweiten Ben als Spion entlarvt wird, falsch rät und alle anderen für ihn gestimmt haben
- **THEN** stehen nach der Runde Team Rot bei 40 und Team Blau bei 80 Punkten

#### Scenario: Punktestand erst am Ende der Runde
- **GIVEN** eine Runde mit 2 Wortpaaren läuft, und Team Blau hat den ersten Durchgang gewonnen
- **WHEN** der zweite Durchgang beginnt
- **THEN** zeigt der Punktestand des Abends noch den Stand vor der Runde
- **AND** die Sicht der Runde zeigt Team Blau mit 20 Punkten in dieser Runde

### Requirement: Undercover im Ablauf des Abends
Das System SHALL Undercover den Regeln des Abends unterwerfen: Im angehaltenen Spiel SHALL niemand einen Hinweis geben, abstimmen oder raten, und keine Zeit läuft weiter. Wer während der Runde dazukommt, SHALL ab der nächsten Runde mitspielen.

#### Scenario: Anhalten bei einem Hinweis
- **GIVEN** Ben ist an der Reihe und hat noch 12 Sekunden
- **WHEN** der Raum-Admin das Spiel anhält, Ben einen Hinweis abschickt und der Raum-Admin später fortsetzt
- **THEN** wird Bens Hinweis während der Pause nicht angenommen
- **AND** nach dem Fortsetzen hat Ben noch 12 Sekunden

#### Scenario: Später Beitritt
- **GIVEN** eine Runde Undercover läuft
- **WHEN** Fritz Team Rot beitritt
- **THEN** bekommt Fritz in dieser Runde kein Wort und kommt nicht an die Reihe
- **BUT** in der nächsten Runde spielt er mit

### Requirement: Entfernte Spieler
Wird ein Spieler entfernt, SHALL er nicht mehr an die Reihe kommen, seine Stimme und Stimmen für ihn SHALL nicht mehr zählen, wer für ihn gestimmt hat, SHALL neu abstimmen dürfen, und die Runde SHALL nicht mehr auf ihn warten. Wird der Spion entfernt, SHALL der Durchgang sofort ohne Punkte aufgelöst werden.

#### Scenario: Spieler an der Reihe wird entfernt
- **GIVEN** Ben ist in der ersten Hinweisrunde an der Reihe, Carla danach
- **WHEN** der Raum-Admin Ben entfernt
- **THEN** ist sofort Carla an der Reihe
- **AND** Ben kommt in den folgenden Hinweisrunden nicht mehr vor

#### Scenario: Entfernt während der Abstimmung
- **GIVEN** Anna hat für Dirk gestimmt, Ben und Carla für Anna, Dirk noch nicht
- **WHEN** der Raum-Admin Dirk entfernt
- **THEN** zählt Annas Stimme nicht mehr, und Anna darf neu abstimmen
- **AND** sobald Anna neu abgestimmt hat, endet die Abstimmung, ohne auf Dirk zu warten

#### Scenario: Spion wird entfernt
- **GIVEN** Carla ist Spion, und die zweite Hinweisrunde läuft
- **WHEN** der Raum-Admin Carla entfernt
- **THEN** wird der Durchgang sofort ohne Punkte aufgelöst, und alle sehen beide Wörter
- **AND** danach geht die Runde mit dem nächsten Durchgang weiter, wenn noch mindestens 3 Spieler übrig sind

### Requirement: Laufende Runde übersteht einen Neustart
Das System SHALL eine laufende Runde Undercover nach einem Neustart des Servers mit demselben Wortpaar, demselben Spion, denselben Hinweisen und Stimmen, derselben Restzeit und denselben bisherigen Punkten der Runde fortsetzen, sobald der Raum-Admin den angehaltenen Abend fortsetzt.

#### Scenario: Neustart während der Hinweise
- **GIVEN** in der zweiten Hinweisrunde haben Anna und Carla Hinweise gegeben, Ben ist mit 20 Sekunden an der Reihe
- **WHEN** der Server neu startet und der Raum-Admin den Abend fortsetzt
- **THEN** ist Ben mit 20 Sekunden an der Reihe
- **AND** alle sehen dieselben Wörter wie vorher und die Hinweise von Anna und Carla
