# Design

## Context

Siehe proposal.md – Why und die Specs `teams` und `spectator-display` für das verlangte Verhalten. Ausgangslage im Code (main mit Pixel als Standard-Look):

- Alle Podeste baut `web/src/components/stage/TeamPodium.tsx` in drei Größen: `hero` (eigenes Team in der Lobby), `compact` (Handy in Lobby für das andere Team, Runde und Rundenpause) und `tv` (Zuschaueransicht). Ein Platz (`PodiumSeat`) ist `w-[calc(100cqw/var(--figures-per-row))]` breit; darin stehen Figur, Spitzname und Kennzeichen untereinander.
- `figuresPerRow` nimmt die Zahl der Spieler, mindestens `least` und höchstens `most`. Für `compact` ist `least` 8: Auch ein Team mit 2 Spielern bekommt Plätze von einem Achtel der Breite. Auf 360 × 640 ist das Podest im Spiel 328 Pixel breit, ein Platz also 41 Pixel minus Innenabstand.
- Der Spitzname ist `max-w-full truncate` in `text-xs`. Die Kennzeichen kommen aus `web/src/components/Badge.tsx` mit Innenabstand `px-1.5`; auf dem Podest kürzt `*:max-w-full *:truncate` jedes Kennzeichen, bei `compact` in `text-[0.625rem]`. „Raum-Admin“ braucht in 10 Pixeln je nach Schrift 55 bis 70 Pixel und wird deshalb zu „Ra…“/„Rau…“.
- Bei `tv` ist `least` 2, und die Podeste stehen ab `lg` in Spalten von 22 % der Breite. Bei 1024 × 768 ist ein Platz bei zwei Spielern rund 100 Pixel breit; „Raum-Admin“ in `lg:*:text-base` braucht mehr, daher „Raum-Adm…“.
- Die Looks ändern hier nur die Schrift: Pixelify Sans (Pixel) ist am breitesten, Saira Condensed (Primetime) am schmalsten, Lilita One (Comic-Pop) dazwischen. Größen und Breiten sind in allen Looks gleich. In Pixel und Primetime steht das Podest auf dem Handy unter der Eingabe (`.match-team` mit `order: 7`), in Comic-Pop darüber; die Breite ist dieselbe.
- Die Figur trägt den Spitznamen schon als zugänglichen Namen (`player-avatars`, „Figur ist zugänglich benannt“).

Ursache: Der Platz unter einer Figur ist an die Breite der Figur gebunden, die auf dem Handy für mindestens 8 Figuren je Reihe ausgelegt ist, und Kennzeichen und Spitzname werden in diesem Platz mit „…“ gekürzt, statt sich anzupassen.

## Goals / Non-Goals

**Goals:**

- Kein Kennzeichen erscheint gekürzt, in keiner Größe des Podests und keinem Look.
- Spitznamen bis 20 Zeichen erscheinen bei Teams bis 4 Spielern auf 360 × 640 vollständig.
- Figuren behalten ihre Größe, das Podest auf dem Handy wird nicht höher als nötig.

**Non-Goals:**

- Keine Änderung an `figuresPerRow` für die Figuren selbst.
- Keine Icon-Bibliothek; zwei kleine SVG-Symbole wie der vorhandene Pokal in `Scoreboard.tsx`.

## Decisions

### 1. Platz unter der Figur getrennt von der Figur

Ein Platz bekommt zwei Breiten: Die Figur bleibt bei `100cqw / figures-per-row`. Spitzname und Kennzeichen bekommen die Breite `100cqw / text-per-row` mit `text-per-row = min(figures-per-row, 4)` und dürfen damit seitlich über die Figur hinausragen. Umgesetzt wird das, indem der Platz (`li`) die Textbreite bekommt und die Figur darin auf die Figurenbreite begrenzt und mittig steht; die Reihe nimmt dann höchstens 4 Plätze. Damit die Figuren nicht weiter auseinanderrücken, als sie heute stehen, gilt die neue Breite nur, wenn das Team höchstens 4 Spieler je Reihe hat; ab 5 Spielern je Reihe sind Text- und Figurenbreite gleich wie heute.

