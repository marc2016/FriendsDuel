# Spec Delta

## Purpose

Der Katalog der Zeichenbegriffe ist der Bestand an Begriffen, aus dem „Zeichnen & Raten“ seine Bilder bezieht, jeder mit den Varianten, die als richtig gelten, und typischen „knapp daneben“-Tipps. Er legt Pakete, Schwierigkeit, Startbestand, gültige Begriffe und die Reihenfolge der Auswahl fest, damit sich Begriffe über Abende hinweg möglichst wenig wiederholen.

## ADDED Requirements

### Requirement: Pakete
Jeder Zeichenbegriff SHALL zu genau einem Paket gehören. Das System SHALL die Pakete in fester Reihenfolge nennen, jedes mit Kennung, Anzeigenamen und der Zahl seiner auswählbaren Begriffe. Auswählbar ist ein Begriff, der gültig und eingeschaltet ist. Ein Paket ohne auswählbaren Begriff SHALL nicht genannt werden.

#### Scenario: Pakete des Startbestands
- **GIVEN** der Startbestand wurde übernommen und nichts daran geändert
- **WHEN** die Pakete abgefragt werden
- **THEN** werden in dieser Reihenfolge „Tiere“, „Gegenstände & Alltag“, „Essen & Trinken“, „Berufe & Figuren“, „Freizeit, Orte & Fahrzeuge“ und „Redewendungen & Wortbilder“ genannt, jedes mit der Zahl seiner Begriffe

#### Scenario: Paket ohne auswählbaren Begriff
- **GIVEN** alle Begriffe des Pakets „Tiere“ sind abgeschaltet
- **WHEN** die Pakete abgefragt werden
- **THEN** werden die übrigen 5 Pakete genannt
- **BUT** „Tiere“ nicht

### Requirement: Startbestand aus geprüften Inhaltspaketen
Das System SHALL beim ersten Start mit leerer Datenbank den Startbestand übernehmen: die geprüften Inhaltspakete dieser Änderung mit allen Begriffen, die die Prüfung bestanden haben, jeder mit Kennung, Paket, Begriff, Varianten, „knapp daneben“-Tipps und Schwierigkeit. Alle Begriffe SHALL eingeschaltet sein. Spätere Starts SHALL den Katalog weder zurücksetzen noch Änderungen daran überschreiben. Ungeprüfte Pakete SHALL nicht in den Startbestand kommen.

#### Scenario: Erster Start
- **GIVEN** die Datenbank ist leer
- **WHEN** der Server zum ersten Mal startet
- **THEN** enthält der Katalog der Zeichenbegriffe alle geprüften Begriffe der 6 Pakete, eingeschaltet
- **AND** der Begriff „draw-ti-0001“ gehört zum Paket „Tiere“, heißt „Hund“, hat die Schwierigkeit leicht und unter seinen Varianten „Hunde“

#### Scenario: Neustart nach einer Änderung
- **GIVEN** der Startbestand wurde übernommen, und ein Begriff wurde danach abgeschaltet
- **WHEN** der Server neu startet
- **THEN** enthält der Katalog dieselben Begriffe
- **AND** der abgeschaltete Begriff ist weiterhin abgeschaltet

### Requirement: Gültiger Zeichenbegriff
Das System SHALL einen Zeichenbegriff nur dann als gültig ansehen, wenn Kennung und Begriff nicht leer sind, der Begriff höchstens 40 Zeichen hat, keine Variante und kein „knapp daneben“-Tipp leer ist, kein „knapp daneben“-Tipp nach dem Vergleich der Schreibweise dem Begriff oder einer Variante gleicht, die Schwierigkeit „leicht“, „mittel“ oder „schwer“ ist und das Paket existiert. Varianten und „knapp daneben“-Tipps dürfen fehlen.

#### Scenario: Startbestand ist gültig
- **GIVEN** der Startbestand wurde übernommen
- **WHEN** alle Zeichenbegriffe gegen die Regeln geprüft werden
- **THEN** sind alle gültig

#### Scenario: Verstöße
- **GIVEN** jeweils ein Zeichenbegriff mit leerem Begriff, mit einem Begriff aus 41 Zeichen, mit einer leeren Variante, mit dem „knapp daneben“-Tipp „hund“ zum Begriff „Hund“ oder mit der Schwierigkeit „extrem“
- **WHEN** jeder davon gegen die Regeln geprüft wird
- **THEN** ist jeder davon ungültig

#### Scenario: Ohne Varianten
- **GIVEN** ein Zeichenbegriff „Kreisel“ ohne Varianten und ohne „knapp daneben“-Tipps, Schwierigkeit schwer
- **WHEN** er gegen die Regeln geprüft wird
- **THEN** ist er gültig

### Requirement: Ungültige Begriffe bleiben im Katalog
Ein ungültiger Zeichenbegriff SHALL nie ausgewählt werden, aber im Katalog bleiben.

#### Scenario: Ungültiger Begriff wird übergangen
- **GIVEN** der Katalog enthält neben gültigen Begriffen einen Begriff mit der Schwierigkeit „extrem“
- **WHEN** Begriffe aus dem ganzen Katalog ausgewählt werden
- **THEN** ist der ungültige Begriff nie unter den ausgewählten
- **BUT** er ist weiterhin im Katalog vorhanden

### Requirement: Zeichenbegriffe ein- und ausschalten
Das System SHALL zu jedem Zeichenbegriff festhalten, ob er eingeschaltet ist. Ein abgeschalteter Begriff SHALL nie ausgewählt werden, aber im Katalog bleiben; wieder eingeschaltet SHALL er wieder ausgewählt werden können. Einen Weg zum Schalten in der App bietet diese Änderung nicht.

