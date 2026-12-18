# Spec Delta

## Purpose

„Stadt, Land, Fluss“ ist ein Rundentyp, in dem alle Spieler beider Teams gleichzeitig zu mehreren Kategorien ein Wort mit einem gezogenen Anfangsbuchstaben finden. Es legt Einstellungen, Ziehen von Kategorien und Buchstaben, Schreiben mit Stopp, Prüfen mit Wortlisten und Abstimmung, Wertung, Sichten in beiden Spielmodi und das Verbergen der Antworten fest.

Begriffe in dieser Spec: Ein **Durchgang** ist ein Buchstabe mit Schreiben, Prüfen und Zwischenstand. Ein **Feld** ist die Antwort eines Spielers zu einer Kategorie in einem Durchgang. Ein Feld ist **gültig**, wenn es ausgefüllt ist und nicht per Abstimmung abgelehnt wurde. **Gleiche Antworten** sind gültige Felder derselben Kategorie, die zum selben Eintrag der Wortliste passen oder nach Normalisierung (Groß- und Kleinschreibung, Umlaute, Akzente, Satz- und Leerzeichen, führender Artikel) gleich sind. Als Beispiel dient ein Durchgang mit dem Buchstaben B und den Kategorien Stadt, Land und Fluss. Team Rot sind Anna und Ben, Team Blau Carla und Dirk.

## ADDED Requirements

### Requirement: Stadt, Land, Fluss in der Auswahl
Das System SHALL den Rundentyp „Stadt, Land, Fluss“ in der Auswahl der Rundentypen anbieten, solange der Katalog der Wortkategorien mindestens eine auswählbare Kategorie hat. Ein neuer Eintrag SHALL mit den Standardeinstellungen beginnen.

#### Scenario: Stadt, Land, Fluss aufnehmen
- **GIVEN** ein Raum ist in der Lobby, und der Katalog hat auswählbare Kategorien
- **WHEN** der Raum-Admin „Stadt, Land, Fluss“ zur Playlist hinzufügt
- **THEN** steht am Ende der Playlist ein Eintrag „Stadt, Land, Fluss“ mit 3 Durchgängen, 5 Kategorien aus allen Paketen, 90 Sekunden zum Schreiben und 40 Sekunden zum Prüfen

#### Scenario: Leerer Katalog
- **GIVEN** keine Kategorie des Katalogs ist auswählbar
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** wird „Stadt, Land, Fluss“ nicht angeboten
- **BUT** ein Eintrag „Stadt, Land, Fluss“, der schon in der Playlist steht, bleibt

### Requirement: Einstellungen von Stadt, Land, Fluss
Das System SHALL je Playlist-Eintrag diese Einstellungen führen, Standard in Klammern: Zahl der Durchgänge (3, erlaubt 1 bis 5), Zahl der Kategorien (5, erlaubt 3 bis 6), Paket (alle Pakete oder ein Paket des Katalogs), Sekunden zum Schreiben (90, erlaubt 30 bis 300) und Sekunden zum Prüfen (40, erlaubt 15 bis 120). Ungültige Werte SHALL mit einer Meldung abgelehnt werden, die den Grund nennt.

#### Scenario: Einstellungen ändern
- **GIVEN** die Playlist enthält einen Eintrag „Stadt, Land, Fluss“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 2 Durchgänge, 4 Kategorien aus „Essen & Trinken“, 120 Sekunden zum Schreiben und 60 zum Prüfen einstellt
- **THEN** zeigen alle Teilnehmer diese Einstellungen in der Kurzbeschreibung des Eintrags
- **AND** die Runde dieses Eintrags wird genau so gespielt

#### Scenario: Ungültige Werte
- **GIVEN** ein Eintrag „Stadt, Land, Fluss“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 0 oder 6 Durchgänge, 2 oder 7 Kategorien, 29 oder 301 Sekunden zum Schreiben oder 14 oder 121 Sekunden zum Prüfen einstellen will
- **THEN** wird die Eingabe mit einer Meldung abgelehnt, die den Grund nennt
- **AND** der Eintrag behält seine bisherigen Einstellungen

#### Scenario: Unbekanntes Paket
- **GIVEN** ein Eintrag „Stadt, Land, Fluss“
- **WHEN** ein Paket eingestellt werden soll, das es im Katalog nicht gibt
- **THEN** wird die Eingabe abgelehnt

