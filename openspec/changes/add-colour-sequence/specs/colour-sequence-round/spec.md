# Spec Delta

## Purpose

Die Farbfolge ist ein kurzes Minispiel der Stufe Mittel, in dem alle Spieler gleichzeitig eine wachsende Folge aus vier Farben nachtippen; wer sich vertippt oder zu langsam ist, scheidet aus, und das Team des letzten Spielers bekommt die Punkte. Die Spec legt Einstellungen, Folge, Vorspielen, Nachtippen, Ausscheiden, Wertung, Kennzeichen für Farbenblinde und die Sichten in beiden Spielmodi fest.

Begriffe in dieser Spec: Die vier **Felder** sind Rot (oben links, Zeichen Dreieck), Blau (oben rechts, Zeichen Quadrat), Grün (unten links, Zeichen Plus) und Gelb (unten rechts, Zeichen Raute). Die **Folge** ist die Reihe von Feldern, die die Runde zu Beginn auslost. Ein **Durchgang** ist das Vorspielen der ersten n Felder der Folge (n ist die **Länge** des Durchgangs) und das anschließende **Nachtippen**. Ein Spieler ist **dabei**, solange er nicht ausgeschieden ist. Ein Spieler hat einen Durchgang **geschafft**, wenn er alle n Felder in der richtigen Reihenfolge getippt hat. **Gezählte Tipps** eines Spielers sind seine richtigen Tipps im laufenden Durchgang. Als Beispiel dienen Team Rot mit Anna und Ben und Team Blau mit Carla und Dirk.

## ADDED Requirements

### Requirement: Farbfolge in der Auswahl
Das System SHALL den Rundentyp „Farbfolge“ in der Auswahl der Rundentypen immer anbieten, mit der Stufe Mittel, sobald Rundentypen eine Stufe haben. Ein neuer Eintrag SHALL mit den Standardeinstellungen beginnen. Die Runde SHALL ohne Inhaltspaket auskommen.

#### Scenario: Farbfolge aufnehmen
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin „Farbfolge“ zur Playlist hinzufügt
- **THEN** steht am Ende der Playlist ein Eintrag „Farbfolge“ mit Startlänge 3, Höchstlänge 12, 20 Punkten für den Sieg und Folge auch auf den Handys

### Requirement: Einstellungen der Farbfolge
Das System SHALL je Playlist-Eintrag der Farbfolge diese Einstellungen führen, Standard in Klammern: Startlänge (3, erlaubt 2 bis 6), Höchstlänge (12, erlaubt Startlänge bis 20), Punkte für den Sieg (20, erlaubt 1 bis 100) und „Folge auch auf den Handys“ (ja oder nein, Standard ja). Ungültige Werte SHALL mit einer Meldung abgelehnt werden, die den Grund nennt.

#### Scenario: Ungültige Werte
- **GIVEN** ein Eintrag „Farbfolge“ mit Standardeinstellungen
- **WHEN** der Raum-Admin Startlänge 1 oder 7, Höchstlänge 21, eine Höchstlänge unter der Startlänge oder 0 oder 101 Punkte einstellen will
- **THEN** wird die Eingabe mit einer Meldung abgelehnt, die den Grund nennt
- **AND** der Eintrag behält seine bisherigen Einstellungen

### Requirement: Kurzbeschreibung des Eintrags
Die Kurzbeschreibung eines Eintrags „Farbfolge“ SHALL Start- und Höchstlänge und die Punkte nennen und zusätzlich „nur am Fernseher“, wenn die Folge nicht auf den Handys leuchtet.

#### Scenario: Einstellungen ändern
- **GIVEN** die Playlist enthält einen Eintrag „Farbfolge“ mit Standardeinstellungen
- **WHEN** der Raum-Admin Startlänge 4, Höchstlänge 10, 30 Punkte und „Folge auch auf den Handys: nein“ einstellt
- **THEN** zeigen alle Teilnehmer in der Kurzbeschreibung „4 bis 10 Farben · 30 Punkte · nur am Fernseher“

#### Scenario: Standard
- **GIVEN** ein neuer Eintrag „Farbfolge“
- **WHEN** die Playlist angezeigt wird
- **THEN** lautet seine Kurzbeschreibung „3 bis 12 Farben · 20 Punkte“

