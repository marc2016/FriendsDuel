# survey-board-round Specification

## Purpose

Das Umfragebrett ist ein Rundentyp, in dem zwei Teams die beliebtesten Antworten auf Umfragefragen aus dem Fragenkatalog erraten: im Duell am Pult, im Teamspiel und beim Klauen. Es legt fest, wie eine Runde abläuft, wie frei getippte Antworten erkannt werden, wer was sieht und wie viele Punkte jedes Team am Ende der Runde bekommt.

Begriffe in dieser Spec: Das **Brett** zeigt die Antworten einer Frage als Plätze, nach Punkten geordnet, Platz 1 mit den meisten Punkten. Ein Platz ist **verdeckt**, bis seine Antwort aufgedeckt wird. Der **Topf** sammelt die Punkte der aufgedeckten Antworten einer Frage. Das Team, das das Duell gewinnt, hat die **Kontrolle**. Ein **Strike** ist ein Fehlversuch des Kontroll-Teams. Als Beispiel dient die Morgen-Frage „Nenne etwas, das man morgens als Erstes macht.“ mit den Antworten „Wecker ausmachen“ (31, Synonym u. a. „Schlummertaste“), „Toilette“ (22), „Kaffee kochen“ (17, Synonym u. a. „Kaffee“), „Aufs Handy schauen“ (13), „Zähne putzen“ (8, Synonym „Zähneputzen“) und „Duschen“ (5).

## Requirements

### Requirement: Umfragebrett in der Auswahl
Das System SHALL den Rundentyp „Umfragebrett“ in der Auswahl der Rundentypen anbieten, sodass der Raum-Admin ihn wie jeden Rundentyp in die Playlist aufnehmen kann. Ein neuer Eintrag SHALL mit den Standardeinstellungen beginnen.

#### Scenario: Umfragebrett aufnehmen
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet und „Umfragebrett“ hinzufügt
- **THEN** steht am Ende der Playlist ein Eintrag „Umfragebrett“ mit 3 Fragen aus dem ganzen Katalog, allen Antworten auf dem Brett und eingeschaltetem Klauen

### Requirement: Einstellungen des Umfragebretts
Das System SHALL je Playlist-Eintrag des Umfragebretts diese Einstellungen führen: Zahl der Fragen (1 bis 10, Standard 3), Kategorie (eine Kategorie des Katalogs oder der ganze Katalog, Standard ganzer Katalog), Antworten auf dem Brett (alle oder 3 bis 8, Standard alle), Zeitlimits in Sekunden für Buzzern (15), Antwort im Duell (25), Zug im Teamspiel (40) und Klauen (60), je 5 bis 300, sowie Klauen an oder aus (Standard an). Ungültige Werte SHALL abgelehnt werden.

#### Scenario: Einstellungen ändern
- **GIVEN** die Playlist enthält einen Eintrag „Umfragebrett“ mit Standardeinstellungen
- **WHEN** der Raum-Admin für diesen Eintrag 5 Fragen aus „IT & Nerdkram“, 5 Antworten auf dem Brett, 30 Sekunden je Zug und Klauen aus einstellt
- **THEN** zeigt die Playlist diesen Eintrag mit 5 Fragen aus „IT & Nerdkram“
- **AND** die Runde wird später mit genau diesen Einstellungen gespielt

#### Scenario: Ungültige Zahl der Fragen
- **GIVEN** ein Eintrag „Umfragebrett“ mit 3 Fragen
- **WHEN** der Raum-Admin 0 oder 11 Fragen einstellen will
- **THEN** wird die Eingabe abgelehnt
- **AND** der Eintrag behält 3 Fragen

#### Scenario: Ungültiges Zeitlimit
- **GIVEN** ein Eintrag „Umfragebrett“ mit Standardeinstellungen
- **WHEN** der Raum-Admin für das Buzzern 4 oder 301 Sekunden einstellen will
- **THEN** wird die Eingabe abgelehnt

#### Scenario: Ungültige Zahl der Antworten auf dem Brett
- **GIVEN** ein Eintrag „Umfragebrett“ mit allen Antworten auf dem Brett
- **WHEN** der Raum-Admin 2 oder 9 Antworten auf dem Brett einstellen will
- **THEN** wird die Eingabe abgelehnt

#### Scenario: Unbekannte Kategorie
- **GIVEN** ein Eintrag „Umfragebrett“
- **WHEN** eine Kategorie eingestellt werden soll, die es im Katalog nicht gibt
- **THEN** wird die Eingabe abgelehnt

#### Scenario: Kategorien zur Auswahl
- **GIVEN** der Katalog nennt 8 Kategorien mit auswählbaren Fragen
- **WHEN** der Raum-Admin die Einstellungen eines Eintrags „Umfragebrett“ öffnet
- **THEN** kann er „Ganzer Katalog“ oder eine dieser 8 Kategorien mit ihrem Anzeigenamen wählen

