# Spec Delta

## Purpose

Der Katalog der Wortpaare ist der Bestand an Paaren aus Wort der Mehrheit und Wort des Spions, aus dem Undercover seine Durchgänge bezieht. Er legt Pakete, Startbestand, gültige Paare und die Reihenfolge der Auswahl fest, damit sich Wortpaare über Abende hinweg möglichst wenig wiederholen.

## ADDED Requirements

### Requirement: Pakete
Jedes Wortpaar SHALL zu genau einem Paket gehören. Das System SHALL die Pakete in fester Reihenfolge nennen, jedes mit Kennung, Anzeigenamen und der Zahl seiner auswählbaren Paare. Auswählbar ist ein Paar, das gültig und eingeschaltet ist. Ein Paket ohne auswählbares Paar SHALL nicht genannt werden.

#### Scenario: Pakete des Startbestands
- **GIVEN** der Startbestand wurde übernommen und nichts daran geändert
- **WHEN** die Pakete abgefragt werden
- **THEN** werden in dieser Reihenfolge „Essen & Trinken“, „Alltag & Zuhause“, „Tiere, Natur & Orte“, „Freizeit, Sport & Kultur“ und „Knifflig: feine Unterschiede“ genannt, jedes mit der Zahl seiner Paare

#### Scenario: Paket ohne auswählbares Paar
- **GIVEN** alle Paare des Pakets „Knifflig: feine Unterschiede“ sind abgeschaltet
- **WHEN** die Pakete abgefragt werden
- **THEN** werden die übrigen 4 Pakete genannt
- **BUT** „Knifflig: feine Unterschiede“ nicht

### Requirement: Startbestand aus geprüften Inhaltspaketen
Das System SHALL beim ersten Start mit leerer Datenbank den Startbestand übernehmen: die geprüften Inhaltspakete dieser Änderung mit allen Paaren, die die Prüfung bestanden haben, jedes mit Kennung, Paket, Wort der Mehrheit, Wort des Spions und Schwierigkeit. Alle Paare SHALL eingeschaltet sein. Nur Pakete, deren Durchsicht abgeschlossen ist, SHALL in den Startbestand kommen. Spätere Starts SHALL den Katalog weder zurücksetzen noch Änderungen daran überschreiben.

#### Scenario: Erster Start
- **GIVEN** die Datenbank ist leer
- **WHEN** der Server zum ersten Mal startet
- **THEN** enthält der Katalog der Wortpaare alle geprüften Paare der geprüften Pakete, eingeschaltet
- **AND** das Paar „uc-et-0001“ gehört zum Paket „Essen & Trinken“ und hat das Wort der Mehrheit „Kaffee“ und das Wort des Spions „Tee“

#### Scenario: Neustart nach einer Änderung
- **GIVEN** der Startbestand wurde übernommen, und ein Paar wurde danach abgeschaltet
- **WHEN** der Server neu startet
- **THEN** enthält der Katalog dieselben Paare
- **AND** das abgeschaltete Paar ist weiterhin abgeschaltet

### Requirement: Gültiges Wortpaar
Das System SHALL ein Wortpaar nur dann als gültig ansehen, wenn Kennung, Wort der Mehrheit und Wort des Spions nicht leer sind, beide Wörter höchstens 40 Zeichen haben, sich die beiden Wörter auch ohne Groß- und Kleinschreibung, Umlaute, Satzzeichen und Leerzeichen unterscheiden, die Schwierigkeit „leicht“, „mittel“ oder „schwer“ ist und das Paket existiert. Ein ungültiges Paar SHALL nie ausgewählt werden, aber im Katalog bleiben.

#### Scenario: Startbestand ist gültig
- **GIVEN** der Startbestand wurde übernommen
- **WHEN** alle Wortpaare gegen die Regeln geprüft werden
- **THEN** sind alle gültig

#### Scenario: Verstöße
- **GIVEN** jeweils ein Wortpaar mit leerem Wort des Spions, mit einem Wort aus 41 Zeichen, mit „Tee“ und „TEE“ als Wörtern oder mit der Schwierigkeit „extrem“
- **WHEN** jedes davon gegen die Regeln geprüft wird
- **THEN** ist jedes davon ungültig

#### Scenario: Ungültiges Paar wird übergangen
- **GIVEN** der Katalog enthält neben gültigen Paaren ein Paar mit zwei gleichen Wörtern
- **WHEN** Paare aus dem ganzen Katalog ausgewählt werden
- **THEN** ist das ungültige Paar nie unter den ausgewählten
- **BUT** es ist weiterhin im Katalog vorhanden

