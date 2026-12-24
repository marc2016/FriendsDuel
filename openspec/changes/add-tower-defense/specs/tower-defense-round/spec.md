# Spec Delta

## Purpose

Die Turmverteidigung ist ein Rundentyp, in dem die Spieler in Echtzeit ein Spielfeld mit Kanonen und Barrieren zu einem Labyrinth bebauen und Monster auf das Feld des anderen Teams schicken; das Team mit mehr Durchbrüchen bekommt die Punkte. Die Spec legt Einstellungen, Spielfelder, Münzen, Bauen, Schicken, die Wege der Monster, den Ablauf eines Takts, Ende und Wertung sowie die Sichten in beiden Spielmodi fest.

Begriffe in dieser Spec: Ein **Spielfeld** ist ein Gitter aus **Plätzen** mit Spalten (von links ab 1) und 14 Reihen (von oben 1 bis 14). Es gibt keinen festen Weg: Jeder Platz ist frei zum Laufen und zum Bebauen. Das **Tor** ist der Platz in der mittleren Spalte von Reihe 1, das **Ziel** der Platz in der mittleren Spalte von Reihe 14. Ein **Teamfeld** gehört einem Team und hat 15 Spalten (Tor und Ziel in Spalte 8); ein **eigenes Feld** gehört einem Spieler und hat 7 Spalten (Tor und Ziel in Spalte 4). Der **Weg** eines Monsters ist der kürzeste Weg von seinem Platz zum Ziel über freie Plätze, Schritt für Schritt nach oben, unten, links oder rechts. Das **Gegnerfeld** ist das Feld, auf das Monster eines Spielers gehen. Ein **Takt** ist ein Schritt des Spiels, einer je Sekunde Spielzeit. Ein **Durchbruch** ist ein Monster, das vom Ziel aus dem Feld herausläuft; er zählt für das Team des Spielers, der es geschickt hat. Als Beispiel dienen Team Rot mit Anna und Ben und Team Blau mit Carla und Dirk, in dieser Reihenfolge der Runde.

## ADDED Requirements

### Requirement: Turmverteidigung in der Auswahl
Das System SHALL den Rundentyp „Turmverteidigung“ in der Auswahl der Rundentypen immer anbieten. Ein neuer Eintrag SHALL mit den Standardeinstellungen beginnen.

#### Scenario: Turmverteidigung aufnehmen
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin „Turmverteidigung“ zur Playlist hinzufügt
- **THEN** steht am Ende der Playlist ein Eintrag „Turmverteidigung“ mit 180 Sekunden Spieldauer, Teamfeld und 20 Punkten für den Sieg

### Requirement: Einstellungen der Turmverteidigung
Das System SHALL je Playlist-Eintrag der Turmverteidigung diese Einstellungen führen, Standard in Klammern: Spieldauer in Sekunden (180, erlaubt 60 bis 600), Spielfeld (Teamfeld, sonst „Feld je Spieler“) und Punkte für den Sieg (20, erlaubt 1 bis 100). Ungültige Werte SHALL mit einer Meldung abgelehnt werden, die den Grund nennt. Die Kurzbeschreibung des Eintrags SHALL alle drei Werte nennen.

#### Scenario: Einstellungen ändern
- **GIVEN** die Playlist enthält einen Eintrag „Turmverteidigung“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 120 Sekunden, „Feld je Spieler“ und 30 Punkte einstellt
- **THEN** zeigen alle Teilnehmer in der Kurzbeschreibung des Eintrags „2:00 Min · Feld je Spieler · 30 Punkte“
- **AND** die Runde dieses Eintrags dauert 120 Sekunden, jeder Spieler hat ein eigenes Feld, und der Sieger bekommt 30 Punkte

#### Scenario: Ungültige Werte
- **GIVEN** ein Eintrag „Turmverteidigung“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 59 oder 601 Sekunden oder 0 oder 101 Punkte einstellen will
- **THEN** wird die Eingabe mit einer Meldung abgelehnt, die den Grund nennt
- **AND** der Eintrag behält seine bisherigen Einstellungen

