# Spec Delta

## Purpose

Das Musikquiz ist ein Rundentyp, in dem kurze Ausschnitte von Liedern laufen und wer ein Lied zuerst erkennt, buzzert und Titel oder Interpret tippt. Es legt Verfügbarkeit, Einstellungen, Ablauf in Stufen, den gleichzeitigen Start der Ausschnitte, Abgleich und Wertung der Antworten, Auflösung, Ton auf Hauptbildschirm und Handys, Sichten in beiden Spielmodi und das Verbergen von Lied und längeren Ausschnitten fest.

Begriffe in dieser Spec: Eine **Hörprobe** ist der 30 Sekunden lange Ausschnitt, den Deezer zu einem Lied anbietet. Eine **Stufe** ist ein Abschnitt eines Liedes, in dem die ersten Sekunden der Hörprobe laufen: Stufe 1 die ersten 2 Sekunden, Stufe 2 die ersten 5, Stufe 3 die ersten 10, Stufe 4 die ersten 20. Der **Ausschnitt** einer Stufe ist genau dieser Teil der Hörprobe. Der **Vorlauf** ist die kurze Zeit vor einem Ausschnitt, in der die Geräte ihn laden. Die **Nachhörzeit** sind die 5 Sekunden nach dem Ende eines Ausschnitts, in denen noch gebuzzert werden darf. Die **Auflösung** ist der Abschnitt nach einem Lied, in dem alle sehen, welches Lied es war. Als Beispiel dient „99 Luftballons“ von Nena (1983). Team Rot sind Anna und Ben, Team Blau Carla und Dirk.

## ADDED Requirements

### Requirement: Musikquiz in der Auswahl
Das System SHALL den Rundentyp „Musikquiz“ in der Auswahl der Rundentypen nur anbieten, solange der Hauptadmin das Musikquiz eingeschaltet hat und der Katalog der Lieder mindestens ein auswählbares Lied hat. Eine Änderung SHALL ohne Neustart des Servers gelten. Ein neuer Eintrag SHALL mit den Standardeinstellungen beginnen. Solange das Musikquiz ausgeschaltet ist, MUST der Server keine Verbindung zu Deezer aufbauen, außer für eine Runde, die vor dem Ausschalten begonnen hat.

#### Scenario: Musikquiz aufnehmen
- **GIVEN** das Musikquiz ist eingeschaltet, und der Katalog hat auswählbare Lieder
- **WHEN** der Raum-Admin „Musikquiz“ zur Playlist hinzufügt
- **THEN** steht am Ende der Playlist ein Eintrag „Musikquiz“ mit 5 Liedern aus allen Paketen, gemischter Schwierigkeit, „nur Titel“ und „Ton auf jedem Gerät“

#### Scenario: Musikquiz ausgeschaltet
- **GIVEN** der Hauptadmin hat das Musikquiz nicht eingeschaltet
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** erscheint „Musikquiz“ dort nicht
- **AND** der Server fragt Deezer nicht an

#### Scenario: Leerer Katalog
- **GIVEN** das Musikquiz ist eingeschaltet, aber kein Lied des Katalogs ist auswählbar
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** erscheint „Musikquiz“ dort nicht

#### Scenario: Im laufenden Betrieb eingeschaltet
- **GIVEN** das Musikquiz ist ausgeschaltet, und ein Raum ist in der Lobby
- **WHEN** der Hauptadmin das Musikquiz einschaltet
- **THEN** kann der Raum-Admin „Musikquiz“ ohne Neustart des Servers in die Playlist aufnehmen

#### Scenario: Ausgeschaltet, Eintrag noch in der Playlist
- **GIVEN** eine Playlist enthält einen Eintrag „Musikquiz“
- **WHEN** der Hauptadmin das Musikquiz ausschaltet
- **THEN** wird „Musikquiz“ nicht mehr zur Auswahl angeboten
- **BUT** der Eintrag bleibt in der Playlist, und seine Runde endet beim Start nach einem Hinweis für alle ohne Punkte

### Requirement: Einstellungen des Musikquiz
Das System SHALL je Playlist-Eintrag des Musikquiz diese Einstellungen führen, Standard zuerst: Zahl der Lieder (5, erlaubt 1 bis 10), Paket (alle oder eines des Katalogs), Schwierigkeit (gemischt, leicht, mittel, schwer), was zählt (nur Titel, Titel oder Interpret) und wo der Ton spielt (auf jedem Gerät, nur auf dem Hauptbildschirm). Ungültige Werte SHALL mit einer Meldung abgelehnt werden, die den Grund nennt. Die Einstellungen SHALL Deezer als Quelle der Hörproben nennen.

