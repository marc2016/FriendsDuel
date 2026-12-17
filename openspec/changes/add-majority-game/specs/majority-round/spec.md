# Spec Delta

## Purpose

„Mehrheit gewinnt“ ist ein Rundentyp, in dem alle Spieler beider Teams zu offenen Fragen gleichzeitig und geheim eine kurze Antwort geben und Punkte dafür bekommen, so zu antworten wie die meisten. Es legt Einstellungen, Ablauf, das Zusammenfassen gleicher Antworten, die Wertung, Sichten in beiden Spielmodi und das Verbergen der Antworten fest.

Begriffe in dieser Spec: Eine **Antwortgruppe** fasst alle Antworten einer Frage zusammen, die als gleich gelten. Die **Mehrheit** sind die Antwortgruppen mit den meisten Spielern, sofern sie mindestens zwei Spieler haben; bei gleicher Größe sind es mehrere. Die **Auflösung** ist der Abschnitt nach der Antwortzeit einer Frage, in dem alle Antwortgruppen zu sehen sind. Als Beispiel dient die Frage „Nenne etwas, das man im Kühlschrank fast immer hat.“; der Katalog kennt dazu unter anderem „Milch“ mit den Formen „Vollmilch“ und „H-Milch“ und „Butter“ mit „Margarine“. Team Rot sind Anna, Ben und Emil, Team Blau Carla und Dirk.

## ADDED Requirements

### Requirement: Mehrheit gewinnt in der Auswahl
Das System SHALL den Rundentyp „Mehrheit gewinnt“ in der Auswahl der Rundentypen anbieten, solange der Katalog der Mehrheitsfragen mindestens eine auswählbare Frage hat. Ein neuer Eintrag SHALL mit den Standardeinstellungen beginnen.

#### Scenario: Mehrheit gewinnt aufnehmen
- **GIVEN** ein Raum ist in der Lobby, und der Katalog hat auswählbare Mehrheitsfragen
- **WHEN** der Raum-Admin „Mehrheit gewinnt“ zur Playlist hinzufügt
- **THEN** steht am Ende der Playlist ein Eintrag „Mehrheit gewinnt“ mit 5 Fragen aus allen Paketen, 30 Sekunden zum Antworten und 12 Punkten je Frage

#### Scenario: Leerer Katalog
- **GIVEN** keine Mehrheitsfrage des Katalogs ist auswählbar
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** wird „Mehrheit gewinnt“ nicht angeboten
- **BUT** ein Eintrag „Mehrheit gewinnt“, der schon in der Playlist steht, bleibt

### Requirement: Einstellungen von Mehrheit gewinnt
Das System SHALL je Playlist-Eintrag von „Mehrheit gewinnt“ diese Einstellungen führen, Standard in Klammern: Zahl der Fragen (5, erlaubt 1 bis 10), Paket (alle Pakete oder ein Paket des Katalogs), Sekunden zum Antworten (30, erlaubt 10 bis 120) und Punkte je Frage (12, erlaubt 1 bis 100). Ungültige Werte SHALL mit einer Meldung abgelehnt werden, die den Grund nennt. Ein Paket, dessen Fragen alle abgeschaltet sind, SHALL gültig bleiben.

#### Scenario: Einstellungen ändern
- **GIVEN** die Playlist enthält einen Eintrag „Mehrheit gewinnt“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 3 Fragen aus „Essen, Trinken & Feiern“, 45 Sekunden und 20 Punkte einstellt
- **THEN** zeigen alle Teilnehmer diese Einstellungen in der Kurzbeschreibung des Eintrags
- **AND** die Runde dieses Eintrags wird genau so gespielt

#### Scenario: Ungültige Werte
- **GIVEN** ein Eintrag „Mehrheit gewinnt“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 0 oder 11 Fragen, 9 oder 121 Sekunden oder 0 oder 101 Punkte einstellen will
- **THEN** wird die Eingabe mit einer Meldung abgelehnt, die den Grund nennt
- **AND** der Eintrag behält seine bisherigen Einstellungen

#### Scenario: Unbekanntes Paket
- **GIVEN** ein Eintrag „Mehrheit gewinnt“
- **WHEN** ein Paket eingestellt werden soll, das es im Katalog nicht gibt
- **THEN** wird die Eingabe abgelehnt