### Requirement: Teamfelder
Mit Teamfeld SHALL das System zu Beginn einer Runde jedem Team, das Spieler in der Runde hat, ein leeres Teamfeld geben, das alle seine Spieler gemeinsam bebauen. Das Gegnerfeld jedes Spielers SHALL das Teamfeld des anderen Teams sein.

#### Scenario: Teamfelder
- **GIVEN** Team Rot spielt mit Anna und Ben, Team Blau mit Carla und Dirk, der Eintrag hat Teamfeld
- **WHEN** die Runde beginnt
- **THEN** gibt es zwei leere Teamfelder mit 15 Spalten und 14 Reihen, eines für Rot und eines für Blau
- **AND** Annas und Bens Monster gehen auf das Teamfeld von Blau, Carlas und Dirks auf das Teamfeld von Rot

### Requirement: Eigene Felder je Spieler
Mit „Feld je Spieler“ SHALL das System zu Beginn einer Runde jedem Spieler der Runde ein leeres eigenes Feld geben. Sein Gegnerfeld SHALL das Feld des Spielers im anderen Team sein, der dort an derselben Stelle der Reihenfolge der Runde steht; hat das andere Team weniger Spieler, SHALL die Zählung dort wieder von vorn beginnen. Ein Feld kann so das Gegnerfeld mehrerer Spieler sein.

#### Scenario: Gleich große Teams mit Feld je Spieler
- **GIVEN** Team Rot spielt mit Anna und Ben, Team Blau mit Carla und Dirk, der Eintrag hat „Feld je Spieler“
- **WHEN** die Runde beginnt
- **THEN** hat jeder der vier ein leeres Feld mit 7 Spalten und 14 Reihen
- **AND** Annas Gegnerfeld ist Carlas Feld, Bens Gegnerfeld Dirks Feld, Carlas Gegnerfeld Annas Feld und Dirks Gegnerfeld Bens Feld

#### Scenario: Ungleich große Teams mit Feld je Spieler
- **GIVEN** Team Rot spielt mit Anna, Ben und Emil, Team Blau mit Carla, der Eintrag hat „Feld je Spieler“
- **WHEN** die Runde beginnt
- **THEN** ist Carlas Feld das Gegnerfeld von Anna, Ben und Emil
- **AND** Carlas Gegnerfeld ist Annas Feld

### Requirement: Monsterfarben
Das System SHALL zu Beginn der Runde jedem Spieler der Runde zufällig eine eigene Monsterfarbe aus einer festen Liste von 12 Farben geben, verschieden für alle Spieler der Runde. Alle Monster SHALL dasselbe Aussehen haben und sich nur in der Farbe unterscheiden; ein Monster SHALL immer die Farbe des Spielers tragen, der es geschickt hat. Die Farbe SHALL bis zum Ende der Runde gleich bleiben.

#### Scenario: Farben verteilen
- **GIVEN** vier Spieler nehmen an der Runde teil
- **WHEN** die Runde beginnt
- **THEN** hat jeder der vier eine andere Monsterfarbe
- **AND** jedes Monster von Anna trägt auf allen Geräten Annas Farbe, auch auf dem Teamfeld, auf dem Monster von Anna und Ben zusammen laufen

#### Scenario: Neue Runde, neue Farben
- **GIVEN** in der ersten Runde Turmverteidigung hatte Anna Pink
- **WHEN** eine zweite Runde Turmverteidigung beginnt
- **THEN** werden die Farben neu ausgelost, und Anna kann eine andere Farbe haben

### Requirement: Münzen und Einkommen
Das System SHALL jedem Spieler zu Beginn der Runde 40 Münzen und in jedem Takt 2 Münzen geben, solange die Runde läuft und er an ihr teilnimmt. Mit Teamfeld SHALL alles in die gemeinsame Teamkasse seines Teams gehen, aus der jeder Spieler des Teams bauen und schicken darf; mit „Feld je Spieler“ hat jeder Spieler seine eigenen Münzen. Münzen SHALL nur in dieser Runde gelten.

#### Scenario: Einkommen über die Zeit
- **GIVEN** der Eintrag hat „Feld je Spieler“, und Anna hat in den ersten 10 Takten nichts ausgegeben
- **WHEN** der zehnte Takt vorüber ist
- **THEN** hat Anna 60 Münzen