#### Scenario: Einstellungen ändern
- **GIVEN** die Playlist enthält einen Eintrag „Musikquiz“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 3 Lieder aus „Hits der 80er“, leicht, „Titel oder Interpret“ und „Ton nur auf dem Hauptbildschirm“ einstellt
- **THEN** zeigen alle Teilnehmer diese Einstellungen in der Kurzbeschreibung des Eintrags
- **AND** die Runde dieses Eintrags wird genau so gespielt

#### Scenario: Ungültige Zahl der Lieder
- **GIVEN** ein Eintrag „Musikquiz“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 0 oder 11 Lieder einstellen will
- **THEN** wird die Eingabe mit einer Meldung abgelehnt, die den Grund nennt
- **AND** der Eintrag behält seine bisherigen Einstellungen

#### Scenario: Unbekanntes Paket
- **GIVEN** ein Eintrag „Musikquiz“
- **WHEN** ein Paket eingestellt werden soll, das es im Katalog nicht gibt
- **THEN** wird die Eingabe abgelehnt

#### Scenario: Pakete zur Auswahl
- **GIVEN** der Katalog nennt 7 Pakete mit auswählbaren Liedern
- **WHEN** der Raum-Admin die Einstellungen eines Eintrags „Musikquiz“ öffnet
- **THEN** kann er „Alle Pakete“ oder eines dieser 7 Pakete mit seinem Anzeigenamen wählen
- **AND** er sieht den Hinweis, dass die Hörproben von Deezer kommen

### Requirement: Lieder der Runde aus dem Katalog
Das System SHALL zu Beginn einer Runde Musikquiz so viele Lieder aus dem Katalog wählen, wie eingestellt sind, nach Paket und Schwierigkeit des Eintrags, und jedes als gespielt vermerken. Ein Lied, zu dem Deezer beim Start keine Hörprobe liefert, SHALL durch ein anderes ersetzt werden. Bleiben weniger Lieder, SHALL die Runde nur diese spielen; bleibt keines, SHALL sie nach einem Hinweis ohne Punkte enden.

#### Scenario: Lieder aus einem Paket
- **GIVEN** ein Eintrag „Musikquiz“ mit 3 Liedern aus „Deutsche Hits“
- **WHEN** diese Runde beginnt
- **THEN** spielt sie nacheinander 3 Lieder aus „Deutsche Hits“
- **AND** alle 3 sind im Katalog als gespielt vermerkt

#### Scenario: Keine Wiederholung im selben Abend
- **GIVEN** eine Playlist mit zwei Einträgen „Musikquiz“ und ein Katalog mit genug auswählbaren Liedern
- **WHEN** beide Runden gespielt werden
- **THEN** kommt kein Lied der ersten Runde in der zweiten vor

#### Scenario: Hörprobe fehlt
- **GIVEN** ein Eintrag „Musikquiz“ mit 5 Liedern, und Deezer liefert für eines der ausgewählten Lieder keine Hörprobe
- **WHEN** die Runde beginnt
- **THEN** spielt sie 5 Lieder, darunter ein Ersatz für das Lied ohne Hörprobe
- **AND** der Katalog vermerkt, dass die Hörprobe dieses Liedes fehlte

#### Scenario: Katalog reicht nicht
- **GIVEN** der Katalog hat nur noch 2 auswählbare Lieder
- **WHEN** eine Runde „Musikquiz“ mit 5 Liedern beginnt
- **THEN** spielt sie diese 2 Lieder und endet danach

### Requirement: Ablauf eines Liedes in Stufen
Das System SHALL jedes Lied mit Stufe 1 beginnen. Jede Stufe SHALL aus Vorlauf, Ausschnitt und Nachhörzeit bestehen. Der Vorlauf SHALL vor dem ersten Lied einer Runde 10 Sekunden dauern, vor Stufe 1 der übrigen Lieder 5 und vor jeder weiteren Stufe 2 Sekunden; in ihm SHALL niemand buzzern können. Buzzert bis zum Ende der Nachhörzeit niemand, SHALL die nächste Stufe beginnen, nach Stufe 4 die Auflösung ohne Punkte.

#### Scenario: Niemand erkennt das Lied
- **GIVEN** das zweite Lied einer Runde beginnt
- **WHEN** niemand buzzert
- **THEN** laufen nacheinander je nach einem Vorlauf die Ausschnitte von 2, 5, 10 und 20 Sekunden, jeder vom Anfang der Hörprobe
- **AND** nach der Nachhörzeit von Stufe 4 wird das Lied ohne Punkte aufgelöst

#### Scenario: Vorlauf des ersten Liedes
- **GIVEN** eine Runde „Musikquiz“ beginnt
- **WHEN** alle auf ihr Gerät schauen
- **THEN** sehen sie 10 Sekunden lang „Gleich geht es los“ mit der Restzeit
- **AND** erst danach läuft der erste Ausschnitt

#### Scenario: Buzzern im Vorlauf
- **GIVEN** der Vorlauf vor Stufe 2 läuft
- **WHEN** Anna buzzern will
- **THEN** sieht sie keinen Buzzer, und ein trotzdem geschicktes Buzzern wird abgelehnt

