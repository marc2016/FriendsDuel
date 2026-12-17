# Spec Delta

## Purpose

Tabu ist ein Rundentyp, in dem ein Spieler seinem Team Begriffe erklärt, ohne den Begriff selbst und fünf verbotene Wörter zu nennen, während das andere Team über die Regeln wacht. Er legt Einstellungen, die Folge der Züge, den Ablauf eines Zugs in gesprochener und getippter Form, die Punkte, die Sichten in beiden Spielmodi und das Verbergen der Karten fest.

Begriffe in dieser Spec: Eine **Karte** besteht aus einem **Begriff**, seinen **Varianten** (Formen und gleichbedeutende Wörter, die als richtig gelten, etwa „Strände“ zu „Strand“) und fünf **verbotenen Wörtern**, jedes mit seinen **Wortformen**. Ein **Zug** ist die Zeit, in der ein Team rät; der **Erklärer** ist der Spieler dieses Teams, der erklärt, das **ratende Team** sind seine Mitspieler, die **Wächter** sind die Spieler des anderen Teams. Die **laufende Karte** ist die Karte, die der Erklärer gerade erklärt; eine Karte ist **erledigt**, sobald sie erraten, übersprungen oder durch einen Verstoß beendet ist. Ein **Verstoß** ist ein Regelbruch des Erklärers, den ein Wächter mit dem Buzzer meldet. Als Beispiel dient die Karte „Strand“ mit der Variante „Strände“ und den verbotenen Wörtern „Sand“, „Meer“, „Sonne“, „Urlaub“ und „baden“. Team Rot sind Anna und Ben, Team Blau Carla und Dirk.

## ADDED Requirements

### Requirement: Tabu in der Auswahl
Das System SHALL den Rundentyp „Tabu“ in der Auswahl der Rundentypen anbieten, solange der Katalog der Tabu-Karten mindestens eine auswählbare Karte hat. Ein neuer Eintrag SHALL mit den Standardeinstellungen beginnen.

#### Scenario: Tabu aufnehmen
- **GIVEN** ein Raum ist in der Lobby, und der Katalog hat auswählbare Tabu-Karten
- **WHEN** der Raum-Admin „Tabu“ zur Playlist hinzufügt
- **THEN** steht am Ende der Playlist ein Eintrag „Tabu“ mit 2 Zügen je Team, 60 Sekunden je Zug, 5 Punkten je Begriff, gesprochenem Erklären und Karten aus allen Paketen

#### Scenario: Leerer Katalog
- **GIVEN** keine Tabu-Karte des Katalogs ist auswählbar
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** wird „Tabu“ nicht angeboten
- **BUT** ein Eintrag „Tabu“, der schon in der Playlist steht, bleibt

### Requirement: Einstellungen von Tabu
Das System SHALL je Playlist-Eintrag von Tabu diese Einstellungen führen, Standard in Klammern: Züge je Team (2, erlaubt 1 bis 5), Sekunden je Zug (60, erlaubt 30 bis 180), Punkte je Begriff (5, erlaubt 1 bis 50), Art des Erklärens (gesprochen; gesprochen oder getippt) und Paket (alle Pakete oder ein Paket des Katalogs). Ein Verstoß SHALL so viele Punkte kosten, wie ein Begriff bringt. Ungültige Werte SHALL mit einer Meldung abgelehnt werden, die den Grund nennt.

#### Scenario: Einstellungen ändern
- **GIVEN** die Playlist enthält einen Eintrag „Tabu“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 3 Züge je Team, 90 Sekunden, 10 Punkte, getipptes Erklären und das Paket „Natur, Tiere & Wissen“ einstellt
- **THEN** zeigen alle Teilnehmer diese Einstellungen in der Kurzbeschreibung des Eintrags
- **AND** die Runde dieses Eintrags wird genau so gespielt

