# Spec Delta

## Purpose

Der Bildzoom ist ein Rundentyp, in dem ein Bild stark vergrößert auf einem kleinen Ausschnitt beginnt und langsam herauszoomt, bis das ganze Motiv zu sehen ist. Wer erkennt, was es zeigt, buzzert und tippt die Antwort; je früher richtig, desto mehr Punkte für sein Team. Die Capability legt Einstellungen, Ablauf, Abgleich der Antworten, Punkte, Sichten in beiden Spielmodi, das Verbergen von Lösung und Bild und die Nennung von Urheber und Lizenz fest.

Begriffe in dieser Spec: Ein **Bild** ist ein Eintrag des Bildkatalogs mit Bilddatei, **Lösung**, **richtigen Antworten** (Lösung und weitere Antworten, die genauso gelten), **zu allgemeinen Antworten** (Oberbegriffe) und **Verwechslungen**. Eine **Stufe** ist ein Abschnitt des Herauszoomens: Stufe 0 zeigt den kleinsten Ausschnitt, Stufe 20 das ganze Bild. Die **Auflösung** ist der Abschnitt nach einem Bild, in dem alle das ganze Bild, die Lösung, Urheber und Lizenz sehen. Als Beispiel dient ein Bild mit der Lösung „Eisvogel“, ohne weitere richtige Antwort, mit der zu allgemeinen Antwort „Vogel“ und der Verwechslung „Kolibri“. Team Rot sind Anna und Ben, Team Blau Carla und Dirk.

## ADDED Requirements

### Requirement: Bildzoom in der Auswahl
Das System SHALL den Rundentyp „Bildzoom“ in der Auswahl der Rundentypen anbieten, solange der Bildkatalog mindestens ein auswählbares Bild hat. Ein neuer Eintrag SHALL mit den Standardeinstellungen beginnen.

#### Scenario: Bildzoom aufnehmen
- **GIVEN** ein Raum ist in der Lobby, und der Bildkatalog hat auswählbare Bilder
- **WHEN** der Raum-Admin „Bildzoom“ zur Playlist hinzufügt
- **THEN** steht am Ende der Playlist ein Eintrag „Bildzoom“ mit 5 Bildern aus allen Paketen und 25 Sekunden, bis ein Bild ganz zu sehen ist

#### Scenario: Leerer Katalog
- **GIVEN** kein Bild des Bildkatalogs ist auswählbar
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** wird „Bildzoom“ nicht angeboten
- **BUT** ein Eintrag „Bildzoom“, der schon in der Playlist steht, bleibt

### Requirement: Einstellungen des Bildzooms
Das System SHALL je Playlist-Eintrag des Bildzooms diese Einstellungen führen, Standard in Klammern: Zahl der Bilder (5, erlaubt 1 bis 10), Paket (alle Pakete oder ein Paket des Bildkatalogs) und Sekunden, bis ein Bild ganz zu sehen ist (25, erlaubt 15 bis 40). Ungültige Werte SHALL mit einer Meldung abgelehnt werden, die den Grund nennt.

#### Scenario: Einstellungen ändern
- **GIVEN** die Playlist enthält einen Eintrag „Bildzoom“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 3 Bilder aus „Tiere“ und 30 Sekunden einstellt
- **THEN** zeigen alle Teilnehmer diese Einstellungen in der Kurzbeschreibung des Eintrags
- **AND** die Runde dieses Eintrags wird genau so gespielt

#### Scenario: Ungültige Werte
- **GIVEN** ein Eintrag „Bildzoom“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 0 oder 11 Bilder oder 14 oder 41 Sekunden einstellen will
- **THEN** wird die Eingabe mit einer Meldung abgelehnt, die den Grund nennt
- **AND** der Eintrag behält seine bisherigen Einstellungen

#### Scenario: Unbekanntes Paket
- **GIVEN** ein Eintrag „Bildzoom“
- **WHEN** ein Paket eingestellt werden soll, das es im Bildkatalog nicht gibt
- **THEN** wird die Eingabe abgelehnt

#### Scenario: Paket ohne auswählbares Bild
- **GIVEN** ein Eintrag „Bildzoom“ mit 3 Bildern aus „Logos & Zeichen“, und alle Bilder dieses Pakets sind inzwischen abgeschaltet
- **WHEN** der Raum-Admin die Sekunden des Eintrags ändert oder die Runde beginnt
- **THEN** wird die Änderung angenommen
- **AND** die Runde spielt 3 Bilder aus den übrigen Paketen

