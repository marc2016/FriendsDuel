# Design

## Context

Siehe proposal.md (Why) und specs/room-looks/spec.md für die Anforderungen.

Heutiger Stand, der den Ansatz prägt:

- **Web:** `web/src/index.css` definiert unter `:root` semantische Farbvariablen (background, foreground, card, primary, secondary, muted, destructive, border, input, ring, ink, outline, gold, amber, team-red(-soft), team-blue(-soft)). Tailwind 4 bildet sie in `@theme inline` auf Utility-Farben ab. Dazu kommen Schatten- und Animations-Tokens (`shadow-stage-lights`, `shadow-gloss-gold`, `animate-*`), die teils feste Farbwerte wie `#ffc83d8c` enthalten. Die Plakatschrift Anton kommt aus `@fontsource/anton` (Import in `web/src/main.tsx`). Etwa 19 feste Farbwerte stehen direkt in Komponenten (`rounds/show/ShowBadge.tsx`, `rounds/surveyBoard/Board.tsx`, `StrikeSlots.tsx`, `rounds/poster/PosterStage.tsx`, `HelpTiles.tsx`, `components/Logo.tsx`). Bühnenschmuck steckt in `components/StageLights.tsx` und `components/stage/*`, die Figuren in `web/src/avatar/*`.
- **Fernseher-Regeln:** Die Rundenansicht nutzt nur Container-Einheiten (cqw/cqh/cqmin) und kein `position: fixed`. Animationen starten nur aus Show-Momenten, alle Bewegung ist `motion-safe:`.
- **Server:** Raum-Einstellungen laufen nach einem festen Muster. Ein Client-Nachrichtentyp (z. B. `SetMaxPlayers`) wird in `RoomSocketHandler` auf `room.with…SetBy(requester, …)` abgebildet. Der Raum prüft die Rolle Raum-Admin. Der Raum wird als ein jsonb-Dokument gespeichert, und `RoomView` geht nach jeder Änderung an alle Geräte. `FindRoom` beantwortet der Server mit `RoomFound(code)`. Fehlende Felder in gespeicherten Räumen werden schon heute mit Standardwerten gefüllt (Beispiel `maxPlayers == null`).
- **Typen:** Die TypeScript-Typen der Nachrichten entstehen beim `npm run typecheck` aus den Java-Records (`web/src/generated/messages.ts`).

## Goals / Non-Goals

**Goals:**

- Ein Look ist eine reine Darstellungsfrage. Rundenansichten, Show-Momente, Töne und Abläufe kennen keinen Look.
- Ein weiterer Look braucht später nur einen Satz Variablen, einen Bühnenhintergrund, seine Schriften, einen Eintrag in der Look-Liste und einen neuen Wert im Server-Enum `RoomLook` (der TypeScript-Typ folgt automatisch). Rundenansichten werden dafür nicht angefasst.
- Der Look kommt mit dem bestehenden Raum-Zustand auf jedes Gerät. Es gibt keinen zweiten Kanal und keinen Zustand nur im Gerät.

**Non-Goals:**

- Kein Theme-Framework und keine Laufzeit-Theme-Bibliothek; CSS-Variablen genügen.
- Keine Komponente in eigener Fassung je Look (Podest, Brett, Plakat bleiben je eine Komponente).
- Kein Merken des Looks im Browser, kein Umschalter außerhalb des Raum-Menüs.
- Keine Datenbank-Migration.

## Decisions

### 1. Architektur: Variablen je Look plus Bühnen-Baustein aus einer Look-Liste

```
Raum-Admin wählt Look ──> Server speichert ihn im Raum ──> RoomView an alle Geräte
                                                            │
                         Fernseher, Handys, Zuschauer <─────┘  setzen data-look an <html>
                                                                │
                              ┌─────────────────────────────────┴───────────────┐
                              v                                                 v
                 CSS: [data-look="…"] füllt dieselben           Look-Liste: Bühnenhintergrund
                 Variablen (Farben, Schriften, Rahmen,           je Look (Primetime: Lichtkegel
                 Schatten, Leuchten, Figuren-Kontur)             + Boden; Comic-Pop: Raster +
                                                                 Strahlenkranz)
```

- Jeder Look setzt unter `[data-look="primetime"]` bzw. `[data-look="comic-pop"]` denselben, festen Satz Variablen. Primetime ist zugleich der Wert unter `:root`, damit ohne Merkmal nie ein ungestalteter Zustand entsteht.
- Ein paar gemeinsame Bausteine (CSS-Komponentenklassen in `@layer components`), etwa **Rahmen**, **Panel**, **Show-Zahl** und **Sticker-Neigung**, lesen nur Variablen. Primetime erzeugt damit den Goldrahmen mit Verlauf und die leuchtenden Glasziffern. Comic-Pop erzeugt die dicke schwarze Kontur mit versetztem Schatten und Ziffern mit Kontur. Komponenten nutzen diese Bausteine statt eigener Farben und Schatten.
- Nur der **Bühnenhintergrund** ist je Look ein eigener kleiner React-Baustein. So bleiben mehrschichtige Bühnen (Lichtkegel, Boden mit Fluchtlinien, Raster, Strahlen) als Komponenten lesbar und einzeln testbar. Die **Look-Liste** (`web/src/looks/`) hält je Look: Kennung, Anzeigename für das Raum-Menü und den Hintergrund-Baustein. Bühne, Lobby- und Pausenansicht holen den Hintergrund über die Liste.

