# Spec Delta

## Purpose

„Zeichnen & Raten“ ist ein Rundentyp, in dem reihum ein Spieler einen geheimen Begriff live zeichnet und die anderen ihn erraten, zuerst das eigene Team, später auch das andere. Er legt Einstellungen, Reihenfolge der Zeichner, Ablauf eines Bildes, Zeichenfläche, Erkennen der Tipps, Wertung, Sichten in beiden Spielmodi und das Verbergen des Begriffs fest.

Begriffe in dieser Spec: Ein **Bild** ist ein Abschnitt der Runde, in dem ein Spieler einen Begriff zeichnet. Der **Zeichner** ist dieser Spieler, die **Ratenden** sind alle anderen Spieler der Runde. Ein **Tipp** ist ein getippter Text eines Ratenden. Die **Zeit nur fürs eigene Team** ist der Anfang der Zeichenzeit, in dem nur die Mitspieler des Zeichners raten dürfen; danach dürfen auch die Spieler des anderen Teams raten, das heißt **stehlen**. Die **Auflösung** ist der Abschnitt nach einem Bild, in dem alle den Begriff sehen. Als Beispiel dienen Team Rot mit Anna, Ben und Emil, Team Blau mit Carla und Dirk, und der Begriff „Leuchtturm“ mit der Variante „Leuchttürme“ und den „knapp daneben“-Tipps „Turm“ und „Rakete“.

## ADDED Requirements

### Requirement: Zeichnen & Raten in der Auswahl
Das System SHALL den Rundentyp „Zeichnen & Raten“ in der Auswahl der Rundentypen anbieten, solange der Katalog der Zeichenbegriffe mindestens einen auswählbaren Begriff hat. Ein neuer Eintrag SHALL mit den Standardeinstellungen beginnen.

#### Scenario: Zeichnen & Raten aufnehmen
- **GIVEN** ein Raum ist in der Lobby, und der Katalog hat auswählbare Zeichenbegriffe
- **WHEN** der Raum-Admin „Zeichnen & Raten“ zur Playlist hinzufügt
- **THEN** steht am Ende der Playlist ein Eintrag „Zeichnen & Raten“ mit 2 Bildern je Team, Begriffen aus allen Paketen in gemischter Schwierigkeit, 80 Sekunden zum Zeichnen, davon 30 Sekunden nur fürs eigene Team, und 10 Punkten je Bild

#### Scenario: Leerer Katalog
- **GIVEN** kein Zeichenbegriff des Katalogs ist auswählbar
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** wird „Zeichnen & Raten“ nicht angeboten
- **BUT** ein Eintrag „Zeichnen & Raten“, der schon in der Playlist steht, bleibt

### Requirement: Einstellungen von Zeichnen & Raten
Das System SHALL je Playlist-Eintrag von „Zeichnen & Raten“ diese Einstellungen führen, Standard in Klammern: Bilder je Team (2, erlaubt 1 bis 5), Paket (alle Pakete oder ein Paket des Katalogs), Schwierigkeit (gemischt, leicht, mittel oder schwer), Sekunden zum Zeichnen (80, erlaubt 30 bis 180), Sekunden nur fürs eigene Team (30) und Punkte je Bild (10, erlaubt 1 bis 100). Ungültige Werte SHALL mit einer Meldung abgelehnt werden, die den Grund nennt.

#### Scenario: Einstellungen ändern
- **GIVEN** die Playlist enthält einen Eintrag „Zeichnen & Raten“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 3 Bilder je Team aus „Tiere“, Schwierigkeit leicht, 60 Sekunden zum Zeichnen, davon 20 nur fürs eigene Team, und 20 Punkte einstellt
- **THEN** zeigen alle Teilnehmer diese Einstellungen in der Kurzbeschreibung des Eintrags
- **AND** die Runde dieses Eintrags wird genau so gespielt

#### Scenario: Ungültige Werte
- **GIVEN** ein Eintrag „Zeichnen & Raten“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 0 oder 6 Bilder je Team, 29 oder 181 Sekunden zum Zeichnen, 0 oder 101 Punkte einstellen will
- **THEN** wird die Eingabe mit einer Meldung abgelehnt, die den Grund nennt
- **AND** der Eintrag behält seine bisherigen Einstellungen

#### Scenario: Unbekanntes Paket
- **GIVEN** ein Eintrag „Zeichnen & Raten“
- **WHEN** ein Paket eingestellt werden soll, das es im Katalog nicht gibt
- **THEN** wird die Eingabe abgelehnt

