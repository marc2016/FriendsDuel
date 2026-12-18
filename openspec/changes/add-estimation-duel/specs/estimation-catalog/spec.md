# Spec Delta

## Purpose

Der Katalog der Schätzfragen ist der Bestand an Fragen mit einer Zahl als Antwort, aus dem das Schätzduell seine Fragen bezieht. Er legt Pakete, Startbestand, gültige Fragen und die Reihenfolge der Auswahl fest, damit sich Fragen über Abende hinweg möglichst wenig wiederholen.

## ADDED Requirements

### Requirement: Pakete
Jede Schätzfrage SHALL zu genau einem Paket gehören. Das System SHALL die Pakete in fester Reihenfolge nennen, jedes mit Kennung, Anzeigenamen und der Zahl seiner auswählbaren Fragen. Auswählbar ist eine Frage, die gültig und eingeschaltet ist. Ein Paket ohne auswählbare Frage SHALL nicht genannt werden.

#### Scenario: Pakete des Startbestands
- **GIVEN** der Startbestand wurde übernommen und nichts daran geändert
- **WHEN** die Pakete abgefragt werden
- **THEN** werden in dieser Reihenfolge „Deutschland in Zahlen“, „Welt & Natur“, „Alltag, Essen & Konsum“ und „Geschichte, Technik & Rekorde“ genannt, jedes mit der Zahl seiner Fragen

#### Scenario: Paket ohne auswählbare Frage
- **GIVEN** alle Fragen des Pakets „Welt & Natur“ sind abgeschaltet
- **WHEN** die Pakete abgefragt werden
- **THEN** werden die übrigen 3 Pakete genannt
- **BUT** „Welt & Natur“ nicht

### Requirement: Startbestand aus geprüften Inhaltspaketen
Das System SHALL beim ersten Start mit leerer Datenbank den Startbestand übernehmen: die geprüften Inhaltspakete dieser Änderung mit allen Fragen, die die Prüfung bestanden haben, jede mit Kennung, Paket, Fragetext, richtiger Zahl, Einheit, Quelle, Stand und Schwierigkeit. Alle Fragen SHALL eingeschaltet sein. Spätere Starts SHALL den Katalog weder zurücksetzen noch Änderungen daran überschreiben.

#### Scenario: Erster Start
- **GIVEN** die Datenbank ist leer
- **WHEN** der Server zum ersten Mal startet
- **THEN** enthält der Katalog der Schätzfragen alle geprüften Fragen der 4 Pakete, eingeschaltet
- **AND** die Frage „est-de-0001“ gehört zum Paket „Deutschland in Zahlen“ und hat die richtige Zahl 2962 mit Einheit „Meter“

#### Scenario: Neustart nach einer Änderung
- **GIVEN** der Startbestand wurde übernommen, und eine Frage wurde danach abgeschaltet
- **WHEN** der Server neu startet
- **THEN** enthält der Katalog dieselben Fragen
- **AND** die abgeschaltete Frage ist weiterhin abgeschaltet

### Requirement: Gültige Schätzfrage
Das System SHALL eine Schätzfrage nur dann als gültig ansehen, wenn Kennung, Fragetext, Einheit, Quelle und Stand nicht leer sind, die richtige Zahl eine ganze Zahl von 0 bis 999.999.999.999 ist, die Schwierigkeit „leicht“, „mittel“ oder „schwer“ ist und das Paket existiert. Eine ungültige Frage SHALL nie ausgewählt werden, aber im Katalog bleiben.

#### Scenario: Startbestand ist gültig
- **GIVEN** der Startbestand wurde übernommen
- **WHEN** alle Schätzfragen gegen die Regeln geprüft werden
- **THEN** sind alle gültig

#### Scenario: Verstöße
- **GIVEN** jeweils eine Schätzfrage mit leerem Fragetext, ohne Quelle, mit der richtigen Zahl 2,5, mit der richtigen Zahl -1, mit der richtigen Zahl 1.000.000.000.000 oder mit der Schwierigkeit „extrem“
- **WHEN** jede davon gegen die Regeln geprüft wird
- **THEN** ist jede davon ungültig

#### Scenario: Ungültige Frage wird übergangen
- **GIVEN** der Katalog enthält neben gültigen Fragen eine Frage ohne Quelle
- **WHEN** Fragen aus dem ganzen Katalog ausgewählt werden
- **THEN** ist die ungültige Frage nie unter den ausgewählten
- **BUT** sie ist weiterhin im Katalog vorhanden