#### Scenario: Paket ohne auswählbare Frage
- **GIVEN** ein Eintrag „Mehrheit gewinnt“ mit 3 Fragen aus „Alltag & Zuhause“, und alle Fragen dieses Pakets sind inzwischen abgeschaltet
- **WHEN** der Raum-Admin die Zeit des Eintrags ändert oder die Runde beginnt
- **THEN** wird die Änderung angenommen
- **AND** die Runde spielt 3 Fragen aus den übrigen Paketen

#### Scenario: Pakete zur Auswahl
- **GIVEN** der Katalog nennt 4 Pakete mit auswählbaren Fragen
- **WHEN** der Raum-Admin die Einstellungen eines Eintrags „Mehrheit gewinnt“ öffnet
- **THEN** kann er „Alle Pakete“ oder eines dieser 4 Pakete mit seinem Anzeigenamen wählen

### Requirement: Fragen der Runde aus dem Katalog
Das System SHALL zu Beginn einer Runde „Mehrheit gewinnt“ so viele Fragen aus dem Katalog der Mehrheitsfragen auswählen, wie eingestellt sind, aus dem eingestellten Paket oder allen Paketen, und jede ausgewählte Frage als gestellt vermerken. Liefert der Katalog weniger Fragen, SHALL die Runde nur diese spielen; liefert er keine, SHALL die Runde sofort ohne Punkte enden.

#### Scenario: Fragen aus einem Paket
- **GIVEN** ein Eintrag „Mehrheit gewinnt“ mit 3 Fragen aus „Alltag & Zuhause“
- **WHEN** diese Runde beginnt
- **THEN** spielt sie nacheinander 3 Fragen aus „Alltag & Zuhause“
- **AND** alle 3 sind im Katalog als gestellt vermerkt

#### Scenario: Keine Wiederholung im selben Abend
- **GIVEN** eine Playlist mit zwei Einträgen „Mehrheit gewinnt“ und ein Katalog mit genug auswählbaren Fragen
- **WHEN** beide Runden gespielt werden
- **THEN** kommt keine Frage der ersten Runde in der zweiten vor

#### Scenario: Katalog reicht nicht
- **GIVEN** der Katalog hat nur noch 2 auswählbare Mehrheitsfragen
- **WHEN** eine Runde „Mehrheit gewinnt“ mit 5 Fragen beginnt
- **THEN** spielt sie diese 2 Fragen und endet danach

#### Scenario: Katalog leer beim Start
- **GIVEN** ein Eintrag „Mehrheit gewinnt“ steht in der Playlist, und keine Mehrheitsfrage ist mehr auswählbar
- **WHEN** seine Runde beginnt
- **THEN** endet die Runde sofort ohne Punkte
- **AND** der Abend geht mit der Rundenpause oder dem Ergebnis weiter

### Requirement: Gleichzeitig und geheim antworten
Das System SHALL zu Beginn jeder Frage allen Spielern, die an der Runde teilnehmen, gleichzeitig erlauben, eine Antwort zu tippen, bis die eingestellte Zeit abläuft. Jeder Spieler SHALL genau eine Antwort abgeben können, die nicht mehr geändert werden kann. Antworten über 40 Zeichen SHALL mit „Die Antwort ist zu lang.“ abgelehnt werden. Haben alle teilnehmenden Spieler geantwortet, SHALL die Auflösung sofort beginnen, sonst mit Ablauf der Zeit.

#### Scenario: Alle antworten
- **GIVEN** die Kühlschrank-Frage läuft mit 30 Sekunden zum Antworten
- **WHEN** alle fünf Spieler innerhalb von 15 Sekunden eine Antwort abschicken
- **THEN** beginnt nach der fünften Antwort sofort die Auflösung

#### Scenario: Zeit läuft ab
- **GIVEN** die Kühlschrank-Frage läuft, und alle außer Dirk haben geantwortet
- **WHEN** die Zeit abläuft
- **THEN** beginnt die Auflösung mit den vier Antworten
- **AND** Dirk ist in keiner Antwortgruppe