### Requirement: Fragen der Runde aus dem Katalog
Das System SHALL zu Beginn einer Runde Umfragebrett so viele Fragen aus dem Fragenkatalog auswählen, wie eingestellt sind, aus der eingestellten Kategorie oder dem ganzen Katalog, nach der Reihenfolge des Katalogs. Jede ausgewählte Frage SHALL im Katalog als gestellt vermerkt werden. Liefert der Katalog weniger Fragen, SHALL die Runde nur diese spielen; liefert er keine, SHALL die Runde sofort ohne Punkte enden.

#### Scenario: Drei Fragen aus einer Kategorie
- **GIVEN** ein Eintrag „Umfragebrett“ mit 3 Fragen aus „Essen & Trinken“
- **WHEN** diese Runde beginnt
- **THEN** spielt sie nacheinander 3 Fragen aus „Essen & Trinken“
- **AND** alle 3 sind im Katalog als gestellt vermerkt

#### Scenario: Keine Wiederholung im selben Abend
- **GIVEN** eine Playlist mit zwei Einträgen „Umfragebrett“ und einem Katalog mit genug auswählbaren Fragen
- **WHEN** beide Runden gespielt werden
- **THEN** kommt keine Frage der ersten Runde in der zweiten vor

#### Scenario: Katalog reicht nicht
- **GIVEN** der Katalog hat nur noch 2 auswählbare Fragen
- **WHEN** eine Runde „Umfragebrett“ mit 3 Fragen beginnt
- **THEN** spielt sie diese 2 Fragen und endet danach

#### Scenario: Leerer Katalog
- **GIVEN** keine Frage des Katalogs ist auswählbar
- **WHEN** eine Runde „Umfragebrett“ beginnt
- **THEN** endet die Runde sofort ohne Punkte
- **AND** der Abend geht mit der Rundenpause oder dem Ergebnis weiter

### Requirement: Antworten auf dem Brett
Das System SHALL zu jeder Frage ihre Antworten als Plätze auf dem Brett führen, nach Punkten geordnet. Ist eine Zahl der Antworten auf dem Brett eingestellt und hat die Frage mehr Antworten, SHALL nur die entsprechend vielen besten auf dem Brett stehen. Eine Antwort, die nicht auf dem Brett steht, SHALL wie eine falsche Antwort gewertet werden.

#### Scenario: Gekürztes Brett
- **GIVEN** eine Runde mit 4 Antworten auf dem Brett spielt die Morgen-Frage
- **WHEN** die Frage erscheint
- **THEN** zeigt das Brett 4 verdeckte Plätze

#### Scenario: Antwort unterhalb des Bretts
- **GIVEN** eine Runde mit 4 Antworten auf dem Brett spielt die Morgen-Frage, und ein Spieler des Kontroll-Teams ist am Zug
- **WHEN** er „Duschen“ eingibt
- **THEN** wird die Antwort als falsch gewertet und zählt als Strike

### Requirement: Duell am Pult
Das System SHALL jede Frage mit einem Duell beginnen. Je Team steht ein Spieler vorne: bei der ersten Frage der Runde der Erste in der Reihenfolge seines Teams für diese Runde, bei jeder weiteren Frage der Nächste, nach dem Letzten wieder der Erste. Nur diese beiden Spieler SHALL buzzern dürfen. Wer zuerst buzzert, SHALL eine Antwort eingeben.

#### Scenario: Wer vorne steht
- **GIVEN** eine Runde mit 3 Fragen, Team Rot hat in dieser Runde die Reihenfolge Anna, Ben und Team Blau Cem, Dora, Emil
- **WHEN** die drei Fragen nacheinander beginnen
- **THEN** stehen bei der ersten Frage Anna und Cem vorne, bei der zweiten Ben und Dora, bei der dritten Anna und Emil

#### Scenario: Nur die Vorderen buzzern
- **GIVEN** bei einer Frage stehen Anna und Cem vorne
- **WHEN** Ben buzzern will
- **THEN** wird das nicht gewertet

#### Scenario: Schnellerer antwortet
- **GIVEN** bei einer Frage stehen Anna und Cem vorne, und niemand hat gebuzzert
- **WHEN** Cem kurz vor Anna buzzert
- **THEN** sehen alle, dass Cem zuerst war
- **AND** nur Cem kann jetzt eine Antwort eingeben, mit dem Zeitlimit für die Antwort im Duell

#### Scenario: Niemand buzzert
- **GIVEN** bei einer Frage stehen Anna und Cem vorne
- **WHEN** das Zeitlimit für das Buzzern abläuft, ohne dass jemand gebuzzert hat
- **THEN** muss einer der beiden, zufällig bestimmt, antworten, so als hätte er gebuzzert

