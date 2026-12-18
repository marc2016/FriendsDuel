# Spec Delta

## Purpose

Das Bluff-Quiz ist ein Rundentyp, in dem sich alle Spieler beider Teams zu einer echten, wenig bekannten Quizfrage geheim eine falsche, aber glaubwürdige Antwort ausdenken und danach abstimmen, welche der gemischten Antworten die richtige ist. Es legt Einstellungen, Ablauf, Erkennen und Zusammenlegen von Antworten, Wertung, Sichten in beiden Spielmodi und das Verbergen von Bluffs, Stimmen und Lösung fest.

Begriffe in dieser Spec: Ein **Bluff** ist die erfundene Antwort, die ein Spieler zu einer Frage abgibt; sein **Urheber** ist dieser Spieler. Ein **Köder** ist eine falsche Antwort aus dem Katalog, die die Runde in die Auswahl mischt. Die **Auswahl** ist die Liste aller Antworten, über die abgestimmt wird: die richtige Antwort, die Bluffs und die Köder. Eine **Stimme** ist die Antwort, die ein Spieler in der Abstimmung wählt. **Hereingelegt** ist ein Spieler, dessen Stimme auf einen Bluff fällt. Zwei Antworten sind **fast gleich**, wenn sie nach dem Angleichen (Groß- und Kleinschreibung, Umlaute und ß, Akzente, Satzzeichen, Leerzeichen und ein führender Artikel zählen nicht) übereinstimmen oder sich höchstens um einen Tippfehler unterscheiden, bei 10 und mehr Zeichen um höchstens zwei; Antworten unter 5 Zeichen müssen nach dem Angleichen genau übereinstimmen. Als Beispiel dient die Frage „Was ist ein ‚Pömpel‘?“ mit der richtigen Antwort „Saugglocke“ und den gleichwertigen Formen „Pümpel“ und „Abflussreiniger“. Team Rot sind Anna und Ben, Team Blau Carla und Dirk.

## ADDED Requirements

### Requirement: Bluff-Quiz in der Auswahl
Das System SHALL den Rundentyp „Bluff-Quiz“ in der Auswahl der Rundentypen anbieten, solange der Katalog der Bluff-Fragen mindestens eine auswählbare Frage hat. Ein neuer Eintrag SHALL mit den Standardeinstellungen beginnen.

#### Scenario: Bluff-Quiz aufnehmen
- **GIVEN** ein Raum ist in der Lobby, und der Katalog hat auswählbare Bluff-Fragen
- **WHEN** der Raum-Admin „Bluff-Quiz“ zur Playlist hinzufügt
- **THEN** steht am Ende der Playlist ein Eintrag „Bluff-Quiz“ mit 5 Fragen aus allen Paketen, 60 Sekunden zum Bluffen, 30 Sekunden zum Abstimmen, 10 Punkten für die Wahrheit und 5 Punkten je hereingelegtem Spieler

#### Scenario: Leerer Katalog
- **GIVEN** keine Bluff-Frage des Katalogs ist auswählbar
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** wird „Bluff-Quiz“ nicht angeboten
- **BUT** ein Eintrag „Bluff-Quiz“, der schon in der Playlist steht, bleibt

### Requirement: Einstellungen des Bluff-Quiz
Das System SHALL je Playlist-Eintrag des Bluff-Quiz diese Einstellungen führen, Standard in Klammern: Zahl der Fragen (5, erlaubt 1 bis 10), Paket (alle Pakete oder ein Paket des Katalogs), Sekunden zum Bluffen (60, erlaubt 20 bis 180), Sekunden zum Abstimmen (30, erlaubt 10 bis 90), Punkte für die Wahrheit (10, erlaubt 1 bis 100) und Punkte je hereingelegtem Spieler (5, erlaubt 1 bis 100). Ungültige Werte SHALL mit einer Meldung abgelehnt werden, die den Grund nennt.