#### Scenario: Pakete zur Auswahl
- **GIVEN** der Katalog nennt 4 Pakete mit auswählbaren Kategorien
- **WHEN** der Raum-Admin die Einstellungen eines Eintrags „Stadt, Land, Fluss“ öffnet
- **THEN** kann er „Alle Pakete“ oder eines dieser 4 Pakete mit seinem Anzeigenamen wählen

### Requirement: Kategorien der Runde
Das System SHALL zu Beginn einer Runde so viele Kategorien aus dem Katalog auswählen, wie eingestellt sind, aus dem eingestellten Paket oder allen Paketen, und jede als gespielt vermerken. Beim Paket „Klassiker“ SHALL Stadt, Land und Fluss immer dabei sein, solange sie auswählbar sind. Die Kategorien SHALL für alle Durchgänge der Runde gelten. Liefert der Katalog keine Kategorie, SHALL die Runde sofort ohne Punkte enden.

#### Scenario: Klassiker
- **GIVEN** ein Eintrag „Stadt, Land, Fluss“ mit 5 Kategorien aus „Klassiker“
- **WHEN** die Runde beginnt
- **THEN** sind Stadt, Land und Fluss unter den 5 Kategorien
- **AND** alle 5 sind im Katalog als gespielt vermerkt

#### Scenario: Katalog leer beim Start
- **GIVEN** ein Eintrag „Stadt, Land, Fluss“ steht in der Playlist, und keine Kategorie ist mehr auswählbar
- **WHEN** seine Runde beginnt
- **THEN** endet die Runde sofort ohne Punkte
- **AND** der Abend geht mit der Rundenpause oder dem Ergebnis weiter

### Requirement: Buchstaben der Runde
Das System SHALL je Durchgang einen Buchstaben zufällig ziehen, aus A bis Z ohne C, Q, X und Y, nur solche, für die jede Kategorie der Runde mindestens 3 Einträge in ihrer Wortliste hat, und keinen zweimal in derselben Runde. Gibt es weniger passende Buchstaben als Durchgänge, SHALL die Runde nur so viele Durchgänge spielen; gibt es keinen, SHALL sie sofort ohne Punkte enden.

#### Scenario: Buchstaben einer Runde
- **GIVEN** ein Eintrag mit 3 Durchgängen
- **WHEN** die Runde gespielt wird
- **THEN** hat jeder Durchgang einen anderen Buchstaben
- **AND** keiner davon ist C, Q, X oder Y

#### Scenario: Buchstabe mit zu wenig Einträgen
- **GIVEN** unter den Kategorien der Runde ist „Land“, und die Wortliste von „Land“ hat für W weniger als 3 Einträge
- **WHEN** die Buchstaben der Runde gezogen werden
- **THEN** ist W nicht darunter

#### Scenario: Weniger Buchstaben als Durchgänge
- **GIVEN** ein Eintrag mit 5 Durchgängen, und für die gezogenen Kategorien passen nur 2 Buchstaben
- **WHEN** die Runde gespielt wird
- **THEN** spielt sie 2 Durchgänge und endet danach

### Requirement: Gleichzeitig schreiben
Das System SHALL zu Beginn jedes Durchgangs allen Spielern, die an der Runde teilnehmen, gleichzeitig Buchstaben und Kategorien zeigen und ihnen erlauben, zu jeder Kategorie ein Feld auszufüllen, bis die eingestellte Zeit abläuft. Ein ausgefülltes Feld SHALL bis zum Ende des Schreibens überschrieben werden können.

#### Scenario: Felder ausfüllen
- **GIVEN** der Durchgang mit B läuft
- **WHEN** Anna zu Stadt „Berlin“, zu Land „Belgien“ und zu Fluss „Bode“ einträgt
- **THEN** sind ihre drei Felder ausgefüllt
- **AND** alle sehen, dass Anna 3 von 3 Feldern ausgefüllt hat

#### Scenario: Feld überschreiben
- **GIVEN** Anna hat zu Stadt „Bonn“ eingetragen, und die Zeit läuft noch
- **WHEN** sie zu Stadt „Berlin“ einträgt
- **THEN** steht in ihrem Feld Stadt „Berlin“

### Requirement: Eingabe eines Wortes
Das System SHALL ein Wort nur annehmen, wenn es höchstens 40 Zeichen hat und mit dem Buchstaben des Durchgangs beginnt. Dabei SHALL ein führender Artikel (der, die, das, ein, eine) übergangen werden, und Ä, Ö, Ü SHALL als A, O, U zählen. Andere Eingaben SHALL mit einer Meldung abgelehnt werden und nicht zählen.

