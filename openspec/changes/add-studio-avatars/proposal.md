# Proposal

## Why

Seit `show-studio-look` sieht FriendsDuel wie ein Fernsehstudio aus, aber die Kandidaten fehlen auf der Bühne. Spieler sind überall nur Namen in Listen: in der Lobby, am Fernseher und im Spiel. Am Fernseher sieht niemand, wer gerade dran ist, und keiner hat etwas von sich selbst auf dem Bildschirm. Eine Samstagabend-Show lebt von ihren Kandidaten. Jeder soll deshalb eine eigene Figur haben, die auf dem Podest seines Teams steht und auf das Spiel reagiert. Der Look soll dafür einen Schritt weiter in Richtung Studio gehen.

Der Nutzer hat dafür einen klickbaren Entwurf freigegeben („Richtung A, Prime-Time-Show“). Er gilt als Vorlage für Aussehen und Teile der Figur.

## What Changes

- **Figur bauen:** Auf der Startseite und auf der Beitrittsseite baut sich jeder neben dem Spitznamen eine Figur. Eine Live-Vorschau zeigt sie dabei.
  - Der Körper ist eine geschlechtsneutrale Bohnenform. Erkennbar wird die Figur durch Haare, Kopfbedeckung und Kleidung.
  - Es gibt vier Stufen der Figur: schmal, mittel, kräftig und rund. Körper, Kleidung und Arme wachsen mit.
  - Hautfarben gibt es realistisch und als Fantasiefarben.
  - Es gibt etwa 12 Frisuren und Kopfbedeckungen mit wählbarer Haarfarbe.
  - Es gibt etwa 6 Oberteile in frei wählbarer Farbe.
  - Extras: Brille, Sonnenbrille, Bart und Sommersprossen.
  - Jede Figur trägt einen Schal in der Farbe ihres Teams. Die übrige Kleidung bleibt frei gewählt.
  - Ein Knopf „Zufall“ würfelt eine ganze Figur.
- **Figur merken und mitschicken:** Das Gerät merkt sich die Figur für den nächsten Abend. Die Figur geht mit dem Platz an den Server, und alle Geräte zeigen sie, auch der Fernseher. Nach einem Verbindungsabbruch hat der Spieler dieselbe Figur wieder.
- **Nur erlaubte Figuren:** Der Server nimmt nur Figuren aus den angebotenen Teilen an und begrenzt ihre Größe. So kann niemand fremde Inhalte oder Markup über eine Figur einschleusen. Wer keine Figur mitschickt, bekommt eine.
- **Gesicht folgt dem Spiel:** Den Gesichtsausdruck wählt niemand selbst. Er folgt dem Spiel:
  - normal, solange nichts passiert;
  - Freude, wenn das eigene Team Punkte bekommt;
  - Schreck bei einem Strike oder Fehler;
  - traurig, wenn etwas danebengeht.
  - Die Figuren wippen leicht im Stand und springen auf die Bühne, wenn ihr Spieler beitritt. Wie alle Show-Momente reagieren sie nur auf live Ereignisse, nie nach Neuladen oder Neuverbinden.
- **Team-Podeste statt Namenslisten:**
  - Die Lobby wird zur Showbühne mit den beiden Team-Podesten, einer LED-Wand und Scheinwerfern. Die Figuren stehen auf dem Podest ihres Teams.
  - Auf dem Handy steht das eigene Team-Podest groß im Blick.
  - Am Fernseher stehen beide Podeste links und rechts, der Inhalt des Spiels in der Mitte. Wer an der Reihe ist, steht im Scheinwerfer.
  - Die Lobby bleibt reine Anzeige, wie sie `add-room-settings` vorsieht.
- **Mitte für die Rundentypen:** Die Fernseher-Ansicht bekommt einen festen Platz in der Mitte zwischen den Podesten. Darin erscheint die Ansicht des jeweiligen Rundentyps, auch die von Umfragebrett und Filmplakaten.
- **Stärkerer Studio-Look überall** (Richtung A): mehr Scheinwerfer, LED-Punkte, dicke dunkle Konturen passend zum Wappen, Gold, Rot und Blau. Das gilt für alle Seiten der Spieler und für die Zuschaueransicht. Die Grenzen bleiben wie bisher: Kontrast mindestens 4,5 zu 1, bei 360 × 640 kein waagerechtes Scrollen, und keine Bewegung, wenn das Gerät Animationen abgeschaltet hat.

Nicht Teil dieser Änderung:

- Die Figur nach dem Beitritt ändern. Sie wird vor dem Beitritt gebaut und gilt für diesen Platz.
- Einen Gesichtsausdruck selbst wählen, Emotes oder Reaktionen auf Knopfdruck.
- Teile der Figur hochladen, Fotos, freie Zeichnungen oder Farben außerhalb der angebotenen Auswahl.
- Figuren über Geräte hinweg speichern, Konten oder Profile.
- Eine Figur für die Zuschaueransicht.
- Neue Spielregeln, Rundentypen, Teamnamen oder Teamfarben.
- Die Ansichten von Umfragebrett und Filmplakaten selbst. Diese Änderung gibt ihnen nur den Platz in der Mitte.
- Die Seite des Hauptadmins. Sie bleibt sachlich.

## Capabilities

### New Capabilities

- `player-avatars`: die Figur eines Spielers. Dazu gehören der Baukasten mit seinen Teilen, die Zufallsfigur, das Merken auf dem Gerät, das Mitschicken mit dem Platz, die Prüfung auf dem Server, die Anzeige auf allen Geräten und der Gesichtsausdruck, der dem Spiel folgt.

### Modified Capabilities

- `teams`: Die Lobby zeigt beide Teams als Podeste mit den Figuren ihrer Spieler statt als Namenslisten. Auf dem Handy steht das eigene Team-Podest groß im Blick.
- `spectator-display`: Am Fernseher stehen die Team-Podeste links und rechts, der Inhalt der Runde in der Mitte. Wer an der Reihe ist, steht im Scheinwerfer. In der Lobby stehen die beigetretenen Spieler als Figuren auf ihren Podesten.

## Impact

- **Oberfläche:** neuer Baukasten auf Start- und Beitrittsseite, Zeichnung der Figur, Team-Podeste auf Lobby, Spiel, Rundenpause, Ergebnis und Fernseher. Die Zuschaueransicht bekommt einen neuen Aufbau mit der Mitte für die Rundentypen. Dazu kommen der stärkere Studio-Look und Tests für Aussehen und Bewegung.
- **Server:** Die Figur gehört zum Platz eines Spielers. Sie wird geprüft, mit dem Raum gespeichert und an alle Teilnehmer gezeigt. Bereits gespeicherte Räume laden weiter.
- **Nachrichten zwischen Browser und Server:** Eröffnen und Beitreten tragen die Figur mit, und die Sicht auf einen Spieler enthält sie.
- **Abhängige und parallele Änderungen:** baut auf `add-room-settings` auf, das vorher umgesetzt wird. `add-survey-board-round` und `add-poster-round` laufen parallel. Ihre Fernseher-Ansichten erscheinen in der Mitte, und an ihren Bausteinen ändert diese Änderung nichts.
- **Nicht betroffen:** Spielablauf, Rundentypen-Vertrag auf dem Server, Fragenkatalog, Hauptadmin, Betrieb und Compose.
