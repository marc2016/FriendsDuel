# Spec Delta

## Purpose

Der Katalog der Bluff-Fragen ist der Bestand an echten, wenig bekannten Quizfragen mit kurzer richtiger Antwort, gleichwertigen Formen dieser Antwort, Ködern und Quelle, aus dem das Bluff-Quiz seine Fragen bezieht. Er legt Pakete, Startbestand, gültige Fragen und die Reihenfolge der Auswahl fest, damit sich Fragen über Abende hinweg möglichst wenig wiederholen.

Begriffe aus der Spec `bluff-round` gelten hier ebenso, insbesondere „Köder“ und „fast gleich“.

## ADDED Requirements

### Requirement: Pakete
Jede Bluff-Frage SHALL zu genau einem Paket gehören. Das System SHALL die Pakete in fester Reihenfolge nennen, jedes mit Kennung, Anzeigenamen und der Zahl seiner auswählbaren Fragen. Auswählbar ist eine Frage, die gültig und eingeschaltet ist. Ein Paket ohne auswählbare Frage SHALL nicht genannt werden.

#### Scenario: Pakete des Startbestands
- **GIVEN** der Startbestand wurde übernommen und nichts daran geändert
- **WHEN** die Pakete abgefragt werden
- **THEN** werden in dieser Reihenfolge „Wörter & Sprache“, „Tiere, Pflanzen & Körper“, „Geschichte & Kurioses“ und „Alltag, Marken & Kultur“ genannt, jedes mit der Zahl seiner Fragen

#### Scenario: Paket ohne auswählbare Frage
- **GIVEN** alle Fragen des Pakets „Geschichte & Kurioses“ sind abgeschaltet
- **WHEN** die Pakete abgefragt werden
- **THEN** werden die übrigen 3 Pakete genannt
- **BUT** „Geschichte & Kurioses“ nicht

### Requirement: Startbestand aus geprüften Inhaltspaketen
Das System SHALL beim ersten Start mit leerer Datenbank den Startbestand übernehmen: die geprüften Inhaltspakete dieser Änderung mit allen Fragen, die die Prüfung bestanden haben, jede mit Kennung, Paket, Fragetext, richtiger Antwort, gleichwertigen Formen, Ködern in fester Reihenfolge, Quelle und Schwierigkeit. Alle Fragen SHALL eingeschaltet sein. Spätere Starts SHALL den Katalog weder zurücksetzen noch Änderungen daran überschreiben. Ungeprüfte Pakete SHALL nicht in den Startbestand kommen.

#### Scenario: Erster Start
- **GIVEN** die Datenbank ist leer
- **WHEN** der Server zum ersten Mal startet
- **THEN** enthält der Katalog der Bluff-Fragen alle geprüften Fragen der 4 Pakete, eingeschaltet
- **AND** die Frage „bl-sp-0001“ gehört zum Paket „Wörter & Sprache“, hat die richtige Antwort „Saugglocke“ mit der Form „Pümpel“ und als ersten Köder „Bierkrug“

#### Scenario: Neustart nach einer Änderung
- **GIVEN** der Startbestand wurde übernommen, und eine Frage wurde danach abgeschaltet
- **WHEN** der Server neu startet
- **THEN** enthält der Katalog dieselben Fragen
- **AND** die abgeschaltete Frage ist weiterhin abgeschaltet

### Requirement: Gültige Bluff-Frage
Das System SHALL eine Bluff-Frage nur dann als gültig ansehen, wenn Kennung, Fragetext, richtige Antwort und Quelle nicht leer sind, die Schwierigkeit „leicht“, „mittel“ oder „schwer“ ist, das Paket existiert, sie höchstens 8 gleichwertige Formen und 4 bis 8 Köder hat, alle Formen und Köder nicht leer sind und die richtige Antwort, jede Form und jeder Köder höchstens 40 Zeichen haben.

#### Scenario: Startbestand ist gültig
- **GIVEN** der Startbestand wurde übernommen
- **WHEN** alle Bluff-Fragen gegen die Regeln geprüft werden
- **THEN** sind alle gültig

#### Scenario: Grenzen
- **GIVEN** eine Frage ohne Formen mit genau 4 Ködern und eine mit 8 Formen und 8 Ködern, alle Texte mit höchstens 40 Zeichen
- **WHEN** sie gegen die Regeln geprüft werden
- **THEN** sind beide gültig

#### Scenario: Verstöße
- **GIVEN** jeweils eine Bluff-Frage mit leerem Fragetext, ohne Quelle, mit 3 Ködern, mit 9 Ködern, mit 9 Formen, mit einer leeren Form, mit einer richtigen Antwort von 41 Zeichen oder mit der Schwierigkeit „extrem“
- **WHEN** jede davon gegen die Regeln geprüft wird
- **THEN** ist jede davon ungültig

### Requirement: Köder unterscheiden sich von der Lösung
Das System SHALL eine Bluff-Frage als ungültig ansehen, wenn ein Köder fast gleich der richtigen Antwort, einer ihrer Formen oder einem anderen Köder derselben Frage ist.

#### Scenario: Köder fast gleich der Lösung
- **GIVEN** eine Bluff-Frage mit der richtigen Antwort „Saugglocke“ und dem Köder „Saugglocken“
- **WHEN** sie gegen die Regeln geprüft wird
- **THEN** ist sie ungültig

#### Scenario: Doppelte Köder
- **GIVEN** eine Bluff-Frage mit den Ködern „Bierkrug“ und „bier-krug“
- **WHEN** sie gegen die Regeln geprüft wird
- **THEN** ist sie ungültig

