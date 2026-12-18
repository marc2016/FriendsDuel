# Spec Delta

## Purpose

Der Katalog der Tabu-Karten ist der Bestand an Karten, aus dem der Rundentyp Tabu seinen Stapel zieht. Er legt Pakete, Startbestand, gültige Karten und die Reihenfolge der Auswahl fest, damit sich Karten über Abende hinweg möglichst wenig wiederholen.

Eine Karte besteht aus Kennung, Paket, Begriff, Varianten (Formen und gleichbedeutende Wörter, die als richtig gelten), genau fünf verbotenen Wörtern mit je ihren Wortformen und einer Schwierigkeit. Wortformen und Varianten sind „gleich“, wenn sie nach Angleichen von Groß- und Kleinschreibung, Umlauten, „ß“, Akzenten, Leerzeichen und Satzzeichen übereinstimmen.

## ADDED Requirements

### Requirement: Pakete
Jede Tabu-Karte SHALL zu genau einem Paket gehören. Das System SHALL die Pakete in fester Reihenfolge nennen, jedes mit Kennung, Anzeigenamen und der Zahl seiner auswählbaren Karten. Auswählbar ist eine Karte, die gültig und eingeschaltet ist. Ein Paket ohne auswählbare Karte SHALL nicht genannt werden.

#### Scenario: Pakete des Startbestands
- **GIVEN** der Startbestand wurde übernommen und nichts daran geändert
- **WHEN** die Pakete abgefragt werden
- **THEN** werden in dieser Reihenfolge „Alltag & Zuhause“, „Freizeit, Sport & Reisen“, „Natur, Tiere & Wissen“ und „Für Profis: Abstraktes & Redewendungen“ genannt, jedes mit der Zahl seiner Karten

#### Scenario: Paket ohne auswählbare Karte
- **GIVEN** alle Karten des Pakets „Für Profis: Abstraktes & Redewendungen“ sind abgeschaltet
- **WHEN** die Pakete abgefragt werden
- **THEN** werden die übrigen 3 Pakete genannt
- **BUT** „Für Profis: Abstraktes & Redewendungen“ nicht

### Requirement: Startbestand aus geprüften Inhaltspaketen
Das System SHALL beim ersten Start mit leerer Datenbank den Startbestand übernehmen: die geprüften Inhaltspakete dieser Änderung mit allen Karten, die die Prüfung bestanden haben, jede mit Kennung, Paket, Begriff, Varianten, verbotenen Wörtern mit Wortformen und Schwierigkeit. Alle Karten SHALL eingeschaltet sein. Spätere Starts SHALL den Katalog weder zurücksetzen noch Änderungen daran überschreiben.

#### Scenario: Erster Start
- **GIVEN** die Datenbank ist leer
- **WHEN** der Server zum ersten Mal startet
- **THEN** enthält der Katalog der Tabu-Karten alle geprüften Karten der 4 Pakete, eingeschaltet
- **AND** die Karte „tab-al-0001“ gehört zum Paket „Alltag & Zuhause“, hat den Begriff „Zahnbürste“ und unter ihren verbotenen Wörtern „Zahn“ mit der Form „Zähne“

#### Scenario: Neustart nach einer Änderung
- **GIVEN** der Startbestand wurde übernommen, und eine Karte wurde danach abgeschaltet
- **WHEN** der Server neu startet
- **THEN** enthält der Katalog dieselben Karten
- **AND** die abgeschaltete Karte ist weiterhin abgeschaltet

### Requirement: Gültige Tabu-Karte
Das System SHALL eine Tabu-Karte nur dann als gültig ansehen, wenn Kennung und Begriff nicht leer sind, sie genau fünf verbotene Wörter hat, die nicht leer und untereinander verschieden sind, kein verbotenes Wort und keine seiner Wortformen dem Begriff oder einer Variante gleich ist, die Schwierigkeit „leicht“, „mittel“ oder „schwer“ ist und das Paket existiert. Eine ungültige Karte SHALL nie ausgewählt werden, aber im Katalog bleiben.

#### Scenario: Startbestand ist gültig
- **GIVEN** der Startbestand wurde übernommen
- **WHEN** alle Tabu-Karten gegen die Regeln geprüft werden
- **THEN** sind alle gültig

#### Scenario: Verstöße
- **GIVEN** jeweils eine Karte mit leerem Begriff, mit vier verbotenen Wörtern, mit sechs verbotenen Wörtern, mit zweimal „Sand“ unter den verbotenen Wörtern, mit dem verbotenen Wort „strände“ zum Begriff „Strand“ mit der Variante „Strände“ oder mit der Schwierigkeit „extrem“
- **WHEN** jede davon gegen die Regeln geprüft wird
- **THEN** ist jede davon ungültig

#### Scenario: Ungültige Karte wird übergangen
- **GIVEN** der Katalog enthält neben gültigen Karten eine Karte mit vier verbotenen Wörtern
- **WHEN** Karten aus dem ganzen Katalog ausgewählt werden
- **THEN** ist die ungültige Karte nie unter den ausgewählten
- **BUT** sie ist weiterhin im Katalog vorhanden

