# Tasks

## 1. Die Vorschau im Baukasten zeigt jede erlaubte Figur vollständig im Pixel-Stil, ohne runde Form

- [ ] 1.1 Masken für Kopf, Schal, Beine, Schatten, alle zwölf Frisuren und Kopfbedeckungen und die vier Extras liegen in `web/src/avatar/pixel/` auf dem Raster 32 × 44; Körper, Arme und die sechs Oberteil-Muster entstehen je Stufe aus der Körperbreite (design.md, Entscheidungen 1 und 2). Prüfbar daran, dass jede Maske nur bekannte Zeichen und gleich lange Zeilen hat, im Raster liegt und Kopf, Körper, Brillengläser und Schal Rechtecke sind (Spec „Nichts rund an der Figur“).
- [ ] 1.2 `pixelFigure` setzt die Ebenen in der festen Folge aus design.md zusammen und liefert Läufe auf ganzen Koordinaten mit den Farben aus `parts.ts`, Schattentönen, Schal in Teamfarbe oder Gold und ausgelassenen Pixeln für unbekannte Teile oder Farben (Spec „Figur im Pixel-Stil“, „Jede erlaubte Figur ist vollständig“, „Farben und Teamschal bleiben erkennbar“, „Unbekannte Teile verhindern keine Figur“; design.md, Entscheidungen 2 und 3). Prüfbar an einem Test über alle 13.824 erlaubten Kombinationen aus Stufe, Frisur, Oberteil, Extras und Stimmung: alles im Raster, jedes gewählte Teil hat Pixel, nach dem Übereinanderlegen sind Mund und Schal sichtbar, Augen außer hinter der Sonnenbrille, jedes Brillenglas vollständig.
- [ ] 1.3 `AvatarFigure` zeichnet die Ebenen als SVG nur aus `<rect>` mit `crispEdges`, behält Props, zugänglichen Namen und Test-IDs; `HairDrawing.tsx`, `TopDrawing.tsx`, `figureLines.ts` und `--figure-outline-width` sind entfernt (Spec „Figur im Pixel-Stil“, „Nichts rund an der Figur“, „Figur ist zugänglich benannt“; design.md, Entscheidungen 1 und 6). Prüfbar an `AvatarFigure.test.tsx` (kein `circle`, `ellipse`, `path`, `line`, kein `rx`; breiterer Körper je Stufe; Farben; Schal) und an den angepassten Tests von `AvatarBuilder` und `FigureField`, in denen die Vorschau jede Wahl sofort zeigt.

## 2. Bei Punkten, Strikes und Fehlern zeigen die Figuren ihre Stimmung als Pixel-Bild

- [ ] 2.1 Je Stimmung gibt es ein eigenes Gesicht aus ganzen Pixeln, bei Freude gehobene Arme bei jeder Stufe und Kopfbedeckung, Wechsel ohne Überblendung; `useAvatarMood` bleibt unverändert (Spec „Stimmungen als Pixel-Bilder“, „Gesicht folgt dem Spiel“; design.md, Entscheidung 2). Prüfbar daran, dass die vier Gesichter einer Figur verschieden sind, die gehobenen Arme im Raster bleiben und die bestehenden Tests in `moods.test.tsx` und `TeamPodium.test.tsx` bestehen.

## 3. Figuren wippen und springen in ganzen Pixeln und stehen still, wenn das Gerät Animationen abschaltet

- [ ] 3.1 Die Keyframes `avatar-bob` und `avatar-jump` bewegen die Figur nur um ganze Figurpixel mit gestufter Zeitfunktion, ohne Skalieren; `motion-safe` bleibt (Spec „Figuren bewegen sich auf der Bühne“; design.md, Entscheidung 5). Prüfbar an einer Browser-Prüfung, dass die Keyframes nur ganze Pixel und kein `scale` enthalten, und an den bestehenden Prüfungen in `web/e2e/appearance.spec.ts` zu Sprung, Neuladen und abgeschalteten Animationen.

## 4. Auf Fernseher und Handy sind die Figuren in allen drei Looks scharf und in ganzzahliger Größe zu sehen

- [ ] 4.1 Die Figur hat überall die Klasse `.pixel-figure` mit ganzzahliger Breite in Vielfachen von 32 px, wo Platz ist, und ohne Glättung; Konturfarbe, Licht und Schatten kommen weiter aus dem Look (Spec „Scharfe Pixel in jeder Größe“, `room-looks` „Der Look gilt für alle Bildschirme des Raums“; design.md, Entscheidungen 4 und 6). Prüfbar an einer Browser-Prüfung, dass die Figur neben dem Spitznamen genau 64 px und auf dem Podest am Fernseher ein Vielfaches von 32 px breit ist, und daran, dass die Prüfungen zu Kontrast, Scrollen bei 360 × 640 und Überdeckung in jedem Look weiter bestehen, auch mit 11 Spielern in einem Team.
- [ ] 4.2 Bildschirmfotos der Lobby mit Figuren in allen Stufen, mehreren Frisuren und Extras sowie aller vier Stimmungen liegen für Pixel, Primetime und Comic-Pop auf Fernseher und Handy dem PR bei. Prüfbar daran, dass Marc sie im PR durchgesehen hat und keine Figur runde Formen, fehlende Teile oder Überlappungsfehler zeigt.

## Workflow follow-up

- Die Änderung nach bestandener Prüfung archivieren. Beim Archivieren nach `add-pixel-look` und `add-broadcast-primetime-look` gilt für `room-looks` „Der Look gilt für alle Bildschirme des Raums“ der Stand dieser Änderung.