### Requirement: Ungültige Bluff-Fragen werden übergangen
Das System SHALL eine ungültige Bluff-Frage nie auswählen. Sie SHALL im Katalog bleiben, und die übrigen Fragen SHALL davon unberührt bleiben.

#### Scenario: Ungültige Frage wird übergangen
- **GIVEN** der Katalog enthält neben gültigen Fragen eine Frage mit 3 Ködern
- **WHEN** Fragen aus dem ganzen Katalog ausgewählt werden
- **THEN** ist die ungültige Frage nie unter den ausgewählten
- **BUT** sie ist weiterhin im Katalog vorhanden

### Requirement: Bluff-Fragen ein- und ausschalten
Das System SHALL zu jeder Bluff-Frage festhalten, ob sie eingeschaltet ist. Eine abgeschaltete Frage SHALL nie ausgewählt werden, aber im Katalog bleiben; wieder eingeschaltet SHALL sie wieder ausgewählt werden können. Einen Weg zum Schalten in der App bietet diese Änderung nicht.

#### Scenario: Abgeschaltete Frage
- **GIVEN** im Paket „Wörter & Sprache“ ist eine Frage abgeschaltet
- **WHEN** alle auswählbaren Fragen dieses Pakets ausgewählt werden
- **THEN** ist die abgeschaltete nicht darunter

#### Scenario: Wieder eingeschaltet
- **GIVEN** eine abgeschaltete Frage wird wieder eingeschaltet
- **WHEN** alle auswählbaren Fragen ihres Pakets ausgewählt werden
- **THEN** ist sie wieder darunter

### Requirement: Bluff-Fragen auswählen
Das System SHALL auf Anfrage eine gewünschte Anzahl auswählbarer Bluff-Fragen liefern, aus einem Paket oder allen Paketen und ohne ausdrücklich ausgeschlossene Fragen, vollständig mit richtiger Antwort, Formen, Ködern und Quelle. Reicht das gewünschte Paket nicht, SHALL es aus den übrigen Paketen auffüllen. Gibt es weniger auswählbare Fragen als gewünscht, SHALL es alle liefern, keine doppelt.

#### Scenario: Auffüllen aus anderen Paketen
- **GIVEN** das Paket „Wörter & Sprache“ hat nur noch 2 auswählbare Fragen
- **WHEN** 5 Fragen aus „Wörter & Sprache“ angefordert werden
- **THEN** werden diese 2 und 3 Fragen aus anderen Paketen geliefert

#### Scenario: Ausgeschlossene Fragen
- **GIVEN** eine Frage aus „Wörter & Sprache“ wird ausdrücklich ausgeschlossen
- **WHEN** alle auswählbaren Fragen aus „Wörter & Sprache“ angefordert werden
- **THEN** ist die ausgeschlossene nicht darunter

#### Scenario: Mehr gewünscht als vorhanden
- **GIVEN** der Katalog hat 3 auswählbare Bluff-Fragen
- **WHEN** 5 Fragen angefordert werden
- **THEN** werden genau diese 3 geliefert, jede einmal

#### Scenario: Leerer Katalog
- **GIVEN** keine Bluff-Frage ist auswählbar
- **WHEN** Fragen angefordert werden
- **THEN** wird keine Frage geliefert

### Requirement: Reihenfolge der Auswahl
Das System SHALL zuerst Bluff-Fragen liefern, die noch nie gestellt wurden, in zufälliger Reihenfolge, danach die am längsten nicht mehr gestellten. Beim Auffüllen aus anderen Paketen SHALL dieselbe Reihenfolge gelten.

#### Scenario: Nie gestellte zuerst
- **GIVEN** im Paket „Wörter & Sprache“ wurden alle Fragen außer zweien schon gestellt
- **WHEN** 2 Fragen aus „Wörter & Sprache“ angefordert werden
- **THEN** sind es genau die 2 noch nie gestellten

#### Scenario: Am längsten nicht gestellt
- **GIVEN** alle Fragen eines Pakets wurden gestellt, Frage A vor einem Monat, alle anderen in der letzten Woche
- **WHEN** 1 Frage dieses Pakets angefordert wird
- **THEN** ist es Frage A

### Requirement: Gestellte Bluff-Fragen vermerken
Das System SHALL auf Meldung des Rundentyps vermerken, dass eine Bluff-Frage gestellt wurde, mit Zeitpunkt und der Zahl, wie oft sie insgesamt gestellt wurde. Der Vermerk SHALL die Reihenfolge der Auswahl bestimmen und Neustarts überdauern. Die Meldung einer unbekannten Kennung SHALL nichts verändern.

#### Scenario: Gestellte Frage rückt nach hinten
- **GIVEN** im Paket „Wörter & Sprache“ wurde noch keine Frage gestellt
- **WHEN** Frage B als gestellt gemeldet wird und danach alle Fragen des Pakets angefordert werden
- **THEN** steht Frage B an letzter Stelle

#### Scenario: Vermerk übersteht Neustart
- **GIVEN** Frage B wurde zweimal als gestellt gemeldet
- **WHEN** der Server neu startet
- **THEN** ist für Frage B weiterhin vermerkt, dass sie zweimal gestellt wurde, zuletzt zum Zeitpunkt der zweiten Meldung

#### Scenario: Unbekannte Frage gemeldet
- **GIVEN** der Katalog enthält keine Bluff-Frage mit der Kennung „bl-xx-9999“
- **WHEN** „bl-xx-9999“ als gestellt gemeldet wird
- **THEN** bleibt der Katalog unverändert