#### Scenario: Einstellungen ändern
- **GIVEN** die Playlist enthält einen Eintrag „Bluff-Quiz“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 3 Fragen aus „Wörter & Sprache“, 90 Sekunden zum Bluffen, 20 Sekunden zum Abstimmen, 20 Punkte für die Wahrheit und 10 Punkte je hereingelegtem Spieler einstellt
- **THEN** zeigen alle Teilnehmer diese Einstellungen in der Kurzbeschreibung des Eintrags
- **AND** die Runde dieses Eintrags wird genau so gespielt

#### Scenario: Ungültige Werte
- **GIVEN** ein Eintrag „Bluff-Quiz“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 0 oder 11 Fragen, 19 oder 181 Sekunden zum Bluffen, 9 oder 91 Sekunden zum Abstimmen, 0 oder 101 Punkte für die Wahrheit oder 0 oder 101 Punkte je hereingelegtem Spieler einstellen will
- **THEN** wird die Eingabe mit einer Meldung abgelehnt, die den Grund nennt
- **AND** der Eintrag behält seine bisherigen Einstellungen

#### Scenario: Unbekanntes Paket
- **GIVEN** ein Eintrag „Bluff-Quiz“
- **WHEN** ein Paket eingestellt werden soll, das es im Katalog nicht gibt
- **THEN** wird die Eingabe abgelehnt

#### Scenario: Paket ohne auswählbare Frage
- **GIVEN** ein Eintrag „Bluff-Quiz“ mit 3 Fragen aus „Geschichte & Kurioses“, und alle Fragen dieses Pakets sind inzwischen abgeschaltet
- **WHEN** der Raum-Admin die Zeit des Eintrags ändert oder die Runde beginnt
- **THEN** wird die Änderung angenommen
- **AND** die Runde spielt 3 Fragen aus den übrigen Paketen

#### Scenario: Pakete zur Auswahl
- **GIVEN** der Katalog nennt 4 Pakete mit auswählbaren Fragen
- **WHEN** der Raum-Admin die Einstellungen eines Eintrags „Bluff-Quiz“ öffnet
- **THEN** kann er „Alle Pakete“ oder eines dieser 4 Pakete mit seinem Anzeigenamen wählen

### Requirement: Hinweis auf die Zahl der Spieler
Das Formular der Einstellungen des Bluff-Quiz SHALL den Hinweis „Am meisten Spaß ab 3 Spielern.“ zeigen. Eine Runde mit weniger Spielern SHALL trotzdem gespielt werden können.

#### Scenario: Hinweis im Formular
- **GIVEN** ein Eintrag „Bluff-Quiz“ steht in der Playlist
- **WHEN** der Raum-Admin seine Einstellungen öffnet
- **THEN** sieht er den Hinweis „Am meisten Spaß ab 3 Spielern.“

#### Scenario: Zwei Spieler
- **GIVEN** im Raum spielen nur Anna für Team Rot und Carla für Team Blau
- **WHEN** der Raum-Admin den Abend mit einem Eintrag „Bluff-Quiz“ beginnt
- **THEN** wird die Runde gespielt

### Requirement: Fragen der Runde aus dem Katalog
Das System SHALL zu Beginn einer Runde Bluff-Quiz so viele Fragen aus dem Katalog der Bluff-Fragen auswählen, wie eingestellt sind, aus dem eingestellten Paket oder allen Paketen, und jede ausgewählte Frage als gestellt vermerken. Liefert der Katalog weniger Fragen, SHALL die Runde nur diese spielen; liefert er keine, SHALL die Runde sofort ohne Punkte enden.

#### Scenario: Fragen aus einem Paket
- **GIVEN** ein Eintrag „Bluff-Quiz“ mit 3 Fragen aus „Wörter & Sprache“
- **WHEN** diese Runde beginnt
- **THEN** spielt sie nacheinander 3 Fragen aus „Wörter & Sprache“
- **AND** alle 3 sind im Katalog als gestellt vermerkt

#### Scenario: Keine Wiederholung im selben Abend
- **GIVEN** eine Playlist mit zwei Einträgen „Bluff-Quiz“ und ein Katalog mit genug auswählbaren Fragen
- **WHEN** beide Runden gespielt werden
- **THEN** kommt keine Frage der ersten Runde in der zweiten vor