### Requirement: Ausgang des Duells
Das System SHALL das Duell so entscheiden: Trifft der erste Antwortende Platz 1, gewinnt sein Team sofort. Sonst darf der Vordere des anderen Teams kontern; trifft er einen besseren Platz oder nach einem Fehler irgendeinen Platz, gewinnt sein Team, sonst das Team des ersten. Treffen beide nicht, beginnt das Duell neu; nach 3 erfolglosen Duellen SHALL das Team gewinnen, das im ersten zuerst gebuzzert hat. Eine abgelaufene Antwortzeit SHALL als Fehler zählen.

#### Scenario: Platz 1 gewinnt sofort
- **GIVEN** im Duell um die Morgen-Frage hat Cem zuerst gebuzzert
- **WHEN** er „Schlummertaste“ eingibt
- **THEN** wird „Wecker ausmachen“ mit 31 Punkten aufgedeckt und kommt in den Topf
- **AND** Team Blau hat die Kontrolle, ohne dass Anna kontern darf

#### Scenario: Konter mit besserer Antwort
- **GIVEN** im Duell um die Morgen-Frage hat Cem „Kaffee“ eingegeben, und „Kaffee kochen“ (Platz 3) wurde aufgedeckt
- **WHEN** Anna im Konter „Klo“ eingibt
- **THEN** wird „Toilette“ (Platz 2) aufgedeckt
- **AND** beide Antworten liegen mit 39 Punkten im Topf
- **AND** Team Rot hat die Kontrolle

#### Scenario: Konter mit schlechterer Antwort
- **GIVEN** im Duell um die Morgen-Frage hat Cem „Kaffee“ eingegeben, und „Kaffee kochen“ (Platz 3) wurde aufgedeckt
- **WHEN** Anna im Konter „Duschen“ eingibt
- **THEN** wird „Duschen“ (Platz 6) aufgedeckt und kommt ebenfalls in den Topf
- **AND** Team Blau hat die Kontrolle

#### Scenario: Konter nach einem Fehler
- **GIVEN** im Duell um die Morgen-Frage hat Cem eine Antwort eingegeben, die nicht auf dem Brett steht
- **WHEN** Anna im Konter „Duschen“ eingibt
- **THEN** wird „Duschen“ aufgedeckt
- **AND** Team Rot hat die Kontrolle

#### Scenario: Beide falsch
- **GIVEN** im ersten Duell um eine Frage haben Cem und danach Anna je eine Antwort eingegeben, die nicht auf dem Brett steht
- **WHEN** der Konter gewertet ist
- **THEN** beginnt das Duell mit denselben beiden Spielern neu, und beide können wieder buzzern

#### Scenario: Drei Duelle ohne Treffer
- **GIVEN** im ersten Duell um eine Frage hat Cem zuerst gebuzzert, und auch das dritte Duell bleibt ohne Treffer
- **WHEN** der letzte Konter gewertet ist
- **THEN** hat Team Blau die Kontrolle

#### Scenario: Antwortzeit im Duell läuft ab
- **GIVEN** Cem hat im Duell gebuzzert
- **WHEN** das Zeitlimit für die Antwort im Duell abläuft, ohne dass er eine Antwort eingegeben hat
- **THEN** zählt das als Fehler, und Anna darf kontern

### Requirement: Teamspiel des Kontroll-Teams
Das System SHALL nach dem Duell die Spieler des Kontroll-Teams reihum einzeln an den Zug lassen, beginnend mit dem Spieler nach dem, der im Duell vorne stand, nach dem Letzten wieder mit dem Ersten. Ein Treffer SHALL die Antwort aufdecken und ihre Punkte in den Topf legen. Eine falsche Antwort oder ein abgelaufenes Zeitlimit für den Zug SHALL ein Strike sein. Danach SHALL der nächste Spieler am Zug sein.

#### Scenario: Reihum im Team
- **GIVEN** Team Rot mit Anna, Ben und Carla hat die Kontrolle, und im Duell stand Anna vorne
- **WHEN** das Teamspiel beginnt und zwei Antworten gewertet sind
- **THEN** war zuerst Ben am Zug, dann Carla, und jetzt ist Anna am Zug

#### Scenario: Treffer füllt den Topf
- **GIVEN** im Teamspiel um die Morgen-Frage liegen 31 Punkte im Topf, und Ben ist am Zug
- **WHEN** Ben „Zähneputzen“ eingibt
- **THEN** wird „Zähne putzen“ aufgedeckt
- **AND** im Topf liegen 39 Punkte

