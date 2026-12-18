# Design

## Umsetzung (18.12.2026)

Seit dieser Spec gilt nur noch der Pixel-Look (#85), und es sind acht Spiele registriert. Die Umsetzung weicht deshalb in Einzelheiten ab, die Anforderungen bleiben:

- **Pixel-Stil:** Rahmen mit eckigen Kanten und heller Oberkante wie die Tafeln des Looks, Schriftzug und Serienzeichen in einer eigenen 5 × 7-Pixelschrift (`web/src/components/pixelFont.ts`) als SVG-Pfade statt Saira Condensed; Text über dem Motiv ließ die axe-Kontrastprüfung scheitern, der Name steht als `aria-label` am Cover. Die Karte bricht lange Namen in zwei Zeilen um, damit sie bei 64 Pixel lesbar bleibt.
- **Motive aus Pixelrastern:** Jedes Motiv ist ein 16 × 16-Raster (die Icon-Entwürfe aus #81, für die Testrunde ein neuer Buzzer mit Schraubenschlüssel) auf einem Hintergrund aus Pixelstrahlen, Sternen und einer gestuften Raute. `scripts/covers/covers.cjs` schreibt daraus `portrait.svg` und `wide.svg`; ein neues Spiel braucht ein Raster und drei Farben.
- **Alle acht Spiele** (Testrunde, Umfragebrett, Filmplakate, Schätzduell, Wer bin ich?, Undercover, Mehrheit gewinnt, Stadt, Land, Fluss) bekommen Cover und die Texte aus der Spec `game-presentation`.
- Der Server-Test heißt `EveryGameIsPresentedAcceptanceTest`.

## Context

Siehe proposal.md – Why und die Specs `game-presentation`, `match-flow` und `room-settings` für das verlangte Verhalten. Ausgangslage:

- Ein Rundentyp implementiert auf dem Server `RoundType<S, R>` (`de.friendsduel.round`) mit `id()` und `name()`; die Plattform schickt je registriertem Rundentyp ein `RoundTypeView(id, name, defaultSettings, settingsChoices, offered)` in der Sicht des Raums (`RoomProjection`). In der Oberfläche hat jeder Rundentyp einen Eintrag in `ROUND_TYPE_BLOCKS` (`web/src/rounds/roundTypes.ts`). Beides beschreibt `docs/rundentypen.md`.
- Registriert sind heute drei Rundentypen, alle als Spring-Komponente und immer registriert: `testRound` („Testrunde“, angeboten nur, wenn eingeschaltet), `surveyBoard` („Umfragebrett“) und `posterRound` („Filmplakate“, angeboten nur mit TMDB-Schlüssel). Dazu kommen in den Server-Tests mehrere Test-Rundentypen der Plattform (`BuzzForPointsRound`, `CategoryRound` und andere), die keine Spring-Komponenten sind.
- Der Abschnitt Playlist (`web/src/components/settings/PlaylistSection.tsx`) bietet Rundentypen über eine Auswahlliste „Rundentyp“ und den Knopf „Zur Playlist hinzufügen“ an; die Lobby zeigt die Playlist über `web/src/components/Playlist.tsx` mit `EntryLabel`. Die Browser-Tests wählen Rundentypen über genau diese Auswahlliste (`e2e/lobby.ts`, `e2e/playlist.spec.ts`).
- Die Looks (Pixel, Primetime, Comic-Pop) setzen Schriften und Farben über CSS-Variablen in `web/src/index.css`. Der Test `web/src/looks/fixedColours.test.ts` verbietet feste Farbwerte in `.ts`/`.tsx` unter `components`, `pages`, `rounds` und `avatar`; SVG-Dateien prüft er nicht. Die Schrift Saira Condensed (700, 800) ist über `@fontsource` im Bundle.
- CI (`.github/workflows/build.yml`) baut Server und Web im selben Job aus demselben Checkout: erst `./mvnw verify` in `server/`, dann Lint, Tests, Typprüfung und Build in `web/`, danach die Browser-Tests. Die Docker-Images bauen ohne Tests.
- Offene Änderung #40 (PR #41) fügt `RoundType.notOfferedReason()` und ein Feld `notOfferedReason` in `RoundTypeView` hinzu und zeigt nicht angebotene Rundentypen im Abschnitt Playlist unter „Gerade nicht verfügbar“.

## Goals / Non-Goals

**Goals:**

- Kurzbeschreibung und Steckbrief stehen genau an einer Stelle, beim Rundentyp auf dem Server, neben dem Namen, und erreichen jede Ansicht über die bestehende Sicht des Raums.
- Ein Cover entsteht aus einer gemeinsamen Vorlage und einem Motiv je Spiel; die Vorlage sorgt für Rahmen, Schriftzug, Serienzeichen und Formen, das Motiv ist reine Grafik.
- Ein Spiel ohne Kurzbeschreibung, Steckbrief oder Cover kann nicht gebaut werden: Was der Compiler prüfen kann, prüft er, den Rest prüft ein Test im bestehenden CI-Lauf.
- #5 und #9 finden einen fertigen Baustein `GameCover` und die Felder in `RoundTypeView` vor und müssen nichts davon selbst bauen.

**Non-Goals:**

- Keine eigene Schnittstelle, über die eine Seite ohne Raum die Spiele abruft. Ob der Katalog der Startseite (#5) eine braucht, entscheidet dessen Spec; die Angaben dafür liegen nach dieser Änderung am Rundentyp bereit.
- Keine Bilder als Rasterdateien, keine Bildpipeline, kein Bild-Upload.
- Kein Umbau des Abschnitts Playlist zum Editor mit Ziehen und Ablegen; das macht #9.

## Decisions

### 1. Kurzbeschreibung und Steckbrief als Pflichtangabe im Vertrag des Servers

`RoundType` bekommt eine abstrakte Methode ohne Vorgabe:

| Baustein | Aufgabe |
|---|---|
| `RoundType.presentation()` | Liefert die `RoundTypePresentation` des Rundentyps. Abstrakt, damit ein Rundentyp ohne sie nicht kompiliert. |
| `RoundTypePresentation` | Record `(description, lineup, minutes)` in `de.friendsduel.round`. Der Konstruktor prüft die Regeln der Spec „Kurzbeschreibung eines Spiels“ und „Steckbrief eines Spiels“: Text nicht leer, nach Kürzen 40 bis 200 Zeichen, `lineup` nicht `null`, `minutes` 1 bis 60. Ein Verstoß wirft `IllegalArgumentException` mit einer Meldung, die die verletzte Regel nennt. |
| `Lineup` | Enum `ONE_ON_ONE`, `TEAM_VS_TEAM`, `EVERYONE`, `IN_TURN`. Die deutschen Bezeichnungen „Eins gegen eins“, „Team gegen Team“, „Alle gleichzeitig“, „Reihum“ setzt die Oberfläche, wie sie es für andere Enums im Protokoll tut. |
| `RoundTypeView` | bekommt die Felder `description`, `lineup`, `minutes`, gefüllt in `RoomProjection` aus `presentation()` für jeden registrierten Rundentyp, auch nicht angebotene. Der TypeScript-Typ entsteht wie bisher beim Bau. |

Ein Record statt drei einzelner Methoden, weil die drei Angaben nur zusammen Sinn ergeben, ihre Prüfung an einer Stelle steht und ein Test-Rundentyp sie mit einer Zeile erfüllt. Die Prüfung im Konstruktor bedeutet: Eine ungültige Angabe fällt beim ersten Aufruf auf, spätestens im Test aus Entscheidung 5.

Die Texte der drei bestehenden Rundentypen stehen als Konstanten in ihren `RoundType`-Klassen, wörtlich wie in der Spec „Cover und Texte der bestehenden Spiele“. Die Test-Rundentypen der Plattform-Tests bekommen kurze gültige Angaben.

Verworfen: Texte in der Oberfläche neben dem Cover. Der Name kommt heute vom Server; die Kurzbeschreibung gehört zu ihm und muss für #5 ohne Raum und für alle Geräte gleich vorliegen. Verworfen: Texte in der Datenbank, das ist ein Nicht-Ziel des Proposals.

### 2. Cover nach Vorlage: `GameCover` und ein Motiv je Spiel

Das Cover ist ein SVG, das die Oberfläche zusammensetzt:

| Schicht | Herkunft | Inhalt |
|---|---|---|
| Motiv | `web/src/rounds/<id>/cover/portrait.svg` und `wide.svg` | reine Grafik des Spiels, randlos, ohne Text |
| Band | Vorlage | dunkles Band mit Verlauf am unteren Rand (Hochformat, Karte) oder links unten (Breitbild), auf dem der Schriftzug steht |
| Schriftzug | Vorlage, aus `RoundTypeView.name` | Name in Saira Condensed 800, Großbuchstaben, helle Füllung mit dunkler Kontur; als SVG-`<text>` mit `textLength` und `lengthAdjust="spacingAndGlyphs"`, sobald der Name die Breite überschreitet, damit nichts abgeschnitten wird |
| Serienzeichen | Vorlage | kleines Schild „FRIENDSDUEL“ oben links, nicht in der Karte |
| Rahmen | Vorlage | abgerundeter Rahmen in einer Stärke für alle Cover |

`GameCover` liegt in `web/src/components/GameCover.tsx`, Props `roundType` (die `id`), `name` und `form` (`'portrait' | 'card' | 'wide'`). Er findet das Motiv über `import.meta.glob('../rounds/*/cover/*.svg', { query: '?raw', eager: true })`, bettet es als `data:`-URL in ein SVG-`<image>` ein und braucht so keinen Abruf beim Server (Spec „Cover eines Spiels“). Fehlt ein Motiv zur Laufzeit, etwa bei einem Gerät mit veralteter Web-App, zeigt `GameCover` die Vorlage mit neutralem Hintergrund und dem Namen; die Prüfung aus Entscheidung 5 verhindert, dass so etwas ausgeliefert wird.

Maße der Vorlage in SVG-Einheiten:

| Form | `viewBox` | Motiv | Schriftzug | Serienzeichen |
|---|---|---|---|---|
| Hochformat | 600 × 800 | `portrait.svg` | Band ab y = 600, Schriftgröße 84, Breite höchstens 520 | ja |
| Karte | 600 × 800 | `portrait.svg` | Band ab y = 520, Schriftgröße 128, Breite höchstens 540 | nein |
| Breitbild | 1600 × 900 | `wide.svg` | Band links unten, Schriftgröße 150, Breite höchstens 1100 | ja |

Das SVG skaliert mit seinem `viewBox` und behält so das Seitenverhältnis jeder Form; die Karte ist bei 64 CSS-Pixel Breite noch lesbar, weil ihr Schriftzug etwa ein Viertel der Höhe einnimmt.

Farben der Vorlage (Rahmen, Band, Schriftzug, Kontur, Serienzeichen) stehen als CSS-Variablen `--cover-frame`, `--cover-band`, `--cover-lettering`, `--cover-outline` einmal in `:root` von `web/src/index.css` und werden von keinem Look überschrieben; so sehen Cover in jedem Look gleich aus (Spec „Einheitlicher Stil aller Cover“), und `GameCover.tsx` bleibt ohne feste Farben, wie `fixedColours.test.ts` verlangt. Die Farben eines Motivs stehen nur in seiner SVG-Datei.

Zugänglichkeit: Das SVG hat `role="img"` und `aria-label` mit dem Namen; wo der Name daneben noch einmal als Text steht, setzt die Ansicht `decorative`, und das Cover ist `aria-hidden`.

Verworfen: fertige Cover je Spiel mit eingebranntem Schriftzug. Dann müsste jedes Cover Schrift, Rahmen und Serienzeichen von Hand gleich halten, und eine Namensänderung bräuchte neue Grafik. Verworfen: WebP-Bilder. Raster braucht je Form und Auflösung eigene Dateien und ist bei 64 Pixel wie auf dem Fernseher schwerer scharf zu halten.

### 3. Motive: wer sie macht und welche Regeln gelten

Ein Motiv wird als Vektorgrafik gezeichnet: von Hand oder als Entwurf mit einem Bildmodell, den jemand als eigene Vektorgrafik nachzeichnet; ein Rasterbild wird nicht automatisch nachgezogen, und fremde Bilder wie Filmplakate oder Logos werden nicht verwendet. Marc nimmt jedes Motiv im Pull Request ab.

Regeln für jede Datei unter `web/src/rounds/*/cover/`, geprüft vom Test aus Entscheidung 5:

| Regel | Grund |
|---|---|
| `portrait.svg` mit `viewBox="0 0 600 800"`, `wide.svg` mit `viewBox="0 0 1600 900"`, beide vorhanden | Formen der Vorlage |
| kein `<text>`, kein `<image>`, kein `<script>`, kein `<foreignObject>`, keine Verweise auf andere Dateien oder Hosts (`href` nur auf `#…`) | Schriftzug kommt aus der Vorlage; kein Abruf, nichts Ausführbares |
| höchstens 40 KB je Datei | Bundle klein halten |

Gestaltungsregeln, nicht automatisch geprüft: das Motiv steht in der oberen Hälfte bis zwei Dritteln, das untere Viertel bleibt ruhig, weil das Band darüber liegt; kräftige flächige Formen mit dunkler Kontur, drei bis fünf Farben, ein Motiv, das auch als Karte mit 64 Pixel erkennbar ist.

Motive der bestehenden Spiele (Spec „Cover und Texte der bestehenden Spiele“):

| Rundentyp | Motiv | Farben |
|---|---|---|
| `testRound` | großer runder Buzzer, schräg darüber ein Schraubenschlüssel | Grau, Gelb, Rot |
| `surveyBoard` | Antworttafel mit vier verdeckten, nummerierten Feldern ohne Ziffern als Text, darüber drei rote Kreuze | Blau, Gold, Rot |
| `posterRound` | gezeichnetes Plakat in Kinorahmen, zur Hälfte verpixelt, davor ein Popcornbecher | Dunkelrot, Gelb, Weiß |

Vorschläge für die geplanten Spiele, die deren Specs übernehmen oder ersetzen: Tower Defense (#4) ein Turm über einem Pfad mit Einheiten; Zeichnen & Raten (#20) Stift und Kritzelstrich; Bluff (#21) Karte mit Maske; Musikquiz (#22) Kopfhörer und Noten; Reaktionstest (#23) Ampel mit Blitz; Schätzduell (#24) Zahlenstrahl mit Marken; Wer bin ich? (#25) Silhouette mit Fragezeichen auf der Stirn; Undercover (#26) Hut und Sonnenbrille; Wortverbot (#27) Sprechblase mit Verbotszeichen; Bild-Zoom (#28) Lupe über Ausschnitt; Mehrheit gewinnt (#29) Gruppe gleicher Sprechblasen; Stadt, Land, Fluss (#30) Zettel mit Spalten und Bleistift.

### 4. Ansichten in dieser Änderung

| Baustein | Inhalt |
|---|---|
| `web/src/components/GameCard.tsx` | Karte für ein Spiel aus einem `RoundTypeView`: `GameCover` als Karte (96 CSS-Pixel breit), Name als Überschrift, Kurzbeschreibung, Steckbrief „Besetzung · ca. N Min.“, optional ein Knopf (Beschriftung „Hinzufügen“, zugänglicher Name „<Name> hinzufügen“). Das Cover ist hier dekorativ, weil der Name als Text daneben steht. |
| `web/src/rounds/presentation.ts` | `lineupLabel(lineup)` und `factsLine(roundType)` für die Zeile des Steckbriefs, damit #5 und #9 dieselbe Zeile zeigen. |
| `PlaylistSection` | Statt Auswahlliste und „Zur Playlist hinzufügen“ ein Raster von `GameCard`s für die angebotenen Rundentypen mit Bausteinen in `ROUND_TYPE_BLOCKS`, in der Reihenfolge von `room.roundTypes`; der Knopf einer Karte ruft `onAddPlaylistEntry(id)`. Nur in der Lobby. Ohne angebotenen Rundentyp bleibt „Zurzeit ist kein Rundentyp verfügbar.“. |
| `EntryLabel` (`Playlist.tsx`) | zeigt vor Nummer und Name ein dekoratives `GameCover` als Karte mit 64 CSS-Pixel Breite; gilt damit für den Abschnitt Playlist und die Lobby. |

Am Tisch und online sind das dieselben Ansichten; Einstellungsmenü und Lobby laufen auf Handy und Rechner. Der Hauptbildschirm ändert sich in dieser Änderung nicht; die Form Breitbild steht für die Enthüllung aus #9 bereit und wird in den Tests von `GameCover` geprüft.

Kommt #40 (PR #41) zuerst, zeigt die Liste „Gerade nicht verfügbar“ nach dieser Änderung je Rundentyp ein kleines, abgeblendetes `GameCover` neben Name und Grund; kommt diese Änderung zuerst, übernimmt #40 das beim Angleichen. Die Spec-Anforderung aus #40 bleibt davon unberührt.

### 5. Prüfung, dass kein Spiel ohne Cover und Texte ausgeliefert wird

| Ebene | Prüfung | Infrastruktur |
|---|---|---|
| Compiler | `presentation()` ist abstrakt; ein Rundentyp ohne sie kompiliert nicht. | `./mvnw verify` |
| Server-Test `RoundTypePresentationTest` | Startet den Spring-Kontext, holt alle registrierten Rundentypen aus `RoundTypes` (alle sind immer registriert, auch ausgeschaltete), ruft `presentation()` und prüft, dass `../web/src/rounds/<id>/cover/portrait.svg` und `wide.svg` existieren. Jeder Fehler nennt `id` und Grund; der Test sammelt alle Fehler, bevor er fehlschlägt. | JUnit, Spring-Testkontext wie die bestehenden Akzeptanztests; liest das Web-Verzeichnis aus demselben Checkout |
| Server-Unit-Test | `RoundTypePresentation` mit allen Grenzen der Spec: 39/40 und 200/201 Zeichen, leer, Leerzeichen am Rand, `minutes` 0/1/60/61, `lineup` fehlt. | keine |
| Web-Test `covers.test.ts` | Über `import.meta.glob` jede Datei unter `rounds/*/cover/`: Regeln aus Entscheidung 3; jeder Ordner hat beide Dateien. | Vitest |
| Web-Komponententests | `GameCover` in allen drei Formen (Seitenverhältnis über `viewBox`, Schriftzug = Name, `textLength` bei langem Namen, Serienzeichen nicht in der Karte, Ersatz ohne Motiv, `aria-label`), `GameCard`, `factsLine`, `PlaylistSection` mit Karten und Knopf, `Playlist` mit kleinem Cover. | Vitest mit Testing Library |
| Browser | Der Raum-Admin fügt über die Karten Testrunde und Umfragebrett hinzu; die Lobby eines zweiten Spielers zeigt beide mit Cover. Die Helfer in `e2e/lobby.ts` und `e2e/playlist.spec.ts` wählen Spiele über den Knopf „<Name> hinzufügen“ statt über die Auswahlliste. | Playwright |

Der Server-Test liest eine Datei aus `web/`. Das koppelt die beiden Teile des Repos in einem Test, ist aber die einzige Stelle, die registrierte Rundentypen und Motive zusammen kennt; CI baut beide aus demselben Checkout, und die Docker-Images bauen ohne Tests.

### 6. Dokumentation

`docs/rundentypen.md` bekommt in der Tabelle des Server-Vertrags die Zeile `presentation()` mit der Antwort der Testrunde, einen Abschnitt „Kurzbeschreibung und Steckbrief“ mit den Regeln und einen Abschnitt „Cover“ im Teil zur Oberfläche: Ablage der Motive, Regeln aus Entscheidung 3, Formen der Vorlage und der Hinweis, dass der Build ohne Cover fehlschlägt. Die Tabelle „Was die Spiele nicht ändern“ nennt zusätzlich `RoundTypePresentation`, `Lineup`, `GameCover.tsx`, `GameCard.tsx` und `rounds/presentation.ts`; ein neues Spiel legt nur seinen Ordner `rounds/<id>/cover/` an.

## Risks / Trade-offs

- [Ein Motiv sieht nicht „cool“ aus oder passt nicht zur Serie] → Gestaltungsregeln in Entscheidung 3, Abnahme durch Marc im Pull Request, Screenshots der drei Formen im Pull Request.
- [Ein Motiv aus einem Bildmodell verletzt fremde Rechte] → Nur als Entwurf, als eigene Vektorgrafik nachgezeichnet, keine erkennbaren fremden Figuren, Marken oder Plakate.
- [Saira Condensed ist auf einem Gerät noch nicht geladen, wenn das Cover erscheint] → Die Schrift liegt im Bundle; bis sie geladen ist, gilt die Ersatzschrift aus dem Stapel, und `textLength` hält den Schriftzug in seiner Breite.
- [Lange Namen werden mit `textLength` stark gestaucht] → Die Spec begrenzt nichts am Namen, aber die Tests prüfen den längsten bekannten Arbeitstitel „Stadt, Land, Fluss“; ein Name, der in der Karte unleserlich wird, fällt im Komponententest und in der Abnahme auf.
- [Der Server-Test hängt vom Web-Verzeichnis ab] → Siehe Entscheidung 5; wer nur den Server baut, etwa im Docker-Image, überspringt Tests ohnehin.
- [#40 (PR #41) ändert `RoundTypeView` und `PlaylistSection` gleichzeitig] → Wer später landet, gleicht die Felder und die Liste „Gerade nicht verfügbar“ an (Entscheidung 4).
- [Die Specs von #24 (PR #36) und #29 (PR #37) kennen `presentation()` noch nicht] → Ihre Rundentypen kompilieren erst mit `presentation()` und einem Motiv; die Vorgabe-Texte stehen in der Spec `game-presentation`, die Motivvorschläge in Entscheidung 3.
- [Karten statt Auswahlliste machen den Abschnitt Playlist länger] → Ein Raster mit kleinen Karten; #9 ersetzt den Abschnitt später durch den Editor.

## Migration Plan

1. Mit der neuen Version kommen Texte und Cover mit Server und Web-App; es gibt keine Datenmigration, und gespeicherte Räume bleiben lesbar, weil der Rundenzustand sich nicht ändert.
2. Server und Web-App werden zusammen ausgeliefert, wie bisher. Eine ältere Web-App ignoriert die neuen Felder in `RoundTypeView`; eine neuere vor einem älteren Server zeigt Karten ohne Kurzbeschreibung und Steckbrief.
3. Rückweg: die Vorversion starten. Nichts ist gespeichert, was die Vorversion nicht lesen kann.
