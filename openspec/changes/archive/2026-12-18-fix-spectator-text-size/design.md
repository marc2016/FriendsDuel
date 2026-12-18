# Design

## Context

Siehe proposal.md – Why und die Spec `spectator-display` für das verlangte Verhalten. Ausgangslage im Code (main mit Pixel als Standard-Look):

- `SpectatorPage.tsx` baut die Zuschaueransicht: Kopf (Kopfleiste in Pixel und Primetime, „Runde x von y“ in Comic-Pop), die Rundenansicht `section[data-testid="round-view"]` als Größencontainer `round-view` und den Fuß `round-footer` mit „Am Zug“ und Restzeit. `SpectatorStage.tsx` stellt ab `lg` (1024 px) die Podeste in eigene Spalten mit je `minmax(0,22%)`, darunter stehen sie über der Mitte.
- Nach `docs/rundentypen.md` (Zeile „Einheiten“) skaliert jede Rundenansicht nur mit Container-Einheiten. Alle Texte der Rundenansichten sind in `cqmin` gesetzt, ohne Untergrenze. Kleinste Werte: `2.2cqmin` („Punkte dieser Runde“ in `StudioScene` und `PosterStudio`, Beschriftung „Strikes“ in `StrikeSlots`, Beschriftung „Topf“ in `GoldCounter`), `2.4cqmin` („Frage x von y“ in `StudioScene` und `PosterStudio`, „Zu schlagen“ in `Versus`), dann `2.6`–`3.6cqmin` für Ergebnis, falsche Titel, Hilfe-Kacheln und die Plakette (`ShowBadge`, `3.4cqmin`).
- `cqmin` ist das Minimum aus Breite und Höhe der Rundenansicht. Bei 1024 × 768 bleibt zwischen den Podesten eine Mitte von etwa 500 × 330 Pixeln, `2.2cqmin` sind dort rund 7 Pixel. Hochkant (unter `lg`) ist die Rundenansicht nur `min-h-[30svh]` hoch, also etwa 300 Pixel. Das ergibt die Werte aus dem Issue.
- Der Fuß hat ab `lg` zwei gleich breite Spalten (`lg:grid-cols-2`), Text in `lg:text-3xl` und kürzt mit `lg:truncate`. Bei 1024 × 768 bleiben für „Am Zug: Anna“ etwa 230 Pixel, zu wenig für 30-Pixel-Schrift.
- Die Looks ändern Schriften (Pixelify Sans in Pixel ist breiter, Saira Condensed in Primetime schmaler, Lilita One in Comic-Pop) und einige Abstände per CSS, nicht die Größen. Comic-Pop hat keine Kopfleiste und braucht dafür über der Rundenansicht den Rundenkopf mit „Runde x von y“, wodurch seine Rundenansicht etwas niedriger ist. Der Fehler tritt in allen Looks auf, in Pixel wegen der breiten Schrift mit den meisten Kürzungen.

Ursache: Text der Rundenansicht hat keine Untergrenze und folgt nur der Größe der Mitte, die auf Tablet und Laptop klein wird; der Fuß kürzt statt umzubrechen.

## Goals / Non-Goals

**Goals:**

- Kein Text der Rundenansicht unter 16 Pixel, in jedem Look und jedem Rundentyp, ohne dass sich am Fernseher mit 1920 × 1080 etwas verkleinert.
- Spitznamen bei „Am Zug“ erscheinen vollständig.
- Eine Regel im Vertrag statt Einzelkorrekturen, damit neue Rundentypen sie einhalten.

**Non-Goals:**

- Kein eigenes Tablet-Layout und keine Erkennung des Geräts.
- Kein Umbau der Podeste; das Abzeichen „Raum-Admin“ regelt Issue #14.

## Decisions

### 1. Untergrenze für Text über benannte Textgrößen

In `web/src/index.css` kommen benannte Textgrößen für Rundenansichten dazu, jeweils als `font-size: max(<n>cqmin, 1rem)`. Die Rundenansichten nutzen sie statt der freien `text-[<n>cqmin]` für alle Größen unter `5cqmin`:

| Größe heute | Verwendet für | neu |
|---|---|---|
| `2.2cqmin` | „Punkte dieser Runde“, „Strikes“, „Topf“ | `max(2.2cqmin, 1rem)` |
| `2.4cqmin` | „Frage x von y“, „Zu schlagen“, Hinweis der falschen Titel | `max(2.4cqmin, 1rem)` |
| `2.6`–`3cqmin` | falsche Titel, Ergebnis, Originaltitel, Duell-Kopf, Ziffern der Kacheln | `max(<n>cqmin, 1rem)` |
| `3.4`–`4.4cqmin` | Plakette, Hilfe-Kacheln, Antworten auf dem Brett | `max(<n>cqmin, 1.125rem)` |