#### Scenario: Buzzern in der Nachhörzeit
- **GIVEN** der Ausschnitt von Stufe 1 ist vor 3 Sekunden zu Ende gegangen
- **WHEN** Carla buzzert
- **THEN** darf Carla antworten, und das Lied ist 40 Punkte wert

### Requirement: Gleicher Start auf allen Geräten
Das System SHALL den Ausschnitt einer Stufe allen Geräten mit Beginn des Vorlaufs zum Laden geben und den Beginn des Ausschnitts allen im selben Moment melden. Ein Gerät mit Ton SHALL ihn mit dieser Meldung abspielen; hat es ihn erst später geladen, SHALL es an der laufenden Stelle einsetzen und nach dem Ende des Ausschnitts nichts mehr spielen. Buzzert jemand, SHALL der Ton auf allen Geräten verstummen.

#### Scenario: Alle Geräte fertig geladen
- **GIVEN** vier Spieler spielen online, und alle Geräte haben den Ausschnitt von Stufe 1 im Vorlauf geladen
- **WHEN** der Vorlauf endet
- **THEN** beginnt der Ausschnitt auf allen vier Geräten im selben Moment

#### Scenario: Langsames Gerät
- **GIVEN** Dirks Gerät hat den Ausschnitt von Stufe 3 beim Ende des Vorlaufs noch nicht geladen
- **WHEN** es ihn 4 Sekunden nach dem Beginn geladen hat
- **THEN** spielt Dirks Gerät den Ausschnitt ab Sekunde 4 bis zu seinem Ende
- **AND** der Ausschnitt endet auf Dirks Gerät zur selben Zeit wie auf den anderen

#### Scenario: Zu spät für den kurzen Ausschnitt
- **GIVEN** Dirks Gerät hat den Ausschnitt von Stufe 1 beim Ende des Vorlaufs noch nicht geladen
- **WHEN** es ihn erst nach 3 Sekunden geladen hat
- **THEN** spielt Dirks Gerät für diese Stufe nichts
- **AND** Dirk darf trotzdem buzzern

#### Scenario: Buzzern stoppt den Ton
- **GIVEN** der Ausschnitt von Stufe 3 läuft auf dem Hauptbildschirm und allen Handys
- **WHEN** Anna buzzert
- **THEN** verstummt der Ausschnitt auf allen Geräten

#### Scenario: Neu geladen während eines Ausschnitts
- **GIVEN** der Ausschnitt von Stufe 4 läuft
- **WHEN** Ben sein Handy neu lädt
- **THEN** spielt Bens Handy diesen Ausschnitt nicht nach
- **BUT** den Ausschnitt der nächsten Stufe oder des nächsten Liedes spielt es wieder

### Requirement: Buzzern und Antwort
Das System SHALL jedem Spieler der Runde beider Teams erlauben zu buzzern, solange ein Ausschnitt oder seine Nachhörzeit läuft, niemand antwortet und er für dieses Lied nicht gesperrt ist. Wer zuerst buzzert, SHALL allein binnen 20 Sekunden eine Antwort tippen dürfen. Während er antwortet, SHALL kein Ausschnitt laufen, und alle SHALL sehen, wer antwortet, und die Zeit dafür. Eine Antwort mit mehr als 100 Zeichen SHALL mit einer Meldung abgelehnt werden.

#### Scenario: Erster Buzzer antwortet
- **GIVEN** der Ausschnitt von Stufe 2 läuft, und niemand antwortet
- **WHEN** Anna aus Team Rot buzzert und kurz danach Carla aus Team Blau
- **THEN** darf nur Anna eine Antwort tippen
- **AND** alle sehen, dass Anna antwortet, und die verbleibende Zeit dafür

#### Scenario: Antwort nur vom Buzzerer
- **GIVEN** Anna hat gebuzzert und antwortet
- **WHEN** Carla eine Antwort abschickt
- **THEN** wird Carlas Antwort nicht gewertet

#### Scenario: Zu lange Antwort
- **GIVEN** Anna hat gebuzzert und antwortet
- **WHEN** sie mehr als 100 Zeichen abschickt
- **THEN** wird die Eingabe mit einer Meldung abgelehnt
- **AND** Anna darf weiter antworten, solange ihre Zeit läuft

#### Scenario: Neu beigetretener Spieler
- **GIVEN** Fritz ist während der laufenden Runde „Musikquiz“ Team Rot beigetreten
- **WHEN** ein Ausschnitt läuft
- **THEN** sieht Fritz keinen Buzzer und spielt erst ab der nächsten Runde mit