### Requirement: Eine Folge für alle
Das System SHALL zu Beginn der Runde eine zufällige Folge so lang wie die Höchstlänge auslosen, in der ein Feld auch mehrmals und direkt hintereinander vorkommen darf. Alle Spieler SHALL dieselbe Folge nachtippen. Jeder Durchgang SHALL mit den Feldern des vorigen Durchgangs in derselben Reihenfolge beginnen und genau ein Feld mehr haben; der erste Durchgang hat die Startlänge.

#### Scenario: Folge wächst um ein Feld
- **GIVEN** die Startlänge ist 3, und der erste Durchgang war Rot, Blau, Rot
- **WHEN** der zweite Durchgang vorgespielt wird
- **THEN** besteht er aus Rot, Blau, Rot und einem vierten Feld

#### Scenario: Neue Runde, neue Folge
- **GIVEN** eine Runde Farbfolge ist vorbei
- **WHEN** eine weitere Runde Farbfolge beginnt
- **THEN** wird eine neue Folge ausgelost

### Requirement: Vorspielen
Das System SHALL jeden Durchgang mit dem Hinweis „Gut zusehen“ für 1,5 Sekunden beginnen und danach die Felder des Durchgangs nacheinander aufleuchten lassen, jedes 0,5 Sekunden lang mit 0,25 Sekunden Pause vor dem nächsten, sodass auch zwei gleiche Felder hintereinander als zwei Leuchten zu erkennen sind. Auch ausgeschiedene Spieler SHALL das Vorspielen sehen.

#### Scenario: Durchgang mit fünf Feldern
- **GIVEN** ein Durchgang der Länge 5 beginnt
- **WHEN** das Vorspielen läuft
- **THEN** leuchten nach „Gut zusehen“ die fünf Felder nacheinander auf, und die Anzeige nennt dabei „Farbe 1 von 5“ bis „Farbe 5 von 5“
- **AND** das Vorspielen dauert 1,5 Sekunden plus 5 mal 0,75 Sekunden

#### Scenario: Zweimal dasselbe Feld
- **GIVEN** der Durchgang enthält Gelb, Gelb hintereinander
- **WHEN** diese beiden Felder vorgespielt werden
- **THEN** leuchtet Gelb zweimal mit einer sichtbaren Pause dazwischen

### Requirement: Kein Tippen beim Vorspielen
Während des Vorspielens und in den Pausen zwischen den Durchgängen SHALL das System keinen Tipp annehmen. Die Knöpfe auf dem Handy SHALL dann gesperrt sein; kommt trotzdem ein Tipp an, SHALL er abgelehnt werden, ohne dass der Spieler ausscheidet.

#### Scenario: Zu früh getippt
- **GIVEN** das Vorspielen eines Durchgangs läuft
- **WHEN** Anna auf ein Feld tippen will
- **THEN** sind Annas Knöpfe gesperrt, und ein trotzdem ankommender Tipp wird abgelehnt
- **AND** Anna ist weiter dabei

### Requirement: Nachtippen
Nach dem Vorspielen SHALL das System allen Spielern, die dabei sind, gleichzeitig das Nachtippen erlauben, mit einer Zeit von 3 Sekunden plus 1 Sekunde je Feld des Durchgangs. Das System SHALL jeden Tipp sofort prüfen: Ist er das nächste Feld der Folge, zählt er; sonst scheidet der Spieler aus. Wer den Durchgang geschafft hat, SHALL bis zum nächsten Durchgang keine weiteren Tipps abgeben können.

#### Scenario: Durchgang geschafft
- **GIVEN** der Durchgang der Länge 4 ist Rot, Blau, Rot, Gelb
- **WHEN** Anna Rot, Blau, Rot, Gelb tippt
- **THEN** hat Anna den Durchgang geschafft und ist im nächsten Durchgang dabei
- **AND** weitere Tipps von Anna werden bis zum nächsten Durchgang abgelehnt

#### Scenario: Vertippt
- **GIVEN** der Durchgang der Länge 4 ist Rot, Blau, Rot, Gelb
- **WHEN** Ben Rot, Blau, Grün tippt
- **THEN** scheidet Ben beim dritten Tipp aus, mit zwei gezählten Tipps in diesem Durchgang
- **AND** alle sehen, dass Ben bei Länge 4 raus ist

#### Scenario: Ausgeschiedene tippen nicht mehr
- **GIVEN** Ben ist ausgeschieden
- **WHEN** Ben im nächsten Durchgang auf ein Feld tippt
- **THEN** wird der Tipp abgelehnt, und nichts ändert sich

