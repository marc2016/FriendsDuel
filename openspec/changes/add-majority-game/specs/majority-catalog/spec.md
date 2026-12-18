# Spec Delta

## Purpose

Der Katalog der Mehrheitsfragen ist der Bestand an offenen Fragen mit ihren wahrscheinlichsten Antworten und gleichwertigen Formen, aus dem „Mehrheit gewinnt“ seine Fragen bezieht. Er legt Pakete, Startbestand, gültige Fragen und die Reihenfolge der Auswahl fest, damit sich Fragen über Abende hinweg möglichst wenig wiederholen.

## ADDED Requirements

### Requirement: Pakete
Jede Mehrheitsfrage SHALL zu genau einem Paket gehören. Das System SHALL die Pakete in fester Reihenfolge nennen, jedes mit Kennung, Anzeigenamen und der Zahl seiner auswählbaren Fragen. Auswählbar ist eine Frage, die gültig und eingeschaltet ist. Ein Paket ohne auswählbare Frage SHALL nicht genannt werden.

#### Scenario: Pakete des Startbestands
- **GIVEN** der Startbestand wurde übernommen und nichts daran geändert
- **WHEN** die Pakete abgefragt werden
- **THEN** werden in dieser Reihenfolge „Alltag & Zuhause“, „Essen, Trinken & Feiern“, „Freizeit, Sport & Unterwegs“ und „Medien, Kindheit & Popkultur“ genannt, jedes mit der Zahl seiner Fragen

#### Scenario: Paket ohne auswählbare Frage
- **GIVEN** alle Fragen des Pakets „Medien, Kindheit & Popkultur“ sind abgeschaltet
- **WHEN** die Pakete abgefragt werden
- **THEN** werden die übrigen 3 Pakete genannt
- **BUT** „Medien, Kindheit & Popkultur“ nicht

### Requirement: Startbestand aus geprüften Inhaltspaketen
Das System SHALL beim ersten Start mit leerer Datenbank den Startbestand übernehmen: die geprüften Inhaltspakete dieser Änderung mit allen Fragen, die die Prüfung bestanden haben, jede mit Kennung, Paket, Fragetext, Schwierigkeit und den wahrscheinlichen Antworten samt Anteil und gleichwertigen Formen in fester Reihenfolge. Alle Fragen SHALL eingeschaltet sein. Spätere Starts SHALL den Katalog weder zurücksetzen noch Änderungen daran überschreiben.

#### Scenario: Erster Start
- **GIVEN** die Datenbank ist leer
- **WHEN** der Server zum ersten Mal startet
- **THEN** enthält der Katalog der Mehrheitsfragen alle geprüften Fragen der 4 Pakete, eingeschaltet
- **AND** die Frage „maj-al-0001“ gehört zum Paket „Alltag & Zuhause“ und hat als erste wahrscheinliche Antwort „Milch“ mit der Form „Vollmilch“

#### Scenario: Neustart nach einer Änderung
- **GIVEN** der Startbestand wurde übernommen, und eine Frage wurde danach abgeschaltet
- **WHEN** der Server neu startet
- **THEN** enthält der Katalog dieselben Fragen
- **AND** die abgeschaltete Frage ist weiterhin abgeschaltet

### Requirement: Gültige Mehrheitsfrage
Das System SHALL eine Mehrheitsfrage nur dann als gültig ansehen, wenn Kennung und Fragetext nicht leer sind, die Schwierigkeit „leicht“, „mittel“ oder „schwer“ ist, das Paket existiert und sie 5 bis 10 wahrscheinliche Antworten hat, jede mit nicht leerem Text, einem Anteil von 1 bis 100 und höchstens 8 nicht leeren Formen. Die Anteile SHALL nicht steigen und zusammen höchstens 100 ergeben.

#### Scenario: Startbestand ist gültig
- **GIVEN** der Startbestand wurde übernommen
- **WHEN** alle Mehrheitsfragen gegen die Regeln geprüft werden
- **THEN** sind alle gültig

#### Scenario: Grenzen
- **GIVEN** eine Frage mit genau 5 Antworten ohne Formen und eine mit genau 10 Antworten mit je 8 Formen, beide mit Anteilen, die zusammen 100 ergeben
- **WHEN** sie gegen die Regeln geprüft werden
- **THEN** sind beide gültig

#### Scenario: Verstöße
- **GIVEN** jeweils eine Mehrheitsfrage mit 4 Antworten, mit 11 Antworten, mit einer Antwort mit 9 Formen, mit einer leeren Form, mit steigenden Anteilen, mit Anteilen über 100 zusammen oder mit leerem Fragetext
- **WHEN** jede davon gegen die Regeln geprüft wird
- **THEN** ist jede davon ungültig

### Requirement: Keine doppelten Formen in einer Frage
Das System SHALL eine Mehrheitsfrage als ungültig ansehen, wenn ein Text oder eine Form ihrer wahrscheinlichen Antworten nach dem Zusammenfassen gleicher Antworten zweimal vorkommt, auch innerhalb derselben Antwort.

#### Scenario: Gleiche Form bei zwei Antworten
- **GIVEN** eine Mehrheitsfrage hat „Hund“ als Text einer Antwort und „der hund“ als Form einer anderen
- **WHEN** sie gegen die Regeln geprüft wird
- **THEN** ist sie ungültig

#### Scenario: Doppelte Form in einer Antwort
- **GIVEN** eine Mehrheitsfrage hat bei der Antwort „Milch“ die Form „MILCH“
- **WHEN** sie gegen die Regeln geprüft wird
- **THEN** ist sie ungültig