#### Scenario: Fehler ist ein Strike
- **GIVEN** im Teamspiel hat das Kontroll-Team noch keinen Strike, und Ben ist am Zug
- **WHEN** Ben eine Antwort eingibt, die nicht auf dem Brett steht
- **THEN** sehen alle einen Strike und die eingegebene Antwort
- **AND** der nächste Spieler des Teams ist am Zug

#### Scenario: Zeit für den Zug läuft ab
- **GIVEN** im Teamspiel ist Ben am Zug
- **WHEN** das Zeitlimit für seinen Zug abläuft, ohne dass er eine Antwort eingegeben hat
- **THEN** zählt das als Strike
- **AND** der nächste Spieler des Teams ist am Zug

#### Scenario: Schon aufgedeckt
- **GIVEN** im Teamspiel um die Morgen-Frage ist „Kaffee kochen“ schon aufgedeckt, und Ben ist am Zug
- **WHEN** Ben „Kaffee“ eingibt
- **THEN** sieht Ben, dass diese Antwort schon aufgedeckt ist
- **AND** es gibt keinen Strike, und Ben bleibt in derselben Zeit am Zug

#### Scenario: Team aus einem Spieler
- **GIVEN** Team Blau hat in dieser Runde nur Cem und hat die Kontrolle
- **WHEN** Cem eine Antwort eingegeben hat und sie gewertet ist
- **THEN** ist wieder Cem am Zug

#### Scenario: Nur der Spieler am Zug antwortet
- **GIVEN** im Teamspiel ist Ben am Zug
- **WHEN** Carla eine Antwort eingeben will
- **THEN** wird das nicht gewertet

### Requirement: Alle Antworten gefunden
Das System SHALL dem Kontroll-Team den Topf zusprechen, sobald alle Plätze des Bretts aufgedeckt sind, und die Frage damit beenden.

#### Scenario: Brett leer geräumt
- **GIVEN** im Teamspiel ist nur noch „Duschen“ verdeckt, das Kontroll-Team hat 2 Strikes, und Ben ist am Zug
- **WHEN** Ben „unter die Dusche“ eingibt
- **THEN** wird „Duschen“ aufgedeckt
- **AND** das Kontroll-Team gewinnt den ganzen Topf, und die Frage ist beendet

### Requirement: Klauen
Das System SHALL bei eingeschaltetem Klauen nach dem dritten Strike das andere Team klauen lassen. Dessen Spieler SHALL Antworten vorschlagen können, die nur ihr Team sieht; der Spieler dieses Teams, der im Duell vorne stand, SHALL eine Antwort einreichen. Trifft sie, SHALL sie aufgedeckt werden, in den Topf kommen und das klauende Team den ganzen Topf gewinnen; sonst SHALL das Kontroll-Team den Topf behalten.

#### Scenario: Klauen gelingt
- **GIVEN** Team Rot hat die Kontrolle, 3 Strikes und 39 Punkte im Topf, und „Kaffee kochen“ ist noch verdeckt
- **WHEN** Cem, der für Team Blau im Duell vorne stand, beim Klauen „Kaffee“ einreicht
- **THEN** wird „Kaffee kochen“ aufgedeckt
- **AND** Team Blau gewinnt den Topf mit 56 Punkten

#### Scenario: Klauen misslingt
- **GIVEN** Team Rot hat die Kontrolle, 3 Strikes und 39 Punkte im Topf
- **WHEN** Cem beim Klauen eine Antwort einreicht, die nicht auf dem Brett steht
- **THEN** behält Team Rot den Topf mit 39 Punkten

#### Scenario: Vorschläge sieht nur das klauende Team
- **GIVEN** Team Blau klaut
- **WHEN** Dora „Handy“ vorschlägt
- **THEN** sehen alle Spieler von Team Blau den Vorschlag mit Doras Namen
- **BUT** kein Spieler von Team Rot und keine Zuschaueransicht sieht ihn

#### Scenario: Nur der Vordere reicht ein
- **GIVEN** Team Blau klaut, und Cem stand im Duell vorne
- **WHEN** Dora eine Antwort einreichen will
- **THEN** wird das nicht gewertet
- **BUT** Dora kann weiter Vorschläge machen

#### Scenario: Zeit beim Klauen läuft ab mit Vorschlägen
- **GIVEN** Team Blau klaut, Dora hat „Handy“ vorgeschlagen, Emil „Smartphone“ und danach Dora noch einmal „handy“
- **WHEN** das Zeitlimit für das Klauen abläuft, ohne dass Cem eingereicht hat
- **THEN** wird der häufigste Vorschlag „handy“ als Antwort gewertet, bei Gleichstand der jüngste

#### Scenario: Zeit beim Klauen läuft ab ohne Vorschlag
- **GIVEN** Team Blau klaut, und niemand hat etwas vorgeschlagen
- **WHEN** das Zeitlimit für das Klauen abläuft
- **THEN** behält Team Rot den Topf