#### Scenario: Pakete zur Auswahl
- **GIVEN** der Katalog nennt 6 Pakete mit auswählbaren Begriffen
- **WHEN** der Raum-Admin die Einstellungen eines Eintrags „Zeichnen & Raten“ öffnet
- **THEN** kann er „Alle Pakete“ oder eines dieser 6 Pakete mit seinem Anzeigenamen wählen
- **AND** als Schwierigkeit „Gemischt“, „Leicht“, „Mittel“ oder „Schwer“

#### Scenario: Paket ohne auswählbaren Begriff
- **GIVEN** ein Eintrag „Zeichnen & Raten“ mit Begriffen aus „Tiere“, und alle Begriffe dieses Pakets sind inzwischen abgeschaltet
- **WHEN** der Raum-Admin die Zeit des Eintrags ändert oder die Runde beginnt
- **THEN** wird die Änderung angenommen
- **AND** die Runde spielt mit Begriffen aus den übrigen Paketen

### Requirement: Zeit nur fürs eigene Team einstellen
Das System SHALL für die Zeit nur fürs eigene Team 0 Sekunden bis 10 Sekunden weniger als die Zeit zum Zeichnen erlauben und längere Werte mit „Die Zeit nur fürs eigene Team muss mindestens 10 Sekunden kürzer sein als die Zeit zum Zeichnen.“ ablehnen. Bei 0 Sekunden SHALL von Anfang an jeder raten dürfen.

#### Scenario: Zeit nur fürs eigene Team zu lang
- **GIVEN** ein Eintrag „Zeichnen & Raten“ mit 60 Sekunden zum Zeichnen
- **WHEN** der Raum-Admin 51 Sekunden nur fürs eigene Team einstellen will
- **THEN** wird die Eingabe mit „Die Zeit nur fürs eigene Team muss mindestens 10 Sekunden kürzer sein als die Zeit zum Zeichnen.“ abgelehnt

#### Scenario: Ohne Zeit nur fürs eigene Team
- **GIVEN** ein Eintrag „Zeichnen & Raten“ mit 0 Sekunden nur fürs eigene Team
- **WHEN** ein Bild beginnt
- **THEN** dürfen die Spieler beider Teams von Anfang an raten

### Requirement: Reihenfolge der Zeichner
Das System SHALL die Bilder einer Runde abwechselnd den Teams geben, beginnend mit Team Rot, bis jedes Team die eingestellte Zahl Bilder gezeichnet hat. Innerhalb eines Teams SHALL der Reihe nach der nächste Spieler zeichnen, beginnend mit dem Spieler, der in dieser Runde an der Reihe ist, und nach dem letzten wieder der erste. Ein Team ohne Spieler in der Runde SHALL keine Bilder zeichnen; die Bilder des anderen Teams SHALL trotzdem gespielt werden.

#### Scenario: Abwechselnd zeichnen
- **GIVEN** eine Runde mit 2 Bildern je Team, und Anna und Carla sind in ihren Teams an der Reihe
- **WHEN** die Runde gespielt wird
- **THEN** zeichnen nacheinander Anna, Carla, Ben und Dirk

#### Scenario: Mehr Bilder als Spieler
- **GIVEN** eine Runde mit 3 Bildern je Team, Team Blau hat nur Carla und Dirk, und Carla ist an der Reihe
- **WHEN** die Runde gespielt wird
- **THEN** zeichnen für Team Blau nacheinander Carla, Dirk und wieder Carla

#### Scenario: Ein Team ohne Spieler
- **GIVEN** eine Runde mit 2 Bildern je Team, und Team Blau hat beim Start der Runde keinen verbundenen Spieler
- **WHEN** die Runde gespielt wird
- **THEN** zeichnen nur Anna und Ben je ein Bild, und Emil rät mit

### Requirement: Begriffe der Runde aus dem Katalog
Das System SHALL zu Beginn einer Runde so viele Begriffe aus dem Katalog der Zeichenbegriffe auswählen, wie die Runde Bilder hat, aus dem eingestellten Paket oder allen Paketen und in der eingestellten Schwierigkeit, wenn möglich, dazu Ersatzbegriffe für „Anderer Begriff“. Jeder Begriff, den die Runde auswählt, auch jeder Ersatzbegriff, SHALL im Katalog als gezeichnet vermerkt werden, damit er im selben Abend nicht wiederkommt.

#### Scenario: Begriffe aus einem Paket
- **GIVEN** ein Eintrag mit 2 Bildern je Team aus „Tiere“, Schwierigkeit leicht
- **WHEN** diese Runde gespielt wird
- **THEN** sind alle 4 Begriffe leichte Begriffe aus „Tiere“
- **AND** alle 4 sind im Katalog als gezeichnet vermerkt

