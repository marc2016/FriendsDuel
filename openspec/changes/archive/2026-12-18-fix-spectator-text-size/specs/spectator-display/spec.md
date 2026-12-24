## MODIFIED Requirements

### Requirement: Für die Ferne lesbar
Das System SHALL die Zuschaueransicht für einen großen Bildschirm im Querformat auslegen, sodass Punktestand, Inhalt der Runde und verbleibende Zeit aus mehreren Metern Entfernung lesbar sind, ohne dass jemand scrollen muss. Ab 768 Pixeln Breite SHALL kein Text der Runde und ihres Fußes kleiner als 16 Pixel sein, und „Am Zug“ SHALL Spitznamen vollständig zeigen, in jedem Look.

#### Scenario: Fernseher im Wohnzimmer
- **GIVEN** die Zuschaueransicht läuft auf einem Bildschirm mit 1920 × 1080 Bildpunkten
- **WHEN** eine Runde läuft
- **THEN** passt das gesamte Spielgeschehen ohne Scrollen auf den Bildschirm

#### Scenario: Tablet quer auf dem Tisch
- **GIVEN** die Zuschaueransicht läuft auf einem Bildschirm mit 1024 × 768 Bildpunkten
- **WHEN** eine Runde Umfragebrett mit „Frage 1 von 3“ läuft
- **THEN** sind „Topf“, „Strikes“, „Punkte dieser Runde“ und „Frage 1 von 3“ mindestens 16 Pixel groß
- **AND** das gesamte Spielgeschehen passt ohne Scrollen auf den Bildschirm

#### Scenario: Laptop
- **GIVEN** die Zuschaueransicht läuft auf einem Bildschirm mit 1280 × 800 Bildpunkten
- **WHEN** eine Runde Umfragebrett oder Filmplakate läuft
- **THEN** ist kein Text der Runde und ihres Fußes kleiner als 16 Pixel
- **AND** das gesamte Spielgeschehen passt ohne Scrollen auf den Bildschirm

#### Scenario: Tablet hochkant
- **GIVEN** die Zuschaueransicht läuft auf einem Bildschirm mit 768 × 1024 Bildpunkten
- **WHEN** eine Runde Umfragebrett oder Filmplakate läuft
- **THEN** ist kein Text der Runde und ihres Fußes kleiner als 16 Pixel

#### Scenario: Am Zug ungekürzt
- **GIVEN** die Zuschaueransicht läuft auf einem Bildschirm mit 1024 × 768 Bildpunkten
- **WHEN** Anna am Zug ist
- **THEN** zeigt der Fuß „Am Zug: Anna“ vollständig
- **BUT** nicht „Am Zug: An…“

#### Scenario: Lange Spitznamen am Zug
- **GIVEN** die Zuschaueransicht läuft auf einem Bildschirm mit 1024 × 768 Bildpunkten
- **WHEN** zwei Spieler mit Spitznamen aus je 20 Zeichen gleichzeitig am Zug sind
- **THEN** zeigt der Fuß beide Spitznamen vollständig, wenn nötig auf mehreren Zeilen

#### Scenario: Jeder Look
- **GIVEN** ein Raum hat den Look Pixel, Primetime oder Comic-Pop
- **WHEN** die Zuschaueransicht auf 768 × 1024, 1024 × 768 oder 1280 × 800 Bildpunkten eine Runde zeigt
- **THEN** ist kein Text der Runde und ihres Fußes kleiner als 16 Pixel
- **AND** keine Beschriftung der Runde ist mit „…“ gekürzt

#### Scenario: Fernseher bleibt groß
- **GIVEN** die Zuschaueransicht läuft auf einem Bildschirm mit 1920 × 1080 Bildpunkten
- **WHEN** eine Runde Umfragebrett läuft
- **THEN** sind „Topf“, „Strikes“ und „Punkte dieser Runde“ mindestens so groß wie vor dieser Änderung