#### Scenario: Ungültige Werte
- **GIVEN** ein Eintrag „Tabu“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 0 oder 6 Züge je Team, 29 oder 181 Sekunden oder 0 oder 51 Punkte einstellen will
- **THEN** wird die Eingabe mit einer Meldung abgelehnt, die den Grund nennt
- **AND** der Eintrag behält seine bisherigen Einstellungen

#### Scenario: Unbekanntes Paket
- **GIVEN** ein Eintrag „Tabu“
- **WHEN** ein Paket eingestellt werden soll, das es im Katalog nicht gibt
- **THEN** wird die Eingabe abgelehnt

#### Scenario: Paket ohne auswählbare Karte
- **GIVEN** ein Eintrag „Tabu“ mit dem Paket „Für Profis: Abstraktes & Redewendungen“, und alle Karten dieses Pakets sind inzwischen abgeschaltet
- **WHEN** der Raum-Admin die Sekunden des Eintrags ändert oder die Runde beginnt
- **THEN** wird die Änderung angenommen
- **AND** die Runde spielt mit Karten aus den übrigen Paketen

#### Scenario: Pakete zur Auswahl
- **GIVEN** der Katalog nennt 4 Pakete mit auswählbaren Karten
- **WHEN** der Raum-Admin die Einstellungen eines Eintrags „Tabu“ öffnet
- **THEN** kann er „Alle Pakete“ oder eines dieser 4 Pakete mit seinem Anzeigenamen wählen
- **AND** er kann zwischen „Gesprochen (am Tisch oder im Anruf)“ und „Getippt (online ohne Anruf)“ wählen

### Requirement: Stapel der Runde aus dem Katalog
Das System SHALL zu Beginn einer Runde Tabu einen Stapel Karten aus dem Katalog ziehen, aus dem eingestellten Paket oder allen Paketen: je Zug eine Karte für jede angefangenen 5 Sekunden der Zugzeit, bei Standardeinstellungen also 4 Züge mit je 12, zusammen 48 Karten. Jede gezogene Karte SHALL im Katalog als gezogen vermerkt werden. Liefert der Katalog beim Start keine Karte, SHALL die Runde sofort ohne Punkte enden.

#### Scenario: Stapel aus einem Paket
- **GIVEN** ein Eintrag „Tabu“ mit 1 Zug je Team, 60 Sekunden und dem Paket „Alltag & Zuhause“
- **WHEN** diese Runde beginnt
- **THEN** liegen 24 Karten aus „Alltag & Zuhause“ im Stapel der Runde
- **AND** alle 24 sind im Katalog als gezogen vermerkt

#### Scenario: Keine Wiederholung im selben Abend
- **GIVEN** eine Playlist mit zwei Einträgen „Tabu“ und ein Katalog mit genug auswählbaren Karten
- **WHEN** beide Runden gespielt werden
- **THEN** kommt keine Karte der ersten Runde in der zweiten vor

#### Scenario: Katalog leer beim Start
- **GIVEN** ein Eintrag „Tabu“ steht in der Playlist, und keine Tabu-Karte ist mehr auswählbar
- **WHEN** seine Runde beginnt
- **THEN** endet die Runde sofort ohne Punkte
- **AND** der Abend geht mit der Rundenpause oder dem Ergebnis weiter

### Requirement: Karten des Stapels nacheinander
Das System SHALL in den Zügen die Karten des Stapels nacheinander verwenden, keine Karte zweimal. Ist der Stapel leer, SHALL der laufende Zug sofort enden und kein weiterer beginnen.

#### Scenario: Stapel geht im Zug aus
- **GIVEN** der Stapel der Runde hat nur noch eine Karte, und Team Rot ist mitten in seinem Zug
- **WHEN** Anna die letzte Karte mit „Richtig“ erledigt
- **THEN** endet der Zug von Team Rot sofort
- **AND** die Runde endet danach ohne weitere Züge, mit den bis dahin erzielten Punkten

### Requirement: Abwechselnde Züge
Das System SHALL die Züge der Teams abwechselnd spielen; welches Team beginnt, SHALL zu Beginn der Runde per Zufall bestimmt werden. Jedes Team SHALL die eingestellte Zahl an Zügen bekommen.

