# Spec Delta

## Purpose

Der Katalog der Wortkategorien ist der Bestand an Kategorien mit Wortlisten je Anfangsbuchstabe, aus dem „Stadt, Land, Fluss“ seine Kategorien bezieht und gegen den es Antworten prüft. Er legt Pakete, Startbestand, gültige Kategorien und die Reihenfolge der Auswahl fest, damit sich Kategorien über Abende hinweg möglichst abwechseln.

Begriffe in dieser Spec: Ein **Eintrag** ist ein angenommenes Wort einer Kategorie für einen Buchstaben, mit Kennung, Text, gleichwertigen Formen und dem Kennzeichen, ob es eine wahrscheinliche Antwort ist. Die **Schwierigkeit** eines Buchstabens in einer Kategorie ist „leicht“, „mittel“, „schwer“ oder „zu wenig“.

## ADDED Requirements

### Requirement: Pakete
Jede Wortkategorie SHALL zu genau einem Paket gehören. Das System SHALL die Pakete in fester Reihenfolge nennen, jedes mit Kennung, Anzeigenamen und der Zahl seiner auswählbaren Kategorien. Auswählbar ist eine Kategorie, die gültig und eingeschaltet ist. Ein Paket ohne auswählbare Kategorie SHALL nicht genannt werden.

#### Scenario: Pakete des Startbestands
- **GIVEN** der Startbestand wurde übernommen und nichts daran geändert
- **WHEN** die Pakete abgefragt werden
- **THEN** werden in dieser Reihenfolge „Klassiker“, „Essen & Trinken“, „Alltag & Zuhause“ und „Freizeit & Kultur“ genannt, jedes mit der Zahl seiner Kategorien

#### Scenario: Paket ohne auswählbare Kategorie
- **GIVEN** alle Kategorien des Pakets „Freizeit & Kultur“ sind abgeschaltet
- **WHEN** die Pakete abgefragt werden
- **THEN** werden die übrigen 3 Pakete genannt
- **BUT** „Freizeit & Kultur“ nicht

### Requirement: Startbestand aus geprüften Inhaltspaketen
Das System SHALL beim ersten Start mit leerer Datenbank den Startbestand übernehmen: die geprüften Inhaltspakete dieser Änderung mit allen Kategorien und Einträgen, die die Prüfung bestanden haben, jede Kategorie mit Kennung, Paket, Name, Beschreibung und je Buchstabe Schwierigkeit und Einträgen. Alle Kategorien SHALL eingeschaltet sein. Spätere Starts SHALL den Katalog weder zurücksetzen noch Änderungen daran überschreiben.

#### Scenario: Erster Start
- **GIVEN** die Datenbank ist leer
- **WHEN** der Server zum ersten Mal startet
- **THEN** enthält der Katalog alle geprüften Kategorien der 4 Pakete, eingeschaltet
- **AND** die Kategorie „slf-kl-stadt“ heißt „Stadt“, gehört zum Paket „Klassiker“ und hat unter A den Eintrag „Aachen“ als wahrscheinliche Antwort

#### Scenario: Neustart nach einer Änderung
- **GIVEN** der Startbestand wurde übernommen, und eine Kategorie wurde danach abgeschaltet
- **WHEN** der Server neu startet
- **THEN** enthält der Katalog dieselben Kategorien
- **AND** die abgeschaltete Kategorie ist weiterhin abgeschaltet

### Requirement: Gültige Wortkategorie
Das System SHALL eine Wortkategorie nur dann als gültig ansehen, wenn Kennung und Name nicht leer sind, das Paket existiert, jeder Buchstabe einer aus A bis Z ohne C, Q, X und Y ist und höchstens einmal vorkommt, jede Schwierigkeit „leicht“, „mittel“, „schwer“ oder „zu wenig“ ist, ihre Einträge gültig sind und mindestens ein Buchstabe mindestens 3 Einträge hat. Eine ungültige Kategorie SHALL nie ausgewählt werden, aber im Katalog bleiben.

#### Scenario: Startbestand ist gültig
- **GIVEN** der Startbestand wurde übernommen
- **WHEN** alle Kategorien gegen die Regeln geprüft werden
- **THEN** sind alle gültig

#### Scenario: Verstöße
- **GIVEN** jeweils eine Kategorie ohne Namen, mit dem Buchstaben Q, mit der Schwierigkeit „extrem“ oder mit höchstens 2 Einträgen je Buchstabe
- **WHEN** jede davon gegen die Regeln geprüft wird
- **THEN** ist jede davon ungültig

#### Scenario: Ungültige Kategorie wird übergangen
- **GIVEN** der Katalog enthält neben gültigen Kategorien eine Kategorie ohne Namen
- **WHEN** Kategorien aus dem ganzen Katalog ausgewählt werden
- **THEN** ist die ungültige Kategorie nie unter den ausgewählten
- **BUT** sie ist weiterhin im Katalog vorhanden

### Requirement: Gültige Einträge
Das System SHALL einen Eintrag einer Wortkategorie nur dann als gültig ansehen, wenn Kennung und Text nicht leer sind, Text und jede Form nach Normalisierung mit dem Buchstaben beginnen, unter dem der Eintrag steht, und keine zwei Formen desselben Buchstabens nach Normalisierung gleich sind.