#### Scenario: Katalog reicht nicht
- **GIVEN** der Katalog hat nur noch 2 auswählbare Bluff-Fragen
- **WHEN** eine Runde „Bluff-Quiz“ mit 5 Fragen beginnt
- **THEN** spielt sie diese 2 Fragen und endet danach

#### Scenario: Katalog leer beim Start
- **GIVEN** ein Eintrag „Bluff-Quiz“ steht in der Playlist, und keine Bluff-Frage ist mehr auswählbar
- **WHEN** seine Runde beginnt
- **THEN** endet die Runde sofort ohne Punkte
- **AND** der Abend geht mit der Rundenpause oder dem Ergebnis weiter

### Requirement: Geheim bluffen
Das System SHALL zu Beginn jeder Frage allen Spielern, die an der Runde teilnehmen, gleichzeitig erlauben, einen Bluff abzugeben, bis die eingestellte Zeit zum Bluffen abläuft. Jeder Spieler SHALL genau einen Bluff abgeben können; ein angenommener Bluff SHALL nicht mehr geändert werden können. Haben alle teilnehmenden Spieler einen Bluff abgegeben, SHALL die Abstimmung sofort beginnen, sonst mit Ablauf der Zeit.

#### Scenario: Alle bluffen
- **GIVEN** die Pömpel-Frage läuft mit 60 Sekunden zum Bluffen
- **WHEN** Anna „Ofenhaken“, Ben „Nachttopf“, Carla „Schlafmütze“ und Dirk „Fischernetz“ abschicken
- **THEN** beginnt nach dem vierten Bluff sofort die Abstimmung

#### Scenario: Zeit zum Bluffen läuft ab
- **GIVEN** die Pömpel-Frage läuft, und Anna, Ben und Carla haben geblufft
- **WHEN** die Zeit zum Bluffen abläuft, ohne dass Dirk geblufft hat
- **THEN** beginnt die Abstimmung mit den drei Bluffs
- **AND** Dirk darf trotzdem abstimmen

#### Scenario: Zweiter Bluff
- **GIVEN** Annas Bluff „Ofenhaken“ wurde angenommen
- **WHEN** sie einen weiteren Bluff abschicken will
- **THEN** bietet ihr Handy keine Eingabe mehr an, und ein trotzdem geschickter Bluff wird abgelehnt
- **AND** ihr Bluff bleibt „Ofenhaken“

### Requirement: Länge eines Bluffs
Das System SHALL einen Bluff mit mehr als 40 Zeichen mit „Die Antwort ist zu lang.“ ablehnen; der Spieler SHALL weiter bluffen dürfen.

#### Scenario: Zu langer Bluff
- **GIVEN** Anna darf bluffen
- **WHEN** sie einen Bluff mit 41 Zeichen abschickt
- **THEN** sieht sie „Die Antwort ist zu lang.“
- **AND** sie darf weiter bluffen

### Requirement: Bluff trifft die richtige Antwort
Das System SHALL einen Bluff ablehnen, der fast gleich der richtigen Antwort oder einer ihrer gleichwertigen Formen ist. Der Spieler SHALL dann „Das ist die richtige Antwort! Denk dir eine andere aus.“ sehen und weiter bluffen dürfen. Ein Spieler, dessen Bluff so abgelehnt wurde, SHALL bei dieser Frage keine Punkte für die Wahrheit bekommen, auch wenn er die richtige Antwort wählt; alle anderen Punkte bleiben ihm.

#### Scenario: Genau die richtige Antwort
- **GIVEN** Anna darf bei der Pömpel-Frage bluffen
- **WHEN** sie „die Saugglocke“ abschickt
- **THEN** sieht sie „Das ist die richtige Antwort! Denk dir eine andere aus.“
- **AND** sie darf weiter bluffen

#### Scenario: Gleichwertige Form mit Tippfehler
- **GIVEN** Ben darf bei der Pömpel-Frage bluffen
- **WHEN** er „Abflussreiniegr“ abschickt
- **THEN** wird der Bluff abgelehnt, weil er fast gleich der Form „Abflussreiniger“ ist