#### Scenario: Zweite Antwort
- **GIVEN** Anna hat „Milch“ geantwortet
- **WHEN** sie eine weitere Antwort abschicken will
- **THEN** bietet ihr Handy kein Eingabefeld mehr an, und eine trotzdem geschickte Antwort wird abgelehnt
- **AND** ihre Antwort bleibt „Milch“

#### Scenario: Zu lange Antwort
- **GIVEN** Anna darf antworten
- **WHEN** sie 41 Zeichen abschickt
- **THEN** sieht sie „Die Antwort ist zu lang.“
- **AND** sie darf weiter antworten

### Requirement: Gleiche Antworten werden zusammengefasst
Das System SHALL zwei Antworten derselben Antwortgruppe zuordnen, wenn sie ohne Rücksicht auf Groß- und Kleinschreibung, Umlaute und ihre Umschreibung, Akzente, Satzzeichen, Leerzeichen und einen führenden Artikel gleich sind, wenn beide derselben wahrscheinlichen Antwort des Katalogs entsprechen oder wenn sie sich nur durch eine Pluralendung unterscheiden, auch gegenüber Text und Formen des Katalogs. Kleine Tippfehler in längeren Wörtern SHALL beim Abgleich mit dem Katalog übergangen werden.

#### Scenario: Schreibweise und Artikel
- **GIVEN** die Kühlschrank-Frage wird aufgelöst
- **WHEN** Anna „Milch“, Ben „die Milch“ und Carla „MILCH!“ geantwortet haben
- **THEN** stehen alle drei in derselben Antwortgruppe

#### Scenario: Gleichwertige Form aus dem Katalog
- **GIVEN** die Kühlschrank-Frage wird aufgelöst
- **WHEN** Anna „Milch“ und Ben „Vollmilch“ geantwortet haben
- **THEN** stehen beide in der Antwortgruppe „Milch“

#### Scenario: Tippfehler
- **GIVEN** die Kühlschrank-Frage wird aufgelöst
- **WHEN** Anna „Butter“ und Emil „Magarine“ geantwortet haben
- **THEN** stehen beide in der Antwortgruppe „Butter“

#### Scenario: Plural außerhalb des Katalogs
- **GIVEN** zur Kühlschrank-Frage kennt der Katalog keine Antwort „Gurke“
- **WHEN** Anna „Gurke“ und Ben „Gurken“ geantwortet haben
- **THEN** stehen beide in derselben Antwortgruppe

#### Scenario: Verschiedene Antworten
- **GIVEN** die Kühlschrank-Frage wird aufgelöst
- **WHEN** Anna „Milch“ und Ben „Butter“ geantwortet haben
- **THEN** stehen beide in verschiedenen Antwortgruppen

### Requirement: Name einer Antwortgruppe
Das System SHALL eine Antwortgruppe, die einer wahrscheinlichen Antwort des Katalogs entspricht, mit deren Text benennen. Sonst SHALL es sie mit der Form benennen, die in der Gruppe am häufigsten getippt wurde, bei Gleichstand mit der zuerst abgeschickten.

#### Scenario: Name aus dem Katalog
- **GIVEN** Ben hat „vollmilch“ geantwortet, sonst niemand etwas zu Milch
- **WHEN** die Frage aufgelöst wird
- **THEN** heißt seine Antwortgruppe „Milch“

#### Scenario: Name aus den Antworten
- **GIVEN** zur Kühlschrank-Frage kennt der Katalog keine Antwort „Gurke“, und Anna hat zuerst „Gurken“, danach Ben und Carla „Gurke“ geantwortet
- **WHEN** die Frage aufgelöst wird
- **THEN** heißt die Antwortgruppe „Gurke“

### Requirement: Wertung einer Frage
Das System SHALL bei der Auflösung die Mehrheit bestimmen. Jedes Team SHALL die Punkte der Frage mal dem Anteil seiner teilnehmenden Spieler bekommen, die in einer Antwortgruppe der Mehrheit stehen, kaufmännisch auf ganze Punkte gerundet. Teilnehmend sind die Spieler des Teams in dieser Runde ohne entfernte; wer nicht geantwortet hat, zählt mit. Hat keine Antwortgruppe mindestens zwei Spieler, SHALL niemand Punkte bekommen.