#### Scenario: Das Kontroll-Team antwortet nicht mehr
- **GIVEN** Team Blau klaut
- **WHEN** ein Spieler von Team Rot eine Antwort eingeben oder vorschlagen will
- **THEN** wird das nicht gewertet

#### Scenario: Klauen ausgeschaltet
- **GIVEN** eine Runde mit ausgeschaltetem Klauen, Team Rot hat die Kontrolle und 2 Strikes und 39 Punkte im Topf
- **WHEN** Team Rot den dritten Strike bekommt
- **THEN** behält Team Rot den Topf mit 39 Punkten, und die Frage ist beendet, ohne dass Team Blau klauen darf

### Requirement: Auflösung einer Frage
Das System SHALL nach dem Ende einer Frage die noch verdeckten Plätze nacheinander für alle aufdecken, von unten nach oben, ohne dass ihre Punkte einem Team zugutekommen. Danach SHALL die nächste Frage beginnen oder nach der letzten Frage die Runde enden.

#### Scenario: Rest aufdecken
- **GIVEN** Team Rot hat den Topf einer Frage gewonnen, und „Aufs Handy schauen“ und „Duschen“ sind noch verdeckt
- **WHEN** die Auflösung läuft
- **THEN** sehen alle zuerst „Duschen“ und dann „Aufs Handy schauen“ mit ihren Punkten
- **BUT** der Topf und die Punkte der Teams ändern sich dadurch nicht

#### Scenario: Nächste Frage
- **GIVEN** eine Runde mit 3 Fragen, und die erste Frage ist aufgelöst
- **WHEN** die Auflösung endet
- **THEN** beginnt das Duell um die zweite Frage

### Requirement: Ergebnis jeder Antwort ist für alle sichtbar
Das System SHALL nach jeder gewerteten Antwort und jedem abgelaufenen Zeitlimit allen Teilnehmern kurz zeigen, wer was eingegeben hat und ob es ein Treffer mit Platz und Punkten, ein Fehler oder ein Strike war, bevor das Spiel weitergeht. Solange dieses Ergebnis gezeigt wird, SHALL niemand eine Antwort eingeben können.

#### Scenario: Treffer wird gezeigt
- **GIVEN** im Teamspiel um die Morgen-Frage ist Ben am Zug
- **WHEN** Ben „Kaffee“ eingibt
- **THEN** sehen alle Teilnehmer, auch die Zuschaueransicht, dass Ben mit „Kaffee“ Platz 3 „Kaffee kochen“ mit 17 Punkten getroffen hat
- **AND** erst danach ist der nächste Spieler am Zug

### Requirement: Erkennung frei getippter Antworten
Das System SHALL eine getippte Antwort einem Platz zuordnen, wenn sie dem Text oder einem Synonym dieser Antwort entspricht. Dabei SHALL es Groß- und Kleinschreibung, Umlaute und ihre Umschreibung, Satzzeichen, einen führenden Artikel, Leerzeichen und kleine Tippfehler in längeren Wörtern übergehen. Enthält die Eingabe eine Antwort als ganze Wörter, zählt sie auch. Passt sie gleich gut zu zwei Plätzen, SHALL sie als falsch gelten.

#### Scenario: Synonym mit Artikel
- **GIVEN** die Morgen-Frage wird gespielt
- **WHEN** „die Schlummertaste“ eingegeben wird
- **THEN** wird „Wecker ausmachen“ erkannt

#### Scenario: Umlaute, Schreibweise und Zusammenschreibung
- **GIVEN** die Morgen-Frage wird gespielt
- **WHEN** „ZAEHNE-PUTZEN!“ oder „zähneputzen“ eingegeben wird
- **THEN** wird jeweils „Zähne putzen“ erkannt

#### Scenario: Kleiner Tippfehler
- **GIVEN** die Morgen-Frage wird gespielt
- **WHEN** „Kafee kochen“ eingegeben wird
- **THEN** wird „Kaffee kochen“ erkannt

#### Scenario: Kein Tippfehler bei kurzen Wörtern
- **GIVEN** die Morgen-Frage wird gespielt
- **WHEN** „Klu“ eingegeben wird
- **THEN** wird keine Antwort erkannt

#### Scenario: Antwort im Satz
- **GIVEN** die Morgen-Frage wird gespielt
- **WHEN** „ich trinke erst mal Kaffee“ eingegeben wird
- **THEN** wird „Kaffee kochen“ erkannt

#### Scenario: Mehrdeutige Eingabe
- **GIVEN** eine Frage hat zwei Antworten, die beide das Synonym „Brot“ führen
- **WHEN** „Brot“ eingegeben wird
- **THEN** wird keine Antwort erkannt, und die Eingabe gilt als falsch

