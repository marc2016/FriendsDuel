# Spec Delta

## Purpose

Der Katalog der Lieder ist der Bestand, aus dem das Musikquiz seine Lieder bezieht. Er legt Pakete, Startbestand, gültige Lieder mit allen richtigen Antworten und ihrer Kennung bei Deezer, die Auswahl nach Paket und Schwierigkeit und den Vermerk gespielter Lieder und fehlender Hörproben fest, damit sich Lieder über Abende hinweg möglichst wenig wiederholen.

## ADDED Requirements

### Requirement: Pakete
Jedes Lied SHALL zu genau einem Paket gehören. Das System SHALL die Pakete in fester Reihenfolge nennen, jedes mit Kennung, Anzeigenamen und der Zahl seiner auswählbaren Lieder. Auswählbar ist ein Lied, das gültig und eingeschaltet ist und dessen Hörprobe nicht in den letzten 30 Tagen gefehlt hat. Ein Paket ohne auswählbares Lied SHALL nicht genannt werden.

#### Scenario: Pakete des Startbestands
- **GIVEN** der Startbestand wurde übernommen und nichts daran geändert
- **WHEN** die Pakete abgefragt werden
- **THEN** werden in dieser Reihenfolge „Hits der 80er“, „Hits der 90er“, „Hits der 2000er & 2010er“, „Deutsche Hits“, „Schlager & Party“, „Film- & Serienmusik“ und „Klassiker der 50er bis 70er“ genannt, jedes mit der Zahl seiner Lieder

#### Scenario: Paket ohne auswählbares Lied
- **GIVEN** alle Lieder des Pakets „Schlager & Party“ sind abgeschaltet
- **WHEN** die Pakete abgefragt werden
- **THEN** werden die übrigen 6 Pakete genannt
- **BUT** „Schlager & Party“ nicht

### Requirement: Startbestand aus geprüften Inhaltspaketen
Das System SHALL beim ersten Start mit leerer Datenbank den Startbestand übernehmen: die geprüften Inhaltspakete dieser Änderung mit allen Liedern, die die Prüfung bestanden haben, jedes mit Kennung, Paket, Titel, Interpret, Jahr, Schwierigkeit, weiteren Titeln, weiteren Interpreten, häufigen Verwechslungen und der Kennung des Liedes bei Deezer. Alle Lieder SHALL eingeschaltet sein. Spätere Starts SHALL den Katalog weder zurücksetzen noch Änderungen daran überschreiben.

#### Scenario: Erster Start
- **GIVEN** die Datenbank ist leer
- **WHEN** der Server zum ersten Mal startet
- **THEN** enthält der Katalog alle geprüften Lieder der 7 Pakete, eingeschaltet
- **AND** das Lied „mus-de-0001“ gehört zum Paket „Deutsche Hits“ und ist „99 Luftballons“ von Nena aus dem Jahr 1983 mit dem weiteren Titel „Neunundneunzig Luftballons“

#### Scenario: Neustart nach einer Änderung
- **GIVEN** der Startbestand wurde übernommen, und ein Lied wurde danach abgeschaltet
- **WHEN** der Server neu startet
- **THEN** enthält der Katalog dieselben Lieder
- **AND** das abgeschaltete Lied ist weiterhin abgeschaltet

### Requirement: Gültiges Lied
Das System SHALL ein Lied nur dann als gültig ansehen, wenn Kennung, Titel und Interpret nicht leer sind, das Jahr zwischen 1900 und dem laufenden Jahr liegt, die Schwierigkeit „leicht“, „mittel“ oder „schwer“ ist, die Kennung bei Deezer eine positive ganze Zahl ist, kein weiterer Titel, weiterer Interpret oder keine Verwechslung leer ist und das Paket existiert. Ein ungültiges Lied SHALL nie ausgewählt werden, aber im Katalog bleiben.

#### Scenario: Startbestand ist gültig
- **GIVEN** der Startbestand wurde übernommen
- **WHEN** alle Lieder gegen die Regeln geprüft werden
- **THEN** sind alle gültig

#### Scenario: Verstöße
- **GIVEN** jeweils ein Lied mit leerem Titel, ohne Interpret, mit dem Jahr 1899, mit einem Jahr nach dem laufenden, mit der Schwierigkeit „extrem“, ohne Kennung bei Deezer oder mit einem leeren weiteren Titel
- **WHEN** jedes davon gegen die Regeln geprüft wird
- **THEN** ist jedes davon ungültig

#### Scenario: Ungültiges Lied wird übergangen
- **GIVEN** der Katalog enthält neben gültigen Liedern ein Lied ohne Kennung bei Deezer
- **WHEN** Lieder aus dem ganzen Katalog ausgewählt werden
- **THEN** ist das ungültige Lied nie unter den ausgewählten
- **BUT** es ist weiterhin im Katalog vorhanden

### Requirement: Lieder ein- und ausschalten
Das System SHALL zu jedem Lied festhalten, ob es eingeschaltet ist. Ein abgeschaltetes Lied SHALL nie ausgewählt werden, aber im Katalog bleiben; wieder eingeschaltet SHALL es wieder ausgewählt werden können. Einen Weg zum Schalten in der App bietet diese Änderung nicht.

#### Scenario: Abgeschaltetes Lied
- **GIVEN** im Paket „Hits der 90er“ ist ein Lied abgeschaltet
- **WHEN** alle auswählbaren Lieder dieses Pakets ausgewählt werden
- **THEN** ist das abgeschaltete nicht darunter