#### Scenario: Keine Wiederholung im selben Abend
- **GIVEN** eine Playlist mit zwei Einträgen „Zeichnen & Raten“ und ein Katalog mit genug auswählbaren Begriffen
- **WHEN** beide Runden gespielt werden
- **THEN** kommt kein Begriff der ersten Runde in der zweiten vor, auch kein weggetauschter

### Requirement: Zu wenige Begriffe im Katalog
Liefert der Katalog weniger Begriffe als die Runde Bilder hat, SHALL die Runde nur so viele Bilder spielen und keinen Tausch anbieten, wenn kein Ersatzbegriff übrig ist. Liefert er keine, SHALL die Runde sofort ohne Punkte enden.

#### Scenario: Katalog reicht nicht
- **GIVEN** der Katalog hat nur noch 3 auswählbare Zeichenbegriffe
- **WHEN** eine Runde mit 2 Bildern je Team beginnt
- **THEN** spielt sie 3 Bilder, Anna, Carla und Ben zeichnen, und die Runde endet danach
- **AND** „Anderer Begriff“ wird nicht angeboten

#### Scenario: Katalog leer beim Start
- **GIVEN** ein Eintrag „Zeichnen & Raten“ steht in der Playlist, und kein Zeichenbegriff ist mehr auswählbar
- **WHEN** seine Runde beginnt
- **THEN** endet die Runde sofort ohne Punkte
- **AND** der Abend geht mit der Rundenpause oder dem Ergebnis weiter

### Requirement: Ablauf eines Bildes
Das System SHALL nach der Vorbereitung die eingestellte Zeit zum Zeichnen laufen lassen. Das Bild SHALL mit dem ersten richtigen Tipp oder mit Ablauf der Zeit enden, danach SHALL 6 Sekunden lang die Auflösung zu sehen sein und dann das nächste Bild beginnen, nach dem letzten Bild SHALL die Runde enden.

#### Scenario: Niemand rät richtig
- **GIVEN** Anna zeichnet „Leuchtturm“
- **WHEN** die Zeit zum Zeichnen abläuft, ohne dass jemand richtig geraten hat
- **THEN** beginnt die Auflösung mit „Leuchtturm“, und kein Team bekommt Punkte für dieses Bild

#### Scenario: Weiter zum nächsten Bild
- **GIVEN** die Auflösung des ersten von 4 Bildern läuft
- **WHEN** 6 Sekunden vergangen sind
- **THEN** beginnt die Vorbereitung des zweiten Bildes mit dem nächsten Zeichner

### Requirement: Vorbereitung eines Bildes
Das System SHALL jedes Bild mit einer Vorbereitung von höchstens 8 Sekunden beginnen, in der nur der Zeichner den Begriff sieht und noch niemand zeichnet oder rät. Der Zeichner SHALL die Vorbereitung mit „Los“ vorzeitig beenden können.

#### Scenario: Vorbereitung
- **GIVEN** ein Bild beginnt, und Anna zeichnet
- **WHEN** alle auf ihre Geräte schauen
- **THEN** sieht Anna den Begriff „Leuchtturm“ und den Knopf „Los“
- **AND** alle anderen sehen „Anna zeichnet gleich“, und niemand kann raten

#### Scenario: Früher loslegen
- **GIVEN** die Vorbereitung läuft seit 3 Sekunden
- **WHEN** Anna „Los“ antippt
- **THEN** beginnen sofort die 80 Sekunden zum Zeichnen

#### Scenario: Vorbereitung läuft ab
- **GIVEN** die Vorbereitung läuft
- **WHEN** 8 Sekunden vergangen sind, ohne dass Anna „Los“ antippt
- **THEN** beginnen die 80 Sekunden zum Zeichnen

### Requirement: Anderer Begriff
Das System SHALL dem Zeichner während der Vorbereitung einmal je Bild erlauben, seinen Begriff gegen einen anderen aus den Ersatzbegriffen der Runde zu tauschen. Die Vorbereitung SHALL dabei nicht neu beginnen. Gibt es keinen Ersatzbegriff mehr, SHALL der Tausch nicht angeboten werden.

#### Scenario: Begriff tauschen
- **GIVEN** Anna sieht in der Vorbereitung „Leuchtturm“
- **WHEN** sie „Anderer Begriff“ antippt
- **THEN** sieht sie einen anderen Begriff
- **AND** „Anderer Begriff“ wird ihr für dieses Bild nicht mehr angeboten

#### Scenario: Kein Tausch beim Zeichnen
- **GIVEN** die Zeit zum Zeichnen läuft
- **WHEN** Anna einen anderen Begriff möchte
- **THEN** wird ihr kein Tausch angeboten, und ein trotzdem geschickter Tausch wird abgelehnt