#### Scenario: Pakete zur Auswahl
- **GIVEN** der Bildkatalog nennt 5 Pakete mit auswählbaren Bildern
- **WHEN** der Raum-Admin die Einstellungen eines Eintrags „Bildzoom“ öffnet
- **THEN** kann er „Alle Pakete“ oder eines dieser 5 Pakete mit seinem Anzeigenamen wählen

### Requirement: Bilder der Runde aus dem Katalog
Das System SHALL zu Beginn einer Runde Bildzoom so viele Bilder aus dem Bildkatalog auswählen, wie eingestellt sind, aus dem eingestellten Paket oder allen Paketen, und jedes ausgewählte Bild als gezeigt vermerken. Liefert der Katalog weniger Bilder, SHALL die Runde nur diese spielen; liefert er keine, SHALL die Runde sofort ohne Punkte enden.

#### Scenario: Bilder aus einem Paket
- **GIVEN** ein Eintrag „Bildzoom“ mit 3 Bildern aus „Sehenswürdigkeiten“
- **WHEN** diese Runde beginnt
- **THEN** spielt sie nacheinander 3 Bilder aus „Sehenswürdigkeiten“
- **AND** alle 3 sind im Bildkatalog als gezeigt vermerkt

#### Scenario: Keine Wiederholung im selben Abend
- **GIVEN** eine Playlist mit zwei Einträgen „Bildzoom“ und ein Bildkatalog mit genug auswählbaren Bildern
- **WHEN** beide Runden gespielt werden
- **THEN** kommt kein Bild der ersten Runde in der zweiten vor

#### Scenario: Katalog reicht nicht
- **GIVEN** der Bildkatalog hat nur noch 2 auswählbare Bilder
- **WHEN** eine Runde „Bildzoom“ mit 5 Bildern beginnt
- **THEN** spielt sie diese 2 Bilder und endet danach

#### Scenario: Katalog leer beim Start
- **GIVEN** ein Eintrag „Bildzoom“ steht in der Playlist, und kein Bild ist mehr auswählbar
- **WHEN** seine Runde beginnt
- **THEN** endet die Runde sofort ohne Punkte
- **AND** der Abend geht mit der Rundenpause oder dem Ergebnis weiter

### Requirement: Countdown vor jedem Bild
Das System SHALL vor jedem Bild einen Countdown von 3 Sekunden zeigen, in dem alle Teilnehmer „Bild x von y“ und das Bild auf Stufe 0 sehen. Während des Countdowns SHALL niemand buzzern dürfen. Das Herauszoomen SHALL für alle zum selben Zeitpunkt am Ende des Countdowns beginnen.

#### Scenario: Countdown
- **GIVEN** eine Runde „Bildzoom“ mit 5 Bildern beginnt
- **WHEN** das erste Bild an der Reihe ist
- **THEN** sehen alle Teilnehmer 3 Sekunden lang „Bild 1 von 5“, einen Countdown und den Ausschnitt der Stufe 0
- **AND** danach beginnt auf allen Geräten das Herauszoomen

#### Scenario: Buzzern im Countdown
- **GIVEN** der Countdown vor einem Bild läuft
- **WHEN** Anna buzzern will
- **THEN** sieht sie keinen Buzzer, und ein trotzdem geschicktes Buzzern wird abgelehnt

### Requirement: Bild zoomt heraus
Das System SHALL jedes Bild nach dem Countdown in 20 Stufen gleichmäßig herauszoomen: Stufe 0 zeigt einen Ausschnitt um die Bildmitte des Eintrags mit einem Zehntel der Breite und Höhe des Bildes, jede Stufe vergrößert ihn um denselben Faktor, und nach den eingestellten Sekunden zeigt Stufe 20 das ganze Bild. Alle Teilnehmer SHALL dieselbe Stufe zur selben Zeit sehen.

#### Scenario: Ganz herausgezoomt
- **GIVEN** ein Eintrag mit 25 Sekunden, bis ein Bild ganz zu sehen ist
- **WHEN** ein Bild herauszoomt und niemand buzzert
- **THEN** zeigt es anfangs ein Zehntel der Breite und Höhe des Bildes
- **AND** alle 1,25 Sekunden ist die nächste Stufe erreicht
- **AND** nach 25 Sekunden ist das ganze Bild zu sehen