### Requirement: Ende des Nachtippens
Das Nachtippen SHALL enden, sobald jeder Spieler, der dabei ist, den Durchgang geschafft hat oder ausgeschieden ist, spätestens mit Ablauf der Zeit. Wer bei Ablauf der Zeit den Durchgang nicht geschafft hat, SHALL ausscheiden. Wie schnell jemand tippt, SHALL für die Wertung keine Rolle spielen.

#### Scenario: Zeit abgelaufen
- **GIVEN** ein Durchgang der Länge 4 mit 7 Sekunden zum Nachtippen
- **WHEN** die 7 Sekunden ablaufen und Carla erst drei Felder richtig getippt hat
- **THEN** scheidet Carla aus, mit drei gezählten Tipps in diesem Durchgang

#### Scenario: Alle fertig vor Ablauf der Zeit
- **GIVEN** alle Spieler, die dabei sind, haben den Durchgang nach 4 von 7 Sekunden geschafft oder sind ausgeschieden
- **WHEN** der letzte von ihnen fertig ist
- **THEN** endet das Nachtippen sofort, ohne auf den Rest der Zeit zu warten

#### Scenario: Schneller bringt nichts
- **GIVEN** Anna schafft den Durchgang nach 2 Sekunden, Dirk nach 6 von 7 Sekunden
- **WHEN** das Nachtippen endet
- **THEN** sind beide im nächsten Durchgang dabei, ohne Vorteil für Anna

### Requirement: Tipps in menschlichem Tempo
Das System SHALL von einem Spieler höchstens einen Tipp je 100 Millisekunden annehmen; ein schnellerer Tipp SHALL ohne Wirkung verworfen werden: Er zählt nicht, und der Spieler scheidet nicht aus. Das Handy SHALL selbst keine schnelleren Tipps schicken. Über das Ausscheiden bei abgelaufener Zeit SHALL der Zeitpunkt entscheiden, zu dem der Tipp beim Server ankommt.

#### Scenario: Zu schnell
- **GIVEN** Anna hat eben einen Tipp abgegeben, der gezählt hat
- **WHEN** 60 Millisekunden später ein weiterer Tipp von Anna ankommt
- **THEN** wird er verworfen, zählt nicht, und Anna ist weiter dabei

#### Scenario: Nach Ablauf angekommen
- **GIVEN** Dirk tippt das letzte Feld kurz vor Ablauf der Zeit auf seinem Handy
- **WHEN** der Tipp erst nach Ablauf der Zeit beim Server ankommt
- **THEN** zählt er nicht, und Dirk scheidet aus

### Requirement: Doppelte Tipps
Jeder Tipp SHALL angeben, das wievielte Feld des Durchgangs er meint. Ein Tipp, der nicht das nächste offene Feld dieses Spielers meint, etwa weil er doppelt ankommt, SHALL ohne Wirkung abgelehnt werden.

#### Scenario: Doppelt angekommen
- **GIVEN** Annas Tipp für das zweite Feld hat gezählt
- **WHEN** derselbe Tipp für das zweite Feld noch einmal ankommt
- **THEN** wird er ohne Wirkung abgelehnt, und Anna ist weiter dabei

### Requirement: Ende der Runde
Das System SHALL nach jedem Durchgang prüfen, ob die Runde endet. Sie SHALL enden, wenn nach dem Durchgang nur noch Spieler eines Teams dabei sind, wenn keiner mehr dabei ist, oder wenn ein Durchgang mit der Höchstlänge vorbei ist. Endet sie, SHALL das Ergebnis 5 Sekunden lang zu sehen sein, bevor die Punkte vergeben werden. Sonst SHALL nach einer Pause von 2 Sekunden der nächste Durchgang beginnen.

#### Scenario: Es geht weiter
- **GIVEN** nach dem Durchgang der Länge 5 sind Spieler beider Teams dabei, und die Höchstlänge ist 12
- **WHEN** das Nachtippen endet
- **THEN** beginnt nach 2 Sekunden der Durchgang der Länge 6

### Requirement: Wertung
Sind nach dem Durchgang nur noch Spieler eines Teams dabei, SHALL dieses Team gewinnen. Ist keiner mehr dabei, SHALL das Team gewinnen, dessen Spieler im letzten Durchgang die meisten gezählten Tipps hatte, wobei entfernte Spieler nicht zählen; ist das gleich, ist es ein Gleichstand. Schafft im Durchgang mit der Höchstlänge mindestens ein Spieler jedes Teams die Folge, ist es ein Gleichstand.