#### Scenario: Falscher Anfangsbuchstabe
- **GIVEN** der Durchgang mit B läuft
- **WHEN** Anna zu Stadt „Paris“ einträgt
- **THEN** sieht sie an diesem Feld „Das Wort muss mit B beginnen.“
- **AND** ihr Feld Stadt bleibt, wie es war

#### Scenario: Artikel und Umlaut
- **GIVEN** der Durchgang mit E läuft, und unter den Kategorien ist Fluss
- **WHEN** Anna zu Fluss „Die Elbe“ einträgt
- **THEN** wird die Eingabe angenommen
- **AND** im Durchgang mit O wird „Österreich“ zu Land angenommen

#### Scenario: Zu lang
- **GIVEN** der Durchgang mit B läuft
- **WHEN** Anna zu Stadt ein Wort mit 41 Zeichen einträgt
- **THEN** sieht sie „Die Antwort ist zu lang.“

### Requirement: Stopp
Das System SHALL einem Spieler, der alle Felder des Durchgangs ausgefüllt hat, erlauben, „Stopp“ zu drücken, solange noch niemand im Durchgang Stopp gedrückt hat. Nach Stopp SHALL das Schreiben für alle nach 10 Sekunden enden oder früher, wenn die eingestellte Zeit früher abläuft. Ohne Stopp SHALL das Schreiben mit Ablauf der eingestellten Zeit enden.

#### Scenario: Stopp verkürzt die Zeit
- **GIVEN** der Durchgang mit B hat noch 50 Sekunden, und Carla hat alle Felder ausgefüllt
- **WHEN** Carla Stopp drückt
- **THEN** sehen alle „Stopp! Carla“ und eine Restzeit von 10 Sekunden
- **AND** nach 10 Sekunden endet das Schreiben

#### Scenario: Stopp mit leerem Feld
- **GIVEN** Anna hat das Feld Fluss noch leer
- **WHEN** sie Stopp drücken will
- **THEN** bietet ihr Handy Stopp nicht an, und ein trotzdem geschicktes Stopp wird mit „Fülle erst alle Felder aus.“ abgelehnt

#### Scenario: Zweites Stopp
- **GIVEN** Carla hat im Durchgang schon Stopp gedrückt
- **WHEN** Anna ebenfalls Stopp drückt
- **THEN** wird es mit „Es wurde schon Stopp gedrückt.“ abgelehnt
- **AND** die Restzeit bleibt, wie sie war

#### Scenario: Stopp kurz vor Ablauf
- **GIVEN** der Durchgang hat noch 4 Sekunden, und Carla hat alle Felder ausgefüllt
- **WHEN** Carla Stopp drückt
- **THEN** endet das Schreiben nach 4 Sekunden

### Requirement: Prüfen mit Wortlisten
Das System SHALL mit dem Ende des Schreibens jedes ausgefüllte Feld mit der Wortliste seiner Kategorie für den Buchstaben abgleichen, nach Normalisierung, mit gleichwertigen Formen und mit kleinen Tippfehlern (1 Zeichen ab 5 Zeichen Länge, 2 ab 10). Ein Feld, das zu genau einem Eintrag passt, SHALL als „steht in der Liste“ gelten und nicht angezweifelt werden können. Jedes andere Feld SHALL als „unbekannt“ gelten und gültig sein, solange es nicht per Abstimmung abgelehnt ist.

#### Scenario: Antwort aus der Liste
- **GIVEN** Anna hat zu Stadt „berlin“ geschrieben
- **WHEN** das Schreiben endet
- **THEN** steht ihr Feld als „steht in der Liste“ in der Tabelle

#### Scenario: Tippfehler
- **GIVEN** Ben hat zu Land „Brasilein“ geschrieben
- **WHEN** das Schreiben endet
- **THEN** steht sein Feld als „steht in der Liste“ und zählt als dieselbe Antwort wie „Brasilien“

#### Scenario: Unbekannte Antwort
- **GIVEN** Dirk hat zu Fluss „Bever“ geschrieben, und „Bever“ steht nicht in der Liste
- **WHEN** das Schreiben endet
- **THEN** steht sein Feld als „unbekannt“ in der Tabelle
- **AND** es zählt, solange es nicht abgelehnt wird