#### Scenario: Kurze Antworten brauchen genaue Übereinstimmung
- **GIVEN** eine Frage hat die richtige Antwort „Mais“
- **WHEN** Carla „Reis“ abschickt
- **THEN** wird ihr Bluff angenommen

#### Scenario: Wissen bringt keine Wahrheitspunkte
- **GIVEN** Annas Bluff „Saugglocke“ wurde abgelehnt, und sie hat danach „Ofenhaken“ geblufft
- **WHEN** sie in der Abstimmung „Saugglocke“ wählt und die Frage aufgelöst wird
- **THEN** bekommt Team Rot für Annas Stimme keine Punkte für die Wahrheit
- **BUT** Punkte für Spieler, die auf „Ofenhaken“ hereinfallen, bekommt Team Rot weiterhin

### Requirement: Gleiche Bluffs werden zusammengelegt
Das System SHALL Bluffs, die fast gleich sind, als eine einzige Antwort in die Auswahl nehmen, mit dem Wortlaut des zuerst abgeschickten Bluffs. Eine zusammengelegte Antwort SHALL für jeden ihrer Urheber zählen. Ist ein Bluff fast gleich einem Köder, SHALL der Köder nicht in die Auswahl kommen.

#### Scenario: Zwei gleiche Bluffs
- **GIVEN** Ben hat „Nachttopf“ und danach Dirk „nachtopf“ geblufft
- **WHEN** die Abstimmung beginnt
- **THEN** steht „Nachttopf“ genau einmal in der Auswahl
- **AND** in der Abstimmung ist die Antwort für Ben und für Dirk gesperrt

#### Scenario: Bluff gleich einem Köder
- **GIVEN** der Katalog nennt „Bierkrug“ als Köder der Pömpel-Frage, und Carla hat „Bierkrug“ geblufft
- **WHEN** die Abstimmung beginnt
- **THEN** steht „Bierkrug“ genau einmal in der Auswahl, als Carlas Bluff

### Requirement: Auswahl zur Abstimmung
Das System SHALL die Auswahl aus der richtigen Antwort, den Bluffs und so vielen Ködern bilden, dass mindestens vier falsche Antworten darin stehen. Köder SHALL nur hinzukommen, wenn die Bluffs dafür nicht reichen. Die Reihenfolge der Auswahl SHALL gemischt und für alle Teilnehmer gleich sein und sich während der Frage nicht ändern.

#### Scenario: Genug Bluffs
- **GIVEN** bei der Pömpel-Frage haben vier Spieler vier verschiedene Bluffs abgegeben
- **WHEN** die Abstimmung beginnt
- **THEN** besteht die Auswahl aus diesen vier Bluffs und der richtigen Antwort, ohne Köder

#### Scenario: Wenige Spieler
- **GIVEN** in einem Raum spielen nur Anna für Team Rot und Carla für Team Blau, und beide haben geblufft
- **WHEN** die Abstimmung beginnt
- **THEN** besteht die Auswahl aus beiden Bluffs, zwei Ködern aus dem Katalog und der richtigen Antwort

#### Scenario: Niemand blufft
- **GIVEN** die Zeit zum Bluffen läuft ab, ohne dass jemand geblufft hat
- **WHEN** die Abstimmung beginnt
- **THEN** besteht die Auswahl aus vier Ködern und der richtigen Antwort

#### Scenario: Gleiche Reihenfolge für alle
- **GIVEN** die Abstimmung der Pömpel-Frage läuft
- **WHEN** Anna, Carla und eine Zuschaueransicht die Auswahl sehen und Anna ihr Handy neu lädt
- **THEN** sehen alle die Antworten in derselben Reihenfolge, auch nach dem Neuladen

### Requirement: Abstimmen
Das System SHALL während der eingestellten Zeit zum Abstimmen jedem teilnehmenden Spieler erlauben, genau eine Antwort der Auswahl zu wählen, auch wenn er nicht geblufft hat. Eine abgegebene Stimme SHALL nicht mehr geändert werden können. Haben alle teilnehmenden Spieler abgestimmt, SHALL die Auflösung sofort beginnen, sonst mit Ablauf der Zeit.