#### Scenario: Ein Team bleibt übrig
- **GIVEN** Ben ist schon ausgeschieden, im Durchgang der Länge 6 scheiden Carla und Dirk aus, und Anna schafft ihn
- **WHEN** das Nachtippen endet
- **THEN** endet die Runde, und Team Rot bekommt 20 Punkte
- **AND** Team Blau bekommt keine Punkte

#### Scenario: Die Letzten scheiden gemeinsam aus
- **GIVEN** nur noch Anna und Dirk sind dabei
- **WHEN** im Durchgang der Länge 8 Anna nach 5 und Dirk nach 6 gezählten Tipps ausscheidet
- **THEN** endet die Runde, und Team Blau bekommt 20 Punkte

#### Scenario: Gleich weit gekommen
- **GIVEN** nur noch Anna und Dirk sind dabei
- **WHEN** im Durchgang der Länge 8 beide nach 5 gezählten Tipps ausscheiden
- **THEN** endet die Runde mit Gleichstand, und jedes Team bekommt 10 Punkte

#### Scenario: Beide Teams schaffen die Höchstlänge
- **GIVEN** die Höchstlänge ist 12, und Ben und Carla sind dabei
- **WHEN** beide den Durchgang der Länge 12 schaffen
- **THEN** endet die Runde mit Gleichstand, und jedes Team bekommt 10 Punkte

#### Scenario: Nur ein Team schafft die Höchstlänge
- **GIVEN** die Höchstlänge ist 12, und Ben und Carla sind dabei
- **WHEN** Ben den Durchgang der Länge 12 schafft und Carla sich vertippt
- **THEN** endet die Runde, und Team Rot bekommt 20 Punkte

### Requirement: Punkte
Das Siegerteam SHALL die eingestellten Punkte bekommen, das andere Team keine. Bei Gleichstand SHALL jedes Team die Hälfte der eingestellten Punkte bekommen, aufgerundet.

#### Scenario: Ungerade Punkte bei Gleichstand
- **GIVEN** der Eintrag hat 25 Punkte für den Sieg
- **WHEN** die Runde mit Gleichstand endet
- **THEN** bekommt jedes Team 13 Punkte

### Requirement: Kennzeichen für Farbenblinde
Jedes Feld SHALL auf allen Geräten neben seiner Farbe sein eigenes eckiges Pixel-Zeichen tragen und an derselben Stelle stehen, wie unter Begriffe genannt. Ein leuchtendes Feld SHALL sich vom nicht leuchtenden außer durch die Farbe auch durch Helligkeit und einen hellen Rahmen unterscheiden. Wo eine Anzeige Felder einzeln nennt, etwa die eigenen Tipps, SHALL sie das Zeichen mitzeigen.

#### Scenario: Ohne Farben erkennbar
- **GIVEN** das Vorspielen läuft
- **WHEN** Blau aufleuchtet
- **THEN** ist am Zeichen Quadrat und an der Stelle oben rechts zu erkennen, welches Feld leuchtet
- **AND** das Feld ist heller und hat einen hellen Rahmen, solange es leuchtet

#### Scenario: Eigene Tipps mit Zeichen
- **GIVEN** Anna hat Rot und Grün getippt
- **WHEN** sie auf ihre Leiste der Tipps schaut
- **THEN** zeigt die Leiste ein rotes Feld mit Dreieck und ein grünes mit Plus

### Requirement: Folge nur so weit wie vorgespielt
Kein Gerät SHALL vor dem Vorspielen erfahren, welche Felder in der Folge kommen. Während des Vorspielens SHALL jede Sicht nur das gerade leuchtende Feld und seine Stelle im Durchgang enthalten. Während des Nachtippens und in den Pausen SHALL keine Sicht die Folge enthalten.

#### Scenario: Nichts im Voraus
- **GIVEN** ein Durchgang der Länge 5 wird vorgespielt, und Farbe 3 leuchtet
- **WHEN** ein Gerät seine Sicht bekommt
- **THEN** enthält sie das dritte Feld und „3 von 5“, aber weder das vierte noch das fünfte Feld

### Requirement: Keine Hilfe von den anderen
Während des Nachtippens SHALL ein Spieler nur seine eigenen gezählten Tipps als Felder sehen; von den anderen Spielern SHALL jedes Gerät, auch die Zuschaueransicht, nur die Zahl der gezählten Tipps zeigen, ob sie den Durchgang geschafft haben und ob sie ausgeschieden sind.