### Requirement: Anzweifeln
Das System SHALL während der Prüfzeit jedem teilnehmenden Spieler erlauben, ein fremdes Feld mit dem Stand „unbekannt“ anzuzweifeln. Damit SHALL eine Abstimmung beginnen, in der der Anzweifelnde „gilt nicht“ gestimmt hat. Felder, die in der Liste stehen, und eigene Felder SHALL nicht angezweifelt werden können.

#### Scenario: Feld aus der Liste
- **GIVEN** Annas Feld Stadt „Berlin“ steht in der Liste
- **WHEN** Ben es anzweifeln will
- **THEN** bietet sein Handy das nicht an, und ein trotzdem geschicktes Anzweifeln wird mit „Dieses Wort steht in der Wortliste.“ abgelehnt

#### Scenario: Unbekanntes Feld anzweifeln
- **GIVEN** Dirks Feld Fluss „Bever“ ist unbekannt
- **WHEN** Ben es anzweifelt
- **THEN** zeigen alle Geräte das Feld als angezweifelt mit 0 Stimmen „gilt“ und 1 Stimme „gilt nicht“

### Requirement: Abstimmen
Das System SHALL jeden teilnehmenden Spieler außer dem Schreiber eines angezweifelten Feldes mit genau einer Stimme „gilt“ oder „gilt nicht“ abstimmen lassen, die sich nicht ändern lässt. Die Abstimmung SHALL entschieden sein, sobald alle Stimmberechtigten gestimmt haben, spätestens mit dem Ende der Prüfzeit. Hat „gilt nicht“ mehr Stimmen als „gilt“, SHALL das Feld abgelehnt sein, sonst gilt es.

#### Scenario: Abgelehnt
- **GIVEN** Dirks Feld Fluss „Bever“ ist unbekannt
- **WHEN** Ben es anzweifelt und Anna „gilt nicht“, Carla „gilt“ stimmt
- **THEN** ist die Abstimmung mit 2 zu 1 entschieden, und Dirks Feld ist abgelehnt
- **AND** es bringt 0 Punkte

#### Scenario: Gleichstand gilt
- **GIVEN** Dirks Feld Fluss „Bever“ ist unbekannt
- **WHEN** Ben es anzweifelt und Carla „gilt“ stimmt, und die Prüfzeit abläuft, ohne dass Anna stimmt
- **THEN** steht es 1 zu 1, und Dirks Feld gilt

#### Scenario: Niemand hält dagegen
- **GIVEN** Ben hat Dirks Feld angezweifelt
- **WHEN** die Prüfzeit abläuft, ohne dass jemand anderes gestimmt hat
- **THEN** ist Dirks Feld mit 1 zu 0 abgelehnt

#### Scenario: Eigenes Feld
- **GIVEN** Dirks Feld Fluss „Bever“ wurde angezweifelt
- **WHEN** Dirk darüber abstimmen will
- **THEN** wird seine Stimme mit „Über deine eigene Antwort stimmst du nicht ab.“ abgelehnt

#### Scenario: Zweite Stimme
- **GIVEN** Anna hat über Dirks Feld „gilt nicht“ gestimmt
- **WHEN** sie „gilt“ stimmen will
- **THEN** wird die Stimme abgelehnt, und es bleibt bei „gilt nicht“

### Requirement: Ende der Prüfzeit
Das System SHALL die Prüfzeit mit Ablauf der eingestellten Sekunden beenden oder früher, sobald alle teilnehmenden Spieler „Fertig“ gemeldet haben und keine Abstimmung mehr offen ist. Danach SHALL es 8 Sekunden lang den Zwischenstand des Durchgangs zeigen und dann den nächsten Durchgang beginnen; nach dem letzten Durchgang SHALL die Runde enden.

#### Scenario: Alle fertig
- **GIVEN** die Prüfzeit hat noch 30 Sekunden, und keine Abstimmung ist offen
- **WHEN** Anna, Ben, Carla und Dirk „Fertig“ melden
- **THEN** endet die Prüfzeit sofort, und der Zwischenstand erscheint

#### Scenario: Offene Abstimmung hält auf
- **GIVEN** alle haben „Fertig“ gemeldet, aber über Dirks Feld läuft eine Abstimmung, in der Carla noch nicht gestimmt hat
- **WHEN** Carla „gilt“ stimmt
- **THEN** ist die Abstimmung entschieden, und die Prüfzeit endet sofort