#### Scenario: Abwechselnde Züge
- **GIVEN** eine Runde mit 2 Zügen je Team, und Team Rot beginnt
- **WHEN** die Runde gespielt wird
- **THEN** sind die Züge in dieser Reihenfolge: Team Rot, Team Blau, Team Rot, Team Blau

### Requirement: Erklärer reihum
Das System SHALL innerhalb eines Teams den Erklärer von Zug zu Zug reihum wechseln, in der Reihenfolge, die die Plattform für die Runde vorgibt, beginnend mit dem Spieler, der in dieser Runde an der Reihe ist.

#### Scenario: Erklärer wechselt
- **GIVEN** in dieser Runde ist in Team Rot Anna an der Reihe, danach Ben
- **WHEN** Team Rot seinen ersten und seinen zweiten Zug spielt
- **THEN** erklärt im ersten Zug Anna und im zweiten Ben

#### Scenario: Mehr Züge als Spieler
- **GIVEN** Team Blau hat 2 Spieler, und die Runde hat 3 Züge je Team
- **WHEN** Team Blau seinen dritten Zug spielt
- **THEN** erklärt wieder der Spieler aus dem ersten Zug von Team Blau

### Requirement: Teams mit zu wenigen Spielern
Das System SHALL einen Zug entfallen lassen, wenn sein Team zu Beginn des Zugs weniger als 2 Spieler in der Runde hat. Kann kein Team mehr spielen, SHALL die Runde enden.

#### Scenario: Team mit nur einem Spieler
- **GIVEN** Team Blau hat zu Beginn der Runde nur Carla, Team Rot hat Anna und Ben
- **WHEN** die Runde gespielt wird
- **THEN** spielt nur Team Rot seine Züge
- **AND** Team Blau bekommt in dieser Runde keine Punkte, und Carla ist in jedem Zug Wächterin

#### Scenario: Kein Team kann spielen
- **GIVEN** beide Teams haben zu Beginn der Runde nur je einen Spieler
- **WHEN** die Runde beginnt
- **THEN** endet sie sofort ohne Punkte

### Requirement: Bereit vor jedem Zug
Das System SHALL vor jedem Zug allen zeigen, welcher Spieler für welches Team erklärt, und, außer vor dem ersten Zug, das Ergebnis des vorigen Zugs. Der Zug SHALL beginnen, sobald der Erklärer „Los“ drückt, spätestens aber nach 20 Sekunden. Nach dem letzten Zug SHALL das Ergebnis dieses Zugs 8 Sekunden lang zu sehen sein, bevor die Runde endet.

#### Scenario: Erklärer startet den Zug
- **GIVEN** vor dem ersten Zug der Runde, Anna erklärt für Team Rot
- **WHEN** Anna „Los“ drückt
- **THEN** beginnt der Zug mit der eingestellten Zeit, und Anna sieht die erste Karte

#### Scenario: Zug beginnt von selbst
- **GIVEN** vor einem Zug, Anna erklärt für Team Rot
- **WHEN** 20 Sekunden vergehen, ohne dass Anna „Los“ drückt
- **THEN** beginnt der Zug von selbst

#### Scenario: Ergebnis des letzten Zugs
- **GIVEN** der letzte Zug der Runde endet, Team Blau hat darin 2 Begriffe erraten und 1 übersprungen
- **WHEN** alle auf ihre Geräte schauen
- **THEN** sehen sie 8 Sekunden lang das Ergebnis dieses Zugs mit den drei Karten
- **AND** danach endet die Runde, und der Abend geht mit der Rundenpause oder dem Ergebnis weiter

#### Scenario: Nur der Erklärer startet
- **GIVEN** vor einem Zug, Anna erklärt für Team Rot
- **WHEN** Ben oder Carla den Zug starten wollen
- **THEN** wird ihnen kein „Los“ angeboten, und eine trotzdem geschickte Aktion wird abgelehnt