#### Scenario: Anteilige Punkte
- **GIVEN** zur Kühlschrank-Frage haben Anna „Milch“, Ben „Vollmilch“, Emil „Butter“, Carla „MILCH!“ und Dirk „Ketchup“ geantwortet, bei 12 Punkten je Frage
- **WHEN** die Frage aufgelöst wird
- **THEN** ist „Milch“ mit Anna, Ben und Carla die Mehrheit
- **AND** Team Rot bekommt 8 Punkte (2 von 3 Spielern) und Team Blau 6 Punkte (1 von 2)

#### Scenario: Zwei gleich große Gruppen
- **GIVEN** Anna und Carla haben „Milch“, Ben und Dirk „Butter“ und Emil „Eier“ geantwortet, bei 12 Punkten je Frage
- **WHEN** die Frage aufgelöst wird
- **THEN** sind „Milch“ und „Butter“ beide die Mehrheit
- **AND** Team Rot bekommt 8 Punkte und Team Blau 12 Punkte

#### Scenario: Keine Gruppe mit zwei Spielern
- **GIVEN** alle fünf Spieler haben verschiedene Antworten gegeben
- **WHEN** die Frage aufgelöst wird
- **THEN** gibt es keine Mehrheit, und kein Team bekommt Punkte

#### Scenario: Rundung
- **GIVEN** Team Rot hat 5 teilnehmende Spieler, 2 davon stehen in der Mehrheit, bei 12 Punkten je Frage
- **WHEN** die Frage aufgelöst wird
- **THEN** bekommt Team Rot 5 Punkte (12 × 2/5 = 4,8)

### Requirement: Auflösung einer Frage
Das System SHALL bei der Auflösung allen Teilnehmern gleichzeitig die Antwortgruppen der Größe nach zeigen, jede mit Namen, Zahl der Spieler und den Spitznamen mit Team, dazu die Mehrheit und die Punkte beider Teams für diese Frage. Nach 15 Sekunden SHALL die nächste Frage beginnen, nach der letzten Frage SHALL die Runde enden.

#### Scenario: Was die Auflösung zeigt
- **GIVEN** die Antworten aus dem Szenario „Anteilige Punkte“
- **WHEN** die Frage aufgelöst wird
- **THEN** sehen alle Teilnehmer zuerst „Milch“ mit Anna, Ben und Carla als Mehrheit, danach „Butter“ mit Emil und „Ketchup“ mit Dirk
- **AND** Team Rot mit 8 und Team Blau mit 6 Punkten für diese Frage

#### Scenario: Weiter zur nächsten Frage
- **GIVEN** die erste von 3 Fragen wird aufgelöst
- **WHEN** 15 Sekunden vergangen sind
- **THEN** beginnt die zweite Frage, und alle dürfen wieder antworten

#### Scenario: Letzte Frage
- **GIVEN** die letzte Frage der Runde wird aufgelöst
- **WHEN** 15 Sekunden vergangen sind
- **THEN** endet die Runde, und der Abend geht mit der Rundenpause oder dem Ergebnis weiter

### Requirement: Raum-Admin legt Antwortgruppen zusammen
Das System SHALL dem Raum-Admin während der Auflösung erlauben, eine Antwortgruppe auszuwählen und danach eine zweite anzutippen, die dann in der ersten aufgeht und deren Namen trägt. Erneutes Antippen der ausgewählten Gruppe SHALL die Auswahl aufheben. Mehrheit und Punkte der Frage SHALL danach neu berechnet und allen gezeigt werden. Niemand sonst SHALL Gruppen zusammenlegen können.

#### Scenario: Zusammenlegen
- **GIVEN** Anna und Ben haben „Hund“, Carla „Hunde“, Emil „Wauwau“ und Dirk „Katze“ geantwortet, und „Wauwau“ wurde nicht als „Hund“ erkannt
- **WHEN** der Raum-Admin in der Auflösung erst „Hund“ und dann „Wauwau“ antippt
- **THEN** steht Emil in der Gruppe „Hund“, die nun 4 Spieler hat
- **AND** alle sehen die neu berechneten Punkte der Frage