#### Scenario: Alle stimmen ab
- **GIVEN** die Abstimmung der Pömpel-Frage läuft mit 30 Sekunden
- **WHEN** Anna, Ben, Carla und Dirk je eine Antwort wählen
- **THEN** beginnt nach der vierten Stimme sofort die Auflösung

### Requirement: Gültige Stimme
Das System SHALL eine Stimme für die eigene Antwort mit „Das ist deine eigene Antwort.“ ablehnen und eine Stimme für eine Antwort außerhalb der Auswahl mit „Diese Antwort gibt es nicht.“. Nach einer Ablehnung SHALL der Spieler weiter abstimmen dürfen. Eine eigene Antwort hat ein Spieler, wenn er Urheber eines Bluffs ist, der in ihr steckt.

#### Scenario: Unbekannte Antwort
- **GIVEN** die Auswahl der Pömpel-Frage hat 5 Antworten
- **WHEN** Ben eine Stimme für die Antwort Nummer 6 schickt
- **THEN** sieht er „Diese Antwort gibt es nicht.“
- **AND** er darf weiter abstimmen

#### Scenario: Eigene Antwort gesperrt
- **GIVEN** Anna hat „Ofenhaken“ geblufft, und die Abstimmung läuft
- **WHEN** Anna auf ihr Handy schaut und trotzdem eine Stimme für „Ofenhaken“ schickt
- **THEN** ist „Ofenhaken“ auf ihrem Handy als ihre eigene Antwort gesperrt
- **AND** die Stimme wird mit „Das ist deine eigene Antwort.“ abgelehnt, und sie darf weiter abstimmen

#### Scenario: Zweite Stimme
- **GIVEN** Ben hat in der Abstimmung „Schlafmütze“ gewählt
- **WHEN** er eine weitere Stimme schicken will
- **THEN** bietet sein Handy keine Wahl mehr an, und eine trotzdem geschickte Stimme wird abgelehnt
- **AND** seine Stimme bleibt „Schlafmütze“

#### Scenario: Zeit zum Abstimmen läuft ab
- **GIVEN** die Abstimmung läuft, und Dirk hat noch nicht gewählt
- **WHEN** die Zeit zum Abstimmen abläuft
- **THEN** beginnt die Auflösung, und Dirk hat bei dieser Frage keine Stimme

### Requirement: Punkte für die Wahrheit
Das System SHALL bei der Auflösung für jede Stimme auf die richtige Antwort dem Team des Wählers die Punkte für die Wahrheit geben, außer sein Bluff traf zuvor die richtige Antwort. Stimmen auf Köder und fehlende Stimmen SHALL niemandem Punkte bringen. Punkte SHALL nie abgezogen werden.

#### Scenario: Gemischte Stimmen
- **GIVEN** Anna hat „Ofenhaken“, Ben „Nachttopf“, Carla „Schlafmütze“ und Dirk „Fischernetz“ geblufft
- **WHEN** Anna „Saugglocke“, Ben „Schlafmütze“, Carla „Nachttopf“ und Dirk „Ofenhaken“ wählen und die Frage aufgelöst wird
- **THEN** bekommt Team Rot 20 Punkte: 10 für Annas Wahrheit, 5 für Carla auf Bens Bluff und 5 für Dirk auf Annas Bluff
- **AND** Team Blau bekommt 5 Punkte für Ben auf Carlas Bluff

#### Scenario: Köder gewählt
- **GIVEN** in der Auswahl steht der Köder „Kinderkreisel“
- **WHEN** Dirk „Kinderkreisel“ wählt und die Frage aufgelöst wird
- **THEN** bekommt für Dirks Stimme niemand Punkte

### Requirement: Punkte für Hereingelegte
Das System SHALL für jede Stimme auf einen Bluff jedem Urheber dieses Bluffs, dessen Team nicht das Team des Wählers ist, die Punkte je hereingelegtem Spieler für sein Team geben. Hereingelegte Spieler des eigenen Teams SHALL nichts bringen.

#### Scenario: Eigenes Team hereingelegt
- **GIVEN** Anna hat „Ofenhaken“ geblufft
- **WHEN** nur Ben „Ofenhaken“ wählt und die Frage aufgelöst wird
- **THEN** bekommt Team Rot für Bens Stimme keine Punkte

