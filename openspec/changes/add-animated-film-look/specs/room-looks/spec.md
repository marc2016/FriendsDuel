## MODIFIED Requirements

### Requirement: Verfügbare Looks

Das System SHALL zwei Looks anbieten: „Pixel“ und „Trickfilm“. Pixel SHALL der Standard-Look sein. Ein neu erstellter Raum SHALL den Look Pixel haben. Ein gespeicherter Raum, für den kein Look oder ein nicht mehr angebotener Look wie „Primetime“ oder „Comic-Pop“ hinterlegt ist, SHALL als Pixel gelten.

- Pixel: Retro-Arcade, wie in `keep-only-pixel-look` beschrieben.
- Trickfilm: der Look eines 3D-Animationsfilms. Bühne ist ein sonniges Tal zur goldenen Stunde mit tiefblauem Himmel, warmem Horizont, tief stehender Sonne, runden Wolken und sanften Hügeln. Flächen sind prall und glänzend, mit großen Rundungen, hellem Rand oben und weichem Schatten unten; Knöpfe sind rund. Farben sind warm und satt, Schriften rund (Nunito für Text, Fredoka für Titel und Zahlen).

#### Scenario: Neuer Raum startet mit Pixel

- **GIVEN** es gibt bereits einen Raum mit dem Look Trickfilm
- **WHEN** ein neuer Raum erstellt wird
- **THEN** hat der Raum den Look Pixel

#### Scenario: Auswahl zeigt beide Looks

- **GIVEN** der Raum-Admin öffnet das Raum-Menü
- **WHEN** er den Abschnitt „Raum“ ansieht
- **THEN** kann er zwischen Pixel und Trickfilm wählen
- **AND** der aktuelle Look des Raums ist als gewählt markiert

#### Scenario: Gespeicherter Raum in einem früheren Look

- **GIVEN** ein Raum wurde mit dem Look Primetime oder Comic-Pop gespeichert
- **WHEN** der Server den Raum nach einem Neustart wieder lädt
- **THEN** hat der Raum den Look Pixel

## ADDED Requirements

### Requirement: Raum-Admin wählt den Look

Das System SHALL nur dem Raum-Admin erlauben, den Look eines Raums zu ändern, und zwar im Raum-Menü im Abschnitt „Raum“, in jeder Phase des Raums. Das System SHALL den gewählten Look mit dem Raum speichern. Versucht jemand ohne die Rolle Raum-Admin den Look zu ändern, oder wird ein unbekannter Look verlangt, SHALL das System die Änderung ablehnen und den bisherigen Look behalten.

#### Scenario: Raum-Admin wechselt den Look

- **GIVEN** ein Raum hat den Look Pixel
- **WHEN** der Raum-Admin im Abschnitt „Raum“ Trickfilm wählt
- **THEN** hat der Raum den Look Trickfilm

#### Scenario: Wechsel mitten in einer Runde

- **GIVEN** in einem Raum läuft gerade eine Runde
- **WHEN** der Raum-Admin den Look wechselt
- **THEN** hat der Raum den neuen Look
- **AND** Punktestand, Zeit und Spielzug bleiben unverändert

#### Scenario: Look übersteht einen Neustart

- **GIVEN** ein Raum hat den Look Trickfilm
- **WHEN** der Server neu startet und den Raum wieder lädt
- **THEN** hat der Raum weiterhin den Look Trickfilm

#### Scenario: Spieler ohne Admin-Rolle

- **GIVEN** ein Raum hat den Look Pixel
- **WHEN** ein Spieler ohne die Rolle Raum-Admin versucht, den Look zu ändern
- **THEN** wird die Änderung mit „Das darf nur der Raum-Admin.“ abgelehnt
- **AND** der Raum behält den Look Pixel

#### Scenario: Unbekannter Look

- **GIVEN** ein Raum hat den Look Pixel
- **WHEN** der Raum-Admin einen Look verlangt, den es nicht gibt, etwa Comic-Pop
- **THEN** wird die Nachricht als unverständlich abgelehnt
- **AND** der Raum behält den Look Pixel

### Requirement: Alle Geräte im Raum folgen sofort

Wenn sich der Look eines Raums ändert, SHALL das System den neuen Look sofort auf allen Geräten des Raums zeigen, ohne dass ein Gerät neu geladen werden muss. Ein Gerät, das beitritt, sich neu verbindet oder als Zuschauer öffnet, SHALL von Anfang an den aktuellen Look zeigen; die Beitrittsseite zeigt ihn schon beim Öffnen.

#### Scenario: Fernseher und Handys wechseln mit

- **GIVEN** ein Fernseher und zwei Handys sind mit einem Raum in Pixel verbunden
- **WHEN** der Raum-Admin Trickfilm wählt
- **THEN** zeigen der Fernseher und beide Handys Trickfilm
- **AND** keines der Geräte wurde neu geladen

#### Scenario: Später Beitritt

- **GIVEN** ein Raum hat den Look Trickfilm
- **WHEN** jemand den Beitrittslink öffnet und beitritt
- **THEN** zeigen Beitrittsseite und Lobby auf seinem Handy Trickfilm

#### Scenario: Neu verbinden

- **GIVEN** ein Handy verlor in Pixel die Verbindung
- **AND** der Raum-Admin hat inzwischen Trickfilm gewählt
- **WHEN** das Handy sich wieder verbindet
- **THEN** zeigt das Handy Trickfilm

### Requirement: Grenzen gelten in jedem Look

Jeder Look SHALL die Grenzen aus `keep-only-pixel-look` einhalten: Kontrast 4,5 zu 1 für jeden Text, kein waagerechtes Scrollen bei 360 × 640, keine Bewegung bei abgeschalteten Animationen, keine Überdeckung auf dem Fernseher. Ein Look SHALL nur das Aussehen bestimmen, nicht Show-Momente, Töne, Abläufe, Punkte oder Zeiten.

#### Scenario: Trickfilm hält die Grenzen

- **GIVEN** ein Raum hat den Look Trickfilm
- **WHEN** Lobby, Raum-Menü, eine Runde Umfragebrett, eine Runde Filmplakate, Pause und Ergebnis auf Fernseher und Handy angezeigt werden
- **THEN** hat jeder Text mindestens 4,5 zu 1 Kontrast, kein Handy scrollt waagerecht, und auf dem Fernseher überdeckt sich nichts
- **BUT** Himmel, Sonne, Wolken, Hügel und Lichter ohne Text werden nicht gemessen