#### Scenario: Leere oder zu lange Eingabe
- **GIVEN** ein Spieler ist mit einer Antwort am Zug
- **WHEN** er nur Leerzeichen oder mehr als 80 Zeichen abschickt
- **THEN** wird die Eingabe abgelehnt, ohne gewertet zu werden
- **AND** er bleibt in derselben Zeit am Zug

### Requirement: Doch richtig
Das System SHALL dem Raum-Admin erlauben, die zuletzt als falsch gewertete getippte Antwort nachträglich anzuerkennen, indem er einen Platz wählt, der zum Zeitpunkt der Antwort verdeckt war. Das Spiel SHALL dann so weiterlaufen, als wäre die Antwort ein Treffer auf diesem Platz gewesen. Das geht, bis die nächste Eingabe gewertet wird, die Zeit eines Spielers abläuft oder die nächste Frage beginnt, bei der letzten Frage bis die Runde endet.

#### Scenario: Strike wird zum Treffer
- **GIVEN** im Teamspiel um die Morgen-Frage hat Ben „Morgenkaffee“ eingegeben, es wurde als Strike gewertet, und Platz 3 war verdeckt
- **WHEN** der Raum-Admin „Doch richtig“ wählt und Platz 3 angibt
- **THEN** wird „Kaffee kochen“ aufgedeckt und kommt in den Topf
- **AND** der Strike ist zurückgenommen
- **AND** alle sehen, dass der Raum-Admin Bens Antwort anerkannt hat

#### Scenario: Dritter Strike wird zurückgenommen
- **GIVEN** das Kontroll-Team hat mit Bens Antwort den dritten Strike bekommen, und Team Blau klaut bereits
- **WHEN** der Raum-Admin Bens Antwort mit einem damals verdeckten Platz anerkennt
- **THEN** ist das Klauen beendet, ohne dass Vorschläge von Team Blau gewertet werden
- **AND** das Kontroll-Team hat 2 Strikes, und der nächste Spieler des Kontroll-Teams ist am Zug

#### Scenario: Fehlgeschlagenes Klauen wird anerkannt
- **GIVEN** Cems Antwort beim Klauen wurde als falsch gewertet, und die Auflösung läuft
- **WHEN** der Raum-Admin Cems Antwort mit einem damals verdeckten Platz anerkennt
- **THEN** gewinnt Team Blau den Topf samt dieser Antwort
- **BUT** Team Rot bekommt den Topf nicht

#### Scenario: Duell wird anerkannt
- **GIVEN** im Duell hat Cem eine Antwort eingegeben, die als Fehler gewertet wurde, und Anna ist am Konter
- **WHEN** der Raum-Admin Cems Antwort mit Platz 2 anerkennt
- **THEN** zählt Cems Antwort als Treffer auf Platz 2, und Anna kontert gegen Platz 2

#### Scenario: Was der Raum-Admin dabei sieht
- **GIVEN** im Teamspiel hat Ben eine Antwort eingegeben, die als falsch gewertet wurde
- **WHEN** der Raum-Admin „Doch richtig“ öffnet
- **THEN** sieht er Bens Namen, Bens getippte Antwort und die Nummern der Plätze, die damals verdeckt waren
- **BUT** er sieht weder Text noch Punkte eines verdeckten Platzes, auch nicht in den Daten, die sein Gerät empfängt

#### Scenario: Zu spät
- **GIVEN** nach Bens falscher Antwort hat Carla eine Antwort eingegeben, die gewertet wurde
- **WHEN** der Raum-Admin Bens Antwort anerkennen will
- **THEN** wird das abgelehnt, weil es keine anerkennbare Antwort mehr gibt

#### Scenario: Abgelaufene Zeit ist keine Antwort
- **GIVEN** Bens Zeit für den Zug ist abgelaufen, ohne dass er etwas eingegeben hat
- **WHEN** der Raum-Admin „Doch richtig“ wählen will
- **THEN** gibt es keine anerkennbare Antwort

#### Scenario: Platz, der nicht verdeckt war
- **GIVEN** Ben hat eine Antwort eingegeben, die als falsch gewertet wurde, und Platz 1 war zu diesem Zeitpunkt schon aufgedeckt
- **WHEN** der Raum-Admin Bens Antwort mit Platz 1 anerkennen will
- **THEN** wird das abgelehnt

#### Scenario: Nur der Raum-Admin
- **GIVEN** Ben hat eine Antwort eingegeben, die als falsch gewertet wurde
- **WHEN** ein Spieler ohne die Rolle Raum-Admin sie anerkennen will
- **THEN** wird das abgelehnt, und das Spiel bleibt unverändert

