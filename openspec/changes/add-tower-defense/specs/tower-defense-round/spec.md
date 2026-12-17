# Spec Delta

## Purpose

Die Turmverteidigung ist ein Rundentyp, in dem jeder Spieler in Echtzeit sein eigenes Spielfeld mit Türmen und Sperren verteidigt und Einheiten auf das Feld eines Gegners schickt; das Team mit mehr Durchbrüchen bekommt die Punkte. Die Spec legt Einstellungen, Spielfelder, Münzen, Bauen, Schicken, den Ablauf eines Takts, Ende und Wertung sowie die Sichten in beiden Spielmodi fest.

Begriffe in dieser Spec: Ein **Spielfeld** gehört einem Spieler und hat 5 Spalten (von links 1 bis 5) und 10 Reihen (von oben 1 bis 10); ein Feld darin ist ein **Platz**. Der **Weg** ist Spalte 3, Einheiten laufen ihn von Reihe 1 nach Reihe 10. Das **Gegnerfeld** eines Spielers ist das Spielfeld, auf das seine Einheiten gehen. Ein **Takt** ist ein Schritt des Spiels, einer je Sekunde Spielzeit. Ein **Durchbruch** ist eine Einheit, die unten aus einem Spielfeld herausläuft; er zählt für das Team, das sie geschickt hat. Als Beispiel dienen Team Rot mit Anna und Ben und Team Blau mit Carla und Dirk, in dieser Reihenfolge der Runde.

## ADDED Requirements

### Requirement: Turmverteidigung in der Auswahl
Das System SHALL den Rundentyp „Turmverteidigung“ in der Auswahl der Rundentypen immer anbieten. Ein neuer Eintrag SHALL mit den Standardeinstellungen beginnen.

#### Scenario: Turmverteidigung aufnehmen
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin „Turmverteidigung“ zur Playlist hinzufügt
- **THEN** steht am Ende der Playlist ein Eintrag „Turmverteidigung“ mit 180 Sekunden Spieldauer und 20 Punkten für den Sieg

### Requirement: Einstellungen der Turmverteidigung
Das System SHALL je Playlist-Eintrag der Turmverteidigung diese Einstellungen führen, Standard in Klammern: Spieldauer in Sekunden (180, erlaubt 60 bis 600) und Punkte für den Sieg (20, erlaubt 1 bis 100). Ungültige Werte SHALL mit einer Meldung abgelehnt werden, die den Grund nennt. Die Kurzbeschreibung des Eintrags SHALL beide Werte nennen.

#### Scenario: Einstellungen ändern
- **GIVEN** die Playlist enthält einen Eintrag „Turmverteidigung“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 120 Sekunden und 30 Punkte einstellt
- **THEN** zeigen alle Teilnehmer in der Kurzbeschreibung des Eintrags „2:00 Min · 30 Punkte“
- **AND** die Runde dieses Eintrags dauert 120 Sekunden und bringt dem Sieger 30 Punkte

#### Scenario: Ungültige Werte
- **GIVEN** ein Eintrag „Turmverteidigung“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 59 oder 601 Sekunden oder 0 oder 101 Punkte einstellen will
- **THEN** wird die Eingabe mit einer Meldung abgelehnt, die den Grund nennt
- **AND** der Eintrag behält seine bisherigen Einstellungen

### Requirement: Spielfelder und Gegnerfelder
Das System SHALL zu Beginn einer Runde jedem Spieler, der an der Runde teilnimmt, ein leeres Spielfeld geben. Das Gegnerfeld eines Spielers SHALL das Feld des Spielers im anderen Team sein, der dort an derselben Stelle der Reihenfolge der Runde steht; hat das andere Team weniger Spieler, SHALL die Zählung dort wieder von vorn beginnen. Ein Spielfeld kann so das Gegnerfeld mehrerer Spieler sein.

#### Scenario: Gleich große Teams
- **GIVEN** Team Rot spielt mit Anna und Ben, Team Blau mit Carla und Dirk
- **WHEN** die Runde beginnt
- **THEN** hat jeder der vier ein leeres Spielfeld
- **AND** Annas Gegnerfeld ist Carlas Feld, Bens Gegnerfeld Dirks Feld, Carlas Gegnerfeld Annas Feld und Dirks Gegnerfeld Bens Feld

#### Scenario: Ungleich große Teams
- **GIVEN** Team Rot spielt mit Anna, Ben und Emil, Team Blau mit Carla
- **WHEN** die Runde beginnt
- **THEN** ist Carlas Feld das Gegnerfeld von Anna, Ben und Emil
- **AND** Carlas Gegnerfeld ist Annas Feld