### Requirement: Falsche Antwort sperrt den Spieler
Das System SHALL eine falsche Antwort und eine abgelaufene Antwortzeit gleich behandeln: Alle SHALL sehen, wer was getippt hat, dieser Spieler SHALL für den Rest dieses Liedes nicht mehr buzzern dürfen, und für die übrigen SHALL die nächste Stufe beginnen; nach einer falschen Antwort in Stufe 4 SHALL Stufe 4 noch einmal laufen. Sind alle Spieler der Runde für dieses Lied gesperrt, SHALL das Lied ohne Punkte aufgelöst werden. Die Sperre SHALL nur für dieses Lied gelten.

#### Scenario: Falsch geraten
- **GIVEN** Anna antwortet in Stufe 2 auf „99 Luftballons“
- **WHEN** sie „Nur geträumt“ abschickt
- **THEN** sehen alle, dass Anna „Nur geträumt“ getippt hat und das falsch ist
- **AND** Anna sieht keinen Buzzer mehr für dieses Lied
- **AND** nach dem Vorlauf läuft der Ausschnitt von Stufe 3, und die anderen dürfen buzzern

#### Scenario: Zeit zum Antworten läuft ab
- **GIVEN** Anna hat in Stufe 1 gebuzzert
- **WHEN** 20 Sekunden vergehen, ohne dass sie eine Antwort abschickt
- **THEN** ist Anna für dieses Lied gesperrt
- **AND** Stufe 2 beginnt

#### Scenario: Falsch in Stufe 4
- **GIVEN** Ben antwortet in Stufe 4 falsch
- **WHEN** seine Antwort gewertet ist
- **THEN** läuft der Ausschnitt von Stufe 4 nach einem Vorlauf noch einmal, und Anna, Carla und Dirk dürfen buzzern

#### Scenario: Alle gesperrt
- **GIVEN** Anna, Ben und Carla sind für ein Lied gesperrt
- **WHEN** auch Dirk falsch antwortet
- **THEN** wird das Lied ohne Punkte aufgelöst

#### Scenario: Sperre gilt nur für dieses Lied
- **GIVEN** Anna wurde bei einem Lied gesperrt
- **WHEN** das nächste Lied beginnt
- **THEN** darf Anna wieder buzzern

### Requirement: Abgleich der Antwort
Das System SHALL eine Antwort als richtig werten, wenn sie dem Titel oder einem weiteren Titel des Liedes aus dem Katalog entspricht, bei „Titel oder Interpret“ auch dem Interpreten oder einem weiteren Interpreten. Es SHALL tolerant sein wie der Titelabgleich der Filmplakate und Zusätze wie „(Remastered)“, „- Radio Edit“ oder „feat. …“ auf beiden Seiten übergehen. Ein einzelner Teil eines Namens aus mehreren Teilen SHALL nur genügen, wenn der Katalog ihn nennt.

#### Scenario: Schreibweise
- **GIVEN** das Lied ist „99 Luftballons“, und der Katalog nennt „Neunundneunzig Luftballons“ als weiteren Titel
- **WHEN** Anna „neunundneunzig luftballons“ abschickt
- **THEN** ist die Antwort richtig

#### Scenario: Zusatz in Klammern
- **GIVEN** das Lied ist „Sweet Dreams (Are Made of This)“ von Eurythmics
- **WHEN** Anna „Sweet Dreams“ oder „Sweet Dreams (Remastered)“ abschickt
- **THEN** ist die Antwort richtig

#### Scenario: Zusatz feat.
- **GIVEN** das Lied ist „Crazy in Love“ von „Beyoncé feat. Jay-Z“, und es zählt Titel oder Interpret
- **WHEN** Anna „Beyonce“ abschickt
- **THEN** ist die Antwort richtig

#### Scenario: Kleiner Tippfehler
- **GIVEN** das Lied ist „Bohemian Rhapsody“
- **WHEN** Anna „Bohemian Rapsody“ abschickt
- **THEN** ist die Antwort richtig

#### Scenario: Kurzer Titel verlangt genaue Schreibweise
- **GIVEN** das Lied ist „Kiss“ von Prince
- **WHEN** Anna „Kids“ abschickt
- **THEN** ist die Antwort falsch

#### Scenario: Interpret zählt nur, wenn eingestellt
- **GIVEN** ein Eintrag mit „nur Titel“, und das Lied ist „99 Luftballons“
- **WHEN** Anna „Nena“ abschickt
- **THEN** ist die Antwort falsch

#### Scenario: Interpret zählt bei Titel oder Interpret
- **GIVEN** ein Eintrag mit „Titel oder Interpret“, und das Lied ist „99 Luftballons“
- **WHEN** Anna „Nena“ abschickt
- **THEN** ist die Antwort richtig

#### Scenario: Ein Teil eines Duos
- **GIVEN** ein Eintrag mit „Titel oder Interpret“, das Lied ist „Bridge over Troubled Water“ von Simon & Garfunkel, und der Katalog nennt keinen weiteren Interpreten
- **WHEN** Anna „Simon“ abschickt
- **THEN** ist die Antwort falsch