#### Scenario: Gleicher Stand auf allen Geräten
- **GIVEN** ein Bild zoomt heraus, und eine Zuschaueransicht und mehrere Handys sind verbunden
- **WHEN** die nächste Stufe erreicht ist
- **THEN** zeigen die Zuschaueransicht und alle Handys diese Stufe zur selben Zeit

#### Scenario: Bildmitte am Rand
- **GIVEN** die Bildmitte eines Eintrags liegt nahe am rechten Bildrand
- **WHEN** das Bild auf Stufe 0 steht
- **THEN** zeigt der Ausschnitt nur Bildinhalt, ohne leere Fläche jenseits des Bildrands

#### Scenario: Angehalten
- **GIVEN** ein Bild steht auf Stufe 8
- **WHEN** der Raum-Admin das Spiel anhält und nach einer Minute fortsetzt
- **THEN** stand das Bild während der ganzen Pause auf Stufe 8
- **AND** nach dem Fortsetzen zoomt es mit der verbliebenen Zeit weiter heraus

### Requirement: Fließender Zoom
Das System SHALL den Übergang zwischen zwei Stufen als fließende Bewegung zeigen. Auf Geräten mit abgeschalteten Animationen SHALL das Bild je Stufe ohne Bewegung springen.

#### Scenario: Fließend
- **GIVEN** ein Bild zoomt heraus, und das Gerät hat Animationen nicht abgeschaltet
- **WHEN** Anna das Bild während einer Stufe betrachtet
- **THEN** wird der sichtbare Ausschnitt während der Stufe stetig größer, bis er am Ende der Stufe dem der nächsten Stufe entspricht

#### Scenario: Animationen abgeschaltet
- **GIVEN** Annas Gerät hat Animationen abgeschaltet
- **WHEN** ein Bild herauszoomt
- **THEN** zeigt ihr Gerät je Stufe den Ausschnitt dieser Stufe ohne Bewegung

### Requirement: Buzzern und Antwort tippen
Das System SHALL jedem Spieler der Runde beider Teams erlauben zu buzzern, solange ein Bild herauszoomt oder die Nachspielzeit läuft, niemand antwortet und er für dieses Bild nicht gesperrt ist. Wer zuerst buzzert, SHALL allein binnen 20 Sekunden eine Antwort tippen dürfen. Während er antwortet, SHALL der Zoom stillstehen, und alle SHALL sehen, wer antwortet.

#### Scenario: Erster Buzzer antwortet
- **GIVEN** ein Bild zoomt heraus, und niemand antwortet
- **WHEN** Anna aus Team Rot buzzert und kurz danach Carla aus Team Blau
- **THEN** darf nur Anna eine Antwort tippen
- **AND** alle Teilnehmer sehen, dass Anna antwortet, und die verbleibende Zeit dafür
- **AND** das Bild bleibt auf seiner Stufe stehen, bis Anna geantwortet hat

#### Scenario: Antwort nur vom Buzzerer
- **GIVEN** Anna hat gebuzzert und antwortet
- **WHEN** Ben eine Antwort abschickt
- **THEN** wird Bens Antwort abgelehnt und nicht gewertet

#### Scenario: Buzzern im angehaltenen Spiel
- **GIVEN** der Raum-Admin hat den Abend während eines Bildes angehalten
- **WHEN** ein Spieler buzzert
- **THEN** wird das Buzzern nicht gewertet

#### Scenario: Neu beigetretener Spieler
- **GIVEN** ein Spieler ist während der laufenden Runde „Bildzoom“ beigetreten
- **WHEN** er buzzern will
- **THEN** sieht er keinen Buzzer und kann erst ab der nächsten Runde mitspielen

### Requirement: Länge der Antwort
Das System SHALL eine leere Antwort und eine mit mehr als 60 Zeichen mit einer Meldung ablehnen, ohne sie zu werten. Der Spieler SHALL danach weiter antworten dürfen, solange seine Zeit läuft.

#### Scenario: Zu lange Antwort
- **GIVEN** Anna hat gebuzzert und antwortet
- **WHEN** sie eine Antwort mit 61 Zeichen abschickt
- **THEN** sieht sie „Die Antwort ist zu lang.“
- **AND** sie darf weiter antworten, solange ihre Zeit läuft