### Requirement: Zeichenfläche
Das System SHALL dem Zeichner während der Zeit zum Zeichnen eine Zeichenfläche im festen Seitenverhältnis 4 : 3 bieten, auf der er mit Finger, Stift oder Maus Striche zieht. Es SHALL einen Stift in den Farben Schwarz, Rot, Blau, Grün, Gelb und Braun, einen Radierer und „Alles löschen“ geben. „Alles löschen“ SHALL die Zeichnung für alle leeren. Nur der Zeichner SHALL zeichnen können, und nur während der Zeit zum Zeichnen.

#### Scenario: Strich mit Farbe
- **GIVEN** die Zeit zum Zeichnen läuft, und Anna hat Blau gewählt
- **WHEN** sie einen Strich zieht
- **THEN** erscheint auf allen Geräten ein blauer Strich an derselben Stelle der Zeichnung, unabhängig von der Größe des Bildschirms

#### Scenario: Radieren
- **GIVEN** Anna hat einen Strich gezogen und wählt den Radierer
- **WHEN** sie über einen Teil des Strichs fährt
- **THEN** ist dieser Teil auf allen Geräten weg

#### Scenario: Alles löschen
- **GIVEN** Annas Zeichnung hat mehrere Striche
- **WHEN** sie „Alles löschen“ antippt
- **THEN** ist die Zeichnung auf allen Geräten leer
- **AND** die Zeit zum Zeichnen läuft weiter

#### Scenario: Niemand sonst zeichnet
- **GIVEN** Anna zeichnet
- **WHEN** Ben oder Carla einen Strich schicken oder Anna in der Vorbereitung oder Auflösung einen Strich schickt
- **THEN** wird der Strich abgelehnt und erscheint nirgends

### Requirement: Grenze einer Zeichnung
Eine Zeichnung SHALL höchstens 1.000 Striche oder 20.000 Punkte haben. Darüber hinaus SHALL der Zeichner „Das Bild ist voll.“ sehen, und weitere Striche SHALL nirgends erscheinen, bis er die Zeichnung löscht.

#### Scenario: Bild ist voll
- **GIVEN** Annas Zeichnung hat 20.000 Punkte
- **WHEN** sie weiterzeichnet
- **THEN** sieht sie „Das Bild ist voll.“, und der neue Strich erscheint nirgends
- **BUT** nach „Alles löschen“ kann sie wieder zeichnen

### Requirement: Live-Übertragung der Zeichnung
Das System SHALL jeden Strich, während er gezogen wird, an alle Teilnehmer des Raums übertragen, auch an Zuschaueransichten. Ein Teilnehmer, der die Seite neu lädt oder sich neu verbindet, SHALL die vollständige bisherige Zeichnung sehen. Messbares Kriterium: Bei üblicher Verbindung erscheint ein Strichstück spätestens eine halbe Sekunde, nachdem der Zeichner es gezogen hat, auf den anderen Geräten.

#### Scenario: Strich erscheint beim Zeichnen
- **GIVEN** Anna zieht einen langen Strich, und Ben und eine Zuschaueransicht schauen zu
- **WHEN** Anna den Finger noch nicht abgesetzt hat
- **THEN** sehen Ben und die Zuschaueransicht den Strich schon wachsen

#### Scenario: Neu geladen
- **GIVEN** Annas Zeichnung hat 12 Striche, und die Zeit zum Zeichnen läuft
- **WHEN** Carla ihr Handy neu lädt
- **THEN** sieht sie alle 12 Striche und den Tipp-Verlauf

### Requirement: Wer raten darf
Das System SHALL während der Zeit nur fürs eigene Team nur den Mitspielern des Zeichners erlauben zu raten, danach allen Ratenden beider Teams. Hat das Team des Zeichners keinen anderen Spieler in der Runde, SHALL das andere Team von Anfang an raten dürfen. Der Zeichner SHALL nie raten können. Jeder, der raten darf, SHALL beliebig viele Tipps abgeben können, bis das Bild endet.

#### Scenario: Zuerst das eigene Team
- **GIVEN** Anna zeichnet, und seit Beginn der Zeit zum Zeichnen sind 10 Sekunden vergangen
- **WHEN** Ben und Carla auf ihre Handys schauen
- **THEN** sieht Ben das Feld für Tipps
- **AND** Carla sieht kein Feld für Tipps, sondern „Stehlen ab 50 s Restzeit“

#### Scenario: Stehlen erlaubt
- **GIVEN** Anna zeichnet, und 30 Sekunden der Zeit zum Zeichnen sind vergangen
- **WHEN** Carla auf ihr Handy schaut
- **THEN** sieht sie das Feld für Tipps