### Requirement: Münzen und Einkommen
Das System SHALL jedem Spieler zu Beginn der Runde 40 Münzen geben und ihm in jedem Takt 2 Münzen dazugeben, solange die Runde läuft und er an ihr teilnimmt. Ein Turm SHALL 30 Münzen kosten, eine Sperre 10 und eine Einheit 5. Bauen und Schicken SHALL den Preis sofort abziehen; reichen die Münzen nicht, SHALL der Wunsch mit „Dafür reichen deine Münzen nicht.“ abgelehnt werden. Münzen SHALL nur in dieser Runde gelten.

#### Scenario: Einkommen über die Zeit
- **GIVEN** Anna hat in den ersten 10 Takten nichts ausgegeben
- **WHEN** der zehnte Takt vorüber ist
- **THEN** hat Anna 60 Münzen

#### Scenario: Zu wenig Münzen
- **GIVEN** Anna hat 25 Münzen
- **WHEN** sie einen Turm bauen will
- **THEN** wird das mit „Dafür reichen deine Münzen nicht.“ abgelehnt
- **AND** Anna hat weiter 25 Münzen

### Requirement: Bauen auf dem eigenen Spielfeld
Das System SHALL jedem Spieler der Runde erlauben, solange die Runde läuft, auf seinem eigenen Spielfeld einen Turm auf einen freien Platz neben dem Weg (Spalten 1, 2, 4 und 5) und eine Sperre auf einen freien Platz des Wegs zu bauen. Ein Bau SHALL ab dem nächsten Takt wirken und bis zum Ende der Runde stehen bleiben. Auf ein fremdes Spielfeld SHALL niemand bauen können.

#### Scenario: Turm bauen
- **GIVEN** Carla hat 40 Münzen, und Spalte 2, Reihe 3 ihres Feldes ist frei
- **WHEN** Carla dort einen Turm baut
- **THEN** steht dort ihr Turm, und Carla hat 10 Münzen
- **AND** alle Teilnehmer sehen den Turm auf Carlas Feld

#### Scenario: Sperre bauen, während Einheiten auf dem Platz stehen
- **GIVEN** auf Carlas Feld steht eine Einheit in Spalte 3, Reihe 6
- **WHEN** Carla dort eine Sperre baut
- **THEN** steht die Sperre dort, und die Einheit bleibt im nächsten Takt auf Reihe 6 stehen
- **AND** im Takt danach rückt sie auf Reihe 7 vor

### Requirement: Ungültige Bauwünsche
Das System SHALL einen Bauwunsch ablehnen, ohne Münzen abzuziehen: auf einem belegten Platz mit „Hier steht schon etwas.“, einen Turm auf dem Weg mit „Ein Turm steht neben dem Weg.“, eine Sperre neben dem Weg mit „Eine Sperre steht auf dem Weg.“ und einen Platz außerhalb des Spielfelds mit „Diesen Platz gibt es nicht.“.

#### Scenario: Turm auf dem Weg
- **GIVEN** Carla hat 40 Münzen
- **WHEN** sie einen Turm in Spalte 3 bauen will
- **THEN** wird das mit „Ein Turm steht neben dem Weg.“ abgelehnt

#### Scenario: Sperre neben dem Weg
- **GIVEN** Carla hat 40 Münzen
- **WHEN** sie eine Sperre in Spalte 1 bauen will
- **THEN** wird das mit „Eine Sperre steht auf dem Weg.“ abgelehnt

#### Scenario: Platz belegt
- **GIVEN** in Spalte 2, Reihe 3 von Carlas Feld steht ein Turm
- **WHEN** Carla dort noch etwas bauen will
- **THEN** wird das mit „Hier steht schon etwas.“ abgelehnt, und ihre Münzen bleiben

### Requirement: Einheiten schicken
Das System SHALL jedem Spieler der Runde erlauben, solange die Runde läuft, eine Einheit auf sein Gegnerfeld zu schicken. Eine geschickte Einheit SHALL im nächsten Takt auf Reihe 1 des Wegs erscheinen. Je Spielfeld SHALL es höchstens 30 Einheiten geben, mitgezählt die geschickten, die noch nicht erschienen sind; darüber SHALL das Schicken mit „Das Feld von ‹Spitzname› ist voll.“ abgelehnt werden, ohne Gegnerfeld mit „Es gibt kein Gegnerfeld.“.

#### Scenario: Einheit schicken
- **GIVEN** Anna hat 40 Münzen, und ihr Gegnerfeld ist Carlas Feld
- **WHEN** Anna eine Einheit schickt
- **THEN** hat Anna 35 Münzen
- **AND** im nächsten Takt steht die Einheit auf Reihe 1 von Carlas Feld, für alle als Einheit von Anna erkennbar

