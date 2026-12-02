# Design

## Context

Siehe proposal.md – Why und specs/spectator-display/spec.md. Ausgangslage im Code:

- **Look:** Das Theme steht als CSS-Variablen in `web/src/index.css`. Dazu gehören dunkelblaue Flächen (`--background`, `--card`), Gold, die Teamfarben, die Schrift Anton (`--font-display`) und Tailwind-Animationen (`pop`, `logo-float`, `lamp-chase`). shadcn-Bausteine unter `web/src/components/ui` nutzen diese Variablen. `StageLights` legt den Glühbirnenrahmen um Show-Flächen, `Scoreboard` zeigt den Punktestand, `Buzzer` den runden Buzzer und `Logo` das bisherige Logo aus zwei Kreisen und einem Blitz.
- **Show-Momente:** `ShowMomentsContext` (`web/src/connection/showMoments.ts`) sammelt nur Effekt-Nachrichten, also `roundEffect` (zum Beispiel den Buzzer) und `scoreChanged`. Sie kommen nur live, nie mit einer Ansicht, und spielen deshalb nach einem Neuladen nicht nach. Für Rundenstart und Sieg gibt es keine Effekt-Nachricht.
- **Server:** Raumänderungen laufen in `RoomSocketHandler` über `changeKeepingTime`, das vorher und nachher kennt und speichert. Effekte (`RoomChange.effects()`) sendet nur `showAndTell`. Der Start des Abends und die nächste Runde auf Knopfdruck des Raum-Admins laufen über `changeRoomOf`, das keine Effekte sendet. Eine Runde beginnt also an mehreren Stellen: beim Start des Abends, wenn alle bereit sind, auf Knopfdruck, nach dem Fortsetzen und wenn in der Rundenpause der letzte noch nicht bereite Spieler die Verbindung verliert (`leaveSeatBehind`). Dieser Weg verwirft die Effekte heute ebenfalls. Das Ergebnis kommt nach dem Ende der letzten Runde, auch durch Ablauf eines Zeitlimits.
- **Tests:** `web/e2e/appearance.spec.ts` prüft Schrift, Kontrast, Gold, 360 × 640 und Bewegung mit und ohne `prefers-reduced-motion`. Komponententests laufen mit Vitest, Abläufe mit Playwright.
- **Abhängigkeiten:** React 19, Tailwind 4, radix-ui und `@fontsource/anton`. Es gibt keine Bibliothek für Animation, Ton oder Konfetti.

## Goals / Non-Goals

**Goals:**

- Der Look wird zentral über Theme-Variablen und wenige Bühnen-Bausteine gesetzt. Die Seiten werden nicht einzeln umgestaltet.
- Rundenstart und Sieg werden wie Buzzer und Punkte zu echten Live-Ereignissen vom Server. So gilt die Regel „spielt nur live, nie nach Neuladen“ an einer Stelle für alle Momente.
- Ton und Bewegung kommen ohne neue Bibliothek aus.

**Non-Goals:**

- Keine Klangdateien und keine fremden Assets. Die Klänge werden im Browser erzeugt.
- Kein eigener Zustand für Show-Momente auf dem Server. Die Effekte werden aus dem Vergleich von vorher und nachher abgeleitet.
- Kein Umbau der Seitenlogik oder der Abläufe auf den Seiten. Nur Darstellung und neue Effekt-Bausteine.

## Decisions

### 1. Rundenstart und Sieg als Effekt-Nachrichten vom Server

| Neuer `MatchEffect` | Wann | Nachricht an alle Teilnehmer |
|---|---|---|
| `RoundStarted(number, of)` | Nachher ist die Phase `ROUND`, vorher war sie es nicht, oder der Rundenindex hat sich geändert | `roundStarted` mit Rundennummer und Gesamtzahl |
| `EveningFinished(winner)` | Nachher ist die Phase `RESULT`, vorher nicht | `eveningFinished` mit dem Siegerteam oder `null` bei Unentschieden |