### Requirement: Punkte je Lied
Das System SHALL für eine richtige Antwort Punkte nach der Stufe vergeben, in der gebuzzert wurde: 40 in Stufe 1, 30 in Stufe 2, 20 in Stufe 3 und 10 in Stufe 4, auch wenn sie sich wiederholt. Ein Lied SHALL höchstens einem Team Punkte bringen. Am Ende der Runde SHALL das System die Punkte aller Lieder je Team an den Abend geben; während der Runde SHALL die Sicht der Runde die bisherigen Punkte beider Teams zeigen.

#### Scenario: Sofort erkannt
- **GIVEN** der Ausschnitt von Stufe 1 läuft
- **WHEN** Anna buzzert und „99 Luftballons“ abschickt
- **THEN** bekommt Team Rot 40 Punkte für dieses Lied
- **AND** die Sicht der Runde zeigt Team Rot mit 40 Punkten in dieser Runde

#### Scenario: Nach einer falschen Antwort erkannt
- **GIVEN** Anna hat in Stufe 2 falsch geantwortet, und Stufe 3 läuft
- **WHEN** Carla buzzert und richtig antwortet
- **THEN** bekommt Team Blau 20 Punkte für dieses Lied

#### Scenario: Summe der Runde
- **GIVEN** eine Runde mit 3 Liedern und Multiplikator 2, beide Teams stehen bei 0 Punkten
- **WHEN** Team Rot das erste Lied in Stufe 1 erkennt, Team Blau das zweite in Stufe 3 und das dritte niemand
- **THEN** stehen nach der Runde Team Rot bei 80 und Team Blau bei 40 Punkten

### Requirement: Auflösung eines Liedes
Das System SHALL ein Lied nach einer richtigen Antwort sofort auflösen, sonst wenn es ohne Punkte endet. Die Auflösung SHALL allen gleichzeitig Titel, Interpret, Jahr, Cover, Gewinner mit Punkten, die falschen Antworten und die Verwechslungen aus dem Katalog zeigen, Deezer als Quelle mit Link zum Lied nennen und auf Geräten mit Ton die Hörprobe vom Anfang spielen. Nach 12 Sekunden SHALL das nächste Lied beginnen oder die Runde enden.

#### Scenario: Richtig erkannt
- **GIVEN** Anna antwortet auf „99 Luftballons“
- **WHEN** sie die richtige Antwort abschickt
- **THEN** sehen alle „99 Luftballons“, „Nena“, „1983“, das Cover und dass Anna das Lied für 40, 30, 20 oder 10 Punkte erkannt hat
- **AND** sie sehen „Hörprobe: Deezer“ mit einem Link zum Lied bei Deezer
- **AND** auf den Geräten mit Ton läuft das Lied vom Anfang der Hörprobe

#### Scenario: Ungelöst
- **GIVEN** bei „Jump“ von Van Halen hat Ben „Jump Around“ getippt, und sonst hat niemand gebuzzert
- **WHEN** die Nachhörzeit von Stufe 4 endet
- **THEN** sehen alle Titel, Interpret, Jahr und Cover, Bens falsche Antwort und die Verwechslungen aus dem Katalog
- **AND** kein Team bekommt Punkte für dieses Lied

#### Scenario: Weiter zum nächsten Lied
- **GIVEN** das erste von 3 Liedern wird aufgelöst
- **WHEN** 12 Sekunden vergangen sind
- **THEN** beginnt der Vorlauf des zweiten Liedes, und die Hörprobe des ersten verstummt

#### Scenario: Letztes Lied
- **GIVEN** das letzte Lied der Runde wird aufgelöst
- **WHEN** 12 Sekunden vergangen sind
- **THEN** endet die Runde, und der Abend geht mit der Rundenpause oder dem Ergebnis weiter

### Requirement: Antwort nachträglich anerkennen
Das System SHALL dem Raum-Admin in der Auflösung eines Liedes, das niemand richtig beantwortet hat, erlauben, eine der falschen Antworten dieses Liedes als richtig anzuerkennen. Das Team des Antwortenden SHALL dann die Punkte der Stufe bekommen, in der er gebuzzert hat, und alle SHALL sehen, dass die Antwort anerkannt wurde. Je Lied SHALL höchstens eine Antwort anerkannt werden können. Andere Spieler SHALL keine Antwort anerkennen können.

#### Scenario: Raum-Admin erkennt an
- **GIVEN** Anna hat in Stufe 2 „Aha aha aha“ getippt, das Lied „Da Da Da ich lieb dich nicht du liebst mich nicht aha aha aha“ von Trio wurde ungelöst aufgelöst, und der Katalog nennt „Aha aha aha“ nicht als weiteren Titel
- **WHEN** der Raum-Admin Annas Antwort anerkennt
- **THEN** bekommt Team Rot 30 Punkte für dieses Lied
- **AND** alle sehen, dass Annas Antwort anerkannt wurde