#### Scenario: Auswahl aufheben
- **GIVEN** der Raum-Admin hat in der Auflösung „Hund“ ausgewählt
- **WHEN** er „Hund“ noch einmal antippt
- **THEN** ist keine Gruppe mehr ausgewählt, und nichts wurde zusammengelegt

#### Scenario: Kein Raum-Admin
- **GIVEN** eine Frage wird aufgelöst
- **WHEN** Carla, die nicht Raum-Admin ist, Gruppen zusammenlegen will
- **THEN** wird ihr das nicht angeboten, und eine trotzdem geschickte Aktion wird abgelehnt

#### Scenario: Nach der Auflösung
- **GIVEN** die Auflösung der ersten Frage ist vorbei, und die zweite Frage läuft
- **WHEN** der Raum-Admin Gruppen der ersten Frage zusammenlegen will
- **THEN** ist das nicht mehr möglich, und die Punkte der ersten Frage bleiben

### Requirement: Antworten bleiben verdeckt
Das System MUST die Antwort eines Spielers vor der Auflösung keinem anderen Teilnehmer, auch nicht dem Raum-Admin, seinem eigenen Team oder einer Zuschaueransicht übermitteln. Die wahrscheinlichen Antworten des Katalogs MUST vor der Auflösung kein Gerät erreichen und danach nur als Namen von Antwortgruppen, in denen jemand steht; der Text einer Frage erst mit ihrem Beginn. Vor der Auflösung SHALL für alle sichtbar sein, wer schon geantwortet hat.

#### Scenario: Daten der Mitspieler
- **GIVEN** Anna hat „Milch“ geantwortet, und die Zeit läuft noch
- **WHEN** Ben, Carla, der Raum-Admin oder eine Zuschaueransicht die Daten untersuchen, die ihr Gerät empfängt
- **THEN** finden sie darin weder Annas Antwort noch die wahrscheinlichen Antworten des Katalogs noch die Texte späterer Fragen
- **BUT** sie sehen, dass Anna geantwortet hat

#### Scenario: Eigene Antwort
- **GIVEN** Anna hat „Milch“ geantwortet, und die Zeit läuft noch
- **WHEN** Anna auf ihr Handy schaut
- **THEN** sieht sie ihre Antwort „Milch“

### Requirement: Sichten in beiden Spielmodi
Das System SHALL die Runde ohne gemeinsamen Bildschirm spielbar machen: Jedes Handy SHALL Frage, Nummer der Frage, wer schon geantwortet hat, die eigene Antwort und die vollständige Auflösung zeigen, dem Raum-Admin dort auch das Zusammenlegen. Eine Zuschaueransicht SHALL dasselbe Spielgeschehen groß und ohne Eingabe zeigen, mit den Antwortgruppen der Auflösung als Mittelpunkt.

#### Scenario: Handy während der Antwortzeit
- **GIVEN** die zweite von 5 Fragen läuft, und Anna hat noch nicht geantwortet
- **WHEN** Anna auf ihr Handy schaut
- **THEN** sieht sie die Frage, „Frage 2 von 5“, wer schon geantwortet hat und das Eingabefeld

#### Scenario: Online ohne Hauptbildschirm
- **GIVEN** fünf Spieler spielen jeder an seinem eigenen Gerät, und keine Zuschaueransicht ist geöffnet
- **WHEN** eine Frage aufgelöst wird
- **THEN** zeigt jedes Gerät die Antwortgruppen mit Namen, die Mehrheit und die Punkte der Frage

#### Scenario: Hauptbildschirm am Tisch
- **GIVEN** eine Zuschaueransicht ist auf einem Bildschirm mit 1920 × 1080 Bildpunkten geöffnet
- **WHEN** die Kühlschrank-Frage läuft und danach aufgelöst wird
- **THEN** zeigt sie ohne Scrollen erst die Frage und wer schon geantwortet hat, dann die Antwortgruppen der Größe nach mit der Mehrheit hervorgehoben
- **BUT** keine Eingabe und kein Zusammenlegen

#### Scenario: Neu geladen
- **GIVEN** Anna und Carla haben geantwortet, und die Zeit läuft noch
- **WHEN** Anna ihr Handy neu lädt
- **THEN** sieht sie dieselbe Frage, ihre Antwort und dass Anna und Carla geantwortet haben