#### Scenario: Teamkasse
- **GIVEN** der Eintrag hat Teamfeld, und Team Rot spielt mit Anna und Ben
- **WHEN** die Runde beginnt und 10 Takte vergehen, ohne dass Rot etwas ausgibt
- **THEN** hat die Teamkasse von Rot erst 80 und dann 120 Münzen
- **AND** baut Ben danach eine Kanone, hat die Teamkasse 90 Münzen, und Anna sieht das auf ihrem Handy

### Requirement: Preise
Eine Kanone SHALL 30 Münzen kosten, eine Barriere 10 und ein Monster 5. Bauen und Schicken SHALL den Preis sofort abziehen; reichen die Münzen nicht, SHALL der Wunsch mit „Dafür reichen die Münzen nicht.“ abgelehnt werden.

#### Scenario: Zu wenig Münzen
- **GIVEN** Anna hat 25 Münzen zur Verfügung
- **WHEN** sie eine Kanone bauen will
- **THEN** wird das mit „Dafür reichen die Münzen nicht.“ abgelehnt
- **AND** Anna hat weiter 25 Münzen

### Requirement: Bauen auf dem eigenen Spielfeld
Das System SHALL jedem Spieler der Runde erlauben, solange die Runde läuft, eine Kanone oder eine Barriere auf einen freien Platz außer Tor und Ziel seines Spielfelds zu bauen (Teamfeld seines Teams oder eigenes Feld). Ein Bau SHALL den Platz für Monster sperren, ab dem nächsten Takt wirken und bis zum Ende der Runde stehen. Auf ein fremdes Spielfeld SHALL niemand bauen können.

#### Scenario: Kanone bauen
- **GIVEN** der Eintrag hat „Feld je Spieler“, Carla hat 40 Münzen, und Spalte 3, Reihe 3 ihres Feldes ist frei
- **WHEN** Carla dort eine Kanone baut
- **THEN** steht dort ihre Kanone, und Carla hat 10 Münzen
- **AND** alle Teilnehmer sehen die Kanone auf Carlas Feld

#### Scenario: Gemeinsam bauen auf dem Teamfeld
- **GIVEN** der Eintrag hat Teamfeld, und die Teamkasse von Blau reicht
- **WHEN** Carla eine Barriere und Dirk gleich danach eine Kanone auf das Teamfeld von Blau baut
- **THEN** stehen beide Bauten auf dem Teamfeld von Blau, und die Kasse ist um 40 Münzen kleiner

### Requirement: Der Weg muss offen bleiben
Das System SHALL einen Bauwunsch ablehnen, wenn danach kein Weg mehr vom Tor zum Ziel führen würde oder ein Monster auf dem Feld keinen Weg mehr zum Ziel hätte, mit „Dann gäbe es keinen Weg mehr.“. Es SHALL dabei keine Münzen abziehen.

#### Scenario: Letzte Lücke zumachen
- **GIVEN** auf Carlas eigenem Feld stehen in Reihe 5 Barrieren in den Spalten 2 bis 7, und Spalte 1 von Reihe 5 ist frei
- **WHEN** Carla eine Barriere in Spalte 1, Reihe 5 bauen will
- **THEN** wird das mit „Dann gäbe es keinen Weg mehr.“ abgelehnt, und ihre Münzen bleiben

#### Scenario: Monster einsperren
- **GIVEN** auf Carlas Feld steht ein Monster in einer Ecke, zu der nur noch ein freier Platz führt
- **WHEN** Carla auf diesen Platz bauen will
- **THEN** wird das mit „Dann gäbe es keinen Weg mehr.“ abgelehnt

### Requirement: Ungültige Bauwünsche
Das System SHALL einen Bauwunsch ablehnen, ohne Münzen abzuziehen: auf einem Platz mit Kanone oder Barriere mit „Hier steht schon etwas.“, auf einem Platz, auf dem gerade ein Monster steht, mit „Hier ist gerade ein Monster.“, auf Tor oder Ziel mit „Tor und Ziel bleiben frei.“ und auf einem Platz außerhalb des Spielfelds mit „Diesen Platz gibt es nicht.“.

