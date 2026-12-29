## MODIFIED Requirements

### Requirement: Verfügbare Looks

Das System SHALL drei Looks anbieten: „Pixel“, „Trickfilm“ und „3D-Show“. Pixel SHALL der Standard-Look sein. Ein neu erstellter Raum SHALL den Look Pixel haben. Ein gespeicherter Raum, für den kein Look oder ein nicht mehr angebotener Look wie „Primetime“ oder „Comic-Pop“ hinterlegt ist, SHALL als Pixel gelten.

- Pixel: Retro-Arcade, wie in `keep-only-pixel-look` beschrieben.
- Trickfilm: der Look eines 3D-Animationsfilms, wie in `add-animated-film-look` beschrieben.
- 3D-Show: auf großen Bildschirmen das Studio in 3D, wie in `show-3d` beschrieben; alles andere und alle Handys sehen aus wie Trickfilm.

#### Scenario: Neuer Raum startet mit Pixel

- **GIVEN** es gibt bereits einen Raum mit dem Look 3D-Show
- **WHEN** ein neuer Raum erstellt wird
- **THEN** hat der Raum den Look Pixel

#### Scenario: Auswahl zeigt alle Looks

- **GIVEN** der Raum-Admin öffnet das Raum-Menü
- **WHEN** er den Abschnitt „Raum“ ansieht
- **THEN** kann er zwischen Pixel, Trickfilm und 3D-Show wählen
- **AND** der aktuelle Look des Raums ist als gewählt markiert

#### Scenario: Gespeicherter Raum in einem früheren Look

- **GIVEN** ein Raum wurde mit dem Look Primetime oder Comic-Pop gespeichert
- **WHEN** der Server den Raum nach einem Neustart wieder lädt
- **THEN** hat der Raum den Look Pixel
