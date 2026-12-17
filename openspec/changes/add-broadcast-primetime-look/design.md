# Design

## Context

Looks sind heute fast nur CSS. `LookOfTheScreen` setzt `data-look` auf `<html>` und stellt den Look über `LookContext`/`useLook()` bereit. `web/src/index.css` definiert pro Look Variablen (`[data-look='primetime']`, `[data-look='comic-pop']`) und gemeinsame Komponentenklassen (`.panel`, `.panel-lit`, `.panel-quiet`, `.panel-team`, `.show-number`, `.title-band`, `.podium-desk`). Jeder Look bringt seinen eigenen Hintergrund mit (`PrimetimeBackdrop`, `ComicPopBackdrop`).

Der Fernseher (`SpectatorPage` → `SpectatorStage`) zeigt schon heute oben Logo und Raum-Code (`<header>` in `SpectatorStage`, nur mit laufendem Abend). Darunter steht in `SpectatorRound` (`SpectatorPage.tsx`) ein Block `round-head` mit fester Höhe. Er enthält „Runde N von M“, den Multiplikator (`HowOftenItCounts`) und darüber gelegt das Rundenstart-Band (`RoundStartBand`). Links und rechts stehen die Podeste (`TeamPodium`, Größe `tv`), in der Mitte der Inhalt der Runde (`StudioScene` beim Umfragebrett). Die Lobby am Fernseher zeigt den Raum-Code in einem `LitPanel`. Den Namen eines Rundentyps liefert `nameOfRoundType(room.roundTypes, round.roundType)` aus den Daten, die der Server ohnehin schickt.

Viele E2E-Tests sichern Grenzen ab: Kontrast mindestens 4,5:1 per axe, keine Überdeckung (`overlappingPiecesOn`), kein Scrollen auf 1920 × 1080 und 360 × 640, Mindestgröße der Rundenansicht und Podeste links bzw. rechts der Mitte. Die Entwürfe liegen unter `docs/ui-vorschlaege/profi/` (`mock.css`, `main.tsx`).

## Goals / Non-Goals

**Goals:**

- Primetime sieht auf Fernseher und Handy aus wie Vorschlag C.
- Comic-Pop sieht aus wie vor dieser Änderung. Neue Markup-Teile erscheinen nur in Primetime oder sind in Comic-Pop unsichtbar.
- Alle bestehenden Grenz-Tests bleiben grün, ohne gelockert zu werden.
- Kein Eingriff in Server, Nachrichten oder Spielablauf.

**Non-Goals:**

- Kein neuer Aufbau der Handy-Seiten. Der kommt als eigene Änderung.
- Kein allgemeines Theme-System und keine Look-spezifischen Komponentenbäume.
- Keine neuen Animationen. Bestehende Show-Momente behalten ihre Bewegung.

## Decisions

### 1. CSS zuerst, Markup nur wo nötig, per Look geschaltet

Das Aussehen entsteht in `index.css` unter `[data-look='primetime']`, über neue Primetime-Variablen und Primetime-Varianten der bestehenden Komponentenklassen. Markup kommt nur dazu, wo CSS allein den Entwurf nicht trägt:

| Element               | Markup-Änderung                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Schaltung                                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| Kopfleiste            | Der `<header>` von `SpectatorStage` bekommt eine Mitte. Sie leitet „Runde N von M“, den Multiplikator und den Rundentyp selbst aus `room.match.round` und `room.roundTypes` ab, solange `room.phase === 'ROUND'`. Dafür entfällt in `SpectatorRound` die Textzeile von `round-head`. Das Rundenstart-Band bleibt an seinem Platz zwischen Kopfleiste und Rundenansicht. Sein Block schrumpft auf die Höhe des Bands, und das Band liegt wie heute absolut darüber. | `useLook() === 'primetime'`; Comic-Pop behält Kopfzeile und `round-head` wie heute |
| Fallblatt-Code        | Raum-Code als einzelne `<span>` pro Zeichen mit `aria-hidden` und dazu ein `sr-only`-Text mit dem ganzen Code. Darüber stehen die drei Beitrittsschritte, darunter wie heute der Einladungslink.                                                                                                                                                                                                                                                                   | nur Primetime; Comic-Pop rendert den heutigen Code                                 |
| Statusleiste          | Die untere Zeile von `StudioScene` (Strikes, Topf, Punkte dieser Runde) bekommt einen Container mit der Klasse `status-bar`                                                                                                                                                                                                                                                                                                                                        | Klasse wirkt nur unter Primetime-CSS                                               |
| Team-Tafel und Sockel | Am Podest kommt ein dekoratives Sockel-Element (`aria-hidden`, `pointer-events: none`) zwischen Figuren und Tafel dazu                                                                                                                                                                                                                                                                                                                                             | in Comic-Pop `display: none`                                                       |
| Leuchtender Name      | `data-spotlit` am Namen eines Podestplatzes                                                                                                                                                                                                                                                                                                                                                                                                                        | Primetime-CSS färbt den Namen in Teamfarbe                                         |
| Brett-Nummer          | Die Nummer verdeckter und aufgedeckter Felder bekommt die Klasse `slot-number`                                                                                                                                                                                                                                                                                                                                                                                     | Sechseck per CSS nur in Primetime                                                  |

Eine Look-Weiche im Markup gibt es nur bei Kopfleiste und Fallblatt-Code. Nur dort unterscheidet sich die Struktur. Alles andere ist dasselbe Markup mit Look-abhängigem CSS.

Verworfen wurde die Alternative, eigene Primetime-Komponenten für die Fernseher-Bühne zu bauen. Das hätte zwei parallele Bäume ergeben, die jede künftige Rundenänderung doppelt brauchen.

### 2. Primetime-Bausteine in CSS

Die Werte stammen aus `docs/ui-vorschlaege/profi/mock.css` und werden auf die vorhandenen Klassen übertragen:

| Baustein         | Umsetzung                                                                                                                      | Ziel-Klassen                                                                   |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| Studio           | LED-Wand (senkrechte Lichtstreifen, maskiert), drei Lichtkegel, Boden mit goldener Horizontlinie, rote und blaue Seitenwäschen | `PrimetimeBackdrop` (neue Kinder-Elemente) + `.primetime-*`                    |
| Glas-Karte       | dunkler Glasverlauf, abgeschrägte Ecken per `clip-path`, Goldkante oben per `::before`, innerer heller Rand                    | `.panel`, `.panel-lit`, `.stage .bg-card` unter Primetime                      |
| Chrom-Kachel     | Chrom-Verlauf als Rahmen, blauer Kern mit Glanzlinie                                                                           | `.panel-quiet` unter Primetime (verdeckte Felder); aufgedeckte Felder `.panel` |
| Gold-Sechseck    | `clip-path` Sechseck, Goldverlauf, dunkle Ziffer                                                                               | `.slot-number`                                                                 |
| Team-Tafel       | Verlauf in Teamfarbe, Goldkante unten, abgeschrägte obere Ecken, große weiße Zahl                                              | `.panel-team` / `.podium-desk` unter Primetime                                 |
| Kopfleiste       | Raum-Code als gold-schwarzes Schild, Runde als Kicker, Rundentyp in Goldschrift                                                | neue Klassen `broadcast-*`                                                     |
| Knöpfe, Eingaben | Gold-Knopf mit Tiefe, glänzend blaue Zweitknöpfe, eingelassene Eingabefelder                                                   | Button-Varianten über `on-stage:` bzw. Primetime-Selektoren                    |

`clip-path` schneidet auch `box-shadow` ab. Glühen nach außen kommt deshalb über `filter: drop-shadow` am Elternelement oder über ein Pseudo-Element, nicht über den Schatten der beschnittenen Fläche.

### 3. Datenfluss

Es gibt keine neuen Daten. Kopfleiste und Fallblatt lesen `room.code`, `room.match.round` und `room.roundTypes`. „Leuchtender Name“ nutzt das bestehende `spotlit` aus `spotlitIn(room)`. Der Look kommt aus `useLook()`.