#### Scenario: Leere Antwort
- **GIVEN** Anna hat gebuzzert und antwortet
- **WHEN** sie eine leere Antwort abschickt
- **THEN** sieht sie „Bitte gib eine Antwort ein.“
- **AND** sie ist nicht gesperrt

### Requirement: Abgleich der Antwort
Das System SHALL eine getippte Antwort als richtig werten, wenn sie einer der richtigen Antworten des Bildes entspricht, ohne Rücksicht auf Groß- und Kleinschreibung, Umlaute in beiden Schreibweisen, Akzente, Satzzeichen, Leerzeichen, Bindestriche, einen führenden Artikel und kleine Tippfehler: bis 5 Zeichen keiner, bis 9 Zeichen einer, ab 10 Zeichen zwei.

#### Scenario: Schreibweise
- **GIVEN** die Lösung ist „Schloss Neuschwanstein“, und „Neuschwanstein“ ist eine richtige Antwort
- **WHEN** Anna „neuschwanstein“ abschickt
- **THEN** ist die Antwort richtig

#### Scenario: Umlaute, Artikel und Satzzeichen
- **GIVEN** die Lösung ist „Kölner Dom“
- **WHEN** Anna „der Koelner-Dom“ abschickt
- **THEN** ist die Antwort richtig

#### Scenario: Weitere richtige Antwort
- **GIVEN** die Lösung ist „Zollstock“, und „Meterstab“ ist eine richtige Antwort
- **WHEN** Anna „Meterstab“ abschickt
- **THEN** ist die Antwort richtig
- **AND** die Auflösung zeigt die Lösung „Zollstock“

#### Scenario: Kleiner Tippfehler
- **GIVEN** die Lösung ist „Eisvogel“
- **WHEN** Anna „Eisfogel“ abschickt
- **THEN** ist die Antwort richtig

#### Scenario: Kurze Antwort verlangt genaue Schreibweise
- **GIVEN** die Lösung ist „Uhu“
- **WHEN** Anna „Uhi“ abschickt
- **THEN** ist die Antwort falsch

### Requirement: Zu allgemeine Antworten und Verwechslungen
Das System SHALL eine Antwort, die ohne Tippfehler einer zu allgemeinen Antwort oder einer Verwechslung des Bildes entspricht, als falsch werten, auch wenn sie mit Tippfehler einer richtigen Antwort entspräche. Eine zu allgemeine Antwort SHALL allen als „zu allgemein“ angezeigt werden, jede andere falsche Antwort als „falsch“.

#### Scenario: Zu allgemein
- **GIVEN** die Lösung ist „Eisvogel“, und „Vogel“ ist eine zu allgemeine Antwort
- **WHEN** Anna „Vogel“ abschickt
- **THEN** ist die Antwort falsch
- **AND** alle Teilnehmer sehen, dass Anna „Vogel“ getippt hat und das zu allgemein ist

#### Scenario: Verwechslung
- **GIVEN** die Lösung ist „Martin Luther King“, und „Martin Luther“ ist eine Verwechslung
- **WHEN** Anna „Martin Luther“ abschickt
- **THEN** ist die Antwort falsch
- **AND** alle Teilnehmer sehen, dass Anna „Martin Luther“ getippt hat und das falsch ist

#### Scenario: Verwechslung geht vor Tippfehler
- **GIVEN** ein Bild hat eine Verwechslung mit 9 Zeichen, die sich von einer richtigen Antwort nur in einem Buchstaben unterscheidet
- **WHEN** Anna genau diese Verwechslung abschickt
- **THEN** ist die Antwort falsch

### Requirement: Richtige Antwort
Das System SHALL eine richtige Antwort sofort werten: Das Team des Antwortenden SHALL die Punkte des Bildes erhalten, und alle Teilnehmer SHALL gleichzeitig die Auflösung sehen. Nach 8 Sekunden Auflösung SHALL der Countdown des nächsten Bildes beginnen, nach dem letzten Bild SHALL die Runde enden.

#### Scenario: Richtig erkannt
- **GIVEN** Anna aus Team Rot antwortet auf ein Bild
- **WHEN** sie die richtige Antwort abschickt
- **THEN** sehen alle Teilnehmer das ganze Bild, die Lösung, Urheber und Lizenz und dass Anna richtig lag
- **AND** Team Rot erhält die Punkte dieses Bildes
- **AND** nach 8 Sekunden beginnt der Countdown des nächsten Bildes