### Requirement: Richtig und Weiter
Das System SHALL während eines Zugs dem Erklärer und den Wächtern die laufende Karte zeigen und nur dem Erklärer die Knöpfe „Richtig“ und „Weiter“ anbieten. „Richtig“ SHALL die Karte als erraten werten und dem Team die Punkte je Begriff gutschreiben, „Weiter“ SHALL sie ohne Punkte überspringen; danach SHALL sofort die nächste Karte laufen. Eine übersprungene Karte SHALL in dieser Runde nicht wiederkommen.

#### Scenario: Begriff erraten
- **GIVEN** Anna erklärt die Karte „Strand“, und Ben ruft „Strand“
- **WHEN** Anna „Richtig“ drückt
- **THEN** bekommt Team Rot 5 Punkte in diesem Zug
- **AND** Anna und die Wächter sehen die nächste Karte, und alle sehen „Strand“ unter den erratenen Karten des Zugs

#### Scenario: Begriff überspringen
- **GIVEN** Anna erklärt die Karte „Strand“
- **WHEN** Anna „Weiter“ drückt
- **THEN** ändern sich die Punkte nicht
- **AND** die nächste Karte läuft, und alle sehen „Strand“ unter den übersprungenen Karten des Zugs

#### Scenario: Knöpfe nur für den Erklärer
- **GIVEN** Anna erklärt für Team Rot
- **WHEN** Ben, Carla oder Dirk „Richtig“ oder „Weiter“ schicken wollen
- **THEN** wird es ihnen nicht angeboten, und eine trotzdem geschickte Aktion wird abgelehnt

### Requirement: Ende der Zugzeit
Das System SHALL einen Zug mit Ablauf seiner Zeit beenden. Die Karte, die dann läuft, SHALL ohne Punkte und ohne Abzug als „Zeit abgelaufen“ erledigt sein.

#### Scenario: Zeit läuft ab
- **GIVEN** Team Rot hat in seinem Zug 3 Begriffe erraten, und Anna erklärt die Karte „Strand“
- **WHEN** die Zeit des Zugs abläuft
- **THEN** endet der Zug mit 15 Punkten für Team Rot
- **AND** „Strand“ zählt weder als erraten noch als Verstoß und erscheint im Ergebnis des Zugs als „Zeit abgelaufen“

### Requirement: Verstoß per Buzzer
Das System SHALL den Wächtern während eines Zugs einen Buzzer anbieten. Drückt ein Wächter ihn, SHALL das als Verstoß gegen die laufende Karte zählen: Das Team am Zug SHALL die Punkte je Begriff verlieren, die Karte SHALL erledigt sein, und die nächste Karte SHALL laufen. Nach jedem Wechsel der Karte SHALL der Buzzer 2 Sekunden lang gesperrt sein, damit ein zu spätes Drücken nicht die neue Karte trifft. Der Erklärer und sein Team SHALL keinen Buzzer haben.

#### Scenario: Wächter buzzert
- **GIVEN** Anna erklärt die Karte „Strand“ und sagt „Da liegt man im Sand“
- **WHEN** Carla den Buzzer drückt
- **THEN** verliert Team Rot 5 Punkte in diesem Zug
- **AND** alle sehen „Verstoß, gemeldet von Carla“ und „Strand“ unter den Verstößen des Zugs, und die nächste Karte läuft

#### Scenario: Zwei Wächter buzzern gleichzeitig
- **GIVEN** Anna erklärt die Karte „Strand“
- **WHEN** Carla und Dirk kurz nacheinander innerhalb von 2 Sekunden buzzern
- **THEN** zählt nur ein Verstoß, und Team Rot verliert 5 Punkte

#### Scenario: Kein Buzzer für das ratende Team
- **GIVEN** Anna erklärt für Team Rot
- **WHEN** Ben buzzern will
- **THEN** hat Ben keinen Buzzer, und ein trotzdem geschicktes Buzzern wird abgelehnt