Ab etwa 1600 × 900 ist der `cqmin`-Wert größer als die Untergrenze; am Fernseher mit 1920 × 1080 ändert sich daher nichts. Gewählt statt fester Größen je Breakpoint, weil die Rundenansicht ihre Größe vom Platz in der Mitte hat und nicht von der Bildschirmbreite; `max()` hält die Regel „Container-Einheiten statt `vw`“ des Vertrags ein.

### 2. Platz für die größere Schrift

Mit der Untergrenze werden Beschriftungen breiter als ihr Platz in `cqmin`. Darum:

- Zeilen mit mehreren Angaben (`status-bar` im Umfragebrett, Kopfzeile von `StudioScene` und `PosterStudio`) dürfen umbrechen statt zu kürzen. Die Spalten des Rasters bekommen `minmax(0, …)`, Texte `wrap-anywhere` statt `truncate`/`whitespace-nowrap`; nur die Plakette bleibt einzeilig.
- Feste Höhen in `cqmin`, die Text tragen (Zeile von `LastResult`, Zeilen des Bretts), werden zu Mindesthöhen, damit größerer Text nicht abgeschnitten wird. Das Brett behält `minmax(0, 11.5cqmin)` je Zeile und nimmt die Antworten mit der Untergrenze auf; passt es nicht, verkleinert sich der Abstand zwischen den Zeilen, nicht die Schrift.
- Hochkant unter `lg` wird die Rundenansicht mindestens halb so hoch wie der Bildschirm (`min-h-[50svh]` statt `30svh`), damit Brett und Plakat dort nicht gestaucht werden. Hochkant darf die Seite wie bisher senkrecht scrollen.

### 3. Fuß mit vollständigem „Am Zug“

Im Fuß von `SpectatorPage` nimmt „Am Zug“ ab `lg` den Platz, den es braucht, und die Restzeit den Rest (`lg:grid-cols-[minmax(0,auto)_minmax(10rem,1fr)]`). Der Text bricht um (`wrap-anywhere`) statt zu kürzen. Die Schrift des Fußes wächst zwischen 1,25 rem und 1,875 rem mit der Breite (`clamp()` mit `vw`; der Fuß gehört zur Plattform, nicht zur Rundenansicht). Bei 1024 × 768 passen damit „Am Zug: Anna“ und zwei Spitznamen mit 20 Zeichen in eine oder zwei Zeilen.

### 4. Vertrag

`docs/rundentypen.md`, Abschnitt „Die Fernseher-Ansicht“, Zeile „Einheiten“: Text in einer Rundenansicht hat mindestens 16 Pixel und nutzt dafür die benannten Textgrößen; Zeilen mit mehreren Angaben brechen um, statt zu kürzen. Die Testrunde (`12cqmin`) liegt ohnehin darüber.

### 5. Tests

- Browser: `web/e2e/every-look.spec.ts` bekommt die Ansichten 768 × 1024, 1024 × 768 und 1280 × 800 für die Zuschaueransicht in allen drei Looks, mit Umfragebrett und Filmplakaten. Ein Helfer in `web/e2e/helpers.ts` misst die kleinste berechnete Schriftgröße aller sichtbaren Texte in `round-view` und `round-footer` und prüft, dass kein Text mit Auslassungspunkten gekürzt ist (`scrollWidth > clientWidth` bei `text-overflow: ellipsis`). Bei 1920 × 1080 prüft derselbe Helfer, dass sich die Größen gegenüber heute nicht verkleinern (Untergrenze aus heutigem Stand: 13 px für die Beschriftungen).
- Die vorhandenen Prüfungen auf Kontrast, Überdeckung und kein Scrollen bei 1920 × 1080 laufen weiter und decken mit den neuen Ansichten Tablet quer und Laptop ab.
- Komponententests reichen hier nicht, weil jsdom keine Container-Einheiten berechnet.

## Risks / Trade-offs

- [Größere Schrift lässt in kleinen Mitten weniger Platz, etwa für lange Fragen] → Die Frage hat schon `line-clamp-3` und `5.6cqmin`; die Untergrenze betrifft nur kleinere Texte. Der Browser-Test bei 1024 × 768 prüft, dass nichts überdeckt wird.
- [Pixelify Sans ist breit und bricht früher um] → In jedem Look gemessen; Umbruch ist erlaubt, Kürzen nicht.
- [Ein künftiger Rundentyp setzt wieder freie `cqmin`-Größen] → Regel im Vertrag und der Browser-Helfer misst jede Rundenansicht, nicht einzelne Elemente.