#### Scenario: Letztes Bild
- **GIVEN** das letzte Bild der Runde läuft
- **WHEN** es richtig erkannt oder ohne Lösung aufgelöst wurde und die Auflösung vorbei ist
- **THEN** endet die Runde
- **AND** jedes Team erhält die Summe seiner Punkte aus allen Bildern der Runde, mal dem Multiplikator des Eintrags

### Requirement: Falsche Antwort sperrt den Spieler
Das System SHALL eine falsche Antwort und eine abgelaufene Antwortzeit gleich behandeln: Alle SHALL sehen, wer was getippt hat, dieser Spieler SHALL für den Rest dieses Bildes nicht mehr buzzern dürfen, und das Bild SHALL mit der verbliebenen Zeit weiter herauszoomen. Sind alle Spieler der Runde gesperrt, SHALL das Bild ohne Punkte aufgelöst werden.

#### Scenario: Falsch geraten
- **GIVEN** Anna antwortet auf das Bild „Eisvogel“
- **WHEN** sie „Kolibri“ abschickt
- **THEN** sehen alle Teilnehmer, dass Anna „Kolibri“ getippt hat und das falsch ist
- **AND** Anna sieht keinen Buzzer mehr für dieses Bild
- **AND** das Bild zoomt weiter heraus, und die anderen Spieler dürfen buzzern

#### Scenario: Zeit zum Antworten läuft ab
- **GIVEN** Anna hat gebuzzert
- **WHEN** 20 Sekunden vergehen, ohne dass sie eine Antwort abschickt
- **THEN** ist Anna für dieses Bild gesperrt
- **AND** das Bild zoomt weiter heraus

#### Scenario: Sperre gilt nur für dieses Bild
- **GIVEN** Anna wurde bei einem Bild gesperrt
- **WHEN** der Countdown des nächsten Bildes endet
- **THEN** darf Anna wieder buzzern

#### Scenario: Alle gesperrt
- **GIVEN** in einer Runde spielen Anna aus Team Rot und Carla aus Team Blau
- **WHEN** beide beim selben Bild eine falsche Antwort abschicken
- **THEN** sehen alle die Auflösung
- **AND** kein Team erhält Punkte für dieses Bild

#### Scenario: Antwortender wird entfernt
- **GIVEN** Anna hat gebuzzert und antwortet
- **WHEN** der Raum-Admin Anna aus dem Raum entfernt
- **THEN** zählt das wie eine abgelaufene Antwortzeit
- **AND** das Bild zoomt weiter heraus, und die übrigen Spieler dürfen buzzern

### Requirement: Niemand erkennt das Bild
Das System SHALL nach Stufe 20 noch 10 Sekunden Nachspielzeit zum Buzzern geben. Erkennt bis dahin niemand das Bild, SHALL es ohne Punkte aufgelöst werden.

#### Scenario: Ungelöst
- **GIVEN** ein Bild ist ganz zu sehen, und niemand antwortet
- **WHEN** 10 Sekunden vergehen, ohne dass jemand buzzert
- **THEN** sehen alle Teilnehmer die Auflösung
- **AND** kein Team erhält Punkte für dieses Bild

#### Scenario: Buzzern in der Nachspielzeit
- **GIVEN** ein Bild ist seit 5 Sekunden ganz zu sehen, und niemand antwortet
- **WHEN** Carla buzzert und die richtige Antwort abschickt
- **THEN** erhält Team Blau 10 Punkte

### Requirement: Punkte je Bild
Das System SHALL für eine richtige Antwort Punkte nach der Stufe vergeben, auf der gebuzzert wurde: 50 Punkte auf Stufe 0 und mit jeder Stufe 2 Punkte weniger, also 10 Punkte auf Stufe 20 und in der Nachspielzeit. Alle SHALL sehen, wie viele Punkte das Bild gerade wert ist.

#### Scenario: Sehr früh erkannt
- **GIVEN** ein Bild steht auf Stufe 0
- **WHEN** Anna buzzert und die richtige Antwort abschickt
- **THEN** erhält Team Rot 50 Punkte

#### Scenario: Mittendrin erkannt
- **GIVEN** ein Bild steht auf Stufe 7
- **WHEN** Anna buzzert und die richtige Antwort abschickt
- **THEN** erhält Team Rot 36 Punkte

