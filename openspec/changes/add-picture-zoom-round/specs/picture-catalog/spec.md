# Spec Delta

## Purpose

Der Bildkatalog ist der Bestand an Bildern, aus dem der Bildzoom seine Bilder bezieht. Er legt Pakete, Startbestand, gültige Einträge mit erlaubten Lizenzen und die Reihenfolge der Auswahl fest, damit nur Bilder gezeigt werden, die gezeigt werden dürfen, und sich Bilder über Abende hinweg möglichst wenig wiederholen.

Begriffe in dieser Spec: Ein **Eintrag** ist ein Bild des Katalogs mit Kennung, Paket, Lösung, richtigen Antworten, zu allgemeinen Antworten, Verwechslungen, Schwierigkeit, Bilddatei auf Wikimedia Commons, Urheber, Lizenz, Verweis auf den Lizenztext und Bildmitte. **Auswählbar** ist ein Eintrag, der gültig und eingeschaltet ist.

## ADDED Requirements

### Requirement: Pakete
Jeder Eintrag SHALL zu genau einem Paket gehören. Das System SHALL die Pakete in fester Reihenfolge nennen, jedes mit Kennung, Anzeigenamen und der Zahl seiner auswählbaren Einträge. Ein Paket ohne auswählbaren Eintrag SHALL nicht genannt werden.

#### Scenario: Pakete des Startbestands
- **GIVEN** der Startbestand wurde übernommen und nichts daran geändert
- **WHEN** die Pakete abgefragt werden
- **THEN** werden in dieser Reihenfolge „Alltagsgegenstände“, „Tiere“, „Sehenswürdigkeiten“, „Logos & Zeichen“ und „Berühmte Persönlichkeiten“ genannt, jedes mit der Zahl seiner Einträge

#### Scenario: Paket ohne auswählbaren Eintrag
- **GIVEN** alle Einträge des Pakets „Logos & Zeichen“ sind abgeschaltet
- **WHEN** die Pakete abgefragt werden
- **THEN** werden die übrigen 4 Pakete genannt
- **BUT** „Logos & Zeichen“ nicht

### Requirement: Startbestand aus geprüften Inhaltspaketen
Das System SHALL beim ersten Start mit leerer Datenbank den Startbestand übernehmen: aus den geprüften Inhaltspaketen dieser Änderung alle Einträge, die die Prüfung bestanden haben und eine Bilddatei mit erlaubter Lizenz haben. Alle übernommenen Einträge SHALL eingeschaltet sein. Spätere Starts SHALL den Katalog weder zurücksetzen noch Änderungen daran überschreiben.

#### Scenario: Erster Start
- **GIVEN** die Datenbank ist leer
- **WHEN** der Server zum ersten Mal startet
- **THEN** enthält der Bildkatalog alle geprüften Einträge der 5 Pakete mit Bilddatei, eingeschaltet
- **AND** jeder Eintrag nennt Bilddatei, Lizenz und, wo Commons einen nennt, den Urheber

#### Scenario: Ungeprüfter Eintrag
- **GIVEN** ein Eintrag eines Inhaltspakets hat bei der Durchsicht keine Bilddatei mit erlaubter Lizenz bekommen
- **WHEN** der Startbestand übernommen wird
- **THEN** ist dieser Eintrag nicht im Bildkatalog

#### Scenario: Neustart nach einer Änderung
- **GIVEN** der Startbestand wurde übernommen, und ein Eintrag wurde danach abgeschaltet
- **WHEN** der Server neu startet
- **THEN** enthält der Bildkatalog dieselben Einträge
- **AND** der abgeschaltete Eintrag ist weiterhin abgeschaltet

### Requirement: Gültiger Eintrag
Das System SHALL einen Eintrag nur als gültig ansehen, wenn Kennung und Lösung nicht leer sind, die richtigen Antworten die Lösung enthalten, keine richtige Antwort zugleich zu allgemein oder Verwechslung ist, keine Antwort über 60 Zeichen hat, die Schwierigkeit „leicht“, „mittel“ oder „schwer“ ist, Paket und Bilddatei genannt sind, eine Bildmitte in beiden Richtungen zwischen 0 und 1 liegt und die Lizenz erlaubt ist. Ungültige Einträge SHALL nie ausgewählt werden, aber im Katalog bleiben.

#### Scenario: Startbestand ist gültig
- **GIVEN** der Startbestand wurde übernommen
- **WHEN** alle Einträge gegen die Regeln geprüft werden
- **THEN** sind alle gültig

#### Scenario: Verstöße
- **GIVEN** jeweils ein Eintrag ohne Bilddatei, mit der zu allgemeinen Antwort gleich der Lösung, mit einer Antwort aus 61 Zeichen, mit der Bildmitte 1,5 oder mit der Schwierigkeit „extrem“
- **WHEN** jeder davon gegen die Regeln geprüft wird
- **THEN** ist jeder davon ungültig

#### Scenario: Ungültiger Eintrag wird übergangen
- **GIVEN** der Katalog enthält neben gültigen Einträgen einen Eintrag unter „CC BY-NC 4.0“
- **WHEN** Einträge aus dem ganzen Katalog ausgewählt werden
- **THEN** ist der ungültige Eintrag nie unter den ausgewählten
- **BUT** er ist weiterhin im Katalog vorhanden