- **Ableitung an einer Stelle:** Eine kleine reine Funktion `TransitionEffects.between(before, after)` im Paket `connection` vergleicht zwei Raumzustände und liefert diese Effekte. `changeKeepingTime` hängt sie an die Effekte der Änderung an. Damit sind alle Wege abgedeckt: Start, „alle bereit“, Knopfdruck, Fortsetzen nach Pause und Ablauf eines Zeitlimits.
- **Pause und Fortsetzen:** Bleibt die Phase `ROUND` mit gleichem Index, entsteht kein Effekt. Fortsetzen löst also keinen neuen Rundenstart aus.
- **Effekte auch auf den Wegen ohne Effekte:** `changeRoomOf` und `leaveSeatBehind` werden so geändert, dass sie die Effekte senden, wie `changeRoomAndTell` über `showAndTell`. Sonst gingen der Start des Abends, die nächste Runde per Knopfdruck und eine durch Verbindungsverlust gestartete Runde verloren. Andere direkte Änderungen über `rooms.change` (Verlassen in der Lobby, Team wechseln, Wiederkehr, Übergabe der Admin-Rolle) können weder die Phase noch den Rundenindex ändern.
- Die Nachrichten sind öffentlich. Spieler und Zuschaueransicht bekommen sie gleich, also über dieselbe Projektion wie `scoreChanged`. Die TypeScript-Typen entstehen wie bisher aus den Java-Records.
- Im Browser nimmt `useRoomConnection` die beiden neuen Nachrichtentypen an derselben Stelle wie `scoreChanged` und `roundEffect` an, als nummerierte Show-Momente in `ShowMomentsContext`. `ShowMoment` wird um die beiden Typen erweitert.

### 2. Studio-Look über Theme und Bühnen-Bausteine

| Baustein | Aufgabe |
|---|---|
| Theme in `index.css` | Neue Variablen und Hilfsklassen: Bühnenhintergrund mit zwei Lichtkegeln von oben als radiale Verläufe und dunklem Rand, Bühnenboden als Verlauf mit Spiegelung am unteren Rand, Karten mit Verlauf, feinem Goldrand und Lichtkante oben, Schatten für Tiefe |
| `Stage` (neu) | Hülle jeder Seite: Hintergrund mit Scheinwerfern, Bühnenboden. Am Fernseher schwenken die Kegel langsam, nur unter `motion-safe` |
| Knöpfe (`ui/button` per Variante) | Glanzknöpfe: Verlauf, helle Kante oben, dunkle Kante unten als 3D-Unterkante, Druckeffekt beim Drücken. Die Hauptaktion bleibt Gold |
| `Scoreboard` | Leuchttafel: dunkles Feld mit Punktraster, Ziffern in Anton mit Leuchten in der Teamfarbe. Die Ziffern zählen hoch (Entscheidung 4) |
| `StageLights` | bleibt, wird um Schein und Reflexion ergänzt und rahmt künftig auch das Siegerteam auf der Ergebnisseite |
| Lobby | Abschnitte bekommen Titelbänder im Studio-Stil. Bedienelemente bleiben shadcn-Bausteine, nur über Theme und Varianten gestaltet |
| `Buzzer` | glänzender roter Pilzknopf mit Ring und Lichtkante |

- Die Seite des Hauptadmins nutzt weiterhin das sachliche Grund-Theme ohne `Stage`. Sie bekommt nur das neue Logo.
- Lesbarkeit hat Vorrang. Lichtkegel und Bodenspiegelung liegen unter dem Text und dürfen den Kontrast von mindestens 4,5 : 1 nicht unterschreiten. Die bestehenden Prüfungen in `appearance.spec.ts` wachen darüber.

### 3. Logo als SVG-Baustein, Browser-Symbol aus derselben Form

- Vorlage ist `wappen-entwurf.png` in diesem Ordner:
  - ein Schild, senkrecht in Rot und Blau geteilt, mit einem goldenen Mittelstreifen;
  - in der Mitte eine dunkle VS-Medaille mit goldenem Ring;
  - darunter ein goldenes Banner mit „FRIENDSDUEL“ in Anton;
  - drei goldene Sterne mit schwarzer Kontur und Schlagschatten, die zuletzt gezeichnet werden und den oberen Schildrand überdecken, der mittlere am größten.
- `Logo` wird ein inline-SVG mit zwei Formen: `full` mit Banner für Start, Lobby und Fernseher, und `compact` nur mit Schild, Sternen und VS. Das Wappen trägt `role="img"` und `aria-label="FriendsDuel"` wie bisher. Die Farben kommen aus den Theme-Variablen.
- Das Browser-Symbol ist eine statische Datei `web/public/favicon.svg` in der Form `compact`. Sie wird in `index.html` eingebunden. Ein PNG-Symbol für den Homescreen ist nicht Teil dieser Änderung.
- Die Bewegung bleibt das sanfte Schweben unter `motion-safe`. Dazu kommt ein kurzes Funkeln der Sterne.