#### Scenario: Wert des Bildes
- **GIVEN** ein Bild zoomt heraus
- **WHEN** die nächste Stufe erreicht ist
- **THEN** zeigen alle Geräte den um 2 gesunkenen Punktwert des Bildes

### Requirement: Lösung und Bild bleiben bis zur Auflösung verdeckt
Das System MUST vor der Auflösung eines Bildes keinem Gerät dessen Lösung, richtige, zu allgemeine oder verwechselte Antworten, Urheber, den Namen oder die Adresse der Bilddatei oder die Bilder späterer Bilder der Runde übermitteln. Geräte MUST vom Bild nur die Ausschnitte der aktuellen und der nächsten Stufe erhalten, jeweils nicht größer und nicht feiner, als die Stufe zeigt. Das ganze Bild in voller Größe MUST erst mit der Auflösung übermittelt werden.

#### Scenario: Keine Lösung in den Daten
- **GIVEN** ein Bild zoomt heraus und ist noch nicht aufgelöst
- **WHEN** ein Spieler oder der Raum-Admin die Daten untersucht, die sein Gerät empfängt
- **THEN** findet er darin weder die Lösung noch eine andere Antwort des Eintrags noch Namen, Adresse oder Urheber der Bilddatei

#### Scenario: Nur aktueller und nächster Ausschnitt
- **GIVEN** ein Bild steht auf Stufe 3
- **WHEN** ein Gerät alle empfangenen Bilder untersucht
- **THEN** zeigt keines mehr vom Bild als den Ausschnitt der Stufe 4

#### Scenario: Spätere Stufe vorab abrufen
- **GIVEN** ein Bild steht auf Stufe 3
- **WHEN** ein Gerät versucht, den Ausschnitt einer späteren Stufe als 4 oder das ganze Bild abzurufen, etwa durch Ändern einer empfangenen Bildadresse
- **THEN** erhält es kein Bild

#### Scenario: Auflösung für alle
- **GIVEN** ein Bild wird aufgelöst
- **WHEN** die Geräte den neuen Stand empfangen
- **THEN** erhalten alle Teilnehmer gleichzeitig das ganze Bild, die Lösung, Urheber und Lizenz

### Requirement: Sichten in beiden Spielmodi
Das System SHALL das Bild in der Zuschaueransicht groß und auf jedem Handy der Teilnehmer zeigen, dazu „Bild x von y“, den Countdown, den aktuellen Punktwert, wer antwortet, die falschen Antworten dieses Bildes mit Namen und Kennzeichnung „falsch“ oder „zu allgemein“ und die Auflösung. Nur der Antwortende SHALL ein Eingabefeld für die Antwort sehen. Jedes Handy SHALL die Runde ohne Hauptbildschirm vollständig zeigen.

#### Scenario: Fernseher während eines Bildes
- **GIVEN** eine Zuschaueransicht zeigt einen Abend auf einem Bildschirm mit 1920 × 1080 Bildpunkten
- **WHEN** das dritte von 5 Bildern herauszoomt
- **THEN** zeigt sie ohne Scrollen das Bild groß, „Bild 3 von 5“ und den aktuellen Punktwert
- **BUT** kein Eingabefeld

#### Scenario: Handy des Antwortenden
- **GIVEN** Anna hat gebuzzert
- **WHEN** sie auf ihr Handy schaut
- **THEN** sieht sie das Bild und ein Eingabefeld für die Antwort

#### Scenario: Handy der anderen
- **GIVEN** Anna hat gebuzzert
- **WHEN** Carla auf ihr Handy schaut
- **THEN** sieht sie das Bild und dass Anna antwortet
- **BUT** kein Eingabefeld

#### Scenario: Online ohne Hauptbildschirm
- **GIVEN** vier Spieler spielen eine Runde „Bildzoom“, und keine Zuschaueransicht ist geöffnet
- **WHEN** ein Bild herauszoomt, Anna buzzert und richtig antwortet
- **THEN** sieht jeder Spieler auf seinem Gerät das zoomende Bild, den Punktwert, dass Anna antwortet, und die Auflösung