#### Scenario: Gegnerfeld voll
- **GIVEN** auf Carlas Feld stehen 30 Einheiten
- **WHEN** Anna eine weitere Einheit schicken will
- **THEN** wird das mit „Das Feld von Carla ist voll.“ abgelehnt, und Anna behält ihre Münzen

### Requirement: Ablauf eines Takts
Das System SHALL je Sekunde Spielzeit einen Takt mit diesen Schritten in dieser Reihenfolge ausführen: 1. jeder Spieler bekommt sein Einkommen; 2. jede Einheit rückt einen Platz vor, wenn sie nicht von einer Sperre aufgehalten wird, und eine Einheit, die aus Reihe 10 vorrückt, verlässt das Feld als Durchbruch; 3. die seit dem letzten Takt geschickten Einheiten erscheinen auf Reihe 1; 4. die Türme schießen, und Einheiten ohne Lebenspunkte verschwinden.

#### Scenario: Durchbruch
- **GIVEN** Carlas Feld hat keine Bauten, und eine Einheit von Anna steht auf Reihe 10
- **WHEN** der nächste Takt läuft
- **THEN** verlässt die Einheit Carlas Feld
- **AND** Team Rot hat einen Durchbruch mehr, und Carlas Feld zeigt einen durchgelassenen mehr

### Requirement: Wirkung des Turms
Ein Turm SHALL in jedem Takt, beginnend mit dem Takt nach seinem Bau, genau eine Einheit in seiner Reichweite mit 10 Schaden treffen. Seine Reichweite SHALL die Plätze des Wegs in seiner eigenen Reihe und bis zu 2 Reihen darüber und darunter umfassen. Er SHALL die Einheit in Reichweite treffen, die am weitesten unten steht, bei Gleichstand die, die zuerst geschickt wurde. Eine Einheit SHALL mit 40 Lebenspunkten erscheinen.

#### Scenario: Ein Turm hält eine einzelne Einheit auf
- **GIVEN** Carla hat einen Turm in Spalte 2, Reihe 3
- **WHEN** Anna eine Einheit auf Carlas Feld schickt
- **THEN** wird die Einheit in 4 Takten auf den Reihen 1 bis 4 getroffen und auf Reihe 4 zerstört
- **AND** es gibt keinen Durchbruch

#### Scenario: Zwei Einheiten gegen einen Turm
- **GIVEN** Carla hat nur einen Turm in Spalte 2, Reihe 3
- **WHEN** Anna zwei Einheiten zugleich auf Carlas Feld schickt
- **THEN** zerstört der Turm die erste Einheit auf Reihe 4
- **AND** die zweite Einheit läuft mit 30 Lebenspunkten aus seiner Reichweite und bricht unten durch

#### Scenario: Turm zielt auf die unterste Einheit
- **GIVEN** Carla hat einen Turm in Spalte 4, Reihe 3, und in einem Takt stehen nach dem Vorrücken Einheiten auf Reihe 2 und Reihe 4 ihres Feldes
- **WHEN** der Turm in diesem Takt schießt
- **THEN** trifft er die Einheit auf Reihe 4

#### Scenario: Neue Einheit wird im selben Takt getroffen
- **GIVEN** Carla hat einen Turm in Spalte 2, Reihe 2, und Anna hat gerade eine Einheit geschickt
- **WHEN** der nächste Takt läuft
- **THEN** erscheint die Einheit auf Reihe 1 und hat nach dem Takt 30 Lebenspunkte

### Requirement: Wirkung der Sperre
Eine Einheit, die auf einem Platz mit Sperre steht, SHALL dort einen Takt länger bleiben, bevor sie weiterrückt. Die Sperre SHALL dabei nicht verbraucht werden und jede Einheit aufhalten, die über ihren Platz läuft.

#### Scenario: Sperre verlängert den Weg
- **GIVEN** Carlas Feld hat eine Sperre in Reihe 5 und sonst nichts
- **WHEN** eine Einheit Carlas Feld betritt
- **THEN** bricht sie 11 Takte nach ihrem Erscheinen unten durch statt nach 10

### Requirement: Abpfiff
Das System SHALL die Runde nach Ablauf der Spieldauer abpfeifen: Danach SHALL niemand mehr bauen oder schicken, und kein Takt läuft mehr. Das Ergebnis SHALL nach dem Abpfiff 8 Sekunden lang mit den eingefrorenen Feldern zu sehen sein; dann SHALL die Runde enden.

