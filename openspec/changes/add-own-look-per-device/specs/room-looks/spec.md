## ADDED Requirements

### Requirement: Eigener Look je Gerät

Jeder Spieler SHALL auf der Startseite und im Dialog „Konto“ einen Look nur für sein Gerät wählen können: „Wie im Raum“ oder einen der angebotenen Looks. „Wie im Raum“ SHALL der Standard sein. Ein eigener Look SHALL auf diesem Gerät dem Look des Raums vorgehen und auf allen Seiten des Spielers gelten. Das Gerät SHALL sich die Wahl merken. Die Zuschaueransicht SHALL immer den Look des Raums zeigen, der Admin-Bereich immer Pixel.

#### Scenario: Wahl auf der Startseite

- **GIVEN** ein Gerät hat keinen eigenen Look
- **WHEN** der Spieler auf der Startseite Trickfilm wählt
- **THEN** zeigt die Startseite sofort Trickfilm
- **AND** auch nach dem Neuladen

#### Scenario: Nur das eigene Gerät

- **GIVEN** Anna, Ben und ein Fernseher sind in einem Raum im Look Pixel
- **WHEN** Ben im Dialog „Konto“ Trickfilm wählt
- **THEN** zeigt Bens Gerät Trickfilm
- **BUT** Annas Gerät und der Fernseher zeigen weiter Pixel

#### Scenario: Raum-Admin wechselt den Look des Raums

- **GIVEN** Ben hat Pixel als eigenen Look gewählt, Anna keinen
- **WHEN** der Raum-Admin für den Raum Trickfilm wählt
- **THEN** zeigen Annas Gerät und der Fernseher Trickfilm
- **BUT** Bens Gerät zeigt weiter Pixel

#### Scenario: Raum-Admin mit eigenem Look

- **GIVEN** der Raum-Admin hat einen eigenen Look gewählt
- **WHEN** er im Raum-Menü die Look-Wahl des Raums ansieht
- **THEN** steht dort, dass sein Gerät weiter den eigenen Look zeigt

#### Scenario: Wieder dem Raum folgen

- **GIVEN** Ben hat Pixel als eigenen Look gewählt, und der Raum hat den Look Trickfilm
- **WHEN** Ben „Wie im Raum“ wählt
- **THEN** zeigt sein Gerät Trickfilm

#### Scenario: Gemerkter Look wird nicht mehr angeboten

- **GIVEN** ein Gerät hat sich einen Look gemerkt, den es nicht mehr gibt
- **WHEN** die Seite geladen wird
- **THEN** gilt „Wie im Raum“

#### Scenario: Gerät ohne Speicher

- **GIVEN** der Browser erlaubt der Seite keinen Speicher
- **WHEN** ein Spieler einen eigenen Look wählt
- **THEN** gilt er bis zum Neuladen

#### Scenario: Fernseher am selben Gerät

- **GIVEN** ein Gerät hat Pixel als eigenen Look, und ein Raum hat den Look Trickfilm
- **WHEN** jemand auf diesem Gerät die Zuschaueransicht des Raums öffnet
- **THEN** zeigt sie Trickfilm

## MODIFIED Requirements

### Requirement: Alle Geräte im Raum folgen sofort

Wenn sich der Look eines Raums ändert, SHALL das System den neuen Look sofort auf allen Geräten des Raums ohne eigenen Look und in jeder Zuschaueransicht zeigen, ohne dass ein Gerät neu geladen werden muss. Ein Gerät ohne eigenen Look, das beitritt oder sich neu verbindet, und jede Zuschaueransicht SHALL von Anfang an den aktuellen Look des Raums zeigen; die Beitrittsseite zeigt ihn schon beim Öffnen.

#### Scenario: Fernseher und Handys wechseln mit

- **GIVEN** ein Fernseher und zwei Handys ohne eigenen Look sind mit einem Raum in Pixel verbunden
- **WHEN** der Raum-Admin Trickfilm wählt
- **THEN** zeigen der Fernseher und beide Handys Trickfilm
- **AND** keines der Geräte wurde neu geladen

#### Scenario: Später Beitritt

- **GIVEN** ein Raum hat den Look Trickfilm
- **WHEN** jemand ohne eigenen Look den Beitrittslink öffnet und beitritt
- **THEN** zeigen Beitrittsseite und Lobby auf seinem Handy Trickfilm

#### Scenario: Neu verbinden

- **GIVEN** ein Handy ohne eigenen Look verlor in Pixel die Verbindung
- **AND** der Raum-Admin hat inzwischen Trickfilm gewählt
- **WHEN** das Handy sich wieder verbindet
- **THEN** zeigt das Handy Trickfilm