### Requirement: Lösungen bleiben verdeckt
Das System MUST Text und Punkte eines verdeckten Platzes keinem Spieler, auch nicht dem Raum-Admin, und keiner Zuschaueransicht übermitteln, bevor der Platz aufgedeckt ist. Die Zahl der Plätze und welche Plätze verdeckt sind, SHALL für alle sichtbar sein. Der Text der nächsten Frage SHALL erst übermittelt werden, wenn diese Frage beginnt.

#### Scenario: Daten des Raum-Admins
- **GIVEN** eine Runde Umfragebrett läuft, und auf dem Brett sind noch Plätze verdeckt
- **WHEN** der Raum-Admin die Daten untersucht, die sein Gerät empfängt, auch während er „Doch richtig“ anwendet
- **THEN** findet er darin weder Text noch Punkte der verdeckten Plätze noch die Texte der späteren Fragen

#### Scenario: Aufdecken
- **GIVEN** ein Platz ist verdeckt
- **WHEN** er durch einen Treffer oder die Auflösung aufgedeckt wird
- **THEN** sehen alle Teilnehmer gleichzeitig Text und Punkte dieses Platzes

### Requirement: Sichten auf Handy und Fernseher
Das System SHALL allen Teilnehmern die laufende Frage, das Brett mit verdeckten und aufgedeckten Plätzen, den Topf, die Strikes, das Team mit der Kontrolle, die Frage x von y der Runde und die Punkte beider Teams in dieser Runde zeigen. Das Handy SHALL dem Spieler, der gerade antworten, vorschlagen oder einreichen darf, eine Texteingabe dafür bieten. Die Zuschaueransicht SHALL dasselbe Spielgeschehen ohne Eingaben und ohne Vorschläge zeigen.

#### Scenario: Handy des Spielers am Zug
- **GIVEN** im Teamspiel ist Ben am Zug
- **WHEN** Ben auf sein Handy schaut
- **THEN** sieht er Frage, Brett, Topf, Strikes und ein Eingabefeld für seine Antwort
- **BUT** Carla sieht kein Eingabefeld für eine Antwort

#### Scenario: Zuschaueransicht
- **GIVEN** eine Zuschaueransicht ist geöffnet, und Team Blau klaut
- **WHEN** sie die Runde zeigt
- **THEN** zeigt sie Frage, Brett, Topf, Strikes, das klauende Team und die Punkte beider Teams in dieser Runde groß
- **BUT** keine Vorschläge und keine Eingabe

#### Scenario: Neu geladen
- **GIVEN** im Teamspiel um die Morgen-Frage sind zwei Plätze aufgedeckt und das Kontroll-Team hat einen Strike
- **WHEN** ein Spieler sein Handy neu lädt
- **THEN** sieht er dieselbe Frage mit denselben zwei aufgedeckten Plätzen, demselben Topf und einem Strike

### Requirement: Punkte der Runde
Das System SHALL je Team die Töpfe zusammenzählen, die es in den Fragen der Runde gewonnen hat, und diese Summe am Ende der Runde als Punkte der Runde an den Abend geben, wo sie mit dem Multiplikator des Eintrags gutgeschrieben werden. Ein Team ohne gewonnenen Topf SHALL 0 Punkte bekommen.

#### Scenario: Summe der Töpfe
- **GIVEN** eine Runde mit 3 Fragen und Multiplikator 2, beide Teams stehen bei 0 Punkten
- **WHEN** Team Rot die Töpfe der ersten und dritten Frage mit 60 und 45 Punkten gewinnt und Team Blau den der zweiten mit 80
- **THEN** stehen nach der Runde Team Rot bei 210 und Team Blau bei 160 Punkten

#### Scenario: Punktestand erst am Ende der Runde
- **GIVEN** eine Runde mit 3 Fragen läuft, und Team Rot hat den Topf der ersten Frage gewonnen
- **WHEN** die zweite Frage beginnt
- **THEN** zeigt der Punktestand des Abends noch den Stand vor der Runde
- **AND** die Sicht der Runde zeigt Team Rot mit dem gewonnenen Topf als Punkte dieser Runde

### Requirement: Umfragebrett im Ablauf des Abends
Das System SHALL das Umfragebrett den Regeln des Abends unterwerfen: Solange das Spiel angehalten ist, SHALL niemand buzzern, antworten, vorschlagen, einreichen oder eine Antwort anerkennen, und kein Zeitlimit läuft weiter. Spieler, die erst während der Runde dazukommen, SHALL ab der nächsten Runde mitspielen.

#### Scenario: Anhalten mitten im Zug
- **GIVEN** im Teamspiel ist Ben am Zug und hat noch 12 Sekunden
- **WHEN** der Raum-Admin das Spiel anhält, Ben eine Antwort abschickt und der Raum-Admin später fortsetzt
- **THEN** wird Bens Antwort während der Pause nicht gewertet
- **AND** nach dem Fortsetzen ist Ben mit 12 Sekunden am Zug