### Requirement: Schätzfragen ein- und ausschalten
Das System SHALL zu jeder Schätzfrage festhalten, ob sie eingeschaltet ist. Eine abgeschaltete Frage SHALL nie ausgewählt werden, aber im Katalog bleiben; wieder eingeschaltet SHALL sie wieder ausgewählt werden können. Einen Weg zum Schalten in der App bietet diese Änderung nicht.

#### Scenario: Abgeschaltete Frage
- **GIVEN** im Paket „Welt & Natur“ ist eine Frage abgeschaltet
- **WHEN** alle auswählbaren Fragen dieses Pakets ausgewählt werden
- **THEN** ist die abgeschaltete nicht darunter

#### Scenario: Wieder eingeschaltet
- **GIVEN** eine abgeschaltete Frage wird wieder eingeschaltet
- **WHEN** alle auswählbaren Fragen ihres Pakets ausgewählt werden
- **THEN** ist sie wieder darunter

### Requirement: Schätzfragen auswählen
Das System SHALL auf Anfrage eine gewünschte Anzahl auswählbarer Schätzfragen liefern, aus einem Paket oder allen Paketen und ohne ausdrücklich ausgeschlossene Fragen, vollständig mit richtiger Zahl, Einheit, Quelle und Stand. Reicht das gewünschte Paket nicht, SHALL es aus den übrigen Paketen auffüllen. Gibt es weniger auswählbare Fragen als gewünscht, SHALL es alle liefern, keine doppelt.

#### Scenario: Auffüllen aus anderen Paketen
- **GIVEN** das Paket „Welt & Natur“ hat nur noch 2 auswählbare Fragen
- **WHEN** 5 Fragen aus „Welt & Natur“ angefordert werden
- **THEN** werden diese 2 und 3 Fragen aus anderen Paketen geliefert

#### Scenario: Ausgeschlossene Fragen
- **GIVEN** eine Frage aus „Welt & Natur“ wird ausdrücklich ausgeschlossen
- **WHEN** alle auswählbaren Fragen aus „Welt & Natur“ angefordert werden
- **THEN** ist die ausgeschlossene nicht darunter

#### Scenario: Mehr gewünscht als vorhanden
- **GIVEN** der Katalog hat 3 auswählbare Schätzfragen
- **WHEN** 5 Fragen angefordert werden
- **THEN** werden genau diese 3 geliefert, jede einmal

#### Scenario: Leerer Katalog
- **GIVEN** keine Schätzfrage ist auswählbar
- **WHEN** Fragen angefordert werden
- **THEN** wird keine Frage geliefert

### Requirement: Reihenfolge der Auswahl
Das System SHALL zuerst Schätzfragen liefern, die noch nie gestellt wurden, in zufälliger Reihenfolge, danach die am längsten nicht mehr gestellten. Beim Auffüllen aus anderen Paketen SHALL dieselbe Reihenfolge gelten.

#### Scenario: Nie gestellte zuerst
- **GIVEN** im Paket „Welt & Natur“ wurden alle Fragen außer zweien schon gestellt
- **WHEN** 2 Fragen aus „Welt & Natur“ angefordert werden
- **THEN** sind es genau die 2 noch nie gestellten

#### Scenario: Am längsten nicht gestellt
- **GIVEN** alle Fragen eines Pakets wurden gestellt, Frage A vor einem Monat, alle anderen in der letzten Woche
- **WHEN** 1 Frage dieses Pakets angefordert wird
- **THEN** ist es Frage A

### Requirement: Gestellte Schätzfragen vermerken
Das System SHALL auf Meldung des Rundentyps vermerken, dass eine Schätzfrage gestellt wurde, mit Zeitpunkt und der Zahl, wie oft sie insgesamt gestellt wurde. Der Vermerk SHALL die Reihenfolge der Auswahl bestimmen und Neustarts überdauern. Die Meldung einer unbekannten Kennung SHALL nichts verändern.

#### Scenario: Gestellte Frage rückt nach hinten
- **GIVEN** im Paket „Welt & Natur“ wurde noch keine Frage gestellt
- **WHEN** Frage B als gestellt gemeldet wird und danach alle Fragen des Pakets angefordert werden
- **THEN** steht Frage B an letzter Stelle

#### Scenario: Vermerk übersteht Neustart
- **GIVEN** Frage B wurde zweimal als gestellt gemeldet
- **WHEN** der Server neu startet
- **THEN** ist für Frage B weiterhin vermerkt, dass sie zweimal gestellt wurde, zuletzt zum Zeitpunkt der zweiten Meldung

#### Scenario: Unbekannte Frage gemeldet
- **GIVEN** der Katalog enthält keine Schätzfrage mit der Kennung „est-xx-9999“
- **WHEN** „est-xx-9999“ als gestellt gemeldet wird
- **THEN** bleibt der Katalog unverändert
