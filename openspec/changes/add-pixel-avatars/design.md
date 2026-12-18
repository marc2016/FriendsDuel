# Design

## Context

Siehe proposal.md – Why und die Specs `player-avatars` und `room-looks` für das verlangte Verhalten. Ausgangslage:

- Die Figur ist eine einzige Komponente `AvatarFigure` (`web/src/avatar/AvatarFigure.tsx`) mit den Props `avatar`, `team`, `mood`, `name`, `motion`. Sie zeichnet ein SVG mit `viewBox="0 -10 100 142"` aus Pfaden mit Bézier-Kurven, Kreisen und Ellipsen; Haare und Kopfbedeckungen kommen aus `HairDrawing.tsx`, Muster der Oberteile aus `TopDrawing.tsx`, Linienstärken aus `figureLines.ts`. Die Farben stehen in `parts.ts` (`SKINS`, `HAIR_COLOURS`, `TOP_COLOURS`, `FIXED_COLOURS`).
- Die Figur erscheint in `FigureField` (Startseite, Beitreten, Profil; 64 px breit), in der Vorschau von `AvatarBuilder` und in `TeamPodium` (Lobby, Runde, Rundenpause, Ergebnis, Zuschaueransicht; Breite `100cqw / --figures-per-row`). Keine dieser Stellen zeichnet selbst; alle reichen nur Props durch. Issue #32 (parallel, eigene Spec) zeigt die Figur auf der Startseite zusätzlich groß.
- Die Stimmung kommt aus `useAvatarMood` (`moods.ts`), die Bewegung als Klasse `motion-safe:animate-avatar-bob` bzw. `-jump` am Element mit `data-testid="avatar-motion"`; die Keyframes `avatar-bob` (`translateY(-3px) scaleY(0.98)`) und `avatar-jump` (`translateY(40px) scale(0.6)` → `none`) stehen in `web/src/index.css`. `.avatar-motion` setzt `transform-box: fill-box` und `transform-origin: 50% 100%`.
- Jeder Look setzt `--figure-outline`, `--figure-outline-width`, `--figure-light` (ein `drop-shadow`) und `--figure-shadow` in `web/src/index.css`.
- Server (`de.friendsduel.room.Avatar*`) und Protokoll (`@/generated/messages`) kennen die Teile: 4 Stufen, 10 Hautfarben, 12 Frisuren/Kopfbedeckungen, 8 Haarfarben, 6 Oberteile, 12 Oberteilfarben, 4 Extras (höchstens 3, nie Brille und Sonnenbrille zugleich). Daran ändert sich nichts.
- Vorlage ist der Lobby-Entwurf in `docs/ui-vorschlaege/pixel/` (`sprites.js`): Figuren aus ASCII-Masken (je Zeichen eine Farbrolle), auf 16 × 24 Pixeln, mit Schattenton je Farbe. Für zwölf Frisuren, vier Stufen und lesbare Gesichter ist das Raster zu klein; die Idee der Masken übernimmt das Design.

## Goals / Non-Goals

**Goals:**

- Eine einzige Zeichnung der Figur im Pixel-Stil, die alle Stellen über dieselbe Komponente mit denselben Props bekommen.
- Die Pixel-Zeichnung ist eine reine Funktion (Teile, Stimmung, Team → Pixel), damit sich alle erlaubten Kombinationen ohne Browser prüfen lassen.
- Teile sind als lesbare Masken im Code, sodass man eine Frisur im Review „sieht“ und einzeln ändern kann.

**Non-Goals:**

- Keine Änderung an Server, Protokoll, Validierung oder gespeicherten Figuren.
- Keine Bildfolgen je Stimmung, keine neuen Teile, kein zweiter Zeichenstil.
- Kein Umbau von `FigureField`, `AvatarBuilder` oder `TeamPodium` über das hinaus, was die Größe der Figur braucht. Den Aufbau der Startseite regelt #32.

## Decisions

