# Design

## Context

Die Oberfläche zeichnet das Studio in Pixel auf ein Canvas und in Trickfilm mit SVG und CSS. Die Anordnung von Wand und Pulten steckt in Stylesheets, die sie an jeden Fernseher, Laptop und den Vollbildmodus anpassen. Fünf weitere Schritte (#424 bis #428) und sechs Spielpakete bauen gleichzeitig auf diesem auf.

## Goals / Non-Goals

**Goals:** Szenen und Spiele ziehen einzeln um, ohne dass dazwischen etwas fehlt. Bedienung, Ton und Texte für Screenreader bleiben, wie sie sind. Ein Gerät, das 3D nicht kann, merkt davon nichts.

**Non-Goals:** Godot kennt keine Regeln und keine Verbindung zum Server. Eingaben in Godot gibt es nicht.

## Decisions

- **Godot 4.8 mit GDScript und dem Compatibility-Renderer (WebGL 2), ohne Threads.** Ohne Threads braucht die Seite keine besonderen Kopfzeilen für die Isolation.
- **3D-Show ist Trickfilm mit einer Bühne dahinter.** Alles, was die Seite selbst zeichnet, sieht aus wie Trickfilm. Fehlt die Bühne, ist das Ergebnis ohne weiteres Zutun Trickfilm; das ist zugleich der Rückfall.
- **Ein Canvas für die ganze Seite.** Die Engine startet einmal und wechselt die Szene. Ist keine Szene zu sehen, schläft sie.
- **Die Brücke trägt JSON in beide Richtungen.** Die Seite schickt bei jeder Änderung den ganzen Zustand (Szene, Raum, Anordnung, Stimmungen) und Live-Momente genau einmal. Godot meldet beim Start, welche Szenen und Spiele es zeichnet; für alle anderen bleibt die Zeichnung der Seite. So gibt es nur eine Liste.
- **Die Seite bestimmt die Anordnung.** Sie misst Wand, Pulte und Moderator, die weiter unsichtbar im Dokument stehen. Die Kamera des Studios schaut gerade auf die Wand, und das Studio stellt Wand und Pulte genau an diese Stellen. Die Zeichnung eines noch nicht umgezogenen Spiels liegt damit ohne Lücke auf der Wand.
- **Fehler:** Kein WebGL 2, kein Export, ein Fehler beim Laden, ein verlorener Grafikkontext oder ein Ende der Engine führen auf denselben Weg: Trickfilm bis zum Neuladen. Während des Ladens steht ebenfalls Trickfilm.
- **Bau:** Ein Skript lädt Godot und nur die nötige Web-Vorlage aus dem Archiv von 1,3 GB, prüft beide gegen feste Prüfsummen und exportiert. Docker-Bau, CI und lokaler Start benutzen dasselbe Skript. nginx liefert fertig gepackte Dateien und erlaubt `wasm-unsafe-eval`, kein `eval` für Skripte.
- **Formen entstehen im Code**, Schriften sind die von Trickfilm (OFL). `stage3d/ASSETS.md` führt alles Fremde auf.
- **Tests:** Die Zeichenlogik des Umfragebretts prüft Godot ohne Bildschirm, Zustand und Rückfall prüft Vitest, das Zusammenspiel ein Browser-Test mit Software-Grafik.

## Risks / Trade-offs

- [Bildrate auf Fernsehern unbekannt] → Anzeige mit `?bildrate`, höchstens 1920 Bildpunkte breit; Qualitätsstufen folgen in #428.
- [9,6 MB beim ersten Öffnen] → nur Geräte mit diesem Look laden sie, danach fragt der Browser nur noch nach Neuem.
- [Zeichen, die den Schriften fehlen, etwa Emojis in Spitznamen] → sie fallen in 3D weg, stehen aber weiter im Dokument.

## Migration Plan

Pixel bleibt Standard. Kein Raum wechselt von selbst. Ein Server ohne diesen Look öffnet einen so gespeicherten Raum in Pixel.