### Requirement: Getippte Hinweise und Tipps
Das System SHALL in Einträgen mit getipptem Erklären dem Erklärer während des Zugs ein Feld für Hinweise anbieten und dem ratenden Team das Antwortfeld für Tipps. Ein angenommener Hinweis SHALL sofort allen erscheinen. Ein Tipp, der den Begriff trifft, SHALL die Karte als erraten werten wie „Richtig“; ein anderer Tipp SHALL allen als daneben erscheinen und nichts kosten. Mit jeder neuen Karte SHALL die Liste der Hinweise und Tipps leer beginnen.

#### Scenario: Hinweis und richtiger Tipp
- **GIVEN** ein Eintrag mit getipptem Erklären, Anna erklärt die Karte „Strand“
- **WHEN** Anna „Da liegt man im Liegestuhl am Wasser“ schickt und Ben „strände“ tippt
- **THEN** sehen alle Annas Hinweis
- **AND** Bens Tipp gilt als richtig, Team Rot bekommt 5 Punkte, und die nächste Karte läuft

#### Scenario: Falscher Tipp
- **GIVEN** ein Eintrag mit getipptem Erklären, Anna erklärt die Karte „Strand“
- **WHEN** Ben „Küste“ tippt
- **THEN** sehen alle „Küste“ als daneben unter Annas Hinweisen
- **AND** Ben darf weiter tippen, und die Punkte ändern sich nicht

### Requirement: Knöpfe und Buzzer in getippter Form
Das System SHALL „Richtig“, „Weiter“ und den Buzzer der Wächter auch in getippter Form anbieten. In gesprochener Form SHALL es weder ein Feld für Hinweise noch ein Antwortfeld geben.

#### Scenario: Erklärer erkennt einen Tipp an
- **GIVEN** ein Eintrag mit getipptem Erklären, Anna erklärt die Karte „Strand“, und Ben hat „Sandstrand“ getippt, was nicht als richtig erkannt wurde
- **WHEN** Anna „Richtig“ drückt
- **THEN** gilt die Karte als erraten, und Team Rot bekommt 5 Punkte

#### Scenario: Gesprochen ohne Felder
- **GIVEN** ein Eintrag mit gesprochenem Erklären
- **WHEN** ein Zug läuft
- **THEN** hat der Erklärer kein Feld für Hinweise, und das ratende Team hat kein Antwortfeld

### Requirement: Verbotene Wörter in Hinweisen
Das System SHALL einen getippten Hinweis ablehnen, wenn eines seiner Wörter den Begriff, eine seiner Varianten, ein verbotenes Wort oder eine Wortform davon enthält. Groß- und Kleinschreibung SHALL nicht zählen, Umlaute und „ß“ SHALL ihren Umschreibungen („ae“, „ss“) gleichstehen, und ein Wort SHALL auch verboten sein, wenn es mit einem solchen Wort oder einer Form von mindestens 4 Buchstaben beginnt oder endet, wie in Zusammensetzungen.

#### Scenario: Verbotenes Wort in Zusammensetzungen
- **GIVEN** ein Eintrag mit getipptem Erklären, Anna erklärt die Karte „Strand“
- **WHEN** Anna „Kinder bauen dort Sandburgen“, „Meeresrauschen“, „Sonnenschirm“ oder „Sommerurlaub“ schicken will
- **THEN** wird jeder dieser Hinweise mit dem verbotenen Wort abgelehnt, um das es geht
- **AND** niemand sonst sieht den Hinweis, und die Punkte ändern sich nicht

#### Scenario: Begriff selbst
- **GIVEN** ein Eintrag mit getipptem Erklären, Anna erklärt die Karte „Strand“
- **WHEN** Anna „Ostseestrände“ oder „STRAND“ schicken will
- **THEN** wird der Hinweis mit „Dein Hinweis enthält den Begriff.“ abgelehnt

#### Scenario: Umlaute umschrieben
- **GIVEN** ein Eintrag mit getipptem Erklären, Anna erklärt die Karte „Zahnbürste“ mit dem verbotenen Wort „Zahn“ und der Form „Zähne“
- **WHEN** Anna „Damit putzt man Zaehne“ schicken will
- **THEN** wird der Hinweis abgelehnt