#### Scenario: Nur eine Antwort je Lied
- **GIVEN** der Raum-Admin hat Annas Antwort auf ein Lied anerkannt
- **WHEN** er auch Carlas falsche Antwort auf dasselbe Lied anerkennen will
- **THEN** wird das abgelehnt

#### Scenario: Gelöstes Lied
- **GIVEN** Carla hat ein Lied richtig erkannt, nachdem Anna falsch geantwortet hatte
- **WHEN** der Raum-Admin in der Auflösung Annas Antwort anerkennen will
- **THEN** bietet ihm sein Handy das nicht an, und ein trotzdem geschicktes Anerkennen wird abgelehnt

#### Scenario: Spieler ohne Rolle
- **GIVEN** ein Lied wurde ungelöst aufgelöst
- **WHEN** Ben, der nicht Raum-Admin ist, eine falsche Antwort anerkennen will
- **THEN** wird das abgelehnt

### Requirement: Wo der Ton spielt
Das System SHALL Ausschnitte und Hörprobe in jeder Zuschaueransicht mit freigeschaltetem, nicht stumm geschaltetem Ton abspielen. Auf den Handys SHALL der Ton bei „auf jedem Gerät“ anfangs an sein, bei „nur auf dem Hauptbildschirm“ aus. Jedes Handy SHALL einen Schalter „Ton auf diesem Gerät“ zeigen, dessen Wahl auf dem Gerät für die laufende Runde gilt, auch nach Neuladen. Der Schalter SHALL das Spielgeschehen nicht verändern.

#### Scenario: Online, jedes Gerät spielt
- **GIVEN** ein Eintrag mit „Ton auf jedem Gerät“, vier Spieler spielen jeder an seinem Gerät, und keine Zuschaueransicht ist geöffnet
- **WHEN** ein Ausschnitt läuft
- **THEN** ist er auf allen vier Geräten zu hören

#### Scenario: Am Tisch, nur der Hauptbildschirm spielt
- **GIVEN** ein Eintrag mit „Ton nur auf dem Hauptbildschirm“, und eine Zuschaueransicht mit freigeschaltetem Ton ist geöffnet
- **WHEN** ein Ausschnitt läuft
- **THEN** ist er nur auf dem Hauptbildschirm zu hören
- **AND** die Handys zeigen den Schalter „Ton auf diesem Gerät“ als aus

#### Scenario: Ton am Handy selbst einschalten
- **GIVEN** ein Eintrag mit „Ton nur auf dem Hauptbildschirm“, und keine Zuschaueransicht ist geöffnet
- **WHEN** Anna auf ihrem Handy „Ton auf diesem Gerät“ einschaltet
- **THEN** hört sie die folgenden Ausschnitte auf ihrem Handy
- **AND** für die anderen ändert sich nichts

#### Scenario: Ton am Handy ausschalten
- **GIVEN** ein Eintrag mit „Ton auf jedem Gerät“
- **WHEN** Ben auf seinem Handy „Ton auf diesem Gerät“ ausschaltet und danach neu lädt
- **THEN** bleibt Bens Handy für den Rest der Runde stumm
- **AND** Ben darf weiter buzzern

### Requirement: Ton freischalten
Das System SHALL auf jedem Gerät, das Ton spielen soll, sichtbar um eine Berührung bitten, solange der Browser dort noch keinen Ton erlaubt, spätestens ab dem Vorlauf des ersten Liedes. Nach einer Berührung SHALL die Bitte verschwinden. Ein Gerät ohne Freischaltung SHALL das Spielgeschehen trotzdem vollständig zeigen und Buzzern erlauben. Die freischaltende Berührung SHALL keine Spielaktion auslösen.

#### Scenario: Freischalten im Vorlauf
- **GIVEN** eine Runde „Musikquiz“ mit „Ton auf jedem Gerät“ beginnt, und Annas Browser hat in diesem Raum noch keinen Ton erlaubt
- **WHEN** Anna während des Vorlaufs auf die Bitte tippt
- **THEN** verschwindet die Bitte
- **AND** Annas Handy spielt den ersten Ausschnitt

#### Scenario: Ohne Freischalten
- **GIVEN** Bens Handy bittet um das Freischalten des Tons
- **AND** Ben tippt nicht darauf
- **WHEN** ein Ausschnitt läuft
- **THEN** bleibt Bens Handy stumm, zeigt aber den laufenden Ausschnitt und den Buzzer

#### Scenario: Freischalten mitten im Ausschnitt
- **GIVEN** der Ausschnitt von Stufe 4 läuft seit 6 Sekunden, und Bens Handy bittet um das Freischalten
- **WHEN** Ben auf die Bitte tippt
- **THEN** spielt Bens Handy den Ausschnitt ab der Stelle, an der die anderen gerade sind