#### Scenario: Spieler am Zug wird entfernt
- **GIVEN** im Teamspiel ist Ben am Zug
- **WHEN** der Raum-Admin Ben aus dem Raum entfernt
- **THEN** zählt das wie ein abgelaufenes Zeitlimit für den Zug
- **AND** der nächste Spieler des Teams ist am Zug, und Ben kommt in dieser Runde nicht mehr dran

#### Scenario: Später Beitritt
- **GIVEN** eine Runde Umfragebrett läuft
- **WHEN** Fritz Team Rot beitritt
- **THEN** kommt Fritz in dieser Runde nicht an den Zug und kann nicht vorschlagen
- **BUT** in der nächsten Runde spielt er mit

### Requirement: Gewinner des Topfs ist für alle sichtbar
Das System SHALL allen Teilnehmern, auch der Zuschaueransicht, mit der Sicht der Runde das Team nennen, das den Topf der laufenden Frage bekommen hat, sobald er vergeben ist, und bis zum Ende dieser Frage. Vorher und nach dem Ende der Frage SHALL die Sicht keinen Gewinner des Topfs nennen.

#### Scenario: Gewinner des Topfs nach dem Neuladen
- **GIVEN** Team Rot hat beim Klauen den Topf gewonnen, und die Auflösung der Frage läuft
- **WHEN** ein Spieler sein Handy oder die Zuschaueransicht neu lädt
- **THEN** nennt die Sicht der Runde Team Rot als Gewinner des Topfs
- **AND** nach dem Ende der Frage nennt die Sicht keinen Gewinner des Topfs mehr, bis der nächste Topf vergeben ist

#### Scenario: Gewinner des Topfs vor der Entscheidung
- **GIVEN** Team Rot klaut, und Cem hat noch nicht eingereicht
- **WHEN** ein Spieler auf sein Handy schaut
- **THEN** nennt die Sicht der Runde keinen Gewinner des Topfs

### Requirement: Plakette am Fernseher nennt den Gewinner des Topfs
Das System SHALL in der Zuschaueransicht auf der Plakette, die sagt, was gerade geschieht, im Ergebnis nach vergebenem Topf „Topf für Team X“ in der Farbe des Teams X zeigen, das den Topf bekommt, und nie das Team, das ihn verloren hat. Ohne vergebenen Topf SHALL die Plakette im Ergebnis wie bisher das spielende Team oder das Duell nennen. Das SHALL in jedem Look gleich gelten.

#### Scenario: Plakette nach gelungenem Klauen
- **GIVEN** eine Zuschaueransicht ist geöffnet, Team Blau hat die Kontrolle und 3 Strikes, und Team Rot klaut
- **WHEN** Team Rot mit einer richtigen Antwort den Topf mit 68 Punkten gewinnt
- **THEN** zeigt die Plakette „Topf für Team Rot“ in der Farbe von Team Rot, während „Team Rot gewinnt den Topf mit 68 Punkten“ erscheint
- **BUT** sie zeigt nicht „Team Blau spielt“

#### Scenario: Plakette nach misslungenem Klauen
- **GIVEN** eine Zuschaueransicht ist geöffnet, Team Blau hat die Kontrolle und 3 Strikes, und Team Rot klaut
- **WHEN** Team Rot eine Antwort einreicht, die nicht auf dem Brett steht
- **THEN** zeigt die Plakette „Topf für Team Blau“ in der Farbe von Team Blau

#### Scenario: Plakette, wenn das Kontroll-Team alles findet
- **GIVEN** eine Zuschaueransicht ist geöffnet, Team Rot hat die Kontrolle, und nur noch „Duschen“ ist verdeckt
- **WHEN** Ben „Duschen“ eingibt
- **THEN** zeigt die Plakette „Topf für Team Rot“

#### Scenario: Plakette nach einem Strike bleibt beim spielenden Team
- **GIVEN** eine Zuschaueransicht ist geöffnet, und Team Blau hat die Kontrolle und einen Strike
- **WHEN** Carla eine Antwort eingibt, die nicht auf dem Brett steht
- **THEN** zeigt die Plakette während des Ergebnisses „Team Blau spielt“

#### Scenario: Gleiche Plakette in jedem Look
- **GIVEN** drei Räume mit den Looks Pixel, Primetime und Comic-Pop spielen dieselbe Frage, und in jedem klaut Team Rot erfolgreich gegen Team Blau
- **WHEN** ihre Zuschaueransichten das Ergebnis zeigen
- **THEN** zeigt jede die Plakette „Topf für Team Rot“