### Requirement: Abgelehnte Hinweise
Das System SHALL bei einem abgelehnten Hinweis den Grund nennen, etwa „Dein Hinweis enthält das verbotene Wort „Sand“.“, „Dein Hinweis enthält den Begriff.“ oder bei mehr als 100 Zeichen „Der Hinweis ist zu lang.“. Ein abgelehnter Hinweis SHALL nichts kosten und niemandem gezeigt werden.

#### Scenario: Erlaubter Hinweis
- **GIVEN** ein Eintrag mit getipptem Erklären, Anna erklärt die Karte „Strand“
- **WHEN** Anna „Da liegt man im Liegestuhl am Wasser“ schickt
- **THEN** wird der Hinweis angenommen und erscheint allen

#### Scenario: Zu langer Hinweis
- **GIVEN** ein Eintrag mit getipptem Erklären, Anna erklärt eine Karte
- **WHEN** Anna einen Hinweis mit 101 Zeichen schicken will
- **THEN** wird er mit „Der Hinweis ist zu lang.“ abgelehnt

### Requirement: Erkennen richtiger Tipps
Das System SHALL einen getippten Tipp als richtig erkennen, wenn er nach Angleichen dem Begriff oder einer seiner Varianten entspricht. Angleichen heißt: Groß- und Kleinschreibung, Leerzeichen, Satzzeichen, ein führender Artikel und Akzente zählen nicht, Umlaute und „ß“ stehen ihren Umschreibungen gleich, und bei Begriffen ab 6 Buchstaben ist ein Tippfehler erlaubt, ab 10 Buchstaben zwei. Ein Tipp SHALL höchstens 60 Zeichen haben.

#### Scenario: Gleichwertige Schreibweisen
- **GIVEN** ein Eintrag mit getipptem Erklären, Anna erklärt die Karte „Strand“
- **WHEN** Ben „der Strand“, „STRAND!“ oder „Strände“ tippt
- **THEN** gilt jeder dieser Tipps als richtig

#### Scenario: Tippfehler
- **GIVEN** ein Eintrag mit getipptem Erklären, die laufende Karte ist „Zahnbürste“
- **WHEN** Ben „Zahnbürtse“ tippt
- **THEN** gilt der Tipp als richtig

#### Scenario: Kurzer Begriff ohne Tippfehler
- **GIVEN** ein Eintrag mit getipptem Erklären, die laufende Karte ist „Meer“
- **WHEN** Ben „Mehr“ tippt
- **THEN** gilt der Tipp als daneben

### Requirement: Punkte der Runde
Das System SHALL je Team die Punkte aller seiner Züge der Runde zusammenzählen: Punkte je Begriff für jede erratene Karte, abzüglich derselben Punkte für jeden Verstoß. Am Ende der Runde SHALL eine Summe unter 0 als 0 zählen, und die Summen SHALL als Punkte der Runde an den Abend gehen, wo sie mit dem Multiplikator des Eintrags gutgeschrieben werden.

#### Scenario: Summe der Züge
- **GIVEN** eine Runde mit 2 Zügen je Team, 5 Punkten je Begriff und Multiplikator 2, beide Teams stehen bei 0 Punkten
- **WHEN** Team Rot im ersten Zug 3 Begriffe errät und 1 Verstoß hat und im zweiten 2 Begriffe errät, und Team Blau im ersten Zug 1 Begriff errät und 2 Verstöße hat und im zweiten nichts errät
- **THEN** stehen nach der Runde Team Rot bei 40 und Team Blau bei 0 Punkten

### Requirement: Zwischenstand der Runde
Das System SHALL während der Runde in der Sicht der Runde die Punkte des laufenden Zugs und die bisherigen Punkte beider Teams in dieser Runde zeigen, auch unter 0. Der Punktestand des Abends SHALL sich erst am Ende der Runde ändern.