### 1. Raster 32 × 44, eine Figur = ein SVG aus `<rect>`

Die Figur bleibt ein SVG mit `role="img"` und `aria-label`, jetzt mit `viewBox="0 0 32 44"`, `shape-rendering="crispEdges"` und `preserveAspectRatio="xMidYMax meet"`. Eine Einheit der `viewBox` ist ein Pixel der Figur. Gezeichnet wird ausschließlich mit `<rect>` auf ganzen Koordinaten, ohne `rx`/`ry`; je Teil fasst eine Gruppe mit dem bisherigen `data-testid` (`avatar-head`, `avatar-body`, `avatar-arm`, `avatar-foot`, `avatar-scarf`, `avatar-top`, `avatar-face`, `avatar-shadow`, `avatar-extra-<EXTRA>`, neu `avatar-hair`) die Rechtecke zusammen. Gleichfarbige Pixel einer Zeile werden zu einem Rechteck zusammengefasst (Läufe), damit eine Figur nur einige Dutzend bis wenige hundert Elemente hat.

Warum SVG-Rechtecke und nicht ein Canvas wie im Entwurf oder fertige Sprite-Bilder: SVG behält den zugänglichen Namen, die Test-IDs und CSS-Variablen für Teamschal und Kontur (`var(--team-red)`, `var(--figure-outline)`), wechselt Look und Team ohne Neuzeichnen und skaliert ohne eigenen Code. Fertige Bilder bräuchten eine Datei je Kombination oder ein Einfärben zur Laufzeit.

Raster und Lage der Teile (Zeilen von oben, Spalten von links, Mitte zwischen Spalte 15 und 16):

| Bereich | Zeilen | Breite |
|---|---|---|
| Platz für Kopfbedeckung und Haar über dem Kopf (Zylinder, Krone, Dutt, Iro, Afro) | 0–6 | bis 22 |
| Kopf, Rechteck mit 1 Pixel Kontur | 7–20 | 14 (Spalten 9–22) |
| Hals und Schal | 21–23 | 14 |
| Körper mit Oberteil, Rechteck | 21–36 | SLIM 12, MEDIUM 14, STURDY 16, ROUND 20 |
| Arme hängend, je 3 breit neben dem Körper | 22–34 | – |
| Arme gehoben (Freude), neben dem Kopf | 9–22 | – |
| Beine und Füße | 37–41 | 2 Blöcke |
| Schatten am Boden, Rechteck | 42–43 | Körperbreite + 4 |

Das Verhältnis 32 : 44 liegt nahe am bisherigen 100 : 142, damit die Podeste ihre Höhe behalten. Die genauen Pixel legt das Zeichnen fest; die Tabelle ist der Rahmen, an den sich alle Masken halten.

### 2. Teile als Masken, zusammengesetzt in fester Ebenenfolge

Neues Modul `web/src/avatar/pixel/`:

| Baustein | Aufgabe |
|---|---|
| `masks.ts` | Masken als Zeilen aus Zeichen je Teil, wie im Entwurf. Zeichen sind Farbrollen: `O` Kontur, `S`/`s` Haut/Schattenton, `H`/`h` Haar, `T`/`t` Oberteil, `K`/`k` Schal, `F` feste Farbe des Teils, `E` Auge, `M` Mund, `.` leer. Jede Maske hat einen Ankerpunkt im Raster. |
| `bodyMasks.ts` | Körper, Oberteil-Muster, Arme und Beine je Stufe werden aus der Breite erzeugt (Rechteck + Muster je Oberteil: Ringel als Streifen, Hoodie mit Kapuzenrand und Tasche, Latzhose mit Latz in fester Farbe, Jacke mit Reißverschluss, Pulli mit Bündchen, T-Shirt schlicht), damit es nicht 4 × 6 handgezeichnete Masken gibt. |
| `faces.ts` | Je Stimmung eine Gesichtsmaske für Augen, Brauen und Mund. Freude: lachende Augen und offener Mund, gehobene Arme. Schreck: große Augen, hohe Brauen, runder Mund als Quadrat. Traurig: schräge Brauen in Pixelstufen, Mund nach unten. |
| `pixelFigure.ts` | Reine Funktion `pixelFigure(avatar, mood, team?) → PixelLayer[]`: legt die Ebenen in fester Folge übereinander und liefert je Ebene `testId` und Läufe `{x, y, width, fill}`. Kennt `parts.ts` für die Farben. |
| `shade.ts` | Schattenton einer Farbe: Hex-Werte mal 0,72 je Kanal (wie im Entwurf); für CSS-Variablen `color-mix(in srgb, <var> 72%, black)`. |
| `AvatarFigure.tsx` | Rendert die Ebenen als `<g data-testid>` mit `<rect>`; Props bleiben gleich. |