#### Scenario: Freischalten buzzert nicht
- **GIVEN** Bens Handy bittet um das Freischalten, und ein Ausschnitt läuft
- **WHEN** Ben auf die Bitte tippt
- **THEN** hat Ben damit nicht gebuzzert

### Requirement: Lied und längere Ausschnitte bleiben verdeckt
Das System MUST vor der Auflösung eines Liedes keinem Gerät Titel, Interpret, Jahr, Cover, weitere Antworten, Verwechslungen oder eine Kennung oder Adresse des Liedes bei Deezer übermitteln. Ein Gerät MUST den Ausschnitt einer Stufe erst ab ihrem Vorlauf und nie mehr von der Hörprobe erhalten können, als die laufende Stufe spielt, auch nicht durch Ändern einer Adresse. Mit der Auflösung SHALL die ganze Hörprobe abrufbar werden.

#### Scenario: Kein Lied in den Daten
- **GIVEN** ein Lied läuft in Stufe 3 und ist noch nicht aufgelöst
- **WHEN** ein Spieler, der Raum-Admin oder eine Zuschaueransicht die Daten untersucht, die ihr Gerät empfängt
- **THEN** finden sie darin weder Titel noch Interpret, Jahr, Cover oder eine Kennung oder Adresse des Liedes bei Deezer

#### Scenario: Nur der Ausschnitt der Stufe
- **GIVEN** ein Lied läuft in Stufe 2
- **WHEN** ein Gerät den empfangenen Ausschnitt untersucht
- **THEN** enthält er nicht mehr als die ersten 5 Sekunden der Hörprobe

#### Scenario: Längeren Ausschnitt vorab abrufen
- **GIVEN** ein Lied läuft in Stufe 1
- **WHEN** ein Gerät versucht, den Ausschnitt einer späteren Stufe oder die ganze Hörprobe abzurufen, etwa durch Ändern einer empfangenen Adresse
- **THEN** erhält es keinen Ton

#### Scenario: Auflösung für alle
- **GIVEN** ein Lied wird aufgelöst
- **WHEN** die Geräte den neuen Stand empfangen
- **THEN** erhalten alle Teilnehmer gleichzeitig Titel, Interpret, Jahr, Cover und die ganze Hörprobe

### Requirement: Sichten in beiden Spielmodi
Das System SHALL die Runde ohne gemeinsamen Bildschirm spielbar machen: Jedes Handy SHALL Nummer des Liedes, Stufe, Punktwert, eine Animation zum laufenden Ausschnitt, wer antwortet, die falschen Antworten mit Namen, den Tonschalter und die vollständige Auflösung zeigen. Eine Zuschaueransicht SHALL dasselbe groß und ohne Eingabe zeigen. Nur wer antwortet, SHALL ein Eingabefeld sehen.

#### Scenario: Hauptbildschirm am Tisch
- **GIVEN** eine Zuschaueransicht ist auf einem Bildschirm mit 1920 × 1080 Bildpunkten geöffnet
- **WHEN** das dritte von 5 Liedern in Stufe 2 läuft und danach aufgelöst wird
- **THEN** zeigt sie ohne Scrollen „Lied 3 von 5“, „Stufe 2“, „30 Punkte“ und eine Animation zum laufenden Ausschnitt, dann Cover, Titel, Interpret und Jahr groß
- **BUT** keine Eingabe

#### Scenario: Handy des Antwortenden
- **GIVEN** Anna hat gebuzzert
- **WHEN** sie auf ihr Handy schaut
- **THEN** sieht sie „Lied 3 von 5“, den Punktwert und ein Eingabefeld für ihre Antwort

#### Scenario: Handy der anderen
- **GIVEN** Anna hat gebuzzert
- **WHEN** Carla auf ihr Handy schaut
- **THEN** sieht sie, dass Anna antwortet, und die Zeit dafür
- **BUT** kein Eingabefeld

#### Scenario: Online ohne Hauptbildschirm
- **GIVEN** vier Spieler spielen jeder an seinem eigenen Gerät, und keine Zuschaueransicht ist geöffnet
- **WHEN** ein Lied aufgelöst wird
- **THEN** zeigt jedes Gerät Cover, Titel, Interpret, Jahr, wer es erkannt hat, die Quellenangabe und spielt die Hörprobe, wenn sein Ton an ist

#### Scenario: Neu geladen
- **GIVEN** Ben wurde beim laufenden Lied mit „Nur geträumt“ gesperrt, und Stufe 3 läuft
- **WHEN** eine Zuschaueransicht oder ein Handy neu lädt
- **THEN** zeigt es Lied, Stufe und Punktwert und dass Ben „Nur geträumt“ getippt hat