#### Scenario: Punktestand erst am Ende der Runde
- **GIVEN** eine Runde läuft, und Team Rot hat im ersten Zug 10 Punkte geholt
- **WHEN** der Zug von Team Blau beginnt
- **THEN** zeigt der Punktestand des Abends noch den Stand vor der Runde
- **AND** die Sicht der Runde zeigt Team Rot mit 10 Punkten in dieser Runde

#### Scenario: Zwischenstand unter 0
- **GIVEN** Team Blau hat im ersten Zug 2 Verstöße und nichts erraten
- **WHEN** alle auf die Sicht der Runde schauen
- **THEN** steht Team Blau dort bei −10 Punkten in dieser Runde

### Requirement: Karten bleiben verdeckt
Das System MUST die laufende Karte mit Begriff, Varianten und verbotenen Wörtern nur dem Erklärer und den Wächtern übermitteln, nie dem ratenden Team, auch nicht dem Raum-Admin, wenn er zum ratenden Team gehört, und nie einer Zuschaueransicht. Karten, die im Stapel noch warten, MUST kein Gerät erreichen. Eine erledigte Karte SHALL mit ihrem Begriff allen sichtbar sein.

#### Scenario: Daten des ratenden Teams
- **GIVEN** Anna erklärt für Team Rot die Karte „Strand“
- **WHEN** Ben oder eine Zuschaueransicht die Daten untersuchen, die ihr Gerät empfängt
- **THEN** finden sie darin weder „Strand“ noch „Strände“ noch eines der verbotenen Wörter noch eine spätere Karte
- **BUT** sie sehen, dass Anna erklärt, die Restzeit und die erledigten Karten des Zugs

#### Scenario: Wächter sehen die Karte
- **GIVEN** Anna erklärt für Team Rot die Karte „Strand“
- **WHEN** Carla auf ihr Handy schaut
- **THEN** sieht sie „Strand“ mit den fünf verbotenen Wörtern und den Buzzer
- **BUT** keine spätere Karte

#### Scenario: Raum-Admin im ratenden Team
- **GIVEN** Ben ist Raum-Admin, und Anna erklärt für Team Rot die Karte „Strand“
- **WHEN** Ben auf sein Handy schaut
- **THEN** sieht er die Karte nicht

### Requirement: Sichten auf dem Handy
Das System SHALL die Runde ohne gemeinsamen Bildschirm spielbar machen: Das Handy des Erklärers SHALL die laufende Karte, „Richtig“, „Weiter“ und getippt das Hinweisfeld zeigen, das Handy eines Wächters die laufende Karte und den Buzzer, das Handy im ratenden Team, wer erklärt, und getippt Hinweise und Antwortfeld. Alle Handys SHALL Restzeit, Punkte des Zugs und erledigte Karten des Zugs zeigen.

#### Scenario: Handys während eines Zugs
- **GIVEN** Anna erklärt für Team Rot die Karte „Strand“ in gesprochener Form
- **WHEN** Anna, Ben und Carla auf ihre Handys schauen
- **THEN** sieht Anna die Karte mit „Richtig“ und „Weiter“, Carla die Karte mit dem Buzzer und Ben „Anna erklärt“ ohne Karte
- **AND** alle drei sehen die Punkte des Zugs und die erledigten Karten

#### Scenario: Online ohne Hauptbildschirm
- **GIVEN** vier Spieler spielen jeder an seinem eigenen Gerät mit getipptem Erklären, und keine Zuschaueransicht ist geöffnet
- **WHEN** ein Zug läuft
- **THEN** kann jeder an seinem Gerät seine Rolle spielen: Anna Hinweise tippen, Ben Tipps tippen, Carla und Dirk die Karte sehen und buzzern

#### Scenario: Neu geladen
- **GIVEN** Anna erklärt die Karte „Strand“, und Team Rot hat in diesem Zug 2 Begriffe erraten
- **WHEN** Carla ihr Handy neu lädt
- **THEN** sieht sie dieselbe Karte, den Buzzer und die beiden erratenen Karten