Ebenenfolge von hinten nach vorn: Schatten, Haar hinten (LONG, BUN, AFRO), Beine/Füße, Arme (hängend), Körper mit Oberteil, Schal, Kopf, Gesicht, Sommersprossen, Bart, Haar vorn bzw. Kopfbedeckung, Brille/Sonnenbrille, Arme (gehoben). Beim Umsetzen liegt die Brille immer über Haar und Kopfbedeckung (statt nur bei seitlicher Berührung), damit sie nie verdeckt wird; die Gläser lassen Augen und Brauen frei. Damit Brille und Gesicht nicht unter Haar oder Mütze verschwinden, enden alle Masken für „Haar vorn“ und Kopfbedeckungen oberhalb der Augenzeile; die Brille liegt dennoch über dem Haar, falls eine Maske sie seitlich berührt (Bügel). Der Bart spart den Mund aus. Langes Haar liegt seitlich am Kopf außerhalb des Gesichtsfelds.

`HairDrawing.tsx`, `TopDrawing.tsx` und `figureLines.ts` werden gelöscht; `--figure-outline-width` entfällt in allen Looks.

### 3. Farben

Flächen nehmen die Farbe aus `parts.ts`, unverändert. Der Schattenton (`s`, `h`, `t`, `k`) liegt als 1 Pixel breite Kante unten bzw. rechts an Kopf, Körper und Haar. Feste Farben (Krone, Zylinder, Mütze, Kopfhörer, Latzhose, Sonnenbrille) bleiben in `FIXED_COLOURS`; `glassLens` wird von halbdurchsichtig zu einer festen hellen Farbe, weil ein Pixel genau eine Farbe hat. `blush` bleibt für Freude, als zwei Pixel je Wange. Der Schal ist `var(--team-red)`/`var(--team-blue)`, ohne Team `var(--gold)`; die Kontur ist `var(--figure-outline)`, der Bodenschatten `var(--figure-shadow)`. Die Regel „Kappe in Himbeere bei weißem Oberteil“ bleibt.

Eine Farbe oder ein Teil, das diese Seite nicht kennt, ergibt wie heute kein `fill` bzw. keine Maske für dieses Teil: Die Pixel werden ausgelassen, die Figur entsteht aus den übrigen Teilen, nie wird eine Kennung in die Zeichnung geschrieben.

### 4. Scharfe Pixel: ganzzahlige Größe per CSS

Ein Baustein `.pixel-figure` (in `web/src/index.css`, außerhalb der Look-Blöcke, weil die Figur in jedem Look gleich ist) setzt `image-rendering: pixelated` und die Breite auf `max(round(down, 100%, 32px), min(100%, 32px))`. So ist die Figur ein ganzzahliges Vielfaches von 32 CSS-Pixeln, also jeder Figurpixel eine ganze Zahl von CSS-Pixeln, sobald mindestens 32 px Platz sind; darunter skaliert sie frei, und `crispEdges` hält die Kanten scharf. Höhe folgt aus der `viewBox`. Browser ohne `round()` fallen auf die volle Breite zurück. `FigureField` (64 px) zeigt die Figur genau 2×. `TeamPodium` und die Vorschau im Baukasten brauchen keine Änderung außer der Klasse; der Platz unter der Figur wächst nicht, weil die Figur höchstens schmaler wird.