#### Scenario: Zeichner allein im Team
- **GIVEN** Team Blau hat in der Runde nur Carla, und Carla zeichnet
- **WHEN** die Zeit zum Zeichnen beginnt
- **THEN** dürfen Anna, Ben und Emil sofort raten

#### Scenario: Zeichner rät nicht
- **GIVEN** Anna zeichnet
- **WHEN** sie einen Tipp schicken will
- **THEN** bietet ihr Handy kein Feld für Tipps an, und ein trotzdem geschickter Tipp wird abgelehnt

#### Scenario: Tipp vor dem Stehlen
- **GIVEN** Anna zeichnet, und die Zeit nur fürs eigene Team läuft noch
- **WHEN** Carla trotzdem einen Tipp schickt
- **THEN** wird der Tipp mit „Das ist gerade nicht erlaubt.“ abgelehnt und erscheint nirgends

### Requirement: Erkennen richtiger Tipps
Das System SHALL einen Tipp als richtig werten, wenn er dem Begriff oder einer seiner Varianten entspricht, ohne Rücksicht auf Groß- und Kleinschreibung, Umlaute in beiden Schreibweisen, Akzente, Satzzeichen, Leerzeichen und einen führenden Artikel, bei Wörtern ab 6 Buchstaben mit einem und ab 10 Buchstaben mit zwei Tippfehlern. Ein Tipp, der genau einem hinterlegten „knapp daneben“-Tipp entspricht, SHALL nie als richtig gelten.

#### Scenario: Schreibweise und Artikel
- **GIVEN** Anna zeichnet „Leuchtturm“
- **WHEN** Ben „der LEUCHTTURM“ abschickt
- **THEN** ist der Tipp richtig

#### Scenario: Variante
- **GIVEN** Anna zeichnet „Leuchtturm“
- **WHEN** Ben „Leuchttürme“ oder „Leuchttuerme“ abschickt
- **THEN** ist der Tipp richtig

#### Scenario: Kleiner Tippfehler
- **GIVEN** Anna zeichnet „Leuchtturm“
- **WHEN** Ben „Leuchturm“ abschickt
- **THEN** ist der Tipp richtig

#### Scenario: Kurzer Begriff verlangt genaue Schreibweise
- **GIVEN** Anna zeichnet „Hund“
- **WHEN** Ben „Hand“ abschickt
- **THEN** ist der Tipp nicht richtig

#### Scenario: Knapp daneben schlägt Tippfehler
- **GIVEN** Anna zeichnet „Drache“, und „Drachen“ ist als „knapp daneben“ hinterlegt
- **WHEN** Ben „Drachen“ abschickt
- **THEN** ist der Tipp nicht richtig, sondern knapp daneben

### Requirement: Begriff im Tipp
Das System SHALL einen Tipp auch dann als richtig werten, wenn er den Begriff oder eine Variante nach denselben Schreibregeln als ganze Wörter enthält und daneben höchstens zwei weitere Wörter hat.

#### Scenario: Begriff im Satz
- **GIVEN** Anna zeichnet „Leuchtturm“
- **WHEN** Ben „großer Leuchtturm“ oder „Leuchtturm am Meer“ abschickt
- **THEN** ist der Tipp richtig

#### Scenario: Aufzählung zählt nicht
- **GIVEN** Anna zeichnet „Leuchtturm“
- **WHEN** Ben „Hund Katze Leuchtturm Haus“ abschickt
- **THEN** ist der Tipp nicht richtig

### Requirement: Länge eines Tipps
Ein Tipp SHALL höchstens 40 Zeichen haben; ein längerer SHALL mit „Der Tipp ist zu lang.“ abgelehnt werden und nirgends erscheinen.

#### Scenario: Zu langer Tipp
- **GIVEN** Ben darf raten
- **WHEN** er einen Tipp mit 41 Zeichen abschickt
- **THEN** sieht er „Der Tipp ist zu lang.“, und der Tipp erscheint nirgends

### Requirement: Knapp daneben
Das System SHALL einen Tipp, der nicht richtig ist, als knapp daneben werten, wenn er einem hinterlegten „knapp daneben“-Tipp des Begriffs entspricht, wenn er mindestens 4 Buchstaben hat und Teil des Begriffs oder einer Variante ist, oder wenn er bei einem Begriff ab 5 Buchstaben genau einen Tippfehler mehr hat als erlaubt. Der Ratende SHALL seinen Tipp mit „Knapp daneben!“ sehen; alle anderen SHALL im Tipp-Verlauf nur „Ben ist nah dran“ sehen, ohne den Text des Tipps.

