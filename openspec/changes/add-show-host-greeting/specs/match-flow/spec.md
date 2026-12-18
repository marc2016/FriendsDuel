## ADDED Requirements

### Requirement: Der Moderator begrüßt die Gäste im Studio
Das System SHALL nach dem Intro des roten Teppichs und vor der ersten Runde eine Begrüßung zeigen: Nacheinander kommt jede Spielerin und jeder Spieler des Raums mit der eigenen Figur auf die Bühne, und der Moderator begrüßt die Person mit einem Satz, der ihren Spitznamen und ihr Team nennt. Dazu SHALL eine Bauchbinde mit Spitzname und Team erscheinen. Jede Begrüßung SHALL etwa 4 Sekunden dauern. Die Begrüßung SHALL auf allen Geräten des Raums gleichzeitig laufen; während sie läuft, SHALL die Zeit der ersten Runde stillstehen. Der Raum-Admin SHALL die Begrüßung mit „Fortsetzen“ überspringen können, wie das Intro.

#### Scenario: Begrüßung nach dem roten Teppich
- **GIVEN** ein Raum mit Anna und Ben in Team Rot und Carla in Team Blau
- **AND** der Abend wurde gestartet und das Intro des roten Teppichs ist zu Ende
- **WHEN** die Begrüßung beginnt
- **THEN** begrüßt der Moderator nacheinander Anna, Ben und Carla mit je einem Satz, der Spitzname und Team nennt
- **AND** zu jeder Person erscheint eine Bauchbinde mit Spitzname und Team
- **AND** die erste Runde zeigt noch keine ablaufende Zeit

#### Scenario: Weiter nach der Begrüßung
- **GIVEN** die Begrüßung läuft
- **WHEN** die letzte Person begrüßt ist
- **THEN** geht der Abend auf allen Geräten so weiter wie heute nach dem Intro
- **AND** die Zeit der ersten Runde beginnt erst, wenn diese Runde startet

#### Scenario: Admin überspringt die Begrüßung
- **GIVEN** die Begrüßung läuft bei der zweiten von drei Personen
- **WHEN** der Raum-Admin „Fortsetzen“ wählt
- **THEN** enden roter Teppich und Begrüßung auf allen Geräten und der Abend geht weiter wie nach dem Intro

#### Scenario: Nicht-Admin kann nicht überspringen
- **GIVEN** die Begrüßung läuft
- **WHEN** ein Spieler ohne die Rolle Raum-Admin die Begrüßung überspringen will
- **THEN** wird das abgelehnt und die Begrüßung läuft weiter

#### Scenario: Neu laden während der Begrüßung
- **GIVEN** die Begrüßung läuft bei der zweiten Person
- **WHEN** ein Handy die Seite neu lädt
- **THEN** zeigt es die Begrüßung an derselben Stelle wie der Fernseher

#### Scenario: Getrennte Spieler
- **GIVEN** ein Spieler des Raums ist beim Start der Begrüßung getrennt
- **WHEN** die Begrüßung läuft
- **THEN** wird er nicht begrüßt und die Begrüßung wartet nicht auf ihn

### Requirement: Begrüßungssätze wechseln
Das System SHALL die Sätze des Moderators aus einer Sammlung von mindestens zehn Begrüßungssätzen wählen. Innerhalb eines Abends SHALL kein Satz zweimal vorkommen, solange die Sammlung genug Sätze hat. Alle Sätze SHALL den Regeln für Spielinhalte entsprechen.

#### Scenario: Unterschiedliche Sätze
- **GIVEN** ein Raum mit vier Spielern
- **WHEN** die Begrüßung läuft
- **THEN** hört jede Person einen anderen Begrüßungssatz

#### Scenario: Mehr Spieler als Sätze
- **GIVEN** ein Raum mit mehr Spielern als Sätze in der Sammlung
- **WHEN** die Begrüßung läuft
- **THEN** wird jede Person begrüßt
- **AND** Sätze wiederholen sich erst, wenn alle einmal vorkamen

### Requirement: Winken während der eigenen Begrüßung
Das System SHALL der Person, die gerade begrüßt wird, auf ihrem Gerät „Du bist dran“ und einen Knopf „Winken“ zeigen. Drückt sie ihn, SHALL ihre Figur auf allen Bildschirmen kurz winken. Andere Personen SHALL in dieser Zeit sehen, wer gerade begrüßt wird, und keinen Knopf zum Winken haben.

#### Scenario: Eigene Figur winkt
- **GIVEN** der Moderator begrüßt gerade Anna
- **WHEN** Anna auf ihrem Handy „Winken“ drückt
- **THEN** winkt Annas Figur auf dem Fernseher und auf allen Handys

#### Scenario: Andere können nicht winken
- **GIVEN** der Moderator begrüßt gerade Anna
- **WHEN** Ben auf sein Handy schaut
- **THEN** sieht er, dass Anna begrüßt wird
- **BUT** er hat keinen Knopf „Winken“

#### Scenario: Winken außerhalb der eigenen Begrüßung
- **GIVEN** Annas Begrüßung ist vorbei
- **WHEN** Anna trotzdem eine Nachricht zum Winken schickt
- **THEN** lehnt der Server das ab