#### Scenario: Platz belegt
- **GIVEN** in Spalte 3, Reihe 3 von Carlas Feld steht eine Kanone
- **WHEN** Carla dort noch etwas bauen will
- **THEN** wird das mit „Hier steht schon etwas.“ abgelehnt, und ihre Münzen bleiben

#### Scenario: Auf ein Monster bauen
- **GIVEN** auf Carlas Feld steht ein Monster in Spalte 4, Reihe 6
- **WHEN** Carla dort eine Barriere bauen will
- **THEN** wird das mit „Hier ist gerade ein Monster.“ abgelehnt

#### Scenario: Auf das Tor bauen
- **GIVEN** Carla hat 40 Münzen
- **WHEN** sie eine Barriere auf das Tor ihres Feldes bauen will
- **THEN** wird das mit „Tor und Ziel bleiben frei.“ abgelehnt

### Requirement: Monster schicken
Das System SHALL jedem Spieler der Runde erlauben, solange die Runde läuft, ein Monster auf sein Gegnerfeld zu schicken. Ein geschicktes Monster SHALL im nächsten Takt auf dem Tor des Gegnerfelds erscheinen. Ohne Gegnerfeld SHALL das Schicken mit „Es gibt kein Gegnerfeld.“ abgelehnt werden.

#### Scenario: Monster schicken
- **GIVEN** der Eintrag hat „Feld je Spieler“, Anna hat 40 Münzen, und ihr Gegnerfeld ist Carlas Feld
- **WHEN** Anna ein Monster schickt
- **THEN** hat Anna 35 Münzen
- **AND** im nächsten Takt steht das Monster auf dem Tor von Carlas Feld, in Annas Farbe

### Requirement: Höchstzahl an Monstern
Auf einem eigenen Feld SHALL es höchstens 30 Monster geben, auf einem Teamfeld höchstens 60, mitgezählt die geschickten, die noch nicht erschienen sind. Darüber SHALL das Schicken mit „Das Feld von ‹Name› ist voll.“ abgelehnt werden, mit dem Spitznamen oder „Team Rot“ und „Team Blau“.

#### Scenario: Gegnerfeld voll
- **GIVEN** der Eintrag hat „Feld je Spieler“, und auf Carlas Feld stehen 30 Monster
- **WHEN** Anna ein weiteres Monster schicken will
- **THEN** wird das mit „Das Feld von Carla ist voll.“ abgelehnt, und Anna behält ihre Münzen

### Requirement: Wege der Monster
Ein Monster SHALL in jedem Takt einen Platz auf seinem Weg zum Ziel weitergehen, also auf dem kürzesten Weg über Plätze ohne Kanone und Barriere. Gibt es mehrere gleich kurze Wege, SHALL es zuerst nach unten gehen, dann nach links, dann nach rechts, dann nach oben. Der Weg SHALL in jedem Takt neu bestimmt werden, sodass ein neuer Bau die Monster sofort umleitet. Mehrere Monster SHALL auf einem Platz stehen dürfen.

#### Scenario: Leeres Feld
- **GIVEN** Carlas eigenes Feld hat keine Bauten
- **WHEN** ein Monster auf dem Tor erscheint
- **THEN** läuft es die Spalte 4 gerade nach unten und bricht 14 Takte nach seinem Erscheinen durch

#### Scenario: Barrieren verlängern den Weg
- **GIVEN** auf Carlas eigenem Feld stehen in Reihe 5 Barrieren in den Spalten 2 bis 7 und sonst nichts
- **WHEN** ein Monster auf dem Tor erscheint
- **THEN** läuft es bis Reihe 4, dort nach links zu Spalte 1, durch die Lücke in Reihe 5 und in Reihe 6 zurück zu Spalte 4
- **AND** es bricht 20 Takte nach seinem Erscheinen durch statt nach 14

#### Scenario: Umleiten unterwegs
- **GIVEN** ein Monster steht auf Carlas leerem Feld in Spalte 4, Reihe 6
- **WHEN** Carla eine Barriere in Spalte 4, Reihe 7 baut
- **THEN** geht das Monster im nächsten Takt nach links auf Spalte 3, Reihe 6 und dann um die Barriere herum weiter