### 4. Show-Momente als eigene Bausteine

| Moment | Auslöser | Darstellung | Ohne Bewegung (`prefers-reduced-motion`) |
|---|---|---|---|
| Rundenstart | `roundStarted` | Band „RUNDE N von M“ und 3-2-1 in einem schmalen Streifen über dem Rundeninhalt, etwa 2 Sekunden. Es fängt keine Klicks ab (`pointer-events: none`) und verdeckt weder den Inhalt der Runde noch Eingaben | Band ohne Countdown, kurz eingeblendet |
| Buzzer | `roundEffect` „gebuzzert“ | Schockwelle als Ring vom Buzzer aus, kurzes Aufleuchten des Rands in der Teamfarbe | nur Rand in der Teamfarbe |
| Punkte | `scoreChanged` | Ziffern zählen in etwa 0,8 s vom alten zum neuen Wert hoch, kurzer Pop | neuer Wert sofort |
| Sieg | `eveningFinished` | Konfetti in Gold und Siegerfarbe, Scheinwerferkegel auf das Siegerteam, Pokal-Symbol | statischer Scheinwerfer, kein Konfetti |

- Jeder Moment ist ein eigener Baustein, der auf `useLatestShowMoment` hört. Erscheint eine neue Kennung, startet er einen eigenen, zeitlich begrenzten Ablauf. Er hängt nicht davon ab, dass der Moment in der Liste bleibt. Jede neue Ansicht leert diese Liste, und ein Buzzer oder ein Spieler, der kurz geht, würde sonst Countdown oder Konfetti abschneiden. Der angezeigte Stand, etwa Punkte oder Phase, kommt weiter allein aus der Ansicht. Die Bausteine legen nur zeitweise Darstellung darüber. So bleibt nach einem Neuladen der richtige Stand, ohne dass etwas nachspielt.
- Das Konfetti ist ein eigener schlanker Baustein mit etwa 80 absolut positionierten Elementen und CSS-Transform-Animation. Es gibt keine Canvas-Bibliothek. Es ist nach etwa 4 Sekunden vorbei und entfernt sich selbst.
- Hochzählen per `requestAnimationFrame`. Die Ansicht mit dem neuen Stand kommt vor `scoreChanged`, und `scoreChanged` trägt nur den neuen Wert. `Scoreboard` merkt sich daher den zuletzt angezeigten Wert als Startpunkt und zeigt beim Eintreffen der Ansicht nicht schon den Endwert. Für Screenreader und Tests steht der Endwert sofort im zugänglichen Text (`aria-label`). Die laufende Zahl ist nur Darstellung.
- Am Fernseher sind die Momente größer: größere Schrift, Konfetti über die ganze Fläche, Scheinwerfer auf die Teamhälfte. Auf dem Handy sind sie kompakter.

### 5. Ton nur in der Zuschaueransicht, im Browser erzeugt

- **`SoundBoard`** (neu, `web/src/sound/`) kapselt einen `AudioContext` und vier im Browser erzeugte Klänge aus Oszillatoren und Hüllkurven:

  | Klang | Ereignis | Charakter |
  |---|---|---|
  | Buzzer | `roundEffect` „gebuzzert“ | kurzer, schnarrender Ton (Sägezahn, ca. 0,4 s) |
  | Rundenstart | `roundStarted` | ansteigender Ton und Schlag |
  | Punkte | `scoreChanged` | heller Ding-Klang (zwei Sinus-Töne) |
  | Fanfare | `eveningFinished` | Dur-Dreiklang aufwärts, gehaltener Schlusston |

  So gibt es keine Dateien, keine Lizenzfragen und nichts zu laden.
- **`useSpectatorSound`** wird nur in `SpectatorPage` eingebunden. Damit ist sichergestellt, dass Spieleransichten nie Ton erzeugen. Der Hook:
  - hört auf dieselben Show-Momente wie die Bausteine aus Entscheidung 4 und spielt pro neuem Moment genau einmal;
  - merkt sich die Kennung des zuletzt gespielten Moments. Momente, die vor dem Freischalten eintreffen, werden verworfen und nicht nachgespielt.