#### Scenario: Hinterlegter Tipp
- **GIVEN** Anna zeichnet „Leuchtturm“
- **WHEN** Ben „Rakete“ abschickt
- **THEN** sieht Ben „Rakete – Knapp daneben!“
- **AND** alle anderen sehen im Tipp-Verlauf „Ben ist nah dran“, aber nicht „Rakete“

#### Scenario: Teil des Begriffs
- **GIVEN** Anna zeichnet „Leuchtturm“
- **WHEN** Ben „Leucht“ abschickt
- **THEN** ist der Tipp knapp daneben

#### Scenario: Ein Tippfehler zu viel
- **GIVEN** Anna zeichnet „Pinguin“, und bei 7 Buchstaben ist ein Tippfehler erlaubt
- **WHEN** Ben „Pinkuwin“ abschickt, der zwei Tippfehler vom Begriff und mehr von jeder Variante entfernt ist
- **THEN** ist der Tipp knapp daneben

### Requirement: Tipp-Verlauf
Das System SHALL alle Tipps eines Bildes, die nicht richtig sind, in der Reihenfolge ihres Eintreffens mit dem Namen des Ratenden und seiner Teamfarbe allen Teilnehmern zeigen, auch der Zuschaueransicht; knappe Tipps nach der Anforderung „Knapp daneben“ ohne Text. Der richtige Tipp SHALL erst mit der Auflösung erscheinen. Mit dem nächsten Bild SHALL der Tipp-Verlauf leer beginnen.

#### Scenario: Falsche Tipps sind sichtbar
- **GIVEN** Anna zeichnet „Leuchtturm“
- **WHEN** Ben „Haus“ und danach Emil „Kerze“ abschickt
- **THEN** sehen alle Teilnehmer im Tipp-Verlauf „Ben: Haus“ und darunter „Emil: Kerze“ in der Farbe von Team Rot

#### Scenario: Richtiger Tipp wird nicht vorab gezeigt
- **GIVEN** Anna zeichnet „Leuchtturm“
- **WHEN** Ben „Leuchtturm“ abschickt
- **THEN** sehen alle die Auflösung mit „Ben hat es erraten: Leuchtturm“
- **BUT** vorher stand der Tipp in keinem Tipp-Verlauf

### Requirement: Wertung eines Bildes
Das System SHALL den ersten richtigen Tipp eines Bildes werten und das Bild damit beenden. Das Team des Ratenden SHALL Punkte nach der Restzeit bekommen: die eingestellten Punkte je Bild mal Restzeit geteilt durch Zeit zum Zeichnen, aufgerundet auf eine ganze Zahl. Rät ein Mitspieler des Zeichners richtig, gehen die Punkte an das Team des Zeichners; stiehlt ein Spieler des anderen Teams, gehen sie an das andere Team.

#### Scenario: Eigenes Team rät schnell
- **GIVEN** Anna zeichnet mit 80 Sekunden Zeit und 10 Punkten je Bild
- **WHEN** Ben nach 20 Sekunden richtig rät
- **THEN** bekommt Team Rot 8 Punkte, Team Blau 0

#### Scenario: Stehlen
- **GIVEN** Anna zeichnet mit 80 Sekunden Zeit, davon 30 nur fürs eigene Team, und 10 Punkten je Bild
- **WHEN** Carla nach 50 Sekunden richtig rät
- **THEN** bekommt Team Blau 4 Punkte, Team Rot 0

#### Scenario: Ganz knapp vor Schluss
- **GIVEN** Anna zeichnet mit 80 Sekunden Zeit und 10 Punkten je Bild
- **WHEN** Ben eine halbe Sekunde vor Ablauf richtig rät
- **THEN** bekommt Team Rot 1 Punkt

### Requirement: Gleichzeitige richtige Tipps
Treffen zwei richtige Tipps fast gleichzeitig ein, SHALL nur der zuerst angenommene zählen; jeder spätere SHALL abgelehnt werden, weil das Bild schon zu Ende ist.

#### Scenario: Zwei richtige Tipps zugleich
- **GIVEN** Anna zeichnet „Leuchtturm“, und das Stehlen ist erlaubt
- **WHEN** Ben und Carla fast gleichzeitig „Leuchtturm“ abschicken und Bens Tipp zuerst angenommen wird
- **THEN** bekommt nur Team Rot Punkte
- **AND** Carlas Tipp wird abgelehnt, weil das Bild schon zu Ende ist

### Requirement: Auflösung eines Bildes
Das System SHALL bei der Auflösung allen Teilnehmern gleichzeitig den Begriff, die fertige Zeichnung, wer richtig geraten hat und die Punkte des Bildes je Team zeigen, oder dass niemand den Begriff erraten hat.