#### Scenario: Zusammengelegter Bluff
- **GIVEN** Ben und Dirk haben beide „Nachttopf“ geblufft, die Antwort wurde zusammengelegt
- **WHEN** Anna und Carla „Nachttopf“ wählen und die Frage aufgelöst wird
- **THEN** bekommt Team Rot 5 Punkte für Carla, die auf Bens Bluff hereinfiel
- **AND** Team Blau bekommt 5 Punkte für Anna, die auf Dirks Bluff hereinfiel

### Requirement: Auflösung in drei Schritten
Das System SHALL die Auflösung einer Frage allen Teilnehmern gleichzeitig in drei Schritten zeigen: zuerst bei jeder Antwort der Auswahl, wer sie gewählt hat; 5 Sekunden später zusätzlich bei jeder Antwort, wer sie geschrieben hat, und welche Antworten Köder sind; weitere 5 Sekunden später, welche Antwort richtig ist, mit ihrer Quelle, und die Punkte der Frage je Team. 18 Sekunden nach Beginn der Auflösung SHALL die nächste Frage beginnen, nach der letzten Frage SHALL die Runde enden.

#### Scenario: Schritte der Auflösung
- **GIVEN** bei der Pömpel-Frage haben alle wie im Szenario „Gemischte Stimmen“ geblufft und gewählt
- **WHEN** die Auflösung beginnt
- **THEN** sehen alle sofort, dass Anna „Saugglocke“, Ben „Schlafmütze“, Carla „Nachttopf“ und Dirk „Ofenhaken“ gewählt hat, ohne Urheber und ohne Lösung
- **AND** nach 5 Sekunden sehen sie, wer welche Antwort geschrieben hat
- **AND** nach 10 Sekunden sehen sie „Saugglocke“ als richtige Antwort mit Quelle und die Punkte 20 für Team Rot und 5 für Team Blau

#### Scenario: Weiter zur nächsten Frage
- **GIVEN** die erste von 3 Fragen wird aufgelöst
- **WHEN** 18 Sekunden seit Beginn der Auflösung vergangen sind
- **THEN** beginnt die zweite Frage, und alle dürfen wieder bluffen

#### Scenario: Letzte Frage
- **GIVEN** die letzte Frage der Runde wird aufgelöst
- **WHEN** 18 Sekunden seit Beginn der Auflösung vergangen sind
- **THEN** endet die Runde, und der Abend geht mit der Rundenpause oder dem Ergebnis weiter

### Requirement: Bluffs und Lösung bleiben beim Bluffen verdeckt
Das System MUST vor der Abstimmung keinen fremden Bluff, keinen Köder und weder die richtige Antwort noch ihre gleichwertigen Formen an ein Gerät übermitteln, auch nicht an den Raum-Admin, das eigene Team oder eine Zuschaueransicht. Den Text einer Frage MUST kein Gerät vor ihrem Beginn erhalten. Für alle sichtbar SHALL sein, wer schon geblufft hat, und für den Urheber sein eigener Bluff.

#### Scenario: Daten beim Bluffen
- **GIVEN** bei der Pömpel-Frage hat Anna „Ofenhaken“ geblufft, und die Zeit zum Bluffen läuft noch
- **WHEN** Ben, Carla, der Raum-Admin oder eine Zuschaueransicht die Daten untersuchen, die ihr Gerät empfängt
- **THEN** finden sie darin weder „Ofenhaken“ noch die richtige Antwort, ihre Formen, die Köder oder die Texte späterer Fragen
- **BUT** sie sehen, dass Anna geblufft hat

#### Scenario: Eigener Bluff
- **GIVEN** Anna hat „Ofenhaken“ geblufft, und die Zeit zum Bluffen läuft noch
- **WHEN** Anna auf ihr Handy schaut
- **THEN** sieht sie ihren Bluff „Ofenhaken“