### Requirement: Ablauf eines Takts
Das System SHALL je Sekunde Spielzeit einen Takt mit diesen Schritten in dieser Reihenfolge ausführen: 1. jeder Spieler bekommt sein Einkommen; 2. jedes Monster geht einen Platz auf seinem Weg weiter, und ein Monster, das auf dem Ziel steht, verlässt das Feld als Durchbruch; 3. die seit dem letzten Takt geschickten Monster erscheinen auf dem Tor; 4. die Kanonen schießen, und Monster ohne Lebenspunkte verschwinden.

#### Scenario: Durchbruch
- **GIVEN** Carlas Feld hat keine Bauten, und ein Monster von Anna steht auf dem Ziel
- **WHEN** der nächste Takt läuft
- **THEN** verlässt das Monster Carlas Feld
- **AND** Team Rot hat einen Durchbruch mehr, und Carlas Feld zeigt einen durchgelassenen mehr

### Requirement: Wirkung der Kanone
Eine Kanone SHALL in jedem Takt, beginnend mit dem Takt nach ihrem Bau, genau ein Monster in ihrer Reichweite mit 10 Schaden treffen. Ihre Reichweite SHALL alle Plätze umfassen, die in Spalte und Reihe höchstens 2 von ihrem Platz entfernt sind. Sie SHALL das Monster in Reichweite treffen, das den kürzesten Weg zum Ziel vor sich hat, bei Gleichstand das, das zuerst geschickt wurde. Ein Monster SHALL mit 40 Lebenspunkten erscheinen.

#### Scenario: Eine Kanone hält ein einzelnes Monster auf
- **GIVEN** Carla hat auf ihrem eigenen Feld nur eine Kanone in Spalte 3, Reihe 3
- **WHEN** Anna ein Monster auf Carlas Feld schickt
- **THEN** wird das Monster in 4 Takten auf den Reihen 1 bis 4 getroffen und auf Reihe 4 zerstört
- **AND** es gibt keinen Durchbruch

#### Scenario: Zwei Monster gegen eine Kanone
- **GIVEN** Carla hat auf ihrem eigenen Feld nur eine Kanone in Spalte 3, Reihe 3
- **WHEN** Anna zwei Monster zugleich auf Carlas Feld schickt
- **THEN** zerstört die Kanone das erste Monster auf Reihe 4
- **AND** das zweite Monster läuft mit 30 Lebenspunkten aus ihrer Reichweite und bricht unten durch

#### Scenario: Kanone zielt auf das Monster, das dem Ziel am nächsten ist
- **GIVEN** Carla hat eine Kanone in Spalte 5, Reihe 3, und in einem Takt stehen nach dem Gehen Monster auf Spalte 4, Reihe 2 und Spalte 4, Reihe 4 ihres sonst leeren Feldes
- **WHEN** die Kanone in diesem Takt schießt
- **THEN** trifft sie das Monster auf Reihe 4

#### Scenario: Neues Monster wird im selben Takt getroffen
- **GIVEN** Carla hat eine Kanone in Spalte 3, Reihe 2, und Anna hat gerade ein Monster geschickt
- **WHEN** der nächste Takt läuft
- **THEN** erscheint das Monster auf dem Tor und hat nach dem Takt 30 Lebenspunkte

### Requirement: Abpfiff
Das System SHALL die Runde nach Ablauf der Spieldauer abpfeifen: Danach SHALL niemand mehr bauen oder schicken, und kein Takt läuft mehr. Das Ergebnis SHALL nach dem Abpfiff 8 Sekunden lang mit den eingefrorenen Feldern zu sehen sein; dann SHALL die Runde enden.

#### Scenario: Nach dem Abpfiff
- **GIVEN** die Spieldauer ist abgelaufen, und das Ergebnis wird gezeigt
- **WHEN** Anna eine Kanone bauen oder ein Monster schicken will
- **THEN** bietet ihr Handy das nicht mehr an, und ein trotzdem geschickter Wunsch wird abgelehnt