### 5. Bewegung in ganzen Pixeln

Die Transformation sitzt weiter am `<g data-testid="avatar-motion">` innerhalb des SVG, wo `1px` in `translateY` einer Einheit der `viewBox`, also einem Figurpixel, entspricht. Die Keyframes werden ersetzt:

| Bewegung | Keyframes | Zeitfunktion |
|---|---|---|
| `avatar-bob` | 0 % `none`, 50 % `translateY(-1px)` | `step-end`, 2,4 s, Versatz je Figur über `--avatar-bob-delay` wie heute |
| `avatar-jump` | 0 % `translateY(12px)` und `opacity: 0`, dann 15 % `translateY(6px)` sichtbar, 30 % `0`, 45 % `-4px`, 60 % `-6px`, 75 % `-3px`, 100 % `none` | `step-end`, 700 ms |

Kein `scale`, kein `scaleY`; `step-end` hält jede Stufe bis zur nächsten, sodass nie ein Zwischenwert entsteht. `motion-safe:` und damit `prefers-reduced-motion` bleiben unverändert; die Stimmung wechselt sofort, weil das Gesicht ein anderes Bild ist und keine Überblendung hat.

### 6. Look

`--figure-light` bleibt je Look (Pixel: harter versetzter Schatten, Primetime: Schein, Comic-Pop: versetzter Schatten), `--figure-outline` und `--figure-shadow` ebenso. Die Kontur ist kein Strich mehr, sondern 1 Figurpixel in `--figure-outline`. Damit sieht die Figur in allen Looks gleich aus, bis auf Konturfarbe, Licht und Schatten (Spec `room-looks`).

### 7. Entscheidungen zu offenen Fragen des Issues

Das Issue lässt einige Punkte offen („z. B.“); entschieden ist:

| Frage | Entscheidung | Grund |
|---|---|---|
| Rastergröße (24 × 32 oder 32 × 32?) | 32 × 44 | Zwölf Frisuren, vier Stufen bis 20 Pixel Körperbreite, Platz für Zylinder und Krone und ein lesbares Gesicht; Seitenverhältnis wie bisher, damit Podeste gleich hoch bleiben. |
| SVG-Rechtecke oder Sprite? | SVG aus `<rect>` | Zugänglicher Name, Test-IDs, Team- und Look-Farben als CSS-Variablen (Entscheidung 1). |
| 2–3 Frames je Stimmung? | Ein Bild je Stimmung, keine Bildfolge | Bewegung kommt aus Wippen und Sprung; Bildfolgen wären zusätzliche Animation, die bei abgeschalteten Animationen wieder abgeschaltet werden müsste. Lässt sich später ergänzen. |
| Abgestufte Ecken (Treppen) an Kopf und Körper, wie im Entwurf? | Nein, Kopf, Körper, Brillengläser und Schal sind glatte Rechtecke | Marc: „Alles eckig, nichts rund“; Treppenecken wirken als angedeutete Rundung. Haare, Hüte und Gesichtszüge dürfen Pixelstufen haben. |
| Durchsichtige Brillengläser? | Feste helle Farbe | Ein Pixel hat genau eine Farbe. |
| Weicher Schein in Primetime | Bleibt als Licht um die Figur | `room-looks` lässt Licht je Look zu; die Kanten der Figur bleiben scharf. |
| Farbfelder und Knöpfe im Baukasten | Unverändert | „Nichts rund“ gilt für die Figur; Bedienelemente regelt der Look bzw. #32. |

### 8. Tests