#### Scenario: Nach dem Abpfiff
- **GIVEN** die Spieldauer ist abgelaufen, und das Ergebnis wird gezeigt
- **WHEN** Anna einen Turm bauen oder eine Einheit schicken will
- **THEN** bietet ihr Handy das nicht mehr an, und ein trotzdem geschickter Wunsch wird abgelehnt

### Requirement: Wertung
Das Team mit mehr Durchbrüchen SHALL die eingestellten Punkte bekommen, bei Gleichstand, auch bei 0 zu 0, jedes der beiden Teams. Einheiten, die beim Abpfiff noch auf einem Feld stehen, SHALL nicht zählen. Die Punkte SHALL am Ende der Runde an den Abend gehen, wo sie mit dem Multiplikator des Eintrags gutgeschrieben werden.

#### Scenario: Mehr Durchbrüche gewinnen
- **GIVEN** eine Runde mit Standardeinstellungen und Multiplikator 1, Team Rot hat 7 Durchbrüche, Team Blau 4
- **WHEN** die Spieldauer abläuft
- **THEN** zeigen alle Geräte „Rot gewinnt 7 : 4“ mit den eingefrorenen Feldern
- **AND** nach 8 Sekunden endet die Runde, und Team Rot bekommt 20 Punkte, Team Blau 0

#### Scenario: Gleichstand
- **GIVEN** beide Teams haben 3 Durchbrüche
- **WHEN** die Spieldauer abläuft
- **THEN** bekommen Team Rot und Team Blau je 20 Punkte

#### Scenario: Einheit kurz vor dem Ziel
- **GIVEN** eine Einheit von Anna steht beim Abpfiff auf Reihe 10 von Carlas Feld
- **WHEN** die Runde endet
- **THEN** zählt sie nicht als Durchbruch

### Requirement: Für alle sichtbar
Das System SHALL allen Teilnehmern und jeder Zuschaueransicht alle Spielfelder mit Bauten, Einheiten samt Lebenspunkten und Absender, den Münzen jedes Spielers, den Gegnerfeldern und den Durchbrüchen beider Teams zeigen. Die Turmverteidigung hat nichts Verdecktes.

#### Scenario: Gegner schaut zu
- **GIVEN** Anna hat 22 Münzen und zwei Türme
- **WHEN** Carla auf ihr Handy schaut
- **THEN** sieht sie Annas Feld mit beiden Türmen und Annas 22 Münzen

#### Scenario: Neu geladen
- **GIVEN** Carla hat zwei Türme und 14 Münzen, und auf ihrem Feld laufen drei Einheiten
- **WHEN** Carla ihr Handy neu lädt
- **THEN** sieht sie dasselbe Feld mit beiden Türmen, 14 Münzen und den drei Einheiten auf dem Stand des letzten Takts

### Requirement: Sicht auf dem Handy
Jedes Handy SHALL das eigene Spielfeld groß zeigen, mit Münzen und Einkommen, dem Namen des Gegnerfelds, den Durchbrüchen beider Teams und Knöpfen für Turm und Sperre auf einem angetippten Platz und für eine Einheit, jeder mit Preis und nur bedienbar, wenn der Spieler ihn gerade bezahlen und anwenden kann. Darunter SHALL es alle anderen Felder klein zeigen, das Gegnerfeld hervorgehoben. So ist die Runde ohne Hauptbildschirm spielbar.

#### Scenario: Handy am Tisch
- **GIVEN** am Tisch ist eine Zuschaueransicht geöffnet, und Carla spielt mit 40 Münzen am Handy
- **WHEN** Carla einen freien Platz neben dem Weg auf ihrem Feld antippt
- **THEN** ist der Platz markiert, und die Knöpfe „Turm · 30“ und „Einheit · 5 → Anna“ sind bedienbar
- **BUT** „Sperre · 10“ ist für diesen Platz nicht bedienbar

#### Scenario: Online ohne Hauptbildschirm
- **GIVEN** vier Spieler spielen jeder an seinem eigenen Gerät, und keine Zuschaueransicht ist geöffnet
- **WHEN** Anna auf ihr Gerät schaut
- **THEN** sieht sie ihr eigenes Feld groß mit Münzen und Knöpfen
- **AND** darunter die Felder von Ben, Carla und Dirk klein mit ihren Bauten und Einheiten, Carlas Feld als ihr Gegnerfeld hervorgehoben

### Requirement: Sicht auf dem Hauptbildschirm
Eine Zuschaueransicht SHALL alle Spielfelder nebeneinander zeigen, Team Rot links und Team Blau rechts, jedes mit Spitzname, Münzen, Gegnerfeld, Bauten und Einheiten, dazu die Durchbrüche beider Teams, ohne Eingabe und ohne Scrollen.