### Requirement: Wertung
Das Team mit mehr Durchbrüchen SHALL die eingestellten Punkte bekommen, bei Gleichstand, auch bei 0 zu 0, jedes der beiden Teams. Monster, die beim Abpfiff noch auf einem Feld stehen, SHALL nicht zählen. Die Punkte SHALL am Ende der Runde an den Abend gehen, wo sie mit dem Multiplikator des Eintrags gutgeschrieben werden.

#### Scenario: Mehr Durchbrüche gewinnen
- **GIVEN** eine Runde mit Standardeinstellungen und Multiplikator 1, Team Rot hat 7 Durchbrüche, Team Blau 4
- **WHEN** die Spieldauer abläuft
- **THEN** zeigen alle Geräte „Rot gewinnt 7 : 4“ mit den eingefrorenen Feldern
- **AND** nach 8 Sekunden endet die Runde, und Team Rot bekommt 20 Punkte, Team Blau 0

#### Scenario: Gleichstand
- **GIVEN** beide Teams haben 3 Durchbrüche
- **WHEN** die Spieldauer abläuft
- **THEN** bekommen Team Rot und Team Blau je 20 Punkte

#### Scenario: Monster kurz vor dem Ziel
- **GIVEN** ein Monster von Anna steht beim Abpfiff auf dem Ziel von Carlas Feld
- **WHEN** die Runde endet
- **THEN** zählt es nicht als Durchbruch

### Requirement: Für alle sichtbar
Das System SHALL allen Teilnehmern und jeder Zuschaueransicht alle Spielfelder mit Bauten, Monstern samt Lebenspunkten, Absender und Farbe, den Weg der Monster auf jedem Feld, die Münzen jedes Spielers oder jeder Teamkasse, die Gegnerfelder und die Durchbrüche beider Teams zeigen. Die Turmverteidigung hat nichts Verdecktes.

#### Scenario: Gegner schaut zu
- **GIVEN** der Eintrag hat „Feld je Spieler“, und Anna hat 22 Münzen und zwei Kanonen
- **WHEN** Carla auf ihr Handy schaut
- **THEN** sieht sie Annas Feld mit beiden Kanonen und Annas 22 Münzen

#### Scenario: Neu geladen
- **GIVEN** Carla hat zwei Kanonen und 14 Münzen, und auf ihrem Feld laufen drei Monster
- **WHEN** Carla ihr Handy neu lädt
- **THEN** sieht sie dasselbe Feld mit beiden Kanonen, 14 Münzen und den drei Monstern auf dem Stand des letzten Takts

### Requirement: Sicht auf dem Handy
Jedes Handy SHALL das Spielfeld groß zeigen, auf das der Spieler baut, mit Münzen und Einkommen, Gegnerfeld, Durchbrüchen beider Teams und Knöpfen für Kanone, Barriere und Monster mit Preis, jeder nur bedienbar, wenn der Spieler ihn gerade bezahlen und anwenden kann. Ein Tipp auf „Monster“ SHALL sofort ein Monster schicken. Daneben oder darunter SHALL es die anderen Felder klein zeigen, das Gegnerfeld hervorgehoben. So ist die Runde ohne Hauptbildschirm spielbar.

#### Scenario: Online ohne Hauptbildschirm
- **GIVEN** vier Spieler spielen jeder an seinem eigenen Gerät, der Eintrag hat Teamfeld, und keine Zuschaueransicht ist geöffnet
- **WHEN** Anna auf ihr Gerät schaut
- **THEN** sieht sie das Teamfeld von Rot groß mit der Teamkasse und den Knöpfen
- **AND** das Teamfeld von Blau klein mit ihren und Bens Monstern darauf

### Requirement: Bauvorschau auf dem Handy
Nach Wahl von Kanone oder Barriere und dem Antippen eines Platzes SHALL das Handy den Bau als Vorschau zeigen, mit dem neuen Weg der Monster und wie viele Plätze er länger wird; erst „Bauen“ SHALL den Bau schicken. Wäre der Weg danach zu, SHALL die Vorschau das zeigen und „Bauen“ nicht bedienbar sein.