#### Scenario: Neu geladen
- **GIVEN** ein Bild steht auf Stufe 5, und Anna wurde bei diesem Bild mit „Kolibri“ gesperrt
- **WHEN** eine Zuschaueransicht oder ein Handy neu lädt
- **THEN** zeigt es das Bild auf Stufe 5 und dass Anna „Kolibri“ getippt hat

### Requirement: Quelle, Urheber und Lizenz
Das System SHALL in der Auflösung jedes Bildes dessen Urheber, den Namen der Lizenz mit Verweis auf ihren Text, die Quelle Wikimedia Commons mit Verweis auf die Dateiseite und den Hinweis zeigen, dass ein Ausschnitt gezeigt wurde. Während jeder Runde „Bildzoom“ SHALL im Fuß der Zuschaueransicht und auf den Handys „Bilder: Wikimedia Commons“ stehen, und bei den Einstellungen des Rundentyps SHALL ein Hinweis stehen, dass die Bilder von Wikimedia Commons unter freien Lizenzen stammen.

#### Scenario: Auflösung nennt Urheber und Lizenz
- **GIVEN** das Bild „Eisvogel“ stammt von einem Urheber „M. Muster“ unter „CC BY-SA 4.0“
- **WHEN** das Bild aufgelöst wird
- **THEN** sehen alle Teilnehmer „M. Muster“, „CC BY-SA 4.0“ mit Verweis auf den Lizenztext, „Wikimedia Commons“ mit Verweis auf die Dateiseite und „Ausschnitt“

#### Scenario: Gemeinfreies Bild
- **GIVEN** ein Bild ist gemeinfrei, und Commons nennt keinen Urheber
- **WHEN** das Bild aufgelöst wird
- **THEN** sehen alle Teilnehmer „gemeinfrei“ und „Wikimedia Commons“ mit Verweis auf die Dateiseite

#### Scenario: Fuß während der Runde
- **GIVEN** eine Zuschaueransicht ist verbunden
- **WHEN** eine Runde „Bildzoom“ läuft
- **THEN** zeigt der Fuß der Zuschaueransicht „Bilder: Wikimedia Commons“

#### Scenario: Einstellungen
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin die Einstellungen eines Eintrags „Bildzoom“ öffnet
- **THEN** sieht er den Hinweis auf Wikimedia Commons und die freien Lizenzen

### Requirement: Bilder nicht ladbar
Das System SHALL ein Bild der Runde, dessen Bilddatei der Server nicht laden kann, überspringen und das nächste spielen. Kann der Server kein Bild der Runde laden, etwa weil Wikimedia Commons nicht erreichbar ist, SHALL die Runde nach einem für alle sichtbaren Hinweis ohne Punkte enden, und der Abend SHALL danach wie nach jeder anderen Runde weitergehen.

#### Scenario: Ein Bild fehlt
- **GIVEN** eine Runde mit 5 Bildern, und die Bilddatei des zweiten lässt sich nicht laden
- **WHEN** das zweite Bild an der Reihe wäre
- **THEN** beginnt stattdessen der Countdown des dritten
- **AND** die Runde zeigt „Bild 2 von 4“

#### Scenario: Commons nicht erreichbar
- **GIVEN** ein Abend mit einer Runde „Bildzoom“ in der Playlist, und Wikimedia Commons ist nicht erreichbar
- **WHEN** diese Runde beginnt
- **THEN** sehen alle Teilnehmer den Hinweis, dass gerade keine Bilder geladen werden können
- **AND** die Runde endet nach wenigen Sekunden ohne Punkte
- **AND** der Ablauf geht mit der Rundenpause oder dem Ergebnis weiter

### Requirement: Laufende Runde übersteht einen Neustart
Das System SHALL eine laufende Runde „Bildzoom“ nach einem Neustart des Servers mit demselben Bild, derselben Stufe, denselben gesperrten Spielern, denselben falschen Antworten und denselben bisherigen Punkten fortsetzen, sobald der Raum-Admin den angehaltenen Abend fortsetzt.

#### Scenario: Neustart mitten im Bild
- **GIVEN** das zweite Bild einer Runde steht auf Stufe 6, und Ben ist für dieses Bild gesperrt
- **WHEN** der Server neu startet und der Raum-Admin den Abend fortsetzt
- **THEN** zeigen alle Geräte das zweite Bild auf Stufe 6
- **AND** Ben ist für dieses Bild weiterhin gesperrt
- **AND** das Bild zoomt mit der verbliebenen Zeit weiter heraus
