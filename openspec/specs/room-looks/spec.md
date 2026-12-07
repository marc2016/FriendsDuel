# room-looks Specification

## Purpose

Ein Raum hat einen Look, der festlegt, wie alle Bildschirme des Raums aussehen: Farben, Schriften, Rahmen, Licht und Bühne. Der Raum-Admin wählt ihn, alle Geräte im Raum folgen ihm sofort. Bildschirme ohne Raum zeigen den Standard-Look. Jeder Look hält dieselben Grenzen für Lesbarkeit, Größe und Bewegung ein.

## Requirements

### Requirement: Verfügbare Looks
Das System SHALL genau zwei Looks anbieten: „Primetime“ und „Comic-Pop“. Primetime SHALL der Standard-Look sein. Ein neu erstellter Raum SHALL den Look Primetime haben. Ein gespeicherter Raum, für den kein Look hinterlegt ist, SHALL als Primetime gelten.

- Primetime: tiefblaue Bühne mit weichen Lichtkegeln und einem Boden mit Fluchtlinien, Rahmen und Zahlen in Goldmetall, Podeste mit Glasfront und leuchtenden Ziffern, schmale Show-Schrift.
- Comic-Pop: gelber Grund mit Rasterpunkten und Strahlenkranz, dicke schwarze Konturen mit versetztem Schatten, leicht schräge Sticker, runde, kräftige Comic-Schrift.
- Vorlage für beide Looks sind die Entwürfe A (Primetime) und E (Comic-Pop) im Design-Canvas „FriendsDuel Premium-Look“.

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

### Requirement: Raum-Admin wählt den Look
Das System SHALL nur dem Raum-Admin erlauben, den Look eines Raums zu ändern, und zwar im Raum-Menü im Abschnitt „Raum“. Die Wahl SHALL in jeder Phase des Raums möglich sein, auch mitten in einer Runde. Das System SHALL den gewählten Look mit dem Raum speichern, sodass er einen Neustart des Servers übersteht. Versucht jemand ohne die Rolle Raum-Admin den Look zu ändern, oder wird ein unbekannter Look verlangt, SHALL das System die Änderung ablehnen und den bisherigen Look behalten.

#### Scenario: Raum-Admin wechselt den Look
- **GIVEN** ein Raum hat den Look Primetime
- **WHEN** der Raum-Admin im Abschnitt „Raum“ Comic-Pop wählt
- **THEN** hat der Raum den Look Comic-Pop

#### Scenario: Wechsel mitten in einer Runde
- **GIVEN** in einem Raum läuft gerade eine Runde
- **WHEN** der Raum-Admin den Look wechselt
- **THEN** hat der Raum den neuen Look
- **AND** die Runde läuft ohne Unterbrechung weiter, Punktestand, Zeit und Spielzug bleiben unverändert

#### Scenario: Look übersteht einen Neustart
- **GIVEN** ein Raum hat den Look Comic-Pop
- **WHEN** der Server neu startet und den Raum wieder lädt
- **THEN** hat der Raum weiterhin den Look Comic-Pop

#### Scenario: Spieler ohne Admin-Rolle
- **GIVEN** ein Raum hat den Look Primetime
- **WHEN** ein Spieler ohne die Rolle Raum-Admin versucht, den Look zu ändern
- **THEN** wird die Änderung abgelehnt
- **AND** der Raum behält den Look Primetime
- **AND** kein Gerät im Raum wechselt den Look

#### Scenario: Unbekannter Look
- **GIVEN** ein Raum hat den Look Primetime
- **WHEN** der Raum-Admin einen Look verlangt, den es nicht gibt
- **THEN** wird die Änderung abgelehnt
- **AND** der Raum behält den Look Primetime

#### Scenario: Gleichen Look erneut wählen
- **GIVEN** ein Raum hat den Look Comic-Pop
- **WHEN** der Raum-Admin Comic-Pop erneut wählt
- **THEN** bleibt der Look Comic-Pop
- **AND** auf den Geräten im Raum ändert sich nichts sichtbar

### Requirement: Alle Geräte im Raum folgen sofort
Wenn sich der Look eines Raums ändert, SHALL das System den neuen Look sofort auf allen Geräten des Raums zeigen, also auf Fernsehern, Handys der Spieler und Zuschauer-Ansichten, ohne dass ein Gerät neu geladen werden muss. Ein Gerät, das einem Raum beitritt, sich neu verbindet oder als Zuschauer öffnet, SHALL von Anfang an den aktuellen Look des Raums zeigen. Ein Gerät SHALL den Look des Raums nicht selbst überschreiben können.

