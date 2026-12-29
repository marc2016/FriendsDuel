# Proposal

Issue: #426

Baut auf dem Grundgerüst der 3D-Show (#423) und den 3D-Figuren (#424) auf.

## Why

Im Look 3D-Show soll der Abend so beginnen, wie er weitergeht: Die Gäste fahren in einer echten 3D-Szene mit der Limousine vor, statt in der gezeichneten Szene von Trickfilm.

## What Changes

- **Einzug in 3D:** Straße am Abend, Showgebäude mit Wappen, Lichterkette und Saal, roter Teppich zwischen Kordeln, Fotografen und eine selbst gebaute Limousine mit Tür und rollenden Rädern.
- **Gast:** steigt aus, geht über den Teppich, winkt und geht hinein; je Gast 4 Sekunden wie bisher.
- **Kamera:** drei Einstellungen je Gast (Vorfahrt, Teppich, Eingang), dazu Kamerafahrten für Anfang und Ende.
- **Gleich auf allen Geräten:** Jedes Bild folgt allein aus der Serverzeit und dem Beginn des Intros.
- **Weniger Bewegung:** Die Kamera steht, nur Schnitte bleiben, und nichts blitzt.
- **Titel und Bauchbinde** zeichnet weiter die Seite, ebenso den Knopf „Intro überspringen“ und den Text für Vorleseprogramme.

## Capabilities

### Modified Capabilities

- `room-looks`: Der Einzug der Gäste im Look 3D-Show.

## Impact

- Godot: `stage3d/arrival/`, angemeldet in `stage3d/main.gd`.
- Web: `RedCarpetIntro` übergibt Beginn und Gäste an Godot; `RedCarpetTitles` legt Titel und Bauchbinde darüber. Zeichnet Godot nicht, bleibt der Einzug von Trickfilm.
- Alle Modelle sind selbst gebaut; Server und Nachrichten bleiben gleich.