- **Freischalten:** Ob der Browser Ton schon erlaubt, entscheidet allein der tatsächliche Zustand des `AudioContext` (`state`, verfolgt über `statechange`). Viele Browser starten ihn `suspended`, manche Fernseher- oder Kiosk-Browser schon `running`. Nur wenn er `suspended` ist und der Ton nicht stumm geschaltet ist, zeigt die Zuschaueransicht ein schmales Band „🔊 Ton an – einmal klicken oder tippen“. Ein Klick irgendwo auf die Ansicht ruft `resume()` auf und blendet das Band aus. Das Spielgeschehen läuft die ganze Zeit normal weiter.
- **Stummschalten:** Ein runder Lautsprecher-Knopf in einer Ecke der Zuschaueransicht schaltet den Ton stumm und wieder an. Der Zustand liegt in `localStorage` (`friendsduel.spectatorMuted`). Ist er stumm, erscheint kein Freischalt-Band. Der Knopf schickt nichts an den Server.
- Das README erklärt im Abschnitt zur Zuschaueransicht den Ton am Fernseher, das Freischalten und das Stummschalten.

### 6. Tests

| Ebene | Gegenstand | Werkzeug |
|---|---|---|
| Server, Unit | `TransitionEffects`: Start, nächste Runde, Fortsetzen ohne Effekt, Ergebnis mit Sieger und bei Unentschieden | JUnit, reine Raumzustände |
| Server, Abnahme | Spieler und Zuschauer bekommen `roundStarted` beim Start und bei jeder neuen Runde, auch per Knopfdruck und nach Zeitablauf, sowie `eveningFinished` beim Ergebnis. Nach dem Wiederverbinden kommt keiner davon erneut | bestehende WebSocket-Abnahmetests |
| Web, Komponenten | Hochzählen und sofortiger Endwert ohne Bewegung, Momente erscheinen bei neuer Effekt-Nachricht und nicht beim ersten Rendern mit vorhandenem Stand, `useSpectatorSound` mit unechtem `AudioContext` (spielt einmal, verwirft vor dem Freischalten, stumm), Logo-Formen | Vitest, Testing Library |
| Web, Abläufe | Freischalt-Band, Klick, Stummschalter übersteht Neuladen, Handys erzeugen keinen Ton, Fanfare nicht nach Neuladen auf der Ergebnisseite | Playwright. Ein Init-Skript ersetzt `AudioContext` durch eine Attrappe, die gespielte Klänge mitschreibt, ohne Hilfscode im Produkt |
| Web, Aussehen | Bestehende Prüfungen bleiben grün: Kontrast, 360 × 640, Anton, Gold, Bewegung an und aus. Neu: Wappen auf Start und Lobby, Favicon eingebunden, Countdown verdeckt keine Eingaben | `appearance.spec.ts` |

## Risks / Trade-offs

- [Lichtkegel, Verläufe und Konfetti kosten auf alten Handys und Smart-TV-Browsern Leistung] → Nur transform und opacity werden animiert. Konfetti ist auf etwa 80 Elemente und 4 Sekunden begrenzt. Ohne Bewegung entfällt alles.
- [Im Browser erzeugte Klänge klingen weniger „echt“ als aufgenommene] → Für eine Spieleabend-Show reicht das. Später lassen sich die Klänge austauschen, ohne `useSpectatorSound` zu ändern.
- [Ein Fernseher-Browser blockiert Ton trotz Klick, oder es klickt niemand] → Das Bild ist davon unabhängig. Das Band bleibt sichtbar, solange der Ton nicht freigeschaltet ist, und der Abend läuft ohne Ton weiter.
- [Mehr Effekt-Nachrichten pro Rundenwechsel] → Zwei kleine Nachrichten pro Runde, vernachlässigbar.
- [Der Countdown wirkt, als warte das Spiel, obwohl die Zeit schon läuft] → Er liegt bewusst schmal über dem Rundeninhalt, und die Restzeit bleibt daneben sichtbar.
- [Der neue Look verschlechtert die Lesbarkeit] → Die bestehenden Kontrastprüfungen bleiben verbindlich. Lichteffekte liegen hinter dem Text.

## Migration Plan

Reine Änderung an der Oberfläche und an den Nachrichten, ohne Daten. Server und Oberfläche werden wie gewohnt zusammen ausgeliefert, über die Images aus GitHub. Ältere, noch offene Browser-Tabs übergehen die neuen Nachrichtentypen, bis sie neu geladen werden. Ein Rückweg ist die vorige Version der Images.
