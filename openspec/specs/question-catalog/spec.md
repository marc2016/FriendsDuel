# question-catalog Specification

## Purpose

Der Fragenkatalog ist der Bestand an Fragen mit Antworten, Punkten und Synonymen, aus dem Rundentypen wie das Umfragebrett ihre Fragen beziehen. Er legt fest, welche Fragen gültig sind, welche ausgewählt werden dürfen und in welcher Reihenfolge, damit sich Fragen über Abende hinweg möglichst wenig wiederholen.

## Requirements

### Requirement: Startbestand
Das System SHALL beim ersten Start mit leerer Datenbank den Startbestand übernehmen: 8 Kategorien mit je 50 Fragen, zusammen 400. Jede Frage SHALL mit Kennung, Kategorie, Fragetext und Antworten samt Antwortkennung, Punkten und Synonymen in fester Reihenfolge übernommen werden. Die 60 Fragen aus „Bis der Sack platzt“ SHALL dabei bis auf ihre Kategorie unverändert bleiben. Alle Fragen SHALL eingeschaltet sein.

#### Scenario: Erster Start
- **GIVEN** die Datenbank ist leer
- **WHEN** der Server zum ersten Mal startet
- **THEN** enthält der Fragenkatalog 400 eingeschaltete Fragen, je 50 in jeder der 8 Kategorien
- **AND** die Frage „q0001“ gehört zur Kategorie „zuhause-familie“
- **AND** sie („Nenne etwas, das man morgens als Erstes macht.“) hat als erste Antwort „a1“ „Wecker ausmachen“ mit 31 Punkten und unter anderem dem Synonym „Schlummertaste“

### Requirement: Katalog gehört nach der Übernahme der App
Das System SHALL den Startbestand nur einmal übernehmen. Spätere Starts SHALL den Katalog weder zurücksetzen noch Änderungen daran überschreiben, und der Katalog SHALL Neustarts überdauern.

#### Scenario: Neustart nach einer Änderung im Katalog
- **GIVEN** der Startbestand wurde übernommen
- **AND** eine Frage wurde danach abgeschaltet
- **WHEN** der Server neu startet
- **THEN** enthält der Katalog weiterhin 400 Fragen
- **AND** die abgeschaltete Frage ist weiterhin abgeschaltet

### Requirement: Gültige Frage
Das System SHALL eine Frage nur dann als gültig ansehen, wenn Kennung und Fragetext nicht leer sind, sie 5 bis 8 Antworten hat und jede Antwort eine nicht leere Antwortkennung, einen nicht leeren Text, eine positive ganze Zahl als Punkte und 2 bis 6 nicht leere Synonyme hat. Zudem SHALL die Punkte nicht steigen, ihre Summe zwischen 70 und 100 einschließlich liegen und keine Antwortkennung in der Frage doppelt vorkommen.

#### Scenario: Startbestand ist gültig
- **GIVEN** der Startbestand wurde übernommen
- **WHEN** alle Fragen des Katalogs gegen die Regeln geprüft werden
- **THEN** sind alle 400 Fragen gültig

#### Scenario: Grenzen der Regeln
- **GIVEN** eine Frage mit genau 5 Antworten, je genau 2 Synonymen, gleichen Punkten bei zwei aufeinanderfolgenden Antworten und einer Punktesumme von genau 70
- **WHEN** sie gegen die Regeln geprüft wird
- **THEN** ist sie gültig

#### Scenario: Obere Grenzen der Regeln
- **GIVEN** eine Frage mit genau 8 Antworten, je genau 6 Synonymen und einer Punktesumme von genau 100
- **WHEN** sie gegen die Regeln geprüft wird
- **THEN** ist sie gültig

#### Scenario: Verstöße gegen die Regeln
- **GIVEN** jeweils eine Frage mit 4 Antworten, mit 9 Antworten, mit steigenden Punkten, mit einer Antwort von 0 Punkten, mit einer Antwort mit nur einem Synonym, mit einer Antwort mit 7 Synonymen, mit derselben Antwortkennung zweimal, mit leerem Fragetext oder mit einer Punktesumme von 69
- **WHEN** jede davon gegen die Regeln geprüft wird
- **THEN** ist jede davon ungültig

### Requirement: Ungültige Fragen werden übergangen
Das System SHALL eine ungültige Frage nie auswählen. Sie SHALL im Katalog bleiben, und die übrigen Fragen SHALL davon unberührt bleiben.

#### Scenario: Ungültige Frage wird übergangen
- **GIVEN** der Katalog enthält neben gültigen Fragen eine Frage, deren Punktesumme 105 beträgt
- **WHEN** Fragen aus dem ganzen Katalog ausgewählt werden
- **THEN** ist die ungültige Frage nie unter den ausgewählten
- **BUT** sie ist weiterhin im Katalog vorhanden

### Requirement: Fragen ein- und ausschalten
Das System SHALL zu jeder Frage festhalten, ob sie eingeschaltet ist. Eine abgeschaltete Frage SHALL nie ausgewählt werden, aber im Katalog bleiben. Wird sie wieder eingeschaltet, SHALL sie wieder ausgewählt werden können. Diese Änderung bietet in der App noch keinen Weg zum Schalten; das kommt mit der späteren Pflege-Seite.

#### Scenario: Abgeschaltete Frage wird nicht ausgewählt
- **GIVEN** in der Kategorie „it“ ist eine Frage abgeschaltet
- **WHEN** alle auswählbaren Fragen der Kategorie „it“ ausgewählt werden
- **THEN** sind es 49 Fragen
- **AND** die abgeschaltete ist nicht darunter