| Größe | Spieler | Figurenbreite (360 × 640, Handy) | Textbreite |
|---|---|---|---|
| `compact` | 1–4 | 328 / 8 = 41 px | 328 / 4 = 82 px |
| `compact` | 5–8 | 41 px | 41 px |
| `compact` | 9–12 | 328 / n | 328 / n |
| `tv` | 1–4 | wie heute | wie heute |

Gewählt statt einer Senkung von `least` auf 4, weil die Figuren auf dem Handy sonst doppelt so groß würden und den Buzzer auf 360 × 640 aus dem Bild schieben könnten.

### 2. Spitzname bricht um, statt sofort zu kürzen

Der Spitzname steht auf höchstens zwei Zeilen (`line-clamp-2`, `wrap-anywhere`) statt `truncate`. Die Zeilen einer Reihe strecken sich auf den höchsten Platz, wie heute schon (`items-stretch`), sodass Figuren einer Reihe weiter auf einer Höhe stehen. Ist ein Name auch in zwei Zeilen zu lang, endet er mit „…“; das Element bekommt `title` mit dem vollen Namen, und die Figur ist wie bisher mit dem vollen Namen zugänglich benannt.

### 3. Kennzeichen: Text, wenn er passt, sonst Symbol

`Badge` bekommt optional ein Symbol. Auf dem Podest wird jeder Platz zum Größencontainer (`@container/seat`). Per Container-Abfrage zeigt das Kennzeichen seinen Text, wenn der Platz breit genug für den ganzen Text in seiner Schrift ist, sonst nur das Symbol. Die Schwelle legt jeder Look nicht selbst fest; sie ist so bemessen, dass „Raum-Admin“ in der breitesten Schrift (Pixelify Sans) ganz passt.

| Kennzeichen | Symbol | Zugänglicher Name |
|---|---|---|
| Du | keins, bleibt Text | „Du“ |
| Raum-Admin | Krone | „Raum-Admin“ |
| Abwesend | durchgestrichener Stecker | „Abwesend“ |

Symbole sind kleine SVGs mit `role="img"` und `aria-label` wie der Pokal; der Text daneben ist dann `sr-only`. Damit bleibt `getByText('Raum-Admin')` in bestehenden Tests gültig, und Screenreader lesen in beiden Fällen dasselbe. Kein Kennzeichen hat mehr `truncate`. Die Kennzeichen eines Platzes brechen wie heute bei `compact` und `tv` in mehrere Zeilen um.

### 4. Tests

- Komponententests (`TeamPodium.test.tsx`): Kennzeichen tragen ihren zugänglichen Namen mit und ohne Symbol; der Spitzname hat `title` mit dem vollen Namen.
- Browser: `web/e2e/every-look.spec.ts` prüft auf 360 × 640 in Pixel, Primetime und Comic-Pop während der Runde, dass kein Text unter einer Figur mit „…“ gekürzt ist (Helfer: `scrollWidth > clientWidth` bei `text-overflow: ellipsis`, für `line-clamp` `scrollHeight > clientHeight`), mit Raum-Admin „Annabell“ in einem Team aus 2 Spielern und mit einem Team aus 11 Spielern. Dieselbe Prüfung läuft für die Zuschaueransicht bei 1024 × 768 und 1920 × 1080. Die bestehenden Tests für 11 Spieler und den Buzzer auf 360 × 640 sichern, dass das Podest nicht höher wird, als es Platz hat.

## Risks / Trade-offs

- [Text breiter als die Figur kann in die Nachbarplätze ragen] → Bei höchstens 4 Plätzen je Reihe für Text ist der Text nie breiter als sein eigener Platz; die Figuren stehen in diesem Platz mittig.
- [Zweizeilige Spitznamen machen das Podest auf dem Handy höher] → höchstens eine Textzeile mehr; der Test mit Buzzer auf 360 × 640 bei 11 Spielern bleibt der Maßstab.
- [Symbole sind weniger selbsterklärend als Text] → nur dort, wo der Text nicht passt; zugänglicher Name und `title` nennen den Text.