#### Scenario: Weiter zum nächsten Durchgang
- **GIVEN** der Zwischenstand des ersten von 3 Durchgängen wird gezeigt
- **WHEN** 8 Sekunden vergangen sind
- **THEN** beginnt der zweite Durchgang mit einem neuen Buchstaben und denselben Kategorien

#### Scenario: Letzter Durchgang
- **GIVEN** der Zwischenstand des letzten Durchgangs wird gezeigt
- **WHEN** 8 Sekunden vergangen sind
- **THEN** endet die Runde, und der Abend geht mit der Rundenpause oder dem Ergebnis weiter

### Requirement: Wertung eines Durchgangs
Das System SHALL je Kategorie für jedes Feld Punkte vergeben: 20, wenn es das einzige gültige Feld der Kategorie ist; 10, wenn es gültig ist und kein anderer Spieler dieselbe Antwort hat; 5, wenn mindestens ein anderer Spieler dieselbe Antwort hat, auch aus dem eigenen Team; 0, wenn es leer oder abgelehnt ist. Die Punkte eines Spielers SHALL die Summe seiner Felder sein. Während der Prüfzeit SHALL die Tabelle den vorläufigen Stand zeigen, endgültig ist er mit dem Ende der Prüfzeit.

#### Scenario: Durchgang mit B
- **GIVEN** zu Stadt haben Anna „Berlin“, Ben „Berlin“ und Carla „Bonn“ geschrieben, Dirk nichts; zu Land Anna „Belgien“, Ben „Brasilien“, Carla „Belgien“ und Dirk „Bulgarien“; zu Fluss nur Carla „Bode“
- **WHEN** die Prüfzeit ohne Abstimmung endet
- **THEN** hat Anna 10, Ben 15, Carla 35 und Dirk 10 Punkte
- **AND** Team Rot bekommt 13 und Team Blau 23 Punkte für den Durchgang

#### Scenario: Gleiche Antwort in anderer Schreibweise
- **GIVEN** zu Stadt haben Anna „Frankfurt am Main“ und Carla „frankfurt“ geschrieben, im Durchgang mit F
- **WHEN** der Durchgang gewertet wird
- **THEN** zählen beide als dieselbe Antwort und bekommen je 5 Punkte

#### Scenario: Abgelehnt zählt nicht als Antwort
- **GIVEN** zu Fluss haben nur Carla „Bode“ und Dirk „Bever“ geschrieben, und Dirks Feld wurde abgelehnt
- **WHEN** der Durchgang gewertet wird
- **THEN** bekommt Carla 20 Punkte für Fluss und Dirk 0

### Requirement: Punkte je Team im Durchgang
Das System SHALL jedem Team im Durchgang den Durchschnitt der Punkte seiner teilnehmenden Spieler geben, kaufmännisch auf ganze Punkte gerundet. Ein Spieler ohne Eingabe SHALL mit 0 mitzählen; ein Team ohne teilnehmende Spieler SHALL 0 bekommen.

#### Scenario: Ungleich große Teams
- **GIVEN** Team Rot hat 1 Spieler mit 30 Punkten, Team Blau 3 Spieler mit 30, 20 und 10 Punkten im Durchgang
- **WHEN** der Durchgang gewertet wird
- **THEN** bekommt Team Rot 30 und Team Blau 20 Punkte für den Durchgang

### Requirement: Auflösungstabelle
Das System SHALL mit dem Ende des Schreibens allen Teilnehmern gleichzeitig eine Tabelle zeigen: je Kategorie die Felder aller teilnehmenden Spieler mit Namen, Team, Antwort, Prüfstand und Punkten, gleiche Antworten erkennbar, dazu bis zu 3 wahrscheinliche Antworten der Liste, die niemand geschrieben hat. Prüfstände sind „steht in der Liste“, „unbekannt“, „angezweifelt“ mit Stimmen, „gilt“ und „abgelehnt“. Nach der Prüfzeit SHALL der Zwischenstand die Punkte je Spieler und Team zeigen.