#### Scenario: Fernseher und Handys wechseln mit
- **GIVEN** ein Raum hat den Look Primetime
- **AND** ein Fernseher und drei Handys sind mit dem Raum verbunden
- **WHEN** der Raum-Admin Comic-Pop wählt
- **THEN** zeigen der Fernseher und alle drei Handys Comic-Pop
- **AND** keines der Geräte wurde neu geladen

#### Scenario: Wechsel während eines Show-Moments
- **GIVEN** auf dem Fernseher läuft gerade ein Show-Moment
- **WHEN** der Raum-Admin den Look wechselt
- **THEN** zeigt der Fernseher den neuen Look
- **AND** der Show-Moment wird nicht wiederholt und sein Ton nicht erneut abgespielt

#### Scenario: Später Beitritt
- **GIVEN** ein Raum hat den Look Comic-Pop
- **WHEN** ein neuer Spieler dem Raum beitritt
- **THEN** zeigt sein Handy sofort Comic-Pop

#### Scenario: Neu verbinden
- **GIVEN** ein Raum hatte den Look Primetime, als ein Handy die Verbindung verlor
- **AND** der Raum-Admin hat inzwischen Comic-Pop gewählt
- **WHEN** das Handy sich wieder verbindet
- **THEN** zeigt das Handy Comic-Pop

#### Scenario: Zuschauer
- **GIVEN** ein Raum hat den Look Comic-Pop
- **WHEN** jemand die Zuschauer-Ansicht des Raums öffnet
- **THEN** zeigt die Zuschauer-Ansicht Comic-Pop

#### Scenario: Kein eigener Look auf einem Gerät
- **GIVEN** ein Raum hat den Look Comic-Pop
- **WHEN** ein Spieler ohne die Rolle Raum-Admin sein Handy und sein Raum-Menü ansieht
- **THEN** findet er keine Möglichkeit, auf seinem Gerät einen anderen Look zu wählen
- **AND** sein Handy zeigt weiterhin Comic-Pop

### Requirement: Der Look gilt für alle Bildschirme des Raums
Das System SHALL den Look eines Raums auf allen Bildschirmen zeigen, die zu diesem Raum gehören: Beitrittsseite, Lobby, Raum-Menü, die Spielansichten von Umfragebrett und Filmplakaten, Ergebnis und Pause zwischen den Runden sowie die Fernseher-Bühne mit Podesten, Show-Momenten und Figuren. Figuren SHALL in beiden Looks ihre Form und die gewählten Teile behalten; nur Kontur, Licht und Schatten passen sich dem Look an.

#### Scenario: Alle Phasen im gewählten Look
- **GIVEN** ein Raum hat den Look Comic-Pop
- **WHEN** der Raum nacheinander Lobby, eine Runde Umfragebrett, eine Runde Filmplakate, die Pause zwischen den Runden und das Ergebnis zeigt
- **THEN** erscheint jeder dieser Bildschirme auf Fernseher und Handys in Comic-Pop

#### Scenario: Figur behält ihre Teile
- **GIVEN** ein Spieler hat für seine Figur Teile und Farben gewählt
- **WHEN** der Raum-Admin den Look wechselt
- **THEN** zeigt die Figur dieselbe Form, dieselben Teile und dieselben Farben
- **BUT** Kontur, Licht und Schatten der Figur entsprechen dem neuen Look

### Requirement: Look ohne Raum
Bildschirme, die zu keinem Raum gehören, SHALL immer den Look Primetime zeigen. Das sind die Startseite und der Bereich des Hauptadmins. Die Beitrittsseite eines Raums SHALL bereits beim Öffnen den Look dieses Raums zeigen; dass eine schon geöffnete Beitrittsseite einen späteren Wechsel live mitmacht, ist nicht gefordert. Nach dem Beitritt folgt das Gerät dem Look wie jedes Gerät im Raum. Gibt es den Raum zum Beitrittslink nicht, SHALL die Beitrittsseite Primetime zeigen.

#### Scenario: Startseite
- **GIVEN** es gibt einen Raum mit dem Look Comic-Pop
- **WHEN** jemand die Startseite öffnet
- **THEN** zeigt die Startseite Primetime

#### Scenario: Hauptadmin-Bereich
- **GIVEN** es gibt einen Raum mit dem Look Comic-Pop
- **WHEN** der Hauptadmin seinen Bereich öffnet
- **THEN** zeigt der Bereich Primetime