### Requirement: Sicht auf dem Hauptbildschirm
Das System SHALL in einer Zuschaueransicht Team am Zug, Erklärer, Punkte des Zugs, erledigte Karten und in getippter Form Hinweise und Tipps groß und ohne Eingabe zeigen, aber nie die laufende Karte.

#### Scenario: Hauptbildschirm am Tisch
- **GIVEN** eine Zuschaueransicht ist auf einem Bildschirm mit 1920 × 1080 Bildpunkten geöffnet
- **WHEN** Anna für Team Rot erklärt
- **THEN** zeigt sie ohne Scrollen „Anna erklärt für Team Rot“, die Punkte des Zugs und die erledigten Karten
- **BUT** weder die laufende Karte noch eine Eingabe

### Requirement: Tabu im Ablauf des Abends
Das System SHALL Tabu den Regeln des Abends unterwerfen: Im angehaltenen Spiel SHALL niemand handeln, und weder die Zeit vor dem Zug noch die Zugzeit SHALL weiterlaufen. Wer während der Runde dazukommt, SHALL ab der nächsten Runde mitspielen.

#### Scenario: Anhalten während eines Zugs
- **GIVEN** Annas Zug hat noch 25 Sekunden
- **WHEN** der Raum-Admin das Spiel anhält, Anna „Richtig“ drückt und der Raum-Admin später fortsetzt
- **THEN** wird Annas „Richtig“ während der Pause nicht angenommen
- **AND** nach dem Fortsetzen bleiben 25 Sekunden

#### Scenario: Später Beitritt
- **GIVEN** eine Runde Tabu läuft
- **WHEN** Fritz Team Blau beitritt
- **THEN** darf Fritz in dieser Runde weder buzzern noch raten noch erklären
- **BUT** in der nächsten Runde spielt er mit

### Requirement: Entfernte Spieler
Das System SHALL einen entfernten Spieler weder raten, buzzern noch erklären lassen. Wird der Erklärer während seines Zugs entfernt, SHALL der Zug sofort mit den bis dahin erzielten Punkten enden. Wird ein künftiger Erklärer entfernt, SHALL der nächste Spieler seines Teams an seine Stelle treten.

#### Scenario: Erklärer wird entfernt
- **GIVEN** Anna erklärt für Team Rot, und Team Rot hat in diesem Zug 2 Begriffe erraten
- **WHEN** der Raum-Admin Anna aus dem Raum entfernt
- **THEN** endet der Zug sofort mit 10 Punkten für Team Rot
- **AND** der nächste Zug beginnt mit seiner Zeit davor

#### Scenario: Erklärer des nächsten Zugs wird entfernt
- **GIVEN** Team Rot hat Anna, Ben und Fritz, und Ben ist der nächste Erklärer von Team Rot
- **WHEN** der Raum-Admin Ben vor diesem Zug entfernt
- **THEN** erklärt Fritz den Zug

#### Scenario: Team fällt unter zwei Spieler
- **GIVEN** Team Blau hat Carla und Dirk, und die Runde hat noch einen Zug von Team Blau vor sich
- **WHEN** der Raum-Admin Dirk entfernt
- **THEN** entfällt der Zug von Team Blau

### Requirement: Laufende Runde übersteht einen Neustart
Das System SHALL eine laufende Runde Tabu nach einem Neustart des Servers mit demselben Zug, derselben laufenden Karte, demselben Stapel, derselben Restzeit, denselben erledigten Karten und denselben Punkten fortsetzen, sobald der Raum-Admin den angehaltenen Abend fortsetzt.

#### Scenario: Neustart während eines Zugs
- **GIVEN** Anna erklärt die Karte „Strand“, Team Rot hat in diesem Zug 2 Begriffe erraten, und es bleiben 30 Sekunden
- **WHEN** der Server neu startet und der Raum-Admin den Abend fortsetzt
- **THEN** läuft Annas Zug mit 30 Sekunden und der Karte „Strand“ weiter
- **AND** die beiden erratenen Karten und 10 Punkte des Zugs sind erhalten