| Ebene | Was | Wo |
|---|---|---|
| Reine Funktion | Für alle 4 Stufen × 12 Frisuren × 6 Oberteile × 12 erlaubte Extra-Kombinationen × 4 Stimmungen (13.824 Fälle) liefert `pixelFigure` nur Läufe auf ganzen Koordinaten innerhalb 32 × 44; jedes gewählte Teil hat Pixel; nach dem Übereinanderlegen (spätere Ebene gewinnt) sind Mund und Schal sichtbar, Augen außer bei Sonnenbrille, jedes Brillenglas vollständig. Farben spielen für die Form keine Rolle und werden getrennt geprüft. | `pixel/pixelFigure.test.ts` (Vitest) |
| Masken | Jede Maske hat gleich lange Zeilen, nur bekannte Zeichen und liegt mit Anker im Raster; Kopf, Körper, Brillengläser und Schal sind Rechtecke. | `pixel/masks.test.ts` |
| Komponente | Nur `<rect>`, kein `circle`/`ellipse`/`path`/`line`, kein `rx`; Farben aus `parts.ts`; Schal in Teamfarbe bzw. Gold; vier verschiedene Gesichter; gehobene Arme bei Freude; breiterer Körper je Stufe; unbekannte Farbe und unbekannte Frisur ohne Absturz. | `AvatarFigure.test.tsx` (ersetzt die Tests auf Pfade und Kreise), `AvatarBuilder.test.tsx`, `FigureField.test.tsx` angepasst |
| Browser | Bestehende Prüfungen zu abgeschalteten Animationen bleiben; neu: Keyframes enthalten nur ganze Pixel und kein `scale`, die Figur auf Podest und neben dem Spitznamen hat eine Breite, die ein Vielfaches von 32 px ist, und Bildschirmfotos der Lobby in allen drei Looks auf Fernseher und Handy für die Durchsicht. | `web/e2e/appearance.spec.ts` |

## Risks / Trade-offs

- **Viele Elemente bei vollen Podesten** → Läufe statt einzelner Pixel halten eine Figur bei wenigen hundert `<rect>`; 22 Figuren bleiben im Rahmen. Reicht das nicht, lässt sich je Farbe ein Pfad aus waagerechten und senkrechten Strecken bilden, ohne die Form zu ändern.
- **Sehr kleine Figuren** (11 Spieler auf dem Handy) liegen unter 32 px und skalieren frei; einzelne Pixel können dann um einen Gerätepixel verschieden breit sein. Mit `crispEdges` bleiben die Kanten scharf, die Spec verlangt gleiche Größe nur, wo Platz für das einfache Raster ist.
- **Schein in Primetime** (`--figure-light` als weicher `drop-shadow`) liegt als Licht um die Figur; die Kanten der Figur selbst bleiben scharf. Wirkt das im Test zu weich, bekommt Primetime einen harten Schatten.
- **Lesbarkeit des Gesichts** auf 14 × 14 Pixeln Kopf ist eng, besonders Schreck und traurig mit Brille. Die Bildschirmfotos aller Stimmungen gehen mit dem PR an Marc zur Durchsicht.
- **`round()` in CSS** fehlt in älteren Browsern; dann füllt die Figur die Breite und skaliert frei, sonst ändert sich nichts.
- **Alte offene Tabs** zeigen bis zum Neuladen die alte Zeichnung; der Server ist unverändert, also gibt es keinen Bruch.
- **Abweichung vom Entwurf:** Der Entwurf nutzt 16 × 24 Pixel und gestufte Kopfecken. Marcs Entscheidung „nichts rund“ und zwölf Frisuren verlangen das größere Raster und einen rechteckigen Kopf.

## Migration Plan

Keine Datenmigration: Server, Protokoll und gespeicherte Figuren bleiben, wie sie sind. Die neue Zeichnung gilt mit dem nächsten Ausliefern der Web-Oberfläche für alle Räume und Konten; offene Tabs zeigen sie nach dem Neuladen. Zurück geht es durch Ausliefern der vorherigen Oberfläche.