### 2. Bausteine im Einzelnen

| Baustein | Ort | Verantwortung |
|---|---|---|
| `RoomLook` (Enum `PRIMETIME`, `COMIC_POP`) | Server, Paket `room` | Liste der gültigen Looks; Standard Primetime |
| `Room.look` + `withLookSetBy(requester, look)` | Server, `Room` | prüft Raum-Admin, setzt den Look in jeder Phase; fehlender Wert gilt als Primetime |
| `SetRoomLook(look)` | Server, `protocol` | neue Client-Nachricht, in `RoomSocketHandler` wie `SetMaxPlayers` verdrahtet |
| `RoomView.look`, `RoomFound.look` | Server, `protocol` | Look an alle Geräte im Raum und an die Beitrittsseite |
| Look-Liste | Web, `src/looks/` | Kennung, Anzeigename, Bühnenhintergrund je Look |
| Look-Wurzel | Web, im App-Rahmen | setzt `data-look` an `<html>`: Look des Raums, Look aus `RoomFound` auf der Beitrittsseite, sonst Primetime; gibt denselben Look über einen React-Kontext (`useLook()`) weiter, aus dem die Bühne ihren Hintergrund wählt |
| Variablensätze je Look | Web, `src/index.css` (bzw. eine Datei je Look, von dort importiert) | Farben, `--font-display`, `--font-sans`, Rahmen, Schatten, Leuchten, Ziffernstil, Figuren-Kontur und -Licht |
| Look-Wahl | Web, `components/settings/RoomSection.tsx` | Auswahl aus der Look-Liste, nur für den Raum-Admin, sendet `setRoomLook` |
| Figuren | Web, `src/avatar/*` | lesen Kontur, Licht und Schatten aus Variablen; Form und Teile unverändert |

Die festen Farbwerte in Komponenten und Schatten-Tokens werden durch Variablen bzw. Bausteine ersetzt. Danach enthält keine Komponente mehr einen festen Farbwert, der vom Look abhängt.

Bei der Umsetzung festgelegt:

- **Bausteine:** Zu Rahmen, Panel, Show-Zahl und Sticker-Neigung kommen ruhige Varianten (`frame-quiet`, `panel-quiet`), das Teampult `panel-team`, das leuchtende Panel `panel-lit` (früher `StageLights`) und der Grund hinter Show-Momenten (`flash-backdrop`). Der Variablensatz enthält dafür auch Teamwerte (tiefer Grund, Kante, Ziffernfarbe, Text auf dem Pult), Glanz, Leuchten und das Licht des Siegers. Die vollständige Liste führt `docs/rundentypen.md`.
- **Kontur gegen Tinte:** `--outline` ist die Konturfarbe (Figuren, Wappen, Kreuze, Buzzer-Ring) und in beiden Looks dunkel. `--ink` ist die Farbe, die sich von Gold abhebt; in Comic-Pop ist sie weiß. Komponenten nehmen für eine Kontur immer `--outline`.
- **Entfallen:** Die LED-Wand, die Lampenreihen und ihre Animationen gehören zum alten Studio-Bild und fallen mit Entwurf A weg.

### 3. Datenfluss und Zustand

- Der Server ist die einzige Quelle für den Look eines Raums. Er wird mit dem Raum im jsonb-Dokument gespeichert und übersteht so einen Neustart.
- Ein Wechsel läuft über `SetRoomLook`, erzeugt einen neuen Raum-Zustand und schickt `RoomView` an alle Geräte, wie jede andere Einstellung auch. Beitreten, Wiederverbinden und die Zuschauer-Ansicht bekommen ohnehin den vollen `RoomView` und damit sofort den Look.
- Das Web leitet `data-look` nur aus dem Zustand ab und speichert nichts selbst. Ohne Raum (Startseite, Hauptadmin) oder nach Verlassen des Raums gilt Primetime.
- Show-Momente hängen an Raum-Effekten und nicht am `RoomView`. Ein Look-Wechsel spielt sie deshalb weder erneut ab, noch löst er ihren Ton aus. Ein gleicher Look erzeugt keinen sichtbaren Wechsel, weil sich das Merkmal nicht ändert. Der Server schickt dabei wie bei anderen Einstellungen einen unveränderten `RoomView`; das ist gewollt und harmlos.
- Bewegung in den Bühnenhintergründen ist `motion-safe:`. Bei abgeschalteten Animationen wechselt der Look sofort und ohne Übergang.

### 4. Fehlerfälle