#### Scenario: Erraten
- **GIVEN** Ben hat „Leuchtturm“ nach 20 Sekunden erraten
- **WHEN** die Auflösung läuft
- **THEN** sehen alle Teilnehmer „Leuchtturm“, Annas Zeichnung, „Ben hat es erraten“ und „+8 für Team Rot“

#### Scenario: Nicht erraten
- **GIVEN** niemand hat „Leuchtturm“ erraten
- **WHEN** die Auflösung läuft
- **THEN** sehen alle Teilnehmer „Leuchtturm“, Annas Zeichnung und „Niemand hat es erraten“

### Requirement: Begriff bleibt verdeckt
Das System MUST den Begriff eines Bildes, seine Varianten und seine „knapp daneben“-Tipps vor der Auflösung keinem Teilnehmer außer dem Zeichner übermitteln, auch nicht seinem Team, dem Raum-Admin oder einer Zuschaueransicht. Die Begriffe späterer Bilder und die Ersatzbegriffe MUST vor ihrem Bild kein Gerät erreichen, auch nicht das des späteren Zeichners. Den Text eines knappen Tipps MUST nur der Ratende selbst bekommen.

#### Scenario: Daten der Mitspieler
- **GIVEN** Anna zeichnet „Leuchtturm“, und die Zeit läuft noch
- **WHEN** Ben, Carla, der Raum-Admin oder eine Zuschaueransicht die Daten untersuchen, die ihr Gerät empfängt
- **THEN** finden sie darin weder „Leuchtturm“ noch „Leuchttürme“, „Turm“ oder „Rakete“
- **AND** auch keinen Begriff eines späteren Bildes

#### Scenario: Zeichner sieht nur seinen Begriff
- **GIVEN** Anna zeichnet, und Carla zeichnet das nächste Bild
- **WHEN** Anna die Daten untersucht, die ihr Gerät empfängt
- **THEN** findet sie darin ihren Begriff, aber weder Carlas Begriff noch die Ersatzbegriffe

#### Scenario: Knapper Tipp eines anderen
- **GIVEN** Ben hat „Rakete“ abgeschickt, und der Tipp ist knapp daneben
- **WHEN** Emil die Daten untersucht, die sein Gerät empfängt
- **THEN** findet er darin „Ben ist nah dran“, aber nicht „Rakete“

### Requirement: Sichten in beiden Spielmodi
Das System SHALL die Runde ohne gemeinsamen Bildschirm spielbar machen: Das Handy des Zeichners SHALL den Begriff oben, die Zeichenfläche mit Farben, Radierer und „Alles löschen“ zeigen; jedes Handy eines Ratenden SHALL die Zeichnung, wer zeichnet, den Tipp-Verlauf und das Feld für Tipps oder die Restzeit, ab der gestohlen werden darf, zeigen; jedes Handy SHALL die Auflösung zeigen.

#### Scenario: Handy des Zeichners
- **GIVEN** Anna zeichnet „Leuchtturm“, und die Zeit zum Zeichnen läuft
- **WHEN** Anna auf ihr Handy schaut
- **THEN** sieht sie oben „Leuchtturm“, darunter die Zeichenfläche und die Knöpfe für die sechs Farben, Radierer und „Alles löschen“
- **BUT** kein Feld für Tipps

#### Scenario: Handy eines Ratenden
- **GIVEN** Anna zeichnet, und Ben darf raten
- **WHEN** Ben auf sein Handy schaut
- **THEN** sieht er „Anna zeichnet“, die Zeichnung, den Tipp-Verlauf und das Feld für Tipps

#### Scenario: Online ohne Hauptbildschirm
- **GIVEN** fünf Spieler spielen jeder an seinem eigenen Gerät, und keine Zuschaueransicht ist geöffnet
- **WHEN** Anna zeichnet und Ben richtig rät
- **THEN** hat jedes Gerät der Ratenden die Zeichnung live gezeigt
- **AND** jedes Gerät zeigt die Auflösung mit Begriff, Zeichnung und Punkten

### Requirement: Sicht auf dem Hauptbildschirm
Eine Zuschaueransicht SHALL dasselbe Spielgeschehen groß und ohne Eingabe zeigen, mit der Zeichnung als Mittelpunkt, wer zeichnet und dem Tipp-Verlauf, aber nie den Begriff vor der Auflösung.

#### Scenario: Hauptbildschirm am Tisch
- **GIVEN** eine Zuschaueransicht ist auf einem Bildschirm mit 1920 × 1080 Bildpunkten geöffnet
- **WHEN** Anna „Leuchtturm“ zeichnet und Ben ihn errät
- **THEN** zeigt sie ohne Scrollen erst die wachsende Zeichnung groß, „Anna zeichnet“ und den Tipp-Verlauf, dann die Auflösung mit „Leuchtturm“
- **BUT** keine Eingabe und vor der Auflösung nirgends „Leuchtturm“