### 4. Grenzen und Fehlerfälle

- **Kontrast:** Gold auf Gold kommt nicht vor. Ziffern auf Gold sind dunkel (`#2a1800`), Text auf Teamfarben ist weiß mit ausreichend dunklem Verlauf darunter. Jeder neue Textträger wird in den bestehenden Kontrast-E2E-Tests gemessen.
- **Überdeckung:** Die Kopfleiste nimmt höchstens die Höhe, die heute Kopfzeile und `round-head` zusammen haben, damit Mitte und Podeste nicht schrumpfen. Der Multiplikator steht in der Kopfleiste neben „Runde N von M“. Sockel und Lichter sind dekorativ (`aria-hidden`, `pointer-events: none`, absolut positioniert) und zählen für `overlappingPiecesOn` nicht.
- **Unbekannter Rundentyp:** Liefert `nameOfRoundType` nichts, zeigt die Kopfleiste nur „Runde N von M“.
- **Animationen aus:** Es kommt keine neue Bewegung dazu. Bestehende Bewegungen bleiben hinter `motion-safe:`.
- **Ältere Browser:** Ohne `clip-path` bleiben die Ecken eckig. Inhalt und Kontrast bleiben gleich.

### 5. Teststrategie

- **Unit (Vitest + Testing Library):** Kopfleiste in Primetime (Runde, Rundentyp, Code) und ihr Fehlen in Comic-Pop. Fallblatt-Code (einzelne Zeichen, `sr-only`-Text) und Comic-Pop-Fallback. `data-spotlit` am Namen. Sockel-Element vorhanden und dekorativ. Für Look-Weichen gibt es den bestehenden Test-Helfer bzw. `LookContext`.
- **E2E (Playwright):** Die bestehenden Grenz-Specs (`spectator.spec.ts`, `every-look.spec.ts`, `looks.spec.ts`, `survey-board.spec.ts`) laufen unverändert in beiden Looks. Dazu kommen Szenarien für die Kopfleiste auf 1920 × 1080, auch mit 12 Spielern, und für den Fallblatt-Code in der Lobby.
- **Comic-Pop unverändert:** Dauerhaft sichern Unit-Tests der Look-Weichen ab, dazu kommt während der Umsetzung ein vorübergehender Screenshot-Vergleich (nicht im Repo, weil Pixelvergleiche in CI wackeln).
- **Sichtprüfung:** Vorher/Nachher-Screenshots von Lobby, Umfragebrett, Pause, Ergebnis und Filmplakaten auf Fernseher und Handy kommen in den PR.

## Risks / Trade-offs

- **[Kontrast-Tests mit Verläufen]** axe misst bei Verlaufshintergründen manchmal „incomplete“, und der Test verlangt `incomplete == []`. → Mitigation: Textträger bekommen eine flache Hintergrundfarbe als Basis unter dem Verlauf (`background-color`), damit axe messen kann.
- **[Überdeckungs-Prüfung und neue Pseudo-Elemente]** Pseudo-Elemente werden nicht gemessen, echte Deko-Elemente schon, wenn sie nicht `aria-hidden` + `pointer-events: none` + absolut sind. → Mitigation: Alle Deko-Elemente erfüllen diese drei Bedingungen.
- **[Kopfleiste kostet Höhe]** Die Rundenansicht muss mindestens 950 × 650 groß bleiben (Test). → Mitigation: Die Kopfleiste ersetzt Kopfzeile und Rundenzeile, statt dazuzukommen.
- **[Look-Weiche im Markup]** Zwei Stellen rendern je nach Look anders. → Trade-off akzeptiert: Es sind nur zwei, beide mit Unit-Tests für beide Looks.
- **[CSS-Umfang]** `index.css` wächst um den Primetime-Block. → Mitigation: Der Block steht zusammenhängend unter einer Überschrift, wie die bestehenden Backdrop-Blöcke.