#### Scenario: Ungültige Einträge
- **GIVEN** jeweils eine Kategorie mit dem Eintrag „Paris“ unter B, mit „Bonn“ und „bonn“ unter B oder mit einem Eintrag ohne Text
- **WHEN** jede davon gegen die Regeln geprüft wird
- **THEN** ist jede davon ungültig

#### Scenario: Artikel und Umlaut am Anfang
- **GIVEN** eine Kategorie mit dem Eintrag „Die Elbe“ unter E und „Österreich“ unter O
- **WHEN** sie gegen die Regeln geprüft wird
- **THEN** sind beide Einträge gültig

### Requirement: Wortkategorien ein- und ausschalten
Das System SHALL zu jeder Wortkategorie festhalten, ob sie eingeschaltet ist. Eine abgeschaltete Kategorie SHALL nie ausgewählt werden, aber im Katalog bleiben; wieder eingeschaltet SHALL sie wieder ausgewählt werden können. Einen Weg zum Schalten in der App bietet diese Änderung nicht.

#### Scenario: Abgeschaltete Kategorie
- **GIVEN** im Paket „Klassiker“ ist „Pflanze“ abgeschaltet
- **WHEN** alle auswählbaren Kategorien dieses Pakets ausgewählt werden
- **THEN** ist „Pflanze“ nicht darunter

#### Scenario: Wieder eingeschaltet
- **GIVEN** „Pflanze“ wird wieder eingeschaltet
- **WHEN** alle auswählbaren Kategorien von „Klassiker“ ausgewählt werden
- **THEN** ist „Pflanze“ wieder darunter

### Requirement: Wortkategorien auswählen
Das System SHALL auf Anfrage eine gewünschte Anzahl auswählbarer Wortkategorien liefern, aus einem Paket oder allen Paketen und ohne ausdrücklich ausgeschlossene, vollständig mit allen Buchstaben, Schwierigkeiten und Einträgen. Reicht das gewünschte Paket nicht, SHALL es aus den übrigen Paketen auffüllen. Gibt es weniger auswählbare Kategorien als gewünscht, SHALL es alle liefern, keine doppelt.

#### Scenario: Auffüllen aus anderen Paketen
- **GIVEN** das Paket „Freizeit & Kultur“ hat 4 auswählbare Kategorien
- **WHEN** 6 Kategorien aus „Freizeit & Kultur“ angefordert werden
- **THEN** werden diese 4 und 2 Kategorien aus anderen Paketen geliefert

#### Scenario: Ausgeschlossene Kategorien
- **GIVEN** „Stadt“ wird ausdrücklich ausgeschlossen
- **WHEN** alle auswählbaren Kategorien aus „Klassiker“ angefordert werden
- **THEN** ist „Stadt“ nicht darunter

#### Scenario: Mehr gewünscht als vorhanden
- **GIVEN** der Katalog hat 3 auswählbare Kategorien
- **WHEN** 5 Kategorien angefordert werden
- **THEN** werden genau diese 3 geliefert, jede einmal

#### Scenario: Leerer Katalog
- **GIVEN** keine Kategorie ist auswählbar
- **WHEN** Kategorien angefordert werden
- **THEN** wird keine Kategorie geliefert

### Requirement: Reihenfolge der Auswahl
Das System SHALL zuerst Wortkategorien liefern, die noch nie gespielt wurden, in zufälliger Reihenfolge, danach die am längsten nicht mehr gespielten. Beim Auffüllen aus anderen Paketen SHALL dieselbe Reihenfolge gelten.

#### Scenario: Nie gespielte zuerst
- **GIVEN** im Paket „Essen & Trinken“ wurden alle Kategorien außer zweien schon gespielt
- **WHEN** 2 Kategorien aus „Essen & Trinken“ angefordert werden
- **THEN** sind es genau die 2 noch nie gespielten

#### Scenario: Am längsten nicht gespielt
- **GIVEN** alle Kategorien eines Pakets wurden gespielt, Kategorie A vor einem Monat, alle anderen in der letzten Woche
- **WHEN** 1 Kategorie dieses Pakets angefordert wird
- **THEN** ist es Kategorie A

### Requirement: Gespielte Wortkategorien vermerken
Das System SHALL auf Meldung des Rundentyps vermerken, dass eine Wortkategorie gespielt wurde, mit Zeitpunkt und der Zahl, wie oft sie insgesamt gespielt wurde. Der Vermerk SHALL die Reihenfolge der Auswahl bestimmen und Neustarts überdauern. Die Meldung einer unbekannten Kennung SHALL nichts verändern.

#### Scenario: Gespielte Kategorie rückt nach hinten
- **GIVEN** im Paket „Alltag & Zuhause“ wurde noch keine Kategorie gespielt
- **WHEN** „Werkzeug“ als gespielt gemeldet wird und danach alle Kategorien des Pakets angefordert werden
- **THEN** steht „Werkzeug“ an letzter Stelle

#### Scenario: Vermerk übersteht Neustart
- **GIVEN** „Werkzeug“ wurde zweimal als gespielt gemeldet
- **WHEN** der Server neu startet
- **THEN** ist für „Werkzeug“ weiterhin vermerkt, dass sie zweimal gespielt wurde, zuletzt zum Zeitpunkt der zweiten Meldung

#### Scenario: Unbekannte Kategorie gemeldet
- **GIVEN** der Katalog enthält keine Kategorie mit der Kennung „slf-xx-unbekannt“
- **WHEN** „slf-xx-unbekannt“ als gespielt gemeldet wird
- **THEN** bleibt der Katalog unverändert