### Requirement: Wortpaare ein- und ausschalten
Das System SHALL zu jedem Wortpaar festhalten, ob es eingeschaltet ist. Ein abgeschaltetes Paar SHALL nie ausgewählt werden, aber im Katalog bleiben; wieder eingeschaltet SHALL es wieder ausgewählt werden können. Einen Weg zum Schalten in der App bietet diese Änderung nicht.

#### Scenario: Abgeschaltetes Paar
- **GIVEN** im Paket „Essen & Trinken“ ist ein Paar abgeschaltet
- **WHEN** alle auswählbaren Paare dieses Pakets ausgewählt werden
- **THEN** ist das abgeschaltete nicht darunter

#### Scenario: Wieder eingeschaltet
- **GIVEN** ein abgeschaltetes Paar wird wieder eingeschaltet
- **WHEN** alle auswählbaren Paare seines Pakets ausgewählt werden
- **THEN** ist es wieder darunter

### Requirement: Wortpaare auswählen
Das System SHALL auf Anfrage eine gewünschte Anzahl auswählbarer Wortpaare liefern, aus einem Paket oder allen Paketen und ohne ausdrücklich ausgeschlossene Paare, vollständig mit beiden Wörtern. Reicht das gewünschte Paket nicht, SHALL es aus den übrigen Paketen auffüllen. Gibt es weniger auswählbare Paare als gewünscht, SHALL es alle liefern, keines doppelt.

#### Scenario: Auffüllen aus anderen Paketen
- **GIVEN** das Paket „Essen & Trinken“ hat nur noch 1 auswählbares Paar
- **WHEN** 3 Paare aus „Essen & Trinken“ angefordert werden
- **THEN** werden dieses eine und 2 Paare aus anderen Paketen geliefert

#### Scenario: Ausgeschlossene Paare
- **GIVEN** ein Paar aus „Essen & Trinken“ wird ausdrücklich ausgeschlossen
- **WHEN** alle auswählbaren Paare aus „Essen & Trinken“ angefordert werden
- **THEN** ist das ausgeschlossene nicht darunter

#### Scenario: Mehr gewünscht als vorhanden
- **GIVEN** der Katalog hat 2 auswählbare Wortpaare
- **WHEN** 5 Paare angefordert werden
- **THEN** werden genau diese 2 geliefert, jedes einmal

#### Scenario: Leerer Katalog
- **GIVEN** kein Wortpaar ist auswählbar
- **WHEN** Paare angefordert werden
- **THEN** wird kein Paar geliefert

### Requirement: Reihenfolge der Auswahl
Das System SHALL zuerst Wortpaare liefern, die noch nie gespielt wurden, in zufälliger Reihenfolge, danach die am längsten nicht mehr gespielten. Beim Auffüllen aus anderen Paketen SHALL dieselbe Reihenfolge gelten.

#### Scenario: Nie gespielte zuerst
- **GIVEN** im Paket „Essen & Trinken“ wurden alle Paare außer zweien schon gespielt
- **WHEN** 2 Paare aus „Essen & Trinken“ angefordert werden
- **THEN** sind es genau die 2 noch nie gespielten

#### Scenario: Am längsten nicht gespielt
- **GIVEN** alle Paare eines Pakets wurden gespielt, Paar A vor einem Monat, alle anderen in der letzten Woche
- **WHEN** 1 Paar dieses Pakets angefordert wird
- **THEN** ist es Paar A

### Requirement: Gespielte Wortpaare vermerken
Das System SHALL auf Meldung des Rundentyps vermerken, dass ein Wortpaar gespielt wurde, mit Zeitpunkt und der Zahl, wie oft es insgesamt gespielt wurde. Der Vermerk SHALL die Reihenfolge der Auswahl bestimmen und Neustarts überdauern. Die Meldung einer unbekannten Kennung SHALL nichts verändern.

#### Scenario: Gespieltes Paar rückt nach hinten
- **GIVEN** im Paket „Essen & Trinken“ wurde noch kein Paar gespielt
- **WHEN** Paar B als gespielt gemeldet wird und danach alle Paare des Pakets angefordert werden
- **THEN** steht Paar B an letzter Stelle

#### Scenario: Vermerk übersteht Neustart
- **GIVEN** Paar B wurde zweimal als gespielt gemeldet
- **WHEN** der Server neu startet
- **THEN** ist für Paar B weiterhin vermerkt, dass es zweimal gespielt wurde, zuletzt zum Zeitpunkt der zweiten Meldung

#### Scenario: Unbekanntes Paar gemeldet
- **GIVEN** der Katalog enthält kein Wortpaar mit der Kennung „uc-xx-9999“
- **WHEN** „uc-xx-9999“ als gespielt gemeldet wird
- **THEN** bleibt der Katalog unverändert