#### Scenario: Nur Zahlen der anderen
- **GIVEN** Anna hat im laufenden Durchgang schon Rot, Blau, Rot getippt
- **WHEN** Ben auf sein Handy schaut
- **THEN** sieht er bei Anna „3“, aber nicht, welche Felder sie getippt hat
- **AND** auf dem Fernseher steht bei Anna ebenfalls nur „3“

### Requirement: Sicht auf dem Fernseher
Die Zuschaueransicht SHALL die vier Felder groß zeigen, darüber die Länge des Durchgangs („7 Farben“), beim Vorspielen „Gut zusehen … Farbe 5 von 7“ und beim Nachtippen „Jetzt nachtippen“. Daneben SHALL die Liste „Noch dabei“ stehen, darunter kurz die Regel. Am Ende SHALL das Ergebnis mit dem Siegerteam oder „Gleichstand“ groß erscheinen. Die Zuschaueransicht SHALL keine Bedienelemente haben.

#### Scenario: Fernseher beim Vorspielen
- **GIVEN** am Tisch ist eine Zuschaueransicht offen
- **WHEN** der Durchgang der Länge 7 vorgespielt wird und Farbe 5 leuchtet
- **THEN** zeigt der Fernseher „7 Farben“, „Gut zusehen … Farbe 5 von 7“ und das leuchtende Feld

#### Scenario: Ergebnis
- **GIVEN** Team Blau hat gewonnen
- **WHEN** die Runde endet
- **THEN** zeigt der Fernseher 5 Sekunden lang groß, dass Team Blau gewonnen hat

### Requirement: Liste „Noch dabei“
Die Liste SHALL jeden Spieler der Runde mit Figur in seiner Teamfarbe zeigen, mit der Zahl seiner gezählten Tipps im Durchgang und einem Haken, wenn er ihn geschafft hat. Ausgeschiedene SHALL gedämpft mit „Raus bei n“ stehen, wobei n die Länge des Durchgangs ist, in dem sie ausgeschieden sind.

#### Scenario: Ausgeschiedene in der Liste
- **GIVEN** Carla ist bei Länge 5 ausgeschieden, Anna, Ben und Dirk sind dabei
- **WHEN** der Durchgang der Länge 7 läuft
- **THEN** stehen Anna, Ben und Dirk mit ihren gezählten Tipps in der Liste
- **AND** Carla steht gedämpft mit „Raus bei 5“ darunter

### Requirement: Knöpfe auf dem Handy
Das Handy SHALL die vier Felder als große Knöpfe zeigen. Beim Nachtippen SHALL es „Tippe die Folge nach“, „4 von 7 richtig“ und eine Leiste mit den eigenen gezählten Tipps und leeren Plätzen für die offenen zeigen. Jeder Tipp SHALL sofort als gedrückt zu sehen sein, ohne auf den Server zu warten. Eine Ablehnung SHALL unter den Knöpfen erscheinen. Das Handy SHALL auch die Liste „Noch dabei“ und am Ende das Ergebnis zeigen.

#### Scenario: Online ohne Fernseher
- **GIVEN** der Eintrag hat „Folge auch auf den Handys: ja“, und keine Zuschaueransicht ist offen
- **WHEN** ein Durchgang vorgespielt und danach nachgetippt wird
- **THEN** kann jeder Spieler, der dabei ist, die Folge auf seinem Handy nachtippen und sieht seinen Fortschritt und wer noch dabei ist

### Requirement: Folge auf dem Handy
Mit „Folge auch auf den Handys: ja“ SHALL die Folge beim Vorspielen auch auf den Knöpfen jedes Handys aufleuchten. Mit „nein“ SHALL das Handy beim Vorspielen „Schau auf den Fernseher“ zeigen, und kein Knopf leuchtet.

#### Scenario: Auf den Handys
- **GIVEN** der Eintrag hat „Folge auch auf den Handys: ja“
- **WHEN** ein Durchgang vorgespielt wird
- **THEN** leuchten die Felder auf jedem Handy mit Zeichen nacheinander auf

#### Scenario: Nur am Fernseher
- **GIVEN** der Eintrag hat „Folge auch auf den Handys: nein“
- **WHEN** ein Durchgang vorgespielt wird
- **THEN** zeigt jedes Handy „Schau auf den Fernseher“, und kein Knopf leuchtet
- **AND** nach dem Vorspielen tippen alle auf ihren Handys nach