### Requirement: Die Abstimmung verrät nichts
Das System MUST in der Abstimmung keinem Gerät verraten, welche Antwort richtig ist, welche Köder sind, wer welche Antwort geschrieben hat oder wer was gewählt hat; nur dem Urheber SHALL seine eigene Antwort als gesperrt gezeigt werden. Quelle und gleichwertige Formen MUST vor dem dritten Schritt der Auflösung kein Gerät erreichen. Für alle sichtbar SHALL sein, wer schon abgestimmt hat.

#### Scenario: Daten bei der Abstimmung
- **GIVEN** die Abstimmung der Pömpel-Frage läuft, und Ben hat schon gewählt
- **WHEN** Anna, Carla oder eine Zuschaueransicht die Daten untersuchen, die ihr Gerät empfängt
- **THEN** finden sie darin die Antworten der Auswahl ohne Kennzeichen, welche richtig ist, welche Köder sind oder von wem sie stammen, und ohne Bens Stimme
- **BUT** Annas Gerät kennzeichnet „Ofenhaken“ als ihre eigene Antwort, und alle sehen, dass Ben abgestimmt hat

### Requirement: Sichten auf dem Handy
Das System SHALL die Runde ohne gemeinsamen Bildschirm spielbar machen: Jedes Handy SHALL Frage, Nummer der Frage, die Restzeit des laufenden Abschnitts, wer schon geblufft oder abgestimmt hat, das Eingabefeld für den Bluff, die Auswahl als Knöpfe zum Abstimmen ohne Tippfeld und die vollständige Auflösung zeigen.

#### Scenario: Handy beim Bluffen
- **GIVEN** die zweite von 5 Fragen läuft, und Anna hat noch nicht geblufft
- **WHEN** Anna auf ihr Handy schaut
- **THEN** sieht sie die Frage, „Frage 2 von 5“, wer schon geblufft hat und das Feld für ihren Bluff

#### Scenario: Handy bei der Abstimmung
- **GIVEN** die Abstimmung läuft, und Anna hat noch nicht gewählt
- **WHEN** Anna auf ihr Handy schaut
- **THEN** sieht sie die Frage und jede Antwort der Auswahl als Knopf, ihre eigene als gesperrt
- **BUT** kein Feld zum Tippen

#### Scenario: Online ohne Hauptbildschirm
- **GIVEN** vier Spieler spielen jeder an seinem eigenen Gerät, und keine Zuschaueransicht ist geöffnet
- **WHEN** eine Frage gespielt und aufgelöst wird
- **THEN** kann jeder auf seinem Gerät bluffen, abstimmen und alle drei Schritte der Auflösung mit den Punkten sehen

#### Scenario: Neu geladen
- **GIVEN** bei der Pömpel-Frage haben Anna und Carla geblufft, und die Zeit zum Bluffen läuft noch
- **WHEN** Anna ihr Handy neu lädt
- **THEN** sieht sie dieselbe Frage, ihren Bluff und dass Anna und Carla geblufft haben

### Requirement: Sicht auf dem Hauptbildschirm
Eine Zuschaueransicht SHALL dasselbe Spielgeschehen groß und ohne Eingabe zeigen: beim Bluffen die Frage, in der Abstimmung die gemischte Auswahl mit Nummern als Mittelpunkt, in der Auflösung die drei Schritte. Wer was geschrieben hat, SHALL sie erst im zweiten Schritt der Auflösung zeigen.

#### Scenario: Hauptbildschirm am Tisch
- **GIVEN** eine Zuschaueransicht ist auf einem Bildschirm mit 1920 × 1080 Bildpunkten geöffnet, und acht Spieler spielen
- **WHEN** die Pömpel-Frage gespielt und aufgelöst wird
- **THEN** zeigt sie ohne Scrollen erst die Frage und wer schon geblufft hat, dann die Auswahl mit Nummern und wer schon abgestimmt hat, dann die drei Schritte der Auflösung
- **BUT** keine Eingabe und vor dem zweiten Schritt der Auflösung keinen Urheber

### Requirement: Punkte der Runde
Das System SHALL je Team die Punkte aller Fragen der Runde zusammenzählen und am Ende der Runde als Punkte der Runde an den Abend geben, wo sie mit dem Multiplikator des Eintrags gutgeschrieben werden. Während der Runde SHALL die Sicht der Runde die bisherigen Punkte beider Teams in dieser Runde zeigen.