### Requirement: Erlaubte Lizenzen
Das System SHALL als erlaubte Lizenz eines Eintrags nur gemeinfrei, CC0 sowie CC BY und CC BY-SA in jeder Version ansehen; eine CC-Lizenz SHALL zusätzlich einen Verweis auf ihren Text haben. Alle anderen Lizenzen, insbesondere mit den Bausteinen NC (nicht kommerziell) oder ND (keine Bearbeitung), und eine fehlende Lizenz SHALL den Eintrag ungültig machen.

#### Scenario: Erlaubte Lizenzen
- **GIVEN** jeweils ein sonst gültiger Eintrag unter „gemeinfrei“, „CC0“, „CC BY 2.0“ und „CC BY-SA 4.0“, jeder mit Verweis auf den Lizenztext
- **WHEN** jeder davon gegen die Regeln geprüft wird
- **THEN** ist jeder davon gültig

#### Scenario: Nicht erlaubte Lizenzen
- **GIVEN** jeweils ein sonst gültiger Eintrag ohne Lizenz, unter „CC BY-NC 4.0“, unter „CC BY-ND 3.0“, unter „GFDL“ oder unter „CC BY 4.0“ ohne Verweis auf den Lizenztext
- **WHEN** jeder davon gegen die Regeln geprüft wird
- **THEN** ist jeder davon ungültig

### Requirement: Einträge ein- und ausschalten
Das System SHALL zu jedem Eintrag festhalten, ob er eingeschaltet ist. Ein abgeschalteter Eintrag SHALL nie ausgewählt werden, aber im Katalog bleiben; wieder eingeschaltet SHALL er wieder ausgewählt werden können. Einen Weg zum Schalten in der App bietet diese Änderung nicht.

#### Scenario: Abgeschalteter Eintrag
- **GIVEN** im Paket „Tiere“ ist ein Eintrag abgeschaltet
- **WHEN** alle auswählbaren Einträge dieses Pakets ausgewählt werden
- **THEN** ist der abgeschaltete nicht darunter

#### Scenario: Wieder eingeschaltet
- **GIVEN** ein abgeschalteter Eintrag wird wieder eingeschaltet
- **WHEN** alle auswählbaren Einträge seines Pakets ausgewählt werden
- **THEN** ist er wieder darunter

### Requirement: Einträge auswählen
Das System SHALL auf Anfrage eine gewünschte Anzahl auswählbarer Einträge liefern, aus einem Paket oder allen Paketen und ohne ausdrücklich ausgeschlossene Einträge, vollständig mit Antworten, Bilddatei, Urheber, Lizenz und Bildmitte. Reicht das gewünschte Paket nicht, SHALL es aus den übrigen Paketen auffüllen. Gibt es weniger auswählbare Einträge als gewünscht, SHALL es alle liefern, keinen doppelt.

#### Scenario: Auffüllen aus anderen Paketen
- **GIVEN** das Paket „Tiere“ hat nur noch 2 auswählbare Einträge
- **WHEN** 5 Einträge aus „Tiere“ angefordert werden
- **THEN** werden diese 2 und 3 Einträge aus anderen Paketen geliefert

#### Scenario: Ausgeschlossene Einträge
- **GIVEN** ein Eintrag aus „Tiere“ wird ausdrücklich ausgeschlossen
- **WHEN** alle auswählbaren Einträge aus „Tiere“ angefordert werden
- **THEN** ist der ausgeschlossene nicht darunter

#### Scenario: Zu wenige Einträge
- **GIVEN** der ganze Katalog hat 3 auswählbare Einträge
- **WHEN** 5 Einträge angefordert werden
- **THEN** werden genau diese 3 geliefert, keiner doppelt

### Requirement: Reihenfolge der Auswahl
Das System SHALL bei der Auswahl zuerst Einträge liefern, die noch nie gezeigt wurden, in zufälliger Reihenfolge, und danach die, deren letzte Anzeige am längsten zurückliegt. Das gilt je Paket und beim Auffüllen aus den übrigen Paketen.

#### Scenario: Nie gezeigt zuerst
- **GIVEN** im Paket „Tiere“ sind 10 Einträge noch nie gezeigt worden, die übrigen schon
- **WHEN** 5 Einträge aus „Tiere“ angefordert werden
- **THEN** sind alle 5 unter den 10 nie gezeigten

#### Scenario: Am längsten nicht gezeigt
- **GIVEN** alle Einträge eines Pakets wurden schon gezeigt, einer davon vor einem Jahr, alle anderen in dieser Woche
- **WHEN** 1 Eintrag aus diesem Paket angefordert wird
- **THEN** wird der vor einem Jahr gezeigte geliefert

### Requirement: Gezeigte Einträge vermerken
Das System SHALL zu jedem Eintrag festhalten, wann er zuletzt gezeigt wurde und wie oft. Der Vermerk SHALL einen Neustart des Servers überstehen.

#### Scenario: Vermerk nach einer Runde
- **GIVEN** ein Eintrag wurde noch nie gezeigt
- **WHEN** eine Runde Bildzoom ihn auswählt
- **THEN** ist er mit dem Zeitpunkt der Auswahl und einmal gezeigt vermerkt

#### Scenario: Vermerk über Neustart
- **GIVEN** ein Eintrag ist als gestern gezeigt vermerkt
- **WHEN** der Server neu startet
- **THEN** ist er weiterhin als gestern gezeigt vermerkt