### Requirement: Tabu-Karten ein- und ausschalten
Das System SHALL zu jeder Tabu-Karte festhalten, ob sie eingeschaltet ist. Eine abgeschaltete Karte SHALL nie ausgewählt werden, aber im Katalog bleiben; wieder eingeschaltet SHALL sie wieder ausgewählt werden können. Einen Weg zum Schalten in der App bietet diese Änderung nicht.

#### Scenario: Abgeschaltete Karte
- **GIVEN** im Paket „Natur, Tiere & Wissen“ ist eine Karte abgeschaltet
- **WHEN** alle auswählbaren Karten dieses Pakets ausgewählt werden
- **THEN** ist die abgeschaltete nicht darunter

#### Scenario: Wieder eingeschaltet
- **GIVEN** eine abgeschaltete Karte wird wieder eingeschaltet
- **WHEN** alle auswählbaren Karten ihres Pakets ausgewählt werden
- **THEN** ist sie wieder darunter

### Requirement: Tabu-Karten auswählen
Das System SHALL auf Anfrage eine gewünschte Anzahl auswählbarer Tabu-Karten liefern, aus einem Paket oder allen Paketen und ohne ausdrücklich ausgeschlossene Karten, vollständig mit Begriff, Varianten, verbotenen Wörtern und Wortformen. Reicht das gewünschte Paket nicht, SHALL es aus den übrigen Paketen auffüllen. Gibt es weniger auswählbare Karten als gewünscht, SHALL es alle liefern, keine doppelt.

#### Scenario: Auffüllen aus anderen Paketen
- **GIVEN** das Paket „Natur, Tiere & Wissen“ hat nur noch 10 auswählbare Karten
- **WHEN** 24 Karten aus „Natur, Tiere & Wissen“ angefordert werden
- **THEN** werden diese 10 und 14 Karten aus anderen Paketen geliefert

#### Scenario: Ausgeschlossene Karten
- **GIVEN** eine Karte aus „Natur, Tiere & Wissen“ wird ausdrücklich ausgeschlossen
- **WHEN** alle auswählbaren Karten aus „Natur, Tiere & Wissen“ angefordert werden
- **THEN** ist die ausgeschlossene nicht darunter

#### Scenario: Mehr gewünscht als vorhanden
- **GIVEN** der Katalog hat 30 auswählbare Tabu-Karten
- **WHEN** 48 Karten angefordert werden
- **THEN** werden genau diese 30 geliefert, jede einmal

#### Scenario: Leerer Katalog
- **GIVEN** keine Tabu-Karte ist auswählbar
- **WHEN** Karten angefordert werden
- **THEN** wird keine Karte geliefert

### Requirement: Reihenfolge der Auswahl
Das System SHALL zuerst Tabu-Karten liefern, die noch nie gezogen wurden, in zufälliger Reihenfolge, danach die am längsten nicht mehr gezogenen. Beim Auffüllen aus anderen Paketen SHALL dieselbe Reihenfolge gelten.

#### Scenario: Nie gezogene zuerst
- **GIVEN** im Paket „Natur, Tiere & Wissen“ wurden alle Karten außer zweien schon gezogen
- **WHEN** 2 Karten aus „Natur, Tiere & Wissen“ angefordert werden
- **THEN** sind es genau die 2 noch nie gezogenen

#### Scenario: Am längsten nicht gezogen
- **GIVEN** alle Karten eines Pakets wurden gezogen, Karte A vor einem Monat, alle anderen in der letzten Woche
- **WHEN** 1 Karte dieses Pakets angefordert wird
- **THEN** ist es Karte A

### Requirement: Gezogene Tabu-Karten vermerken
Das System SHALL auf Meldung des Rundentyps vermerken, dass eine Tabu-Karte gezogen wurde, mit Zeitpunkt und der Zahl, wie oft sie insgesamt gezogen wurde. Der Vermerk SHALL die Reihenfolge der Auswahl bestimmen und Neustarts überdauern. Die Meldung einer unbekannten Kennung SHALL nichts verändern.

#### Scenario: Gezogene Karte rückt nach hinten
- **GIVEN** im Paket „Natur, Tiere & Wissen“ wurde noch keine Karte gezogen
- **WHEN** Karte B als gezogen gemeldet wird und danach alle Karten des Pakets angefordert werden
- **THEN** steht Karte B an letzter Stelle

#### Scenario: Vermerk übersteht Neustart
- **GIVEN** Karte B wurde zweimal als gezogen gemeldet
- **WHEN** der Server neu startet
- **THEN** ist für Karte B weiterhin vermerkt, dass sie zweimal gezogen wurde, zuletzt zum Zeitpunkt der zweiten Meldung

#### Scenario: Unbekannte Karte gemeldet
- **GIVEN** der Katalog enthält keine Tabu-Karte mit der Kennung „tab-xx-9999“
- **WHEN** „tab-xx-9999“ als gezogen gemeldet wird
- **THEN** bleibt der Katalog unverändert