#### Scenario: Hauptbildschirm mit vollem Raum
- **GIVEN** eine Zuschaueransicht ist auf einem Bildschirm mit 1920 × 1080 Bildpunkten geöffnet, und 12 Spieler spielen die Runde
- **WHEN** die Runde läuft
- **THEN** zeigt sie alle 12 Spielfelder ohne Scrollen nebeneinander, Team Rot links, Team Blau rechts
- **AND** jedes Feld mit Spitzname, Münzen, Bauten und Einheiten

### Requirement: Anhalten und später Beitritt
Im angehaltenen Spiel SHALL niemand bauen oder schicken, kein Takt laufen und keine Spielzeit vergehen. Wer während der Runde dazukommt, SHALL ab der nächsten Runde mitspielen. Wer die Verbindung verliert, SHALL sein Feld behalten; seine Türme schießen weiter, und sein Einkommen läuft weiter.

#### Scenario: Anhalten
- **GIVEN** die Runde hat noch 90 Sekunden, und auf Carlas Feld steht eine Einheit auf Reihe 6
- **WHEN** der Raum-Admin das Spiel anhält, Carla eine Sperre bauen will und der Raum-Admin später fortsetzt
- **THEN** wird Carlas Bau während der Pause nicht angenommen, und die Einheit steht weiter auf Reihe 6
- **AND** nach dem Fortsetzen bleiben 90 Sekunden

#### Scenario: Später Beitritt
- **GIVEN** eine Runde Turmverteidigung läuft
- **WHEN** Fritz Team Rot beitritt
- **THEN** hat Fritz in dieser Runde kein Spielfeld und darf weder bauen noch schicken
- **BUT** in der nächsten Runde spielt er mit

#### Scenario: Verbindung verloren
- **GIVEN** Carla hat einen Turm und 20 Münzen
- **WHEN** Carlas Handy die Verbindung verliert und 5 Takte vergehen
- **THEN** schießt ihr Turm weiter auf Einheiten in Reichweite
- **AND** Carla hat 30 Münzen, wenn sie zurückkommt

### Requirement: Entfernte Spieler
Wird ein Spieler entfernt, SHALL sein Spielfeld mit allen Bauten und Einheiten darauf verschwinden, und geschickte Einheiten, die dort noch nicht erschienen sind, SHALL verfallen. Die Gegnerfelder SHALL nach der Regel aus „Spielfelder und Gegnerfelder“ unter den übrigen Spielern neu gelten. Gezählte Durchbrüche SHALL bleiben. Hat ein Team keinen Spieler mehr, SHALL die Runde bis zum Ende der Spieldauer weiterlaufen.

#### Scenario: Spieler wird entfernt
- **GIVEN** Team Rot spielt mit Anna und Ben, Team Blau mit Carla und Dirk, und Team Rot hat schon 2 Durchbrüche auf Carlas Feld
- **WHEN** der Raum-Admin Carla entfernt
- **THEN** verschwindet Carlas Feld mit allem darauf
- **AND** Annas und Bens Gegnerfeld ist Dirks Feld, und Dirk steht in Team Blau jetzt vorn, sein Gegnerfeld ist Annas Feld
- **AND** Team Rot hat weiter 2 Durchbrüche

#### Scenario: Ein Team ohne Spieler
- **GIVEN** Team Blau spielt nur mit Carla
- **WHEN** der Raum-Admin Carla entfernt
- **THEN** läuft die Runde bis zum Ende der Spieldauer weiter
- **AND** Annas Knopf zum Schicken ist nicht bedienbar, und ein trotzdem geschickter Wunsch wird mit „Es gibt kein Gegnerfeld.“ abgelehnt

### Requirement: Laufende Runde übersteht einen Neustart
Das System SHALL eine laufende Runde Turmverteidigung nach einem Neustart des Servers mit denselben Spielfeldern, Bauten, Einheiten, Münzen, Durchbrüchen und derselben Restzeit fortsetzen, sobald der Raum-Admin den angehaltenen Abend fortsetzt.

#### Scenario: Neustart mitten im Spiel
- **GIVEN** es bleiben 75 Sekunden, Carla hat 14 Münzen und zwei Türme, und auf ihrem Feld steht eine Einheit auf Reihe 7
- **WHEN** der Server neu startet und der Raum-Admin den Abend fortsetzt
- **THEN** läuft die Runde mit 75 Sekunden weiter
- **AND** Carla hat 14 Münzen und zwei Türme, und die Einheit rückt im nächsten Takt von Reihe 7 auf Reihe 8