#### Scenario: Wieder eingeschaltete Frage
- **GIVEN** eine Frage war abgeschaltet und wird wieder eingeschaltet
- **WHEN** alle auswählbaren Fragen ihrer Kategorie ausgewählt werden
- **THEN** ist sie wieder darunter

### Requirement: Kategorien
Jede Frage SHALL zu genau einer vorhandenen Kategorie gehören, und ihre Kennung SHALL im Katalog eindeutig sein. Das System SHALL die Kategorien in ihrer festen Reihenfolge nennen, jede mit Kennung, Anzeigenamen und der Zahl ihrer auswählbaren Fragen. Auswählbar ist eine Frage, die gültig und eingeschaltet ist. Eine Kategorie ohne auswählbare Frage SHALL nicht genannt werden.

#### Scenario: Kategorien des Startbestands
- **GIVEN** der Startbestand wurde übernommen und nichts daran geändert
- **WHEN** die Kategorien abgefragt werden
- **THEN** werden in dieser Reihenfolge „Essen & Trinken“, „Feste & Feiern“, „Unterwegs & Urlaub“, „Zuhause & Familie“, „Freizeit & Sport“, „Arbeit & Schule“, „Alltag & Leute“ und „IT & Nerdkram“ genannt
- **AND** jede mit 50 auswählbaren Fragen

#### Scenario: Kategorie ohne auswählbare Frage
- **GIVEN** alle Fragen der Kategorie „it“ sind abgeschaltet
- **WHEN** die Kategorien abgefragt werden
- **THEN** werden die übrigen 7 Kategorien genannt
- **BUT** „IT & Nerdkram“ nicht

### Requirement: Fragen auswählen
Das System SHALL auf Anfrage eine gewünschte Anzahl auswählbarer Fragen liefern, aus einer Kategorie oder dem ganzen Katalog und ohne ausdrücklich ausgeschlossene Fragen. Jede Frage SHALL mit Kennung, Kategorie, Fragetext und Antworten samt Punkten und Synonymen geliefert werden. Reichen die Fragen der gewünschten Kategorie nicht aus, SHALL es aus den übrigen Kategorien auffüllen. Gibt es insgesamt weniger auswählbare Fragen als gewünscht, SHALL es alle auswählbaren liefern, keine doppelt.

#### Scenario: Auffüllen aus anderen Kategorien
- **GIVEN** die Kategorie „it“ hat 50 auswählbare Fragen
- **WHEN** 55 Fragen der Kategorie „it“ angefordert werden
- **THEN** werden 55 Fragen geliefert, darunter alle 50 aus „it“ und 5 aus anderen Kategorien

#### Scenario: Ausgeschlossene Fragen
- **GIVEN** eine Frage der Kategorie „it“ wird ausdrücklich ausgeschlossen
- **WHEN** alle auswählbaren Fragen der Kategorie „it“ angefordert werden
- **THEN** ist die ausgeschlossene nicht darunter

#### Scenario: Mehr gewünscht als vorhanden
- **GIVEN** der Katalog hat 400 auswählbare Fragen
- **WHEN** 410 Fragen aus dem ganzen Katalog angefordert werden
- **THEN** werden genau die 400 Fragen geliefert, jede einmal

#### Scenario: Leerer Katalog
- **GIVEN** keine Frage des Katalogs ist auswählbar
- **WHEN** Fragen angefordert werden
- **THEN** wird keine Frage geliefert

### Requirement: Reihenfolge der Auswahl
Das System SHALL zuerst Fragen liefern, die noch nie gestellt wurden, in zufälliger Reihenfolge, und danach die am längsten nicht mehr gestellten. Beim Auffüllen aus anderen Kategorien SHALL dieselbe Reihenfolge gelten.

#### Scenario: Nie gestellte Fragen zuerst
- **GIVEN** in der Kategorie „it“ wurden 48 Fragen schon einmal gestellt und 2 noch nie
- **WHEN** 2 Fragen der Kategorie „it“ angefordert werden
- **THEN** sind es genau die 2 noch nie gestellten

#### Scenario: Am längsten nicht gestellte Fragen danach
- **GIVEN** alle Fragen der Kategorie „it“ wurden schon gestellt, Frage A vor einem Monat, alle anderen in der letzten Woche
- **WHEN** 1 Frage der Kategorie „it“ angefordert wird
- **THEN** ist es Frage A

### Requirement: Gestellte Fragen vermerken
Das System SHALL auf Meldung eines Rundentyps vermerken, dass eine Frage gestellt wurde, mit dem Zeitpunkt und der Zahl, wie oft sie insgesamt gestellt wurde. Dieser Vermerk SHALL die Reihenfolge der Auswahl bestimmen und Neustarts überdauern. Die Meldung einer Kennung, die es im Katalog nicht gibt, SHALL nichts verändern.

#### Scenario: Gestellte Frage rückt nach hinten
- **GIVEN** in der Kategorie „it“ wurde noch keine Frage gestellt
- **WHEN** Frage B als gestellt gemeldet wird
- **AND** danach alle 50 Fragen der Kategorie „it“ angefordert werden
- **THEN** steht Frage B an letzter Stelle

#### Scenario: Vermerk übersteht Neustart
- **GIVEN** Frage B wurde zweimal als gestellt gemeldet
- **WHEN** der Server neu startet
- **THEN** ist für Frage B weiterhin vermerkt, dass sie zweimal gestellt wurde, zuletzt zum Zeitpunkt der zweiten Meldung

#### Scenario: Unbekannte Frage gemeldet
- **GIVEN** der Katalog enthält keine Frage mit der Kennung „q9999“
- **WHEN** „q9999“ als gestellt gemeldet wird
- **THEN** bleibt der Katalog unverändert