#### Scenario: Abgeschalteter Begriff
- **GIVEN** im Paket „Tiere“ ist ein Begriff abgeschaltet
- **WHEN** alle auswählbaren Begriffe dieses Pakets ausgewählt werden
- **THEN** ist der abgeschaltete nicht darunter

#### Scenario: Wieder eingeschaltet
- **GIVEN** ein abgeschalteter Begriff wird wieder eingeschaltet
- **WHEN** alle auswählbaren Begriffe seines Pakets ausgewählt werden
- **THEN** ist er wieder darunter

### Requirement: Zeichenbegriffe auswählen
Das System SHALL auf Anfrage eine gewünschte Anzahl auswählbarer Zeichenbegriffe liefern, aus einem Paket oder allen Paketen, in einer Schwierigkeit oder gemischt, und ohne ausdrücklich ausgeschlossene Begriffe, vollständig mit Varianten und „knapp daneben“-Tipps.

#### Scenario: Paket und Schwierigkeit
- **GIVEN** das Paket „Tiere“ hat genug leichte auswählbare Begriffe
- **WHEN** 4 leichte Begriffe aus „Tiere“ angefordert werden
- **THEN** werden 4 leichte Begriffe aus „Tiere“ geliefert

#### Scenario: Ausgeschlossene Begriffe
- **GIVEN** ein Begriff aus „Tiere“ wird ausdrücklich ausgeschlossen
- **WHEN** alle auswählbaren Begriffe aus „Tiere“ angefordert werden
- **THEN** ist der ausgeschlossene nicht darunter

#### Scenario: Leerer Katalog
- **GIVEN** kein Zeichenbegriff ist auswählbar
- **WHEN** Begriffe angefordert werden
- **THEN** wird kein Begriff geliefert

### Requirement: Auffüllen bei zu wenigen Begriffen
Reicht die gewünschte Schwierigkeit im gewünschten Paket nicht, SHALL das System zuerst aus den anderen Schwierigkeiten desselben Pakets auffüllen, dann aus der gewünschten Schwierigkeit der übrigen Pakete und zuletzt aus allen übrigen. Gibt es weniger auswählbare Begriffe als gewünscht, SHALL es alle liefern, keinen doppelt.

#### Scenario: Auffüllen im selben Paket
- **GIVEN** das Paket „Tiere“ hat nur noch 1 leichten auswählbaren Begriff, aber viele mittlere
- **WHEN** 3 leichte Begriffe aus „Tiere“ angefordert werden
- **THEN** werden der leichte und 2 andere Begriffe aus „Tiere“ geliefert

#### Scenario: Auffüllen aus anderen Paketen
- **GIVEN** das Paket „Tiere“ hat nur noch 2 auswählbare Begriffe
- **WHEN** 5 Begriffe aus „Tiere“ in gemischter Schwierigkeit angefordert werden
- **THEN** werden diese 2 und 3 Begriffe aus anderen Paketen geliefert

#### Scenario: Mehr gewünscht als vorhanden
- **GIVEN** der Katalog hat 3 auswählbare Zeichenbegriffe
- **WHEN** 5 Begriffe angefordert werden
- **THEN** werden genau diese 3 geliefert, jeder einmal

### Requirement: Reihenfolge der Auswahl
Das System SHALL zuerst Zeichenbegriffe liefern, die noch nie gezeichnet wurden, in zufälliger Reihenfolge, danach die am längsten nicht mehr gezeichneten. Bei jedem Schritt des Auffüllens SHALL dieselbe Reihenfolge gelten.

#### Scenario: Nie gezeichnete zuerst
- **GIVEN** im Paket „Tiere“ wurden alle Begriffe außer zweien schon gezeichnet
- **WHEN** 2 Begriffe aus „Tiere“ in gemischter Schwierigkeit angefordert werden
- **THEN** sind es genau die 2 noch nie gezeichneten

#### Scenario: Am längsten nicht gezeichnet
- **GIVEN** alle Begriffe eines Pakets wurden gezeichnet, Begriff A vor einem Monat, alle anderen in der letzten Woche
- **WHEN** 1 Begriff dieses Pakets angefordert wird
- **THEN** ist es Begriff A

### Requirement: Gezeichnete Begriffe vermerken
Das System SHALL auf Meldung des Rundentyps vermerken, dass ein Zeichenbegriff gezeichnet wurde, mit Zeitpunkt und der Zahl, wie oft er insgesamt gezeichnet wurde. Der Vermerk SHALL die Reihenfolge der Auswahl bestimmen und Neustarts überdauern. Die Meldung einer unbekannten Kennung SHALL nichts verändern.

#### Scenario: Gezeichneter Begriff rückt nach hinten
- **GIVEN** im Paket „Tiere“ wurde noch kein Begriff gezeichnet
- **WHEN** Begriff B als gezeichnet gemeldet wird und danach alle Begriffe des Pakets angefordert werden
- **THEN** steht Begriff B an letzter Stelle

#### Scenario: Vermerk übersteht Neustart
- **GIVEN** Begriff B wurde zweimal als gezeichnet gemeldet
- **WHEN** der Server neu startet
- **THEN** ist für Begriff B weiterhin vermerkt, dass er zweimal gezeichnet wurde, zuletzt zum Zeitpunkt der zweiten Meldung

#### Scenario: Unbekannter Begriff gemeldet
- **GIVEN** der Katalog enthält keinen Zeichenbegriff mit der Kennung „draw-xx-9999“
- **WHEN** „draw-xx-9999“ als gezeichnet gemeldet wird
- **THEN** bleibt der Katalog unverändert