#### Scenario: Wieder eingeschaltet
- **GIVEN** ein abgeschaltetes Lied wird wieder eingeschaltet
- **WHEN** alle auswählbaren Lieder seines Pakets ausgewählt werden
- **THEN** ist es wieder darunter

### Requirement: Lieder auswählen
Das System SHALL auf Anfrage eine gewünschte Anzahl auswählbarer Lieder mit allen Angaben liefern, aus einem Paket oder allen, mit einer Schwierigkeit oder gemischt, ohne ausdrücklich ausgeschlossene. Reicht das nicht, SHALL es auffüllen: erst mit anderen Schwierigkeiten desselben Pakets, dann aus den übrigen Paketen mit der Schwierigkeit, dann aus allen übrigen. Gibt es zu wenige, SHALL es alle liefern, keines doppelt.

#### Scenario: Paket und Schwierigkeit
- **GIVEN** das Paket „Hits der 80er“ hat mindestens 3 auswählbare leichte Lieder
- **WHEN** 3 leichte Lieder aus „Hits der 80er“ angefordert werden
- **THEN** sind alle 3 gelieferten Lieder leicht und aus „Hits der 80er“

#### Scenario: Auffüllen im selben Paket
- **GIVEN** das Paket „Hits der 80er“ hat nur noch 1 auswählbares schweres Lied
- **WHEN** 3 schwere Lieder aus „Hits der 80er“ angefordert werden
- **THEN** werden dieses 1 schwere und 2 andere Lieder aus „Hits der 80er“ geliefert

#### Scenario: Auffüllen aus anderen Paketen
- **GIVEN** das Paket „Schlager & Party“ hat nur noch 2 auswählbare Lieder
- **WHEN** 5 Lieder gemischter Schwierigkeit aus „Schlager & Party“ angefordert werden
- **THEN** werden diese 2 und 3 Lieder aus anderen Paketen geliefert

#### Scenario: Ausgeschlossene Lieder
- **GIVEN** ein Lied aus „Hits der 90er“ wird ausdrücklich ausgeschlossen
- **WHEN** alle auswählbaren Lieder aus „Hits der 90er“ angefordert werden
- **THEN** ist das ausgeschlossene nicht darunter

#### Scenario: Mehr gewünscht als vorhanden
- **GIVEN** der Katalog hat 3 auswählbare Lieder
- **WHEN** 5 Lieder angefordert werden
- **THEN** werden genau diese 3 geliefert, jedes einmal

### Requirement: Reihenfolge der Auswahl
Das System SHALL innerhalb jeder Stufe des Auffüllens zuerst Lieder liefern, die noch nie gespielt wurden, in zufälliger Reihenfolge, danach die am längsten nicht mehr gespielten.

#### Scenario: Nie gespielte zuerst
- **GIVEN** im Paket „Hits der 90er“ wurden alle Lieder außer zweien schon gespielt
- **WHEN** 2 Lieder gemischter Schwierigkeit aus „Hits der 90er“ angefordert werden
- **THEN** sind es genau die 2 noch nie gespielten

#### Scenario: Am längsten nicht gespielt
- **GIVEN** alle Lieder eines Pakets wurden gespielt, Lied A vor einem Monat, alle anderen in der letzten Woche
- **WHEN** 1 Lied dieses Pakets mit gemischter Schwierigkeit angefordert wird
- **THEN** ist es Lied A

### Requirement: Gespielte Lieder vermerken
Das System SHALL auf Meldung des Rundentyps vermerken, dass ein Lied gespielt wurde, mit Zeitpunkt und der Zahl, wie oft es insgesamt gespielt wurde. Der Vermerk SHALL die Reihenfolge der Auswahl bestimmen und Neustarts überdauern. Die Meldung einer unbekannten Kennung SHALL nichts verändern.

#### Scenario: Gespieltes Lied rückt nach hinten
- **GIVEN** im Paket „Hits der 90er“ wurde noch kein Lied gespielt
- **WHEN** Lied B als gespielt gemeldet wird und danach alle Lieder des Pakets angefordert werden
- **THEN** steht Lied B an letzter Stelle

#### Scenario: Vermerk übersteht Neustart
- **GIVEN** Lied B wurde zweimal als gespielt gemeldet
- **WHEN** der Server neu startet
- **THEN** ist für Lied B weiterhin vermerkt, dass es zweimal gespielt wurde, zuletzt zum Zeitpunkt der zweiten Meldung

#### Scenario: Unbekanntes Lied gemeldet
- **GIVEN** der Katalog enthält kein Lied mit der Kennung „mus-xx-9999“
- **WHEN** „mus-xx-9999“ als gespielt gemeldet wird
- **THEN** bleibt der Katalog unverändert

### Requirement: Fehlende Hörprobe vermerken
Das System SHALL auf Meldung des Rundentyps vermerken, wann die Hörprobe eines Liedes bei Deezer fehlte. Ein solches Lied SHALL 30 Tage lang nicht ausgewählt werden und danach wieder. Der Vermerk SHALL Neustarts überdauern und das Lied nicht abschalten.

#### Scenario: Hörprobe fehlte heute
- **GIVEN** für Lied C wurde heute gemeldet, dass die Hörprobe fehlte
- **WHEN** alle auswählbaren Lieder seines Pakets angefordert werden
- **THEN** ist Lied C nicht darunter
- **AND** Lied C ist weiterhin eingeschaltet

#### Scenario: Nach 30 Tagen wieder dabei
- **GIVEN** für Lied C wurde vor 31 Tagen gemeldet, dass die Hörprobe fehlte
- **WHEN** alle auswählbaren Lieder seines Pakets angefordert werden
- **THEN** ist Lied C wieder darunter