#### Scenario: Was die Tabelle zeigt
- **GIVEN** der Durchgang mit B aus der Wertung ist vorbei, und die Prüfzeit beginnt
- **WHEN** die Teilnehmer auf ihr Gerät oder den Hauptbildschirm schauen
- **THEN** sehen sie in der Zeile Stadt „Berlin“ bei Anna und Ben als gleiche Antwort mit je 5 Punkten und „Bonn“ bei Carla mit 10
- **AND** unter Stadt stehen bis zu 3 wahrscheinliche Antworten wie „Bremen“ oder „Bochum“, die niemand geschrieben hat

### Requirement: Antworten und Wortlisten bleiben verdeckt
Das System MUST die Felder eines Spielers vor dem Ende des Schreibens keinem anderen Teilnehmer, auch nicht dem Raum-Admin, seinem eigenen Team oder einer Zuschaueransicht übermitteln. Einträge der Wortlisten MUST vor dem Ende des Schreibens kein Gerät erreichen, der Buchstabe eines Durchgangs erst mit dessen Beginn. Vor dem Ende des Schreibens SHALL für alle sichtbar sein, wie viele Felder jeder Spieler ausgefüllt hat.

#### Scenario: Daten der Mitspieler
- **GIVEN** im Durchgang mit B hat Anna zu Stadt „Berlin“ eingetragen, und die Zeit läuft noch
- **WHEN** Ben, Carla, der Raum-Admin oder eine Zuschaueransicht die Daten untersuchen, die ihr Gerät empfängt
- **THEN** finden sie darin weder „Berlin“ noch einen Eintrag einer Wortliste noch den Buchstaben des nächsten Durchgangs
- **BUT** sie sehen, dass Anna 1 von 3 Feldern ausgefüllt hat

#### Scenario: Eigene Felder
- **GIVEN** Anna hat zu Stadt „Berlin“ eingetragen, und die Zeit läuft noch
- **WHEN** Anna ihr Handy neu lädt
- **THEN** steht in ihrem Feld Stadt weiter „Berlin“

### Requirement: Stimmen bleiben geheim
Das System MUST zu jeder Abstimmung nur die Zahl der Stimmen je Seite übermitteln. Wer wie gestimmt hat, MUST kein anderes Gerät als das des Abstimmenden erreichen.

#### Scenario: Geheime Stimme
- **GIVEN** Anna hat über Dirks Feld „gilt nicht“ gestimmt
- **WHEN** Ben, Carla, Dirk oder eine Zuschaueransicht die empfangenen Daten untersuchen
- **THEN** sehen sie eine Stimme „gilt nicht“
- **BUT** nicht, dass sie von Anna kommt

### Requirement: Sichten in beiden Spielmodi
Das System SHALL die Runde ohne gemeinsamen Bildschirm spielbar machen: Jedes Handy SHALL Buchstaben, Durchgang, Kategorien mit den eigenen Feldern, den Stopp-Knopf, wer wie viele Felder ausgefüllt hat, die Auflösungstabelle mit Anzweifeln und Abstimmen und den Zwischenstand zeigen. Eine Zuschaueransicht SHALL dasselbe Spielgeschehen groß und ohne Eingabe zeigen: beim Schreiben Buchstaben, Kategorien und den Fortschritt jedes Spielers, nach dem Schreiben die Tabelle als Mittelpunkt.

#### Scenario: Handy beim Schreiben
- **GIVEN** der zweite von 3 Durchgängen mit dem Buchstaben M läuft
- **WHEN** Anna auf ihr Handy schaut
- **THEN** sieht sie „M“, „Durchgang 2 von 3“, ein Feld je Kategorie mit ihren gespeicherten Eingaben, den Stopp-Knopf und den Fortschritt der anderen

#### Scenario: Online ohne Hauptbildschirm
- **GIVEN** vier Spieler spielen jeder an seinem eigenen Gerät, und keine Zuschaueransicht ist geöffnet
- **WHEN** das Schreiben endet
- **THEN** zeigt jedes Gerät die Tabelle mit allen Feldern, Prüfständen und Punkten
- **AND** bei unbekannten fremden Feldern „Anzweifeln“, bei angezweifelten Daumen hoch und runter

#### Scenario: Hauptbildschirm am Tisch
- **GIVEN** eine Zuschaueransicht ist auf einem Bildschirm mit 1920 × 1080 Bildpunkten geöffnet, und 10 Spieler spielen mit 6 Kategorien
- **WHEN** ein Durchgang geschrieben und danach geprüft wird
- **THEN** zeigt sie ohne Scrollen erst Buchstaben, Kategorien und den Fortschritt, dann die Tabelle mit allen Feldern
- **BUT** keine Eingabe und vor dem Ende des Schreibens keine Antwort