#### Scenario: Barriere mit Vorschau
- **GIVEN** am Tisch ist eine Zuschaueransicht geöffnet, und Carla spielt mit 40 Münzen am Handy
- **WHEN** Carla „Barriere“ wählt und einen freien Platz antippt
- **THEN** zeigt ihr Handy die Barriere als Vorschau auf dem Platz, den neuen Weg der Monster und „Weg +‹n› Plätze“
- **AND** erst mit „Bauen“ steht die Barriere, und Carla hat 30 Münzen

#### Scenario: Vorschau mit verschlossenem Weg
- **GIVEN** eine Barriere auf dem angetippten Platz würde die letzte Lücke schließen
- **WHEN** Carla den Platz antippt
- **THEN** zeigt die Vorschau den Platz rot mit „Hier nicht: Weg wäre zu“
- **AND** „Bauen“ ist nicht bedienbar

### Requirement: Sicht auf dem Hauptbildschirm
Eine Zuschaueransicht SHALL alle Spielfelder nebeneinander zeigen, Team Rot links und Team Blau rechts, jedes mit Name, Münzen oder Teamkasse, Gegnerfeld, Bauten, dem Weg der Monster und den Monstern in ihren Farben, dazu die Durchbrüche beider Teams, ohne Eingabe und ohne Scrollen. Mit Teamfeld SHALL sie bei jedem Teamfeld die Spieler des Teams mit ihren Monsterfarben nennen.

#### Scenario: Hauptbildschirm mit vollem Raum
- **GIVEN** eine Zuschaueransicht ist auf einem Bildschirm mit 1920 × 1080 Bildpunkten geöffnet, der Eintrag hat „Feld je Spieler“, und 12 Spieler spielen die Runde
- **WHEN** die Runde läuft
- **THEN** zeigt sie alle 12 Spielfelder ohne Scrollen nebeneinander, Team Rot links, Team Blau rechts
- **AND** jedes Feld mit Name, Münzen, Bauten und Monstern

#### Scenario: Hauptbildschirm mit Teamfeldern
- **GIVEN** eine Zuschaueransicht ist geöffnet, und der Eintrag hat Teamfeld
- **WHEN** die Runde läuft
- **THEN** zeigt sie die beiden Teamfelder groß nebeneinander, jedes mit Teamkasse und den Spielern des Teams in ihren Monsterfarben

### Requirement: Anhalten und später Beitritt
Im angehaltenen Spiel SHALL niemand bauen oder schicken, kein Takt laufen und keine Spielzeit vergehen. Wer während der Runde dazukommt, SHALL ab der nächsten Runde mitspielen. Wer die Verbindung verliert, SHALL weiter teilnehmen; sein Feld bleibt, seine Kanonen schießen weiter, und sein Einkommen läuft weiter.

#### Scenario: Anhalten
- **GIVEN** die Runde hat noch 90 Sekunden, und auf Carlas Feld steht ein Monster in Spalte 4, Reihe 6
- **WHEN** der Raum-Admin das Spiel anhält, Carla eine Barriere bauen will und der Raum-Admin später fortsetzt
- **THEN** wird Carlas Bau während der Pause nicht angenommen, und das Monster steht weiter auf seinem Platz
- **AND** nach dem Fortsetzen bleiben 90 Sekunden

#### Scenario: Später Beitritt
- **GIVEN** eine Runde Turmverteidigung läuft
- **WHEN** Fritz Team Rot beitritt
- **THEN** darf Fritz in dieser Runde weder bauen noch schicken, auch nicht auf das Teamfeld von Rot
- **BUT** in der nächsten Runde spielt er mit

#### Scenario: Verbindung verloren
- **GIVEN** der Eintrag hat „Feld je Spieler“, und Carla hat eine Kanone und 20 Münzen
- **WHEN** Carlas Handy die Verbindung verliert und 5 Takte vergehen
- **THEN** schießt ihre Kanone weiter auf Monster in Reichweite
- **AND** Carla hat 30 Münzen, wenn sie zurückkommt

### Requirement: Entfernte Spieler
Wird ein Spieler entfernt, SHALL er kein Einkommen mehr bekommen, und seine geschickten Monster, die noch nicht erschienen sind, SHALL verfallen; Monster von ihm, die schon laufen, laufen weiter. Mit Teamfeld SHALL das Teamfeld samt Teamkasse bleiben, solange das Team noch Spieler hat. Gezählte Durchbrüche SHALL bleiben. Hat ein Team keinen Spieler mehr, SHALL die Runde bis zum Ende der Spieldauer weiterlaufen.