### Requirement: Look ohne Raum

Startseite, Spielebibliothek, Profil und Bestenliste SHALL den eigenen Look des Geräts zeigen, ohne eigenen Look Pixel. Der Bereich des Hauptadmins SHALL immer Pixel zeigen. Die Beitrittsseite eines Raums SHALL den eigenen Look des Geräts zeigen, ohne eigenen Look schon beim Öffnen den des Raums. Gibt es den Raum nicht, SHALL sie ohne eigenen Look Pixel zeigen, mit eigenem Look diesen. Die Grenzen für Kontrast, Breite und Bewegung SHALL auch auf diesen Seiten in jedem Look gelten.

#### Scenario: Startseite ohne eigenen Look

- **GIVEN** ein Gerät hat keinen eigenen Look, und es gibt einen Raum mit dem Look Trickfilm
- **WHEN** jemand die Startseite öffnet
- **THEN** zeigt sie Pixel

#### Scenario: Seiten ohne Raum mit eigenem Look

- **GIVEN** ein Gerät hat Trickfilm als eigenen Look
- **WHEN** der Spieler Startseite, Spielebibliothek, Profil oder Bestenliste öffnet
- **THEN** zeigt die Seite Trickfilm

#### Scenario: Hauptadmin-Bereich

- **GIVEN** ein Gerät hat Trickfilm als eigenen Look
- **WHEN** der Hauptadmin seinen Bereich öffnet
- **THEN** zeigt der Bereich Pixel

#### Scenario: Beitrittslink zu einem unbekannten Raum

- **GIVEN** ein Gerät hat keinen eigenen Look, und es gibt keinen Raum mit dem Code im Beitrittslink
- **WHEN** jemand diesen Beitrittslink öffnet
- **THEN** zeigt die Beitrittsseite Pixel

#### Scenario: Raum verlassen

- **GIVEN** ein Spieler ohne eigenen Look ist in einem Raum mit dem Look Trickfilm
- **WHEN** er den Raum verlässt
- **THEN** zeigt die Startseite Pixel

#### Scenario: Beitrittsseite mit eigenem Look

- **GIVEN** ein Gerät hat Trickfilm als eigenen Look
- **WHEN** jemand den Beitrittslink eines Raums im Look Pixel oder eines unbekannten Raums öffnet
- **THEN** zeigt die Beitrittsseite Trickfilm

#### Scenario: Lesbar in Trickfilm

- **GIVEN** ein Gerät hat Trickfilm als eigenen Look
- **WHEN** es Startseite, Spielebibliothek, Profil oder Bestenliste bei 360 × 640 Pixeln zeigt
- **THEN** hat jeder Text mindestens 4,5 zu 1 Kontrast, und die Seite scrollt nicht waagerecht

### Requirement: Der Look gilt für alle Bildschirme des Raums

Das System SHALL auf Geräten ohne eigenen Look und in jeder Zuschaueransicht den Look eines Raums auf allen Bildschirmen zeigen, die zu diesem Raum gehören: Beitrittsseite, Lobby, Raum-Menü, die Spielansichten von Umfragebrett und Filmplakaten, Ergebnis und Pause zwischen den Runden sowie die Fernseher-Bühne mit Podesten, Show-Momenten und Figuren. Figuren SHALL in jedem Look im Pixel-Stil mit ihren Teilen erscheinen; nur Konturfarbe, Licht und Schatten folgen dem Look.

#### Scenario: Alle Phasen im gewählten Look

- **GIVEN** ein Raum hat den Look Trickfilm
- **WHEN** der Raum nacheinander Lobby, eine Runde Umfragebrett, eine Runde Filmplakate, die Pause zwischen den Runden und das Ergebnis zeigt
- **THEN** erscheint jeder dieser Bildschirme auf dem Fernseher und auf Handys ohne eigenen Look in Trickfilm

#### Scenario: Figur behält ihre Teile

- **GIVEN** ein Spieler hat für seine Figur Teile und Farben gewählt
- **WHEN** der Raum-Admin den Look wechselt
- **THEN** zeigt die Figur dieselbe Form, dieselben Teile und dieselben Farben
- **BUT** Konturfarbe, Licht und Schatten der Figur entsprechen dem neuen Look

#### Scenario: Pixel-Figur in jedem Look

- **GIVEN** ein Raum hat den Look Pixel
- **WHEN** die Lobby die Figuren der Spieler zeigt
- **THEN** erscheinen die Figuren im Pixel-Stil mit gleich großen, scharfen Pixeln
- **AND** an keiner Figur gibt es eine runde Form