### Requirement: Punkte der Runde
Das System SHALL je Team die Punkte aller Durchgänge der Runde zusammenzählen und am Ende der Runde als Punkte der Runde an den Abend geben, wo sie mit dem Multiplikator des Eintrags gutgeschrieben werden. Während der Runde SHALL die Sicht der Runde die bisherigen Punkte beider Teams in dieser Runde zeigen.

#### Scenario: Summe der Durchgänge
- **GIVEN** eine Runde mit 2 Durchgängen und Multiplikator 2, beide Teams stehen bei 0 Punkten
- **WHEN** Team Rot 13 und 20 Punkte, Team Blau 23 und 15 Punkte in den Durchgängen bekommt
- **THEN** stehen nach der Runde Team Rot bei 66 und Team Blau bei 76 Punkten

#### Scenario: Punktestand erst am Ende der Runde
- **GIVEN** eine Runde mit 3 Durchgängen läuft, und der erste Durchgang ist gewertet
- **WHEN** der zweite Durchgang beginnt
- **THEN** zeigt der Punktestand des Abends noch den Stand vor der Runde
- **AND** die Sicht der Runde zeigt die Punkte des ersten Durchgangs

### Requirement: Stadt, Land, Fluss im Ablauf des Abends
Das System SHALL die Runde den Regeln des Abends unterwerfen: Im angehaltenen Spiel SHALL niemand schreiben, Stopp drücken, anzweifeln oder abstimmen, und keine Zeit läuft weiter. Wer während der Runde dazukommt, SHALL ab der nächsten Runde mitspielen. Wird ein Spieler entfernt, SHALL er nicht mehr zählen: weder seine Felder noch seine Stimmen noch sein „Fertig“, auch nicht im Durchschnitt seines Teams, und Abstimmungen über seine Felder SHALL enden.

#### Scenario: Anhalten beim Schreiben
- **GIVEN** der Durchgang hat noch 40 Sekunden Schreibzeit
- **WHEN** der Raum-Admin das Spiel anhält, Anna ein Feld abschickt und der Raum-Admin später fortsetzt
- **THEN** wird Annas Feld während der Pause nicht angenommen
- **AND** nach dem Fortsetzen bleiben 40 Sekunden

#### Scenario: Entfernt beim Prüfen
- **GIVEN** in der Prüfzeit läuft eine Abstimmung über Dirks Feld Fluss, zu Stadt haben Carla und Dirk „Bonn“ geschrieben, Anna und Ben „Berlin“
- **WHEN** der Raum-Admin Dirk entfernt
- **THEN** verschwinden Dirks Felder aus der Wertung, und die Abstimmung über sein Feld endet
- **AND** Carlas „Bonn“ bringt nun 10 statt 5 Punkte, und Team Blau bekommt Carlas Punkte als Durchschnitt

#### Scenario: Letzter fehlender „Fertig“ wird entfernt
- **GIVEN** in der Prüfzeit haben alle außer Dirk „Fertig“ gemeldet, und keine Abstimmung ist offen
- **WHEN** der Raum-Admin Dirk entfernt
- **THEN** endet die Prüfzeit sofort

#### Scenario: Später Beitritt
- **GIVEN** eine Runde „Stadt, Land, Fluss“ läuft
- **WHEN** Fritz Team Rot beitritt
- **THEN** darf Fritz in dieser Runde nichts eintragen und zählt nicht im Durchschnitt von Team Rot
- **BUT** in der nächsten Runde spielt er mit

### Requirement: Laufende Runde übersteht einen Neustart
Das System SHALL eine laufende Runde nach einem Neustart des Servers mit demselben Durchgang, denselben Feldern, Abstimmungen und Stimmen, derselben Restzeit und denselben bisherigen Punkten der Runde fortsetzen, sobald der Raum-Admin den angehaltenen Abend fortsetzt.

#### Scenario: Neustart beim Schreiben
- **GIVEN** im zweiten Durchgang haben Anna und Carla Felder ausgefüllt, und es bleiben 30 Sekunden
- **WHEN** der Server neu startet und der Raum-Admin den Abend fortsetzt
- **THEN** läuft der zweite Durchgang mit demselben Buchstaben und 30 Sekunden weiter
- **AND** Anna und Carla sehen ihre Felder wie vorher