### Requirement: Punkte der Runde
Das System SHALL je Team die Punkte aller Bilder der Runde zusammenzählen und am Ende der Runde als Punkte der Runde an den Abend geben, wo sie mit dem Multiplikator des Eintrags gutgeschrieben werden. Während der Runde SHALL die Sicht der Runde die bisherigen Punkte beider Teams in dieser Runde zeigen.

#### Scenario: Summe der Bilder
- **GIVEN** eine Runde mit 2 Bildern je Team, 80 Sekunden, 10 Punkten und Multiplikator 2, beide Teams stehen bei 0 Punkten
- **WHEN** im ersten Bild Ben nach 20 Sekunden rät, im zweiten Anna nach 50 Sekunden für Team Rot stiehlt, das dritte niemand errät und im vierten Carla nach 40 Sekunden rät
- **THEN** stehen nach der Runde Team Rot bei 24 und Team Blau bei 10 Punkten

#### Scenario: Punktestand erst am Ende der Runde
- **GIVEN** eine Runde mit 4 Bildern läuft, und Team Rot hat im ersten Bild 8 Punkte geholt
- **WHEN** das zweite Bild beginnt
- **THEN** zeigt der Punktestand des Abends noch den Stand vor der Runde
- **AND** die Sicht der Runde zeigt Team Rot mit 8 Punkten in dieser Runde

### Requirement: Zeichnen & Raten im Ablauf des Abends
Das System SHALL die Runde den Regeln des Abends unterwerfen: Im angehaltenen Spiel SHALL niemand zeichnen, tauschen oder raten, und weder Vorbereitung, Zeit zum Zeichnen noch Auflösung laufen weiter. Wer während der Runde dazukommt, SHALL ab der nächsten Runde mitspielen. Wird ein Ratender entfernt, SHALL die Runde ohne ihn weitergehen. Wird der Zeichner entfernt, SHALL sein Bild sofort ohne Punkte aufgelöst werden; seine späteren Bilder SHALL der nächste Spieler seines Teams zeichnen.

#### Scenario: Anhalten während des Zeichnens
- **GIVEN** Anna zeichnet, und es bleiben 40 Sekunden
- **WHEN** der Raum-Admin das Spiel anhält, Anna einen Strich zieht und Ben einen Tipp schickt und der Raum-Admin später fortsetzt
- **THEN** wurden weder Strich noch Tipp angenommen
- **AND** nach dem Fortsetzen bleiben 40 Sekunden

#### Scenario: Zeichner wird entfernt
- **GIVEN** Anna zeichnet, und die Zeit zum Zeichnen läuft
- **WHEN** der Raum-Admin Anna aus dem Raum entfernt
- **THEN** beginnt sofort die Auflösung mit dem Begriff, und kein Team bekommt Punkte für dieses Bild
- **AND** das nächste Bild von Team Rot zeichnet Ben

#### Scenario: Letzter Mitspieler des Zeichners wird entfernt
- **GIVEN** Team Blau hat in der Runde Carla und Dirk, Carla zeichnet, und die Zeit nur fürs eigene Team läuft noch
- **WHEN** der Raum-Admin Dirk entfernt
- **THEN** dürfen Anna, Ben und Emil sofort raten

#### Scenario: Später Beitritt
- **GIVEN** eine Runde „Zeichnen & Raten“ läuft
- **WHEN** Fritz Team Rot beitritt
- **THEN** darf Fritz in dieser Runde weder zeichnen noch raten, sieht aber die Zeichnung
- **BUT** in der nächsten Runde spielt er mit

### Requirement: Laufende Runde übersteht einen Neustart
Das System SHALL eine laufende Runde „Zeichnen & Raten“ nach einem geordneten Neustart des Servers mit demselben Bild, derselben Zeichnung, demselben Tipp-Verlauf, derselben Restzeit und denselben bisherigen Punkten der Runde fortsetzen, sobald der Raum-Admin den angehaltenen Abend fortsetzt. Bei einem Absturz des Servers SHALL höchstens die Zeichnung der letzten 2 Sekunden vor dem Absturz fehlen.

#### Scenario: Neustart während des Zeichnens
- **GIVEN** Anna zeichnet das zweite Bild, ihre Zeichnung hat 12 Striche, Ben hat „Haus“ getippt, und es bleiben 50 Sekunden
- **WHEN** der Server geordnet neu startet und der Raum-Admin den Abend fortsetzt
- **THEN** läuft das zweite Bild mit 50 Sekunden weiter
- **AND** alle sehen die 12 Striche und „Ben: Haus“, und Anna kann weiterzeichnen