#### Scenario: Summe der Fragen
- **GIVEN** eine Runde mit Standardeinstellungen, 2 Fragen und Multiplikator 2, beide Teams stehen bei 0 Punkten
- **WHEN** die erste Frage Team Rot 20 und Team Blau 5 Punkte bringt und die zweite Team Rot 0 und Team Blau 15
- **THEN** stehen nach der Runde Team Rot bei 40 und Team Blau bei 40 Punkten

#### Scenario: Punktestand erst am Ende der Runde
- **GIVEN** eine Runde mit 3 Fragen läuft, und die erste Frage brachte Team Rot 20 Punkte
- **WHEN** die zweite Frage beginnt
- **THEN** zeigt der Punktestand des Abends noch den Stand vor der Runde
- **AND** die Sicht der Runde zeigt Team Rot mit 20 Punkten in dieser Runde

### Requirement: Bluff-Quiz im Ablauf des Abends
Das System SHALL das Bluff-Quiz den Regeln des Abends unterwerfen: Im angehaltenen Spiel SHALL niemand bluffen oder abstimmen, und weder Restzeit noch Auflösung laufen weiter. Wer während der Runde dazukommt, SHALL ab der nächsten Runde mitspielen.

#### Scenario: Anhalten beim Abstimmen
- **GIVEN** die Abstimmung hat noch 12 Sekunden
- **WHEN** der Raum-Admin das Spiel anhält, Anna eine Stimme schickt und der Raum-Admin später fortsetzt
- **THEN** wird Annas Stimme während der Pause nicht angenommen
- **AND** nach dem Fortsetzen bleiben 12 Sekunden zum Abstimmen

#### Scenario: Später Beitritt
- **GIVEN** eine Runde Bluff-Quiz läuft
- **WHEN** Fritz Team Rot beitritt
- **THEN** darf Fritz in dieser Runde weder bluffen noch abstimmen
- **BUT** in der nächsten Runde spielt er mit

### Requirement: Entfernte Spieler im Bluff-Quiz
Wird ein Spieler entfernt, SHALL die Runde nicht mehr auf ihn warten. Sein Bluff SHALL verfallen, solange noch geblufft wird; steht sein Bluff schon in der Auswahl, SHALL er dort bleiben, aber niemandem mehr Punkte bringen. Seine Stimme SHALL nicht mehr zählen.

#### Scenario: Letzter fehlender Spieler wird entfernt
- **GIVEN** beim Bluffen haben alle außer Dirk geblufft
- **WHEN** der Raum-Admin Dirk aus dem Raum entfernt
- **THEN** beginnt sofort die Abstimmung

#### Scenario: Urheber wird in der Abstimmung entfernt
- **GIVEN** in der Abstimmung steht Dirks Bluff „Fischernetz“, und Ben hat ihn gewählt
- **WHEN** der Raum-Admin Dirk entfernt und die Frage aufgelöst wird
- **THEN** steht „Fischernetz“ weiter in der Auswahl
- **AND** Team Blau bekommt für Bens Stimme keine Punkte

### Requirement: Laufende Runde übersteht einen Neustart
Das System SHALL eine laufende Runde Bluff-Quiz nach einem Neustart des Servers mit derselben Frage, demselben Abschnitt, denselben Bluffs, derselben Auswahl in derselben Reihenfolge, denselben Stimmen, derselben Restzeit und denselben bisherigen Punkten der Runde fortsetzen, sobald der Raum-Admin den angehaltenen Abend fortsetzt.

#### Scenario: Neustart während der Abstimmung
- **GIVEN** bei der zweiten Frage läuft die Abstimmung, Anna und Carla haben gewählt, und es bleiben 20 Sekunden
- **WHEN** der Server neu startet und der Raum-Admin den Abend fortsetzt
- **THEN** läuft die Abstimmung der zweiten Frage mit 20 Sekunden und derselben Auswahl in derselben Reihenfolge weiter
- **AND** Anna und Carla haben schon abgestimmt, Ben und Dirk dürfen noch wählen
