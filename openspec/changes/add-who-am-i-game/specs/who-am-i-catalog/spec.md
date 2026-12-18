# Spec Delta

## Purpose

Der Katalog der Begriffe ist der Bestand an Personen, Figuren, Tieren und Gegenständen, aus dem „Wer bin ich?“ jedem Spieler seinen geheimen Begriff zuteilt. Er legt Pakete, Startbestand, gültige Begriffe mit ihren gültigen Formen und die Reihenfolge der Auswahl fest, damit sich Begriffe über Abende hinweg möglichst wenig wiederholen.

Begriffe in dieser Spec: Die **gültigen Formen** eines Begriffs sind der Begriff selbst und die Namensvarianten und Spitznamen, die als richtiger Tipp gelten. Die **Eigenschaften** sind Antworten auf häufige Ja/Nein-Fragen („echt“, „weiblich“, „lebt“, „fliegt“ und ähnliche), die der Katalog nur aufbewahrt.

## ADDED Requirements

### Requirement: Pakete
Jeder Begriff SHALL zu genau einem Paket gehören. Das System SHALL die Pakete in fester Reihenfolge nennen, jedes mit Kennung, Anzeigenamen und der Zahl seiner auswählbaren Begriffe. Auswählbar ist ein Begriff, der gültig und eingeschaltet ist. Ein Paket ohne auswählbaren Begriff SHALL nicht genannt werden.

#### Scenario: Pakete des Startbestands
- **GIVEN** der Startbestand wurde übernommen und nichts daran geändert
- **WHEN** die Pakete abgefragt werden
- **THEN** werden in dieser Reihenfolge „Promis & Stars“, „Köpfe der Geschichte“, „Figuren aus Film, Buch & Märchen“, „Tierreich“ und „Dinge des Alltags“ genannt, jedes mit der Zahl seiner Begriffe

#### Scenario: Paket ohne auswählbaren Begriff
- **GIVEN** alle Begriffe des Pakets „Tierreich“ sind abgeschaltet
- **WHEN** die Pakete abgefragt werden
- **THEN** werden die übrigen 4 Pakete genannt
- **BUT** „Tierreich“ nicht

### Requirement: Startbestand aus geprüften Inhaltspaketen
Das System SHALL beim ersten Start mit leerer Datenbank den Startbestand übernehmen: alle Begriffe der geprüften Inhaltspakete dieser Änderung, die die Prüfung bestanden haben, mit Kennung, Paket, Begriff, Kategorie, Schwierigkeit, gültigen Formen und Eigenschaften, alle eingeschaltet. Ungeprüfte Pakete SHALL nicht in den Startbestand kommen. Spätere Starts SHALL den Katalog weder zurücksetzen noch Änderungen daran überschreiben.
#### Scenario: Erster Start
- **GIVEN** die Datenbank ist leer
- **WHEN** der Server zum ersten Mal startet
- **THEN** enthält der Katalog alle geprüften Begriffe der geprüften Pakete, eingeschaltet
- **AND** der Begriff „wer-pr-0001“ ist „Angela Merkel“ im Paket „Promis & Stars“, Kategorie „Person“, mit den gültigen Formen „Angela Merkel“, „Merkel“ und „Angie“

#### Scenario: Neustart nach einer Änderung
- **GIVEN** der Startbestand wurde übernommen, und ein Begriff wurde danach abgeschaltet
- **WHEN** der Server neu startet
- **THEN** enthält der Katalog dieselben Begriffe
- **AND** der abgeschaltete Begriff ist weiterhin abgeschaltet

### Requirement: Gültiger Begriff
Das System SHALL einen Begriff nur dann als gültig ansehen, wenn Kennung und Begriff nicht leer sind, die Kategorie „Person“, „Figur“, „Tier“ oder „Gegenstand“ ist, die Schwierigkeit „leicht“, „mittel“ oder „schwer“ ist, seine gültigen Formen gültig sind und das Paket existiert. Eigenschaften SHALL für die Gültigkeit keine Rolle spielen. Ein ungültiger Begriff SHALL nie ausgewählt werden, aber im Katalog bleiben.
#### Scenario: Startbestand ist gültig
- **GIVEN** der Startbestand wurde übernommen
- **WHEN** alle Begriffe gegen die Regeln geprüft werden
- **THEN** sind alle gültig

#### Scenario: Verstöße
- **GIVEN** jeweils ein Begriff mit leerem Begriff, mit der Kategorie „Pflanze“ oder mit der Schwierigkeit „extrem“
- **WHEN** jeder davon gegen die Regeln geprüft wird
- **THEN** ist jeder davon ungültig

#### Scenario: Ungültiger Begriff wird übergangen
- **GIVEN** der Katalog enthält neben gültigen Begriffen einen Begriff mit der Kategorie „Pflanze“
- **WHEN** Begriffe aus dem ganzen Katalog ausgewählt werden
- **THEN** ist der ungültige Begriff nie unter den ausgewählten
- **BUT** er ist weiterhin im Katalog vorhanden

### Requirement: Gültige Formen eines Begriffs
Das System SHALL die gültigen Formen eines Begriffs nur dann als gültig ansehen, wenn sie den Begriff selbst enthalten, keine Form leer oder länger als 60 Zeichen ist und keine zwei Formen nach den Regeln des Tipp-Abgleichs gleich sind.

