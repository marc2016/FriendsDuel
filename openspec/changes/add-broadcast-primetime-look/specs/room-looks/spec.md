## MODIFIED Requirements

### Requirement: Verfügbare Looks

Das System SHALL genau zwei Looks anbieten: „Primetime“ und „Comic-Pop“. Primetime SHALL der Standard-Look sein. Ein neu erstellter Raum SHALL den Look Primetime haben. Ein gespeicherter Raum, für den kein Look hinterlegt ist, SHALL als Primetime gelten.

- Primetime im Broadcast-Look: ein Fernsehstudio mit gewölbter LED-Wand, Lichtkegeln, einem Boden mit goldener Horizontlinie und rotem bzw. blauem Licht von den Teamseiten. Karten sind dunkles Glas mit abgeschrägten Ecken und goldener Lichtkante oben. Antwortfelder sind Chrom-Kacheln mit goldener Sechseck-Nummer, und aufgedeckte Antworten zeigen ihre Punkte in einem eigenen goldenen Feld. Das Podest eines Teams erscheint als massive Team-Tafel in Teamfarbe mit großer Punktzahl und Goldkante; die Figuren stehen darüber auf einem beleuchteten Sockel, und der Name eines Spielers, der gerade vorne steht, leuchtet in der Teamfarbe. Am Fernseher hat der Look eine Kopfleiste, eine gemeinsame Statusleiste für Strikes, Topf und Punkte dieser Runde und in der Lobby den Raum-Code im Fallblatt-Stil. Dazu kommt eine schmale Show-Schrift in Großbuchstaben.
- Comic-Pop: gelber Grund mit Rasterpunkten und Strahlenkranz, dicke schwarze Konturen mit versetztem Schatten, leicht schräge Sticker, runde, kräftige Comic-Schrift.
- Vorlage für Primetime sind die Entwürfe von Vorschlag C in Issue #18 (`docs/ui-vorschlaege/profi/`). Vorlage für Comic-Pop ist Entwurf E im Design-Canvas „FriendsDuel Premium-Look“.

#### Scenario: Neuer Raum startet mit Primetime

- **GIVEN** es gibt bereits andere Räume, auch solche mit dem Look Comic-Pop
- **WHEN** ein neuer Raum erstellt wird
- **THEN** hat der Raum den Look Primetime
- **AND** Fernseher und Handys im Raum zeigen Primetime

#### Scenario: Gespeicherter Raum ohne Look

- **GIVEN** ein Raum wurde gespeichert, bevor es Looks gab
- **WHEN** der Server den Raum nach einem Neustart wieder lädt
- **THEN** hat der Raum den Look Primetime

#### Scenario: Auswahl zeigt beide Looks

- **GIVEN** der Raum-Admin öffnet das Raum-Menü
- **WHEN** er den Abschnitt „Raum“ ansieht
- **THEN** kann er zwischen Primetime und Comic-Pop wählen
- **AND** der aktuelle Look des Raums ist als gewählt markiert

## ADDED Requirements

### Requirement: Brett und Tafeln im Broadcast-Look

Das System SHALL in Primetime verdeckte Antworten des Umfragebretts nur mit ihrer Nummer zeigen und aufgedeckte mit Nummer, Text und abgesetzten Punkten. Es SHALL den Punktestand jedes Teams auf einer Team-Tafel in seiner Teamfarbe zeigen und am Fernseher Strikes, Topf und die Punkte dieser Runde einer Umfragebrett-Runde in einer gemeinsamen Statusleiste. Comic-Pop SHALL dabei unverändert aussehen.

#### Scenario: Verdeckte Antwort

- **GIVEN** ein Raum hat den Look Primetime
- **AND** eine Runde Umfragebrett läuft
- **WHEN** eine Antwort noch nicht aufgedeckt ist
- **THEN** zeigt ihr Feld auf Fernseher und Handy nur ihre Nummer
- **BUT** weder Text noch Punkte der Antwort

#### Scenario: Aufgedeckte Antwort

- **GIVEN** ein Raum hat den Look Primetime
- **WHEN** eine Antwort aufgedeckt wird
- **THEN** zeigt ihr Feld Nummer, Text und Punkte
- **AND** die Punkte stehen in einem eigenen, vom Text abgesetzten Feld

#### Scenario: Team-Tafeln am Fernseher

- **GIVEN** ein Raum hat den Look Primetime
- **WHEN** der Fernseher eine Runde, die Pause oder das Ergebnis zeigt
- **THEN** steht unter den Figuren jedes Teams eine Tafel in der Teamfarbe mit Teamname und Punktestand

#### Scenario: Statusleiste am Fernseher

- **GIVEN** ein Raum hat den Look Primetime
- **AND** eine Runde Umfragebrett läuft
- **WHEN** jemand auf den Fernseher schaut
- **THEN** stehen Strikes, Topf und die Punkte dieser Runde nebeneinander in einer Leiste unter dem Brett

#### Scenario: Wer vorne steht, leuchtet

- **GIVEN** ein Raum hat den Look Primetime
- **AND** Anna aus Team Rot steht beim Umfragebrett vorne
- **WHEN** jemand auf den Fernseher schaut
- **THEN** leuchtet Annas Name in der Farbe von Team Rot
- **BUT** die Namen ihrer Mitspieler nicht

#### Scenario: Comic-Pop bleibt

- **GIVEN** ein Raum hat den Look Comic-Pop
- **WHEN** Fernseher und Handys Lobby, Runde, Pause und Ergebnis zeigen
- **THEN** sehen sie aus wie vor dieser Änderung

### Requirement: Handy in der Runde im Broadcast-Look

Im Look Primetime trägt auf dem Handy während einer Runde das Brett und der Buzzer die Seite. Der Punktestand beider Teams steht oben als eine gemeinsame Leiste, das Umfragebrett zeigt seine Felder in zwei Spalten (links die erste Hälfte, rechts die zweite), der Buzzer steht groß darunter und das eigene Team ganz unten. Im Look Comic-Pop bleibt der Aufbau wie bisher.

#### Scenario: Buzzer groß und im Blick

GIVEN ein Raum im Look Primetime mit einem Umfragebrett mit sechs Antworten
AND ein Handy mit 390 × 844 Pixeln
WHEN die Runde läuft und Buzzern erlaubt ist
THEN steht das Brett in zwei Spalten, Feld 4 neben Feld 1
AND der Buzzer ist mindestens 200 Pixel breit und ganz zu sehen
AND er steht unter dem Brett und über dem eigenen Team

#### Scenario: Comic-Pop bleibt beim alten Aufbau

GIVEN ein Raum im Look Comic-Pop mit einem Umfragebrett
WHEN die Runde auf dem Handy läuft
THEN stehen die Felder des Bretts untereinander
AND der Buzzer hat seine bisherige Größe von 160 Pixeln
