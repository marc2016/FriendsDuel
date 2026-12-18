## MODIFIED Requirements

### Requirement: Verfügbare Looks

Das System SHALL genau einen Look anbieten: „Pixel“. Jeder Raum SHALL den Look Pixel haben. Ein gespeicherter Raum, für den kein Look oder ein nicht mehr angebotener Look wie „Primetime“ oder „Comic-Pop“ hinterlegt ist, SHALL als Pixel gelten.

- Pixel: Retro-Arcade. Eine Bühne aus groben Pixeln mit Sternenhimmel, gestreifter Retro-Sonne, Skyline und Gitterboden (links rot, rechts blau, Mitte gold) unter Scanlines. Nichts ist rund: Flächen sind Blöcke mit heller Kante oben links, dunkler unten rechts, schwarzer Kontur und hartem Schatten. Pixel-Schrift für Text, Arcade-Schrift für Zahlen, Raum-Code und Buzzer. Der Fernseher hat eine Kopfleiste mit Runde und Raum-Code, Team-Tafeln und den Raum-Code in Einzelzeichen.
- Vorlage sind die Entwürfe in Issue #34 (`docs/ui-vorschlaege/pixel/`).

#### Scenario: Neuer Raum startet mit Pixel

- **WHEN** ein neuer Raum erstellt wird
- **THEN** hat der Raum den Look Pixel
- **AND** Beitrittsseite, Fernseher und Handys im Raum zeigen Pixel

#### Scenario: Gespeicherter Raum ohne Look

- **GIVEN** ein Raum wurde gespeichert, bevor es Looks gab
- **WHEN** der Server den Raum nach einem Neustart wieder lädt
- **THEN** hat der Raum den Look Pixel

#### Scenario: Gespeicherter Raum in einem früheren Look

- **GIVEN** ein Raum wurde mit dem Look Primetime oder Comic-Pop gespeichert
- **WHEN** der Server den Raum nach einem Neustart wieder lädt
- **THEN** hat der Raum den Look Pixel

#### Scenario: Keine Auswahl im Raum-Menü

- **GIVEN** der Raum-Admin öffnet das Raum-Menü
- **WHEN** er den Abschnitt „Raum“ ansieht
- **THEN** gibt es dort keine Auswahl eines Looks

### Requirement: Grenzen gelten in jedem Look

Der Look SHALL die folgenden Grenzen einhalten; er SHALL nur das Aussehen bestimmen, nicht Show-Momente, Töne, Abläufe, Punkte oder Zeiten.

Messbare Kriterien, geprüft auf allen Bildschirmen aus „Der Look gilt für alle Bildschirme des Raums“ und „Look ohne Raum“:

- Jeder Text, auch große Zahlen, Ziffern und Überschriften, hat einen Kontrast von mindestens 4,5 zu 1 zu dem Hintergrund, auf dem er steht. Reiner Schmuck ohne Text, etwa Sterne, Sonne, Skyline, Gitterboden und Scanlines, ist davon ausgenommen.
- Bei einer Ansicht von 360 × 640 Pixeln scrollt keine Handy-Seite waagerecht.
- Hat das Gerät Animationen abgeschaltet, bewegt sich nichts: keine Show-Momente, keine Übergänge.
- Auf dem Fernseher überdecken sich Texte, Podeste und Bedienelemente nicht gegenseitig.

#### Scenario: Animationen abgeschaltet

- **GIVEN** ein Gerät hat Animationen abgeschaltet
- **WHEN** ein Show-Moment läuft
- **THEN** bewegt sich auf dem Gerät nichts
- **BUT** der neue Zustand ist sofort zu sehen

#### Scenario: Kontrast

- **WHEN** Lobby, Raum-Menü, eine Runde Umfragebrett, eine Runde Filmplakate, Pause und Ergebnis auf Fernseher und Handy angezeigt werden
- **THEN** hat jeder Text, auch große Zahlen, Ziffern und Überschriften, mindestens 4,5 zu 1 Kontrast zu seinem Hintergrund

#### Scenario: Kein waagerechtes Scrollen

- **GIVEN** ein Handy mit einer Ansicht von 360 × 640 Pixeln
- **WHEN** das Handy Beitrittsseite, Lobby, Raum-Menü, die Spielansichten von Umfragebrett und Filmplakaten, Pause und Ergebnis zeigt
- **THEN** lässt sich keine dieser Seiten waagerecht scrollen

#### Scenario: Keine Überdeckung auf dem Fernseher

- **WHEN** der Fernseher Lobby, die Runden Umfragebrett und Filmplakate mit ihren Show-Momenten, Pause und Ergebnis zeigt
- **THEN** überdecken sich Texte, Podeste, Figuren und Bedienelemente nicht gegenseitig

## REMOVED Requirements

### Requirement: Raum-Admin wählt den Look

**Reason**: Es gibt nur noch den Look Pixel (Issue #85); es gibt nichts zu wählen.

**Migration**: Keine. Die Nachricht `setRoomLook` lehnt der Server als unverständlich ab; gespeicherte Räume in Primetime oder Comic-Pop öffnen in Pixel.

### Requirement: Alle Geräte im Raum folgen sofort

**Reason**: Ohne Look-Wahl ändert sich der Look eines Raums nie; jedes Gerät zeigt von Anfang an Pixel.

**Migration**: Keine.