#### Scenario: Gültige Formen
- **GIVEN** der Begriff „Pumuckl“ mit den Formen „Pumuckl“ und „Meister Eders Pumuckl“
- **WHEN** er gegen die Regeln geprüft wird
- **THEN** ist er gültig

#### Scenario: Ungültige Formen
- **GIVEN** jeweils der Begriff „Pumuckl“ ohne die Form „Pumuckl“, mit einer leeren Form, mit einer Form aus 61 Zeichen oder mit den Formen „Pumuckl“ und „der pumuckl“
- **WHEN** jeder davon gegen die Regeln geprüft wird
- **THEN** ist jeder davon ungültig

### Requirement: Begriffe ein- und ausschalten
Das System SHALL zu jedem Begriff festhalten, ob er eingeschaltet ist. Ein abgeschalteter Begriff SHALL nie ausgewählt werden, aber im Katalog bleiben; wieder eingeschaltet SHALL er wieder ausgewählt werden können. Einen Weg zum Schalten in der App bietet diese Änderung nicht.

#### Scenario: Abgeschalteter Begriff
- **GIVEN** im Paket „Tierreich“ ist ein Begriff abgeschaltet
- **WHEN** alle auswählbaren Begriffe dieses Pakets ausgewählt werden
- **THEN** ist der abgeschaltete nicht darunter

#### Scenario: Wieder eingeschaltet
- **GIVEN** ein abgeschalteter Begriff wird wieder eingeschaltet
- **WHEN** alle auswählbaren Begriffe seines Pakets ausgewählt werden
- **THEN** ist er wieder darunter

### Requirement: Begriffe auswählen
Das System SHALL auf Anfrage eine gewünschte Anzahl auswählbarer Begriffe liefern, aus einem Paket oder allen Paketen und ohne ausdrücklich ausgeschlossene Begriffe, vollständig mit Begriff, Kategorie, gültigen Formen und Eigenschaften. Reicht das gewünschte Paket nicht, SHALL es aus den übrigen Paketen auffüllen. Gibt es weniger auswählbare Begriffe als gewünscht, SHALL es alle liefern, keinen doppelt.

#### Scenario: Auffüllen aus anderen Paketen
- **GIVEN** das Paket „Tierreich“ hat nur noch 2 auswählbare Begriffe
- **WHEN** 5 Begriffe aus „Tierreich“ angefordert werden
- **THEN** werden diese 2 und 3 Begriffe aus anderen Paketen geliefert

#### Scenario: Ausgeschlossene Begriffe
- **GIVEN** ein Begriff aus „Tierreich“ wird ausdrücklich ausgeschlossen
- **WHEN** alle auswählbaren Begriffe aus „Tierreich“ angefordert werden
- **THEN** ist der ausgeschlossene nicht darunter

#### Scenario: Mehr gewünscht als vorhanden
- **GIVEN** der Katalog hat 3 auswählbare Begriffe
- **WHEN** 5 Begriffe angefordert werden
- **THEN** werden genau diese 3 geliefert, jeder einmal

#### Scenario: Leerer Katalog
- **GIVEN** kein Begriff ist auswählbar
- **WHEN** Begriffe angefordert werden
- **THEN** wird kein Begriff geliefert

### Requirement: Reihenfolge der Auswahl
Das System SHALL zuerst Begriffe liefern, die noch nie gespielt wurden, in zufälliger Reihenfolge, danach die am längsten nicht mehr gespielten. Beim Auffüllen aus anderen Paketen SHALL dieselbe Reihenfolge gelten.

#### Scenario: Nie gespielte zuerst
- **GIVEN** im Paket „Tierreich“ wurden alle Begriffe außer zweien schon gespielt
- **WHEN** 2 Begriffe aus „Tierreich“ angefordert werden
- **THEN** sind es genau die 2 noch nie gespielten

#### Scenario: Am längsten nicht gespielt
- **GIVEN** alle Begriffe eines Pakets wurden gespielt, Begriff A vor einem Monat, alle anderen in der letzten Woche
- **WHEN** 1 Begriff dieses Pakets angefordert wird
- **THEN** ist es Begriff A

### Requirement: Gespielte Begriffe vermerken
Das System SHALL auf Meldung des Rundentyps vermerken, dass ein Begriff gespielt wurde, mit Zeitpunkt und der Zahl, wie oft er insgesamt gespielt wurde. Der Vermerk SHALL die Reihenfolge der Auswahl bestimmen und Neustarts überdauern. Die Meldung einer unbekannten Kennung SHALL nichts verändern.

#### Scenario: Gespielter Begriff rückt nach hinten
- **GIVEN** im Paket „Tierreich“ wurde noch kein Begriff gespielt
- **WHEN** Begriff B als gespielt gemeldet wird und danach alle Begriffe des Pakets angefordert werden
- **THEN** steht Begriff B an letzter Stelle

#### Scenario: Vermerk übersteht Neustart
- **GIVEN** Begriff B wurde zweimal als gespielt gemeldet
- **WHEN** der Server neu startet
- **THEN** ist für Begriff B weiterhin vermerkt, dass er zweimal gespielt wurde, zuletzt zum Zeitpunkt der zweiten Meldung

#### Scenario: Unbekannter Begriff gemeldet
- **GIVEN** der Katalog enthält keinen Begriff mit der Kennung „wer-xx-9999“
- **WHEN** „wer-xx-9999“ als gespielt gemeldet wird
- **THEN** bleibt der Katalog unverändert