### Requirement: Punkte der Runde
Das System SHALL je Team die Punkte aller Fragen der Runde zusammenzählen und am Ende der Runde als Punkte der Runde an den Abend geben, wo sie mit dem Multiplikator des Eintrags gutgeschrieben werden. Während der Runde SHALL die Sicht der Runde die bisherigen Punkte beider Teams in dieser Runde zeigen.

#### Scenario: Summe der Fragen
- **GIVEN** eine Runde mit 2 Fragen und Multiplikator 2, beide Teams stehen bei 0 Punkten
- **WHEN** Team Rot in den Fragen 8 und 4 Punkte und Team Blau 6 und 12 Punkte bekommt
- **THEN** stehen nach der Runde Team Rot bei 24 und Team Blau bei 36 Punkten

#### Scenario: Punktestand erst am Ende der Runde
- **GIVEN** eine Runde mit 3 Fragen läuft, und Team Rot hat in der ersten Frage 8 Punkte bekommen
- **WHEN** die zweite Frage beginnt
- **THEN** zeigt der Punktestand des Abends noch den Stand vor der Runde
- **AND** die Sicht der Runde zeigt Team Rot mit 8 Punkten in dieser Runde

### Requirement: Mehrheit gewinnt im Ablauf des Abends
Das System SHALL „Mehrheit gewinnt“ den Regeln des Abends unterwerfen: Im angehaltenen Spiel SHALL niemand antworten oder zusammenlegen, und weder Antwortzeit noch Auflösung laufen weiter. Wer während der Runde dazukommt, SHALL ab der nächsten Runde mitspielen. Ein entfernter Spieler SHALL ab dann nicht mehr zählen, und die Runde SHALL nicht mehr auf ihn warten.

#### Scenario: Anhalten während der Antwortzeit
- **GIVEN** die Kühlschrank-Frage hat noch 12 Sekunden Antwortzeit
- **WHEN** der Raum-Admin das Spiel anhält, Anna eine Antwort abschickt und der Raum-Admin später fortsetzt
- **THEN** wird Annas Antwort während der Pause nicht angenommen
- **AND** nach dem Fortsetzen bleiben 12 Sekunden zum Antworten

#### Scenario: Letzter fehlender Spieler wird entfernt
- **GIVEN** alle außer Dirk haben geantwortet
- **WHEN** der Raum-Admin Dirk aus dem Raum entfernt
- **THEN** beginnt sofort die Auflösung
- **AND** Team Blau zählt nur noch Carla als teilnehmenden Spieler

#### Scenario: Entfernt während der Auflösung
- **GIVEN** die erste von 3 Fragen wird aufgelöst
- **WHEN** der Raum-Admin Dirk entfernt und in der zweiten Frage alle übrigen geantwortet haben
- **THEN** beginnt sofort die Auflösung der zweiten Frage
- **BUT** die Punkte der ersten Frage bleiben, wie sie waren

#### Scenario: Später Beitritt
- **GIVEN** eine Runde „Mehrheit gewinnt“ läuft
- **WHEN** Fritz Team Rot beitritt
- **THEN** darf Fritz in dieser Runde nicht antworten und zählt nicht als teilnehmender Spieler
- **BUT** in der nächsten Runde spielt er mit

### Requirement: Laufende Runde übersteht einen Neustart
Das System SHALL eine laufende Runde „Mehrheit gewinnt“ nach einem Neustart des Servers mit derselben Frage, denselben abgegebenen Antworten, denselben zusammengelegten Gruppen, derselben Restzeit und denselben bisherigen Punkten der Runde fortsetzen, sobald der Raum-Admin den angehaltenen Abend fortsetzt.

#### Scenario: Neustart während der Antwortzeit
- **GIVEN** bei der zweiten Frage haben Anna und Carla geantwortet, und es bleiben 20 Sekunden
- **WHEN** der Server neu startet und der Raum-Admin den Abend fortsetzt
- **THEN** läuft die zweite Frage mit 20 Sekunden weiter
- **AND** Anna und Carla haben ihre Antworten schon abgegeben, die übrigen dürfen noch antworten