### Requirement: Ungültige Mehrheitsfragen werden übergangen
Das System SHALL eine ungültige Mehrheitsfrage nie auswählen. Sie SHALL im Katalog bleiben, und die übrigen Fragen SHALL davon unberührt bleiben.

#### Scenario: Ungültige Frage wird übergangen
- **GIVEN** der Katalog enthält neben gültigen Fragen eine Frage mit 4 Antworten
- **WHEN** Fragen aus dem ganzen Katalog ausgewählt werden
- **THEN** ist die ungültige Frage nie unter den ausgewählten
- **BUT** sie ist weiterhin im Katalog vorhanden

### Requirement: Mehrheitsfragen ein- und ausschalten
Das System SHALL zu jeder Mehrheitsfrage festhalten, ob sie eingeschaltet ist. Eine abgeschaltete Frage SHALL nie ausgewählt werden, aber im Katalog bleiben; wieder eingeschaltet SHALL sie wieder ausgewählt werden können. Einen Weg zum Schalten in der App bietet diese Änderung nicht.

#### Scenario: Abgeschaltete Frage
- **GIVEN** im Paket „Alltag & Zuhause“ ist eine Frage abgeschaltet
- **WHEN** alle auswählbaren Fragen dieses Pakets ausgewählt werden
- **THEN** ist die abgeschaltete nicht darunter

#### Scenario: Wieder eingeschaltet
- **GIVEN** eine abgeschaltete Frage wird wieder eingeschaltet
- **WHEN** alle auswählbaren Fragen ihres Pakets ausgewählt werden
- **THEN** ist sie wieder darunter

### Requirement: Mehrheitsfragen auswählen
Das System SHALL auf Anfrage eine gewünschte Anzahl auswählbarer Mehrheitsfragen liefern, aus einem Paket oder allen Paketen und ohne ausdrücklich ausgeschlossene Fragen, vollständig mit wahrscheinlichen Antworten und Formen. Reicht das gewünschte Paket nicht, SHALL es aus den übrigen Paketen auffüllen. Gibt es weniger auswählbare Fragen als gewünscht, SHALL es alle liefern, keine doppelt.

#### Scenario: Auffüllen aus anderen Paketen
- **GIVEN** das Paket „Alltag & Zuhause“ hat nur noch 2 auswählbare Fragen
- **WHEN** 5 Fragen aus „Alltag & Zuhause“ angefordert werden
- **THEN** werden diese 2 und 3 Fragen aus anderen Paketen geliefert

#### Scenario: Ausgeschlossene Fragen
- **GIVEN** eine Frage aus „Alltag & Zuhause“ wird ausdrücklich ausgeschlossen
- **WHEN** alle auswählbaren Fragen aus „Alltag & Zuhause“ angefordert werden
- **THEN** ist die ausgeschlossene nicht darunter

#### Scenario: Mehr gewünscht als vorhanden
- **GIVEN** der Katalog hat 3 auswählbare Mehrheitsfragen
- **WHEN** 5 Fragen angefordert werden
- **THEN** werden genau diese 3 geliefert, jede einmal

#### Scenario: Leerer Katalog
- **GIVEN** keine Mehrheitsfrage ist auswählbar
- **WHEN** Fragen angefordert werden
- **THEN** wird keine Frage geliefert

### Requirement: Reihenfolge der Auswahl
Das System SHALL zuerst Mehrheitsfragen liefern, die noch nie gestellt wurden, in zufälliger Reihenfolge, danach die am längsten nicht mehr gestellten. Beim Auffüllen aus anderen Paketen SHALL dieselbe Reihenfolge gelten.

#### Scenario: Nie gestellte zuerst
- **GIVEN** im Paket „Alltag & Zuhause“ wurden alle Fragen außer zweien schon gestellt
- **WHEN** 2 Fragen aus „Alltag & Zuhause“ angefordert werden
- **THEN** sind es genau die 2 noch nie gestellten

#### Scenario: Am längsten nicht gestellt
- **GIVEN** alle Fragen eines Pakets wurden gestellt, Frage A vor einem Monat, alle anderen in der letzten Woche
- **WHEN** 1 Frage dieses Pakets angefordert wird
- **THEN** ist es Frage A

### Requirement: Gestellte Mehrheitsfragen vermerken
Das System SHALL auf Meldung des Rundentyps vermerken, dass eine Mehrheitsfrage gestellt wurde, mit Zeitpunkt und der Zahl, wie oft sie insgesamt gestellt wurde. Der Vermerk SHALL die Reihenfolge der Auswahl bestimmen und Neustarts überdauern. Die Meldung einer unbekannten Kennung SHALL nichts verändern.

#### Scenario: Gestellte Frage rückt nach hinten
- **GIVEN** im Paket „Alltag & Zuhause“ wurde noch keine Frage gestellt
- **WHEN** Frage B als gestellt gemeldet wird und danach alle Fragen des Pakets angefordert werden
- **THEN** steht Frage B an letzter Stelle

#### Scenario: Vermerk übersteht Neustart
- **GIVEN** Frage B wurde zweimal als gestellt gemeldet
- **WHEN** der Server neu startet
- **THEN** ist für Frage B weiterhin vermerkt, dass sie zweimal gestellt wurde, zuletzt zum Zeitpunkt der zweiten Meldung

#### Scenario: Unbekannte Frage gemeldet
- **GIVEN** der Katalog enthält keine Mehrheitsfrage mit der Kennung „maj-xx-9999“
- **WHEN** „maj-xx-9999“ als gestellt gemeldet wird
- **THEN** bleibt der Katalog unverändert