### Requirement: Deezer nicht erreichbar
Das System SHALL eine Runde Musikquiz, für die beim Start keine Hörproben verfügbar sind, etwa weil Deezer nicht erreichbar ist oder das Musikquiz inzwischen ausgeschaltet wurde, nach einem für alle sichtbaren Hinweis ohne Punkte beenden. Kann ein Gerät einen Ausschnitt während der Runde nicht laden, SHALL es das anzeigen, und das Lied SHALL ohne Ton nach den Regeln der Stufen weiterlaufen. Der Abend SHALL danach wie nach jeder anderen Runde weitergehen.

#### Scenario: Deezer fällt aus
- **GIVEN** ein Abend mit einer Runde „Musikquiz“ in der Playlist
- **AND** Deezer ist nicht erreichbar
- **WHEN** diese Runde beginnt
- **THEN** sehen alle Teilnehmer den Hinweis, dass gerade keine Hörproben geladen werden können
- **AND** die Runde endet nach wenigen Sekunden ohne Punkte für ein Team
- **AND** der Ablauf geht mit der Rundenpause oder dem Ergebnis weiter

#### Scenario: Ausschnitt lädt nicht
- **GIVEN** ein Lied läuft, und Deezer ist seit Beginn der Runde ausgefallen
- **WHEN** ein Gerät den Ausschnitt der nächsten Stufe nicht laden kann
- **THEN** zeigt es „Der Ausschnitt kann gerade nicht geladen werden.“
- **AND** die Stufe läuft mit ihrer Zeit ab, und buzzern ist weiter möglich

### Requirement: Musikquiz im Ablauf des Abends
Das System SHALL das Musikquiz den Regeln des Abends unterwerfen: Im angehaltenen Spiel SHALL niemand buzzern oder antworten, kein neuer Ausschnitt beginnen und keine Zeit weiterlaufen. Wer während der Runde dazukommt, SHALL ab der nächsten Runde mitspielen. Wird ein Spieler entfernt, SHALL er für den Rest der Runde wie gesperrt zählen; antwortet er gerade, SHALL das wie eine abgelaufene Antwortzeit zählen.

#### Scenario: Anhalten in der Nachhörzeit
- **GIVEN** Stufe 2 hat noch 3 Sekunden Nachhörzeit
- **WHEN** der Raum-Admin das Spiel anhält, Anna buzzert und der Raum-Admin später fortsetzt
- **THEN** wird Annas Buzzern während der Pause nicht angenommen
- **AND** nach dem Fortsetzen bleiben 3 Sekunden Nachhörzeit

#### Scenario: Anhalten im Vorlauf
- **GIVEN** der Vorlauf vor Stufe 3 läuft
- **WHEN** der Raum-Admin das Spiel anhält
- **THEN** beginnt der Ausschnitt von Stufe 3 erst, wenn nach dem Fortsetzen der restliche Vorlauf abgelaufen ist

#### Scenario: Antwortender wird entfernt
- **GIVEN** Anna hat gebuzzert und antwortet
- **WHEN** der Raum-Admin Anna aus dem Raum entfernt
- **THEN** zählt das wie eine abgelaufene Antwortzeit, und die nächste Stufe beginnt

#### Scenario: Alle übrigen gesperrt
- **GIVEN** Anna, Ben und Carla sind für ein Lied gesperrt, und Stufe 3 läuft
- **WHEN** der Raum-Admin Dirk entfernt
- **THEN** wird das Lied sofort ohne Punkte aufgelöst

### Requirement: Laufende Runde übersteht einen Neustart
Das System SHALL eine laufende Runde Musikquiz nach einem Neustart des Servers mit demselben Lied, derselben Stufe, denselben gesperrten Spielern und falschen Antworten, derselben Restzeit und denselben bisherigen Punkten der Runde fortsetzen, sobald der Raum-Admin den angehaltenen Abend fortsetzt. Läuft beim Neustart ein Ausschnitt, SHALL er nach dem Fortsetzen nicht nachgespielt werden.

#### Scenario: Neustart während einer Stufe
- **GIVEN** das zweite Lied läuft in Stufe 3, Ben ist gesperrt, und es bleiben 8 Sekunden
- **WHEN** der Server neu startet und der Raum-Admin den Abend fortsetzt
- **THEN** läuft Stufe 3 des zweiten Liedes mit 8 Sekunden weiter
- **AND** Ben ist weiterhin gesperrt
- **AND** die folgenden Stufen und Lieder spielen wieder Ton

### Requirement: Laufende Runde beim Ausschalten
Das System SHALL eine Runde Musikquiz, die beim Ausschalten des Musikquiz durch den Hauptadmin schon begonnen hat, mit den für sie schon gewählten Liedern zu Ende spielen.

#### Scenario: Mitten in der Runde ausgeschaltet
- **GIVEN** eine Runde „Musikquiz“ mit 5 Liedern läuft, und das zweite Lied wird gespielt
- **WHEN** der Hauptadmin das Musikquiz ausschaltet
- **THEN** spielt die Runde alle 5 Lieder mit Ton und vergibt die Punkte wie sonst