- **Nicht-Admin oder unbekannter Look:** Der Raum lehnt ab wie bei anderen Einstellungen (`Rejected`), der Zustand bleibt unverändert, und es geht kein neuer `RoomView` hinaus. Ein unbekannter Wert scheitert schon beim Lesen der Nachricht (strenges Lesen des Enums, wie heute) und endet ebenfalls in `Rejected`.
- **Gespeicherter Raum ohne oder mit unbekanntem Look** (z. B. nach einem Zurückrollen): wird als Primetime gelesen, und der Raum lädt trotzdem. Diese Nachsicht gilt **nur** beim Lesen gespeicherter Räume. Nur der Mapper für gespeicherte Räume (`RoomJson`) liest einen unbekannten Look als „kein Look“. Der `Room`-Konstruktor macht aus fehlendem Look Primetime, so wie heute bei `maxPlayers == null`. Der Mapper für Nachrichten bleibt streng. Es gibt keine globale Einstellung „unbekannter Enum-Wert → Standard“, denn sie würde auch unbekannte Looks in Nachrichten durchlassen.
- **Schrift lädt nicht:** Jede Schriftvariable hat eine Ersatzkette, damit der Text lesbar bleibt.
- **Beitrittsseite:** Bis `RoomFound` ankommt, zeigt sie Primetime. Ein kurzes Aufblitzen wird in Kauf genommen. Lehnt der Server `FindRoom` ab, weil es den Raum nicht gibt, bleibt es bei Primetime.

### 5. Schriften

- Neue Pakete: `@fontsource/saira-condensed`, `@fontsource/manrope` (Primetime), `@fontsource/lilita-one`, `@fontsource/nunito` (Comic-Pop). Alle stehen unter der Open Font License. Die Schriften werden mit dem Image ausgeliefert, ohne Abruf bei Google zur Laufzeit, und funktionieren ohne Netz. Vom Nutzer bestätigt.
- Es werden nur die nötigen Schnitte importiert. `@fontsource/anton` entfällt.

### 6. Tests

- **Server (Unit, Integration):** `Room.withLookSetBy` für Admin, Nicht-Admin und jede Phase; Laden ohne bzw. mit unbekanntem Look; Socket-Test für `setRoomLook` mit `RoomView` an alle sowie `RoomFound.look`.
- **Web (Vitest):** Look-Wurzel (Raum-Look, Beitrittsseite, ohne Raum, nach Verlassen); Look-Wahl im Abschnitt „Raum“ nur für den Raum-Admin; Look-Liste liefert für jede Kennung einen Hintergrund.
- **Browser (Playwright):** Fernseher und zwei Handys wechseln live, ohne Neuladen; ein Gerät, das später beitritt, sieht den Look. Die bestehenden Prüfungen für Kontrast (aller Text, auch große Ziffern), Überdeckung am Fernseher und 360 × 640 ohne waagerechtes Scrollen laufen für beide Looks. Die Seiten ohne Raum werden nur in Primetime geprüft. Läufe für CI-nahe Schriften nutzen weiter die DejaVu-Fontconfig. Die Kontrastprüfung verlangt mit einer angepassten axe-Regel auch für großen Text 4,5 zu 1. Eine gemeinsame Prüfung auf feste Farbwerte (`FIXED_COLOUR`) nutzen Vitest und Playwright.

## Risks / Trade-offs

- [Comic-Pop-Farben verfehlen 4,5 zu 1, z. B. weiße Ziffern auf Gelb oder Hellblau] → Die Teamfarben und Ziffernfarben von Comic-Pop werden so gewählt, dass sie die Kontrastprüfung bestehen. Gegebenenfalls werden sie gegenüber dem Entwurf abgedunkelt. Die Prüfung läuft für beide Looks.
- [Dicke Konturen und schräge Sticker in Comic-Pop sprengen Layouts auf 360 px oder überdecken sich am Fernseher] → Konturbreiten und Neigung sind Variablen in Container- bzw. rem-Einheiten. Die Prüfungen für Überdeckung und Breite laufen für beide Looks.
- [Übersehene feste Farben passen nicht zu Comic-Pop] → Eine Suche nach festen Farbwerten in Komponenten gehört zur Schlussprüfung.
- [Mehr Schriftdateien verlängern das erste Laden] → Nur benötigte Schnitte. Die Schriften des aktiven Looks lädt der Browser erst, wenn sie gebraucht werden.
- [Kurzes Aufblitzen von Primetime auf der Beitrittsseite] → bewusst akzeptiert.

## Migration Plan

- Keine Datenbank-Migration: Ein fehlender Look in gespeicherten Räumen wird als Primetime gelesen.
- Zurückrollen: Web und Server werden zusammen zurückgerollt, denn sie kommen aus demselben Release. Ältere Server-Versionen ignorieren das unbekannte Feld im gespeicherten Raum, ein Zurückrollen ist also ohne Datenverlust möglich, und die Räume zeigen dann den alten Look. Eine `setRoomLook`-Nachricht würde ein älterer Server als unverständlich ablehnen. Das kommt nur vor, wenn Web und Server getrennt zurückgerollt werden.
- README (Raum-Menü, Abschnitt „Raum“) und `docs/rundentypen.md` (Rundentypen nutzen nur Variablen und Bausteine, keine festen Farben) werden ergänzt.