#### Scenario: Spieler wird entfernt, Teamfeld
- **GIVEN** der Eintrag hat Teamfeld, und Team Blau spielt mit Carla und Dirk
- **WHEN** der Raum-Admin Carla entfernt
- **THEN** bleibt das Teamfeld von Blau mit allen Bauten und der Teamkasse
- **AND** die Teamkasse bekommt ab dem nächsten Takt nur noch 2 Münzen je Takt

#### Scenario: Ein Team ohne Spieler
- **GIVEN** Team Blau spielt nur mit Carla
- **WHEN** der Raum-Admin Carla entfernt
- **THEN** läuft die Runde bis zum Ende der Spieldauer weiter
- **AND** Annas Knopf zum Schicken ist nicht bedienbar, und ein trotzdem geschickter Wunsch wird mit „Es gibt kein Gegnerfeld.“ abgelehnt

### Requirement: Entfernte Spieler mit Feld je Spieler
Mit „Feld je Spieler“ SHALL das Feld eines entfernten Spielers mit allen Bauten und Monstern darauf verschwinden, und die Gegnerfelder SHALL nach der Regel aus „Eigene Felder je Spieler“ unter den übrigen Spielern neu gelten.

#### Scenario: Spieler wird entfernt, Feld je Spieler
- **GIVEN** der Eintrag hat „Feld je Spieler“, Team Rot spielt mit Anna und Ben, Team Blau mit Carla und Dirk, und Team Rot hat schon 2 Durchbrüche auf Carlas Feld
- **WHEN** der Raum-Admin Carla entfernt
- **THEN** verschwindet Carlas Feld mit allem darauf
- **AND** Annas und Bens Gegnerfeld ist Dirks Feld, und Dirk steht in Team Blau jetzt vorn, sein Gegnerfeld ist Annas Feld
- **AND** Team Rot hat weiter 2 Durchbrüche

### Requirement: Bots spielen mit
Das System SHALL Bots in der Turmverteidigung mitspielen lassen, mit Teamfeld und mit Feld je Spieler. Ein Bot SHALL Kanonen und Barrieren bauen und Monster in Wellen schicken, mit denselben Prüfungen wie ein Spieler und mit einer Pause zwischen zwei Zügen. Er SHALL höchstens so viele Münzen ausgeben, wie er selbst eingebracht hat. Je höher seine Stärke, desto besser SHALL er bauen und desto schneller handeln.

#### Scenario: Allein gegen einen Bot
- **GIVEN** Anna spielt allein in Team Rot, ein Bot in Team Blau
- **WHEN** die Runde beginnt
- **THEN** hat Team Blau ein Feld, auf das Anna Monster schicken kann
- **AND** der Bot baut darauf und schickt Monster auf Annas Feld

#### Scenario: Bot im eigenen Team
- **GIVEN** Anna und ein Bot teilen sich ein Teamfeld
- **WHEN** Anna nichts ausgibt
- **THEN** bleiben ihre Startmünzen und ihr Einkommen in der Teamkasse

### Requirement: Laufende Runde übersteht einen Neustart
Das System SHALL eine laufende Runde Turmverteidigung nach einem Neustart des Servers mit denselben Spielfeldern, Bauten, Monstern samt Farben, Münzen, Durchbrüchen und derselben Restzeit fortsetzen, sobald der Raum-Admin den angehaltenen Abend fortsetzt.

#### Scenario: Neustart mitten im Spiel
- **GIVEN** es bleiben 75 Sekunden, Carla hat 14 Münzen und zwei Kanonen in Spalte 1, und auf ihrem Feld steht ein Monster in Spalte 4, Reihe 7
- **WHEN** der Server neu startet und der Raum-Admin den Abend fortsetzt
- **THEN** läuft die Runde mit 75 Sekunden weiter
- **AND** Carla hat 14 Münzen und zwei Kanonen, und das Monster geht im nächsten Takt auf Reihe 8