#### Scenario: Beitrittsseite im Look des Raums
- **GIVEN** ein Raum hat den Look Comic-Pop
- **WHEN** jemand den Beitrittslink dieses Raums öffnet
- **THEN** zeigt die Beitrittsseite Comic-Pop

#### Scenario: Beitrittslink zu einem unbekannten Raum
- **GIVEN** es gibt keinen Raum mit dem Code im Beitrittslink
- **WHEN** jemand diesen Beitrittslink öffnet
- **THEN** zeigt die Beitrittsseite Primetime

#### Scenario: Raum verlassen
- **GIVEN** ein Spieler ist in einem Raum mit dem Look Comic-Pop
- **WHEN** er den Raum verlässt und zur Startseite zurückkehrt
- **THEN** zeigt die Startseite Primetime

### Requirement: Grenzen gelten in jedem Look
Jeder Look SHALL dieselben Grenzen einhalten. Show-Momente, Töne und Abläufe SHALL in beiden Looks gleich sein; ein Look SHALL nur das Aussehen ändern.

Messbare Kriterien. Die Bildschirme aus „Der Look gilt für alle Bildschirme des Raums“ werden in jedem Look geprüft, die Bildschirme aus „Look ohne Raum“ nur in Primetime:

- Jeder Text, auch große Zahlen, Ziffern und Überschriften, hat einen Kontrast von mindestens 4,5 zu 1 zu dem Hintergrund, auf dem er steht. Reiner Schmuck ohne Text, etwa Rasterpunkte, Strahlen, Lichtkegel und Bodenlinien, ist davon ausgenommen.
- Bei einer Ansicht von 360 × 640 Pixeln scrollt keine Handy-Seite waagerecht.
- Hat das Gerät Animationen abgeschaltet, bewegt sich in keinem Look etwas: keine Lichtkegel, keine Show-Momente, keine Übergänge.
- Auf dem Fernseher überdecken sich in keinem Look Texte, Podeste und Bedienelemente gegenseitig.

#### Scenario: Gleiche Show-Momente und Töne
- **GIVEN** zwei Räume spielen dieselbe Runde, der eine in Primetime, der andere in Comic-Pop
- **WHEN** in beiden Räumen dasselbe geschieht, etwa eine Antwort aufgedeckt oder ein Fehler gezählt wird
- **THEN** läuft in beiden Räumen derselbe Show-Moment mit demselben Ton
- **AND** Ablauf, Punkte und Zeiten sind in beiden Räumen gleich

#### Scenario: Animationen abgeschaltet
- **GIVEN** ein Gerät hat Animationen abgeschaltet
- **AND** der Raum hat den Look Primetime oder Comic-Pop
- **WHEN** ein Show-Moment läuft oder der Look gewechselt wird
- **THEN** bewegt sich auf dem Gerät nichts
- **BUT** der neue Zustand und der neue Look sind sofort zu sehen

#### Scenario: Kontrast in beiden Looks
- **GIVEN** ein Raum hat den Look Primetime oder Comic-Pop
- **WHEN** Lobby, Raum-Menü, eine Runde Umfragebrett, eine Runde Filmplakate, Pause und Ergebnis auf Fernseher und Handy angezeigt werden
- **THEN** hat jeder Text, auch große Zahlen, Ziffern und Überschriften, mindestens 4,5 zu 1 Kontrast zu seinem Hintergrund
- **BUT** Rasterpunkte, Strahlen, Lichtkegel und Bodenlinien ohne Text werden nicht gemessen

#### Scenario: Kein waagerechtes Scrollen in beiden Looks
- **GIVEN** ein Handy mit einer Ansicht von 360 × 640 Pixeln
- **AND** der Raum hat den Look Primetime oder Comic-Pop
- **WHEN** das Handy Beitrittsseite, Lobby, Raum-Menü, die Spielansichten von Umfragebrett und Filmplakaten, Pause und Ergebnis zeigt
- **THEN** lässt sich keine dieser Seiten waagerecht scrollen

#### Scenario: Keine Überdeckung auf dem Fernseher in beiden Looks
- **GIVEN** der Raum hat den Look Primetime oder Comic-Pop
- **WHEN** der Fernseher Lobby, die Runden Umfragebrett und Filmplakate mit ihren Show-Momenten, Pause und Ergebnis zeigt
- **THEN** überdecken sich Texte, Podeste, Figuren und Bedienelemente nicht gegenseitig