### Requirement: Geschafft und ausgeschieden auf dem Handy
Wer den Durchgang geschafft hat, SHALL auf dem Handy „Geschafft – warte auf die anderen“ sehen. Wer ausgeschieden ist, SHALL „Raus bei n – schau zu“ sehen, mit gesperrten Knöpfen, und weiter das Vorspielen und die Liste sehen.

#### Scenario: Ausgeschieden
- **GIVEN** Ben hat sich bei Länge 4 vertippt
- **WHEN** Ben auf sein Handy schaut
- **THEN** sieht er „Raus bei 4 – schau zu“, und seine Knöpfe sind gesperrt

#### Scenario: Geschafft
- **GIVEN** Anna hat den Durchgang geschafft, Dirk tippt noch
- **WHEN** Anna auf ihr Handy schaut
- **THEN** sieht sie „Geschafft – warte auf die anderen“, und ihre Knöpfe sind gesperrt

### Requirement: Töne der Felder
Jedes Feld SHALL einen eigenen Ton haben. Die Zuschaueransicht SHALL beim Aufleuchten eines Feldes im Vorspielen seinen Ton abspielen, nach den Regeln für Klänge am Fernseher. Die Handys SHALL stumm bleiben.

#### Scenario: Ton beim Aufleuchten
- **GIVEN** eine Zuschaueransicht mit freigeschaltetem, nicht stumm geschaltetem Ton
- **WHEN** im Vorspielen Grün aufleuchtet
- **THEN** spielt die Zuschaueransicht einmal den Ton von Grün
- **BUT** kein Handy spielt einen Ton

### Requirement: Anhalten
Im angehaltenen Spiel SHALL kein Tipp angenommen werden, kein Feld aufleuchten und keine Zeit zum Nachtippen vergehen; nach dem Fortsetzen SHALL die Runde an derselben Stelle weiterlaufen.

#### Scenario: Anhalten beim Nachtippen
- **GIVEN** beim Nachtippen bleiben noch 4 Sekunden
- **WHEN** der Raum-Admin das Spiel anhält und nach einer Minute fortsetzt
- **THEN** bleiben nach dem Fortsetzen wieder 4 Sekunden, und niemand ist in der Pause ausgeschieden

### Requirement: Verbindung, Entfernen und später Beitritt
Wer die Verbindung verliert, SHALL dabei bleiben und nach dem Wiederverbinden weitertippen können, solange er nicht ausgeschieden ist. Ein entfernter Spieler SHALL als ausgeschieden zählen; seine gezählten Tipps SHALL bei der Wertung nicht mitzählen. Wer während der Runde beitritt, SHALL ab der nächsten Runde mitspielen.

#### Scenario: Verbindung kurz weg
- **GIVEN** Anna hat 2 Tipps gezählt und verliert die Verbindung
- **WHEN** sie sich vor Ablauf der Zeit wieder verbindet
- **THEN** sieht sie „2 von n richtig“ und kann mit dem dritten Feld weitertippen

#### Scenario: Letzter Spieler eines Teams entfernt
- **GIVEN** von Team Blau ist nur noch Dirk dabei, von Team Rot Anna
- **WHEN** der Raum-Admin Dirk entfernt
- **THEN** zählt Dirk als ausgeschieden
- **AND** endet nach dem laufenden Durchgang die Runde mit Sieg für Team Rot, auch wenn Anna sich darin vertippt

#### Scenario: Später Beitritt
- **GIVEN** eine Runde Farbfolge läuft
- **WHEN** Emil dem Raum beitritt
- **THEN** spielt Emil in dieser Runde nicht mit und erscheint nicht in der Liste „Noch dabei“

### Requirement: Laufende Runde übersteht einen Neustart
Eine laufende Runde SHALL nach einem Neustart des Servers mit derselben Folge, demselben Durchgang, denselben gezählten Tipps, denselben Ausgeschiedenen und derselben Restzeit weiterlaufen.

#### Scenario: Neustart beim Nachtippen
- **GIVEN** beim Durchgang der Länge 6 hat Anna 3 Tipps gezählt, und Ben ist ausgeschieden
- **WHEN** der Server neu startet und die Runde fortsetzt
- **THEN** hat Anna weiter 3 Tipps gezählt, ihr nächster richtiger Tipp ist das vierte Feld derselben Folge, und Ben ist weiter ausgeschieden
