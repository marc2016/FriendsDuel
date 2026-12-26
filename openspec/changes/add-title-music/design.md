# Design

## Context

Siehe proposal.md – Why und die Specs `title-music` und `spectator-display` (Anforderung „Ton am Fernseher“) für das verlangte Verhalten. Ausgangslage im Code:

- `web/src/sound/SoundBoard.ts` erzeugt die Klänge der Show-Momente per Web Audio aus Oszillatoren und Hüllkurven, ohne Dateien, mit Lautstärke `VOLUME = 0.3`. `useSpectatorSound.ts` öffnet einen `AudioContext` beim Einhängen der Zuschaueransicht, schaltet ihn beim ersten Klick frei und merkt „stumm“ in `localStorage` (`friendsduel.spectatorMuted`, `spectatorMuted.ts`). Der Stumm-Knopf der Zuschaueransicht ist ein runder `Button` unten rechts mit 🔊/🔇 und den Namen „Ton stumm schalten“/„Ton einschalten“.
- `web/src/App.tsx` zeigt in `PlayerAndSpectatorScreens` ohne Neuladen je nach Zustand `HomePage`, `JoinPage` (nach „Raum suchen“ oder Einladungslink), `SpectatorWaitingPage`/`SpectatorPage` (nach „Zuschauen“) oder je nach `room.phase` `LobbyPage`, `MatchPage`, `RoundBreakPage`, `ResultPage`. Profil, Bestenliste und Admin-Bereich sind eigene Seiten mit eigenem Laden.
- `web/src/test/FakeAudioContext.ts` ersetzt `AudioContext` in Vitest und Playwright, zählt offene Kontexte (`window.openAudioContexts`) und sammelt gespielte Klänge (`window.playedSounds`) über den Gain-Knoten, der an die Lautsprecher geht. `currentTime` steht fest auf 0.
- Browser lassen einen `AudioContext` erst nach einer Nutzeraktion laufen. Chrome meldet in der Konsole eine Warnung, wenn ein Kontext vorher angelegt oder gestartet wird.

## Goals / Non-Goals

**Goals:**

- Die Melodie entsteht im Browser aus Noten, die im Projekt stehen; keine Datei, keine fremde Musik.
- Nahtlose Schleife, die auf der Uhr des `AudioContext` geplant wird und nicht von Timern der Seite abhängt.
- Die Musik hängt nicht an einer Seite, sondern an der Sitzung der Seite, damit der Wechsel Startseite → Lobby sie nicht unterbricht.
- Keine Autoplay-Warnungen, keine offenen Kontexte nach dem Ausblenden.

**Non-Goals:**

- Kein gemeinsamer Audio-Baustein mit `SoundBoard`; die Klänge der Show-Momente bleiben unverändert.
- Keine Audio-Bibliothek. Web Audio reicht für vier Stimmen aus Oszillatoren, und `SoundBoard` zeigt, dass das Projekt so arbeitet.
- Kein Server-Anteil.

## Decisions

### 1. Herkunft der Musik: selbst komponiert, im Browser erzeugt (Weg 1 aus dem Issue)

Die Titelmelodie ist ein eigenes Stück dieses Projekts. Sie steht als Notentabelle im Code (`web/src/sound/titleTheme.ts`) und wird per Web Audio aus Oszillatoren gespielt, wie die Klänge in `SoundBoard`. Es gibt keine Audiodatei, kein Sample und keine Melodie Dritter. Damit gilt für die Musik dieselbe Lizenz wie für den übrigen Code, und es entstehen weder Lizenzkosten noch Nennungspflichten.

Regeln für das Stück, damit es eigenständig bleibt:

- Melodie, Harmonien und Rhythmus werden neu geschrieben. Keine bekannte Show-, Film- oder Spielmelodie wird nachgespielt, zitiert oder als Vorlage „ähnlich gemacht“.
- Wer das Stück schreibt oder ändert, vermerkt das im Kopf von `titleTheme.ts` („eigene Komposition für FriendsDuel“), und das README nennt im Abschnitt zur Musik Herkunft und Lizenz.
- Eine Audiodatei (Weg 2) wäre nur mit klarer CC0-Lizenz oder als eigene Aufnahme denkbar; sie ist nicht Teil dieser Änderung.

Form des Stücks:

| Merkmal | Wert |
|---|---|
| Länge der Schleife | 16 Takte im 4/4-Takt bei 128 Schlägen je Minute = genau 30 s |
| Aufbau | 4 Takte Intro-Fanfare, 8 Takte Thema (Frage und Antwort), 4 Takte Überleitung, die auf den Anfang zurückführt |
| Stimmen | Melodie (Rechteck), Bass (Dreieck), Arpeggio (Rechteck, leiser), Schlagzeug aus kurzen Oszillator-Tönen (Kick als Sinus mit fallender Tonhöhe, Hi-Hat als sehr kurzer hoher Rechteckton) |
| Klang | Chiptune, passend zum Pixel-Look; jede Note mit kurzer Hüllkurve, die vor ihrem Ende auf Stille fällt |

### 2. `TitleMusic`: Planen auf der Uhr des `AudioContext`

`web/src/sound/TitleMusic.ts` ist eine Klasse ohne React, getrennt von `SoundBoard`:

| Teil | Aufgabe |
|---|---|
| `start()` | Legt den `AudioContext` an (nur aus einer Nutzeraktion heraus aufgerufen), hängt einen Gain-Knoten „Musik“ mit Lautstärke `MUSIC_VOLUME = 0.08` an die Lautsprecher und beginnt zu planen. Startet am Anfang der Schleife. |
| Planer | Ein Timer der Seite (alle 100 ms) plant alle Noten, die in den nächsten 0,5 s beginnen, mit `oscillator.start(t)` auf der Uhr des Kontexts. Der Beginn der Schleife k ist `beginn + k · 30 s`; so liegt die erste Note der neuen Schleife genau dort, wo die alte endet, auch wenn der Timer der Seite schwankt. |
| `fadeOut(sekunden)` | Senkt den Gain „Musik“ linear auf 0, hält den Planer an und schließt den Kontext nach dem Ausblenden. |
| `stop()` | Wie `fadeOut` mit 0,2 s, für „stumm“. |
| `suspend()` / `resume()` | Für einen verdeckten Tab (Entscheidung 5). Die Uhr des Kontexts steht dabei, die Schleife bleibt im Takt. |

Weil jede Note eine Hüllkurve hat, die vor ihrem Ende auf Stille fällt, und der Planer die nächste Schleife lückenlos anschließt, gibt es am Loop-Ende keinen Knack und keine Pause. Der Kontext wird erst in `start()` angelegt, nie beim Laden der Seite; so gibt es keine Autoplay-Warnung.

### 3. `useTitleMusic` oberhalb der Seiten in `App`

Ein Hook `useTitleMusic(ort)` in `web/src/sound/useTitleMusic.ts` wird in `PlayerAndSpectatorScreens` einmal aufgerufen, nicht in den Seiten. `ort` leitet `App` aus dem Zustand ab, den es schon kennt:

| Ort | Bedingung in `App` | Musik |
|---|---|---|
| `start` | kein Raum, nicht zuschauen, keine gefundene Raum-Nummer | darf starten und spielen |
| `join` | `foundRoomCode` gesetzt, kein Raum | aus: eine laufende Musik blendet in 1 s aus, Kontext wird geschlossen |
| `lobby` | Raum in Phase `LOBBY`, nicht zuschauen | spielt nur weiter, wenn sie direkt von `start` her läuft, wartet oder stumm ist (der Eröffner) |
| `game` | Raum in Phase `ROUND`, `ROUND_BREAK` oder `RESULT` | blendet in 2 s aus, Kontext wird geschlossen |
| `watch` | `watchedCode` gesetzt | aus, sofort |

Der Hook hält einen kleinen Zustand:

| Zustand | Bedeutung | Knopf |
|---|---|---|
| `idle` | Auf diesem Ort spielt keine Musik (Beitrittsseite, Einladungslink, Neuladen in der Lobby, nach dem Spielstart) | kein Knopf |
| `waiting` | an, aber noch keine Nutzeraktion | 🔊 „Musik stumm schalten“ |
| `playing` | läuft | 🔊 „Musik stumm schalten“ |
| `muted` | stumm geschaltet (gemerkt) | 🔇 „Musik einschalten“ |

Übergänge:

- Laden der Startseite: `muted`, wenn gemerkt, sonst `waiting`.
- `waiting` + erste Nutzeraktion auf der Seite (`pointerdown`, `keydown` außer Escape, `touchend`, im Capture an `document`) → `start()` → `playing`. Ist der Kontext danach noch nicht `running`, wartet der Hook auf die nächste Nutzeraktion und ruft `resume()`.
- Knopf in `waiting` oder `playing` → `stop()`, „stumm“ merken → `muted`. Der Klick auf den Knopf zählt dabei nicht als Start, damit „stumm“ nie kurz Musik auslöst.
- Knopf in `muted` → „stumm“ vergessen, `start()` → `playing`. Der Klick ist selbst die Nutzeraktion.
- Wechsel von `start` nach `lobby` (Raum eröffnet): Zustand bleibt, Musik läuft ohne Unterbrechung weiter, der Kontext bleibt derselbe.
- Wechsel von `start` nach `join` („Raum suchen“): `fadeOut(1)` → `idle`. Damit nimmt kein beitretendes Handy die Musik mit in die Lobby, auch nicht, wenn es den Code auf der Startseite eingetippt hat. Zurück auf `start` gilt wie Laden der Startseite.
- Ein Gerät, das direkt auf `join` oder `lobby` lädt (Einladungslink, Neuladen, Rückkehr auf den Platz), beginnt in `idle`. Damit spielt in der Lobby nur das Handy, das den Raum eröffnet hat.
- Wechsel nach `game`: `fadeOut(2)` → `idle` für den Rest der Sitzung in diesem Raum. Die Rückkehr in die Lobby nach dem Ergebnis startet die Musik nicht wieder.
- Wechsel nach `watch`: `stop()` → `idle`.
- Zurück auf `start` (Raum verlassen, Raum geschlossen, entfernt): wie Laden der Startseite. Weil die Seite schon eine Nutzeraktion hatte, legt der Hook den Kontext gleich an; läuft er nicht, wartet er auf die nächste Nutzeraktion.
- Aushängen des Hooks (Wechsel auf eine andere Seite mit Neuladen): Kontext schließen.

Der Knopf `MusicSwitch` (`web/src/components/MusicSwitch.tsx`) hat Form und Platz des Stumm-Knopfs der Zuschaueransicht (rund, unten rechts, `Button` mit `aria-label` und 🔊/🔇 als `aria-hidden`) und wird in `App` neben den Seiten gerendert, solange der Zustand nicht `idle` ist. Er nutzt `aria-pressed` nicht, weil sein Name die Handlung nennt, wie beim bestehenden Knopf.

### 4. Gemerkte Wahl getrennt vom Ton der Zuschaueransicht

`web/src/sound/musicMuted.ts` merkt „stumm“ in `localStorage` unter `friendsduel.musicMuted`, nach dem Muster von `spectatorMuted.ts`, aber in `try`/`catch`: Erlaubt der Browser keinen Speicher, gilt „an“, und die Wahl gilt nur bis zum Neuladen. Der Schlüssel ist getrennt von `friendsduel.spectatorMuted`, weil der Fernseher und ein Handy verschiedene Geräte mit verschiedenen Wünschen sind und die Stummschaltung der Show-Klänge nichts mit der Titelmusik zu tun hat.

### 5. Verdeckter Tab und Geräte ohne Ton

- Wird der Tab verdeckt (`visibilitychange`, `document.hidden`), ruft der Hook `suspend()`, beim Zurückkehren `resume()`. So spielt ein Handy in der Tasche keine Musik weiter, und die Schleife setzt an derselben Stelle fort.
- Gibt es kein `AudioContext` im Browser, bleibt der Zustand `idle`, und kein Knopf erscheint. Wirft das Anlegen des Kontexts, bleibt die Seite bedienbar, der Hook geht nach `idle`, und es erscheint kein Fehler in der Oberfläche.

### 6. Lautstärke

Die Musik hängt an einem eigenen Gain mit `0.08`; die Show-Klänge in `SoundBoard` nutzen `0.3`. Die Musik ist damit leiser als jede Show-Klang-Stimme. Sie spielt ohnehin nie gleichzeitig mit den Show-Klängen auf demselben Gerät, weil die Show-Klänge nur in der Zuschaueransicht spielen und die Musik dort nie.

### 7. Spielmodi

| Modus | Wer hört die Musik |
|---|---|
| Online | Jeder auf der Startseite. In der Lobby nur der Eröffner, bis das Spiel beginnt. Wer beitritt, per Code oder Einladungslink, hört in Beitrittsseite und Lobby keine. |
| Am Tisch | In der Lobby nur das Handy, von dem aus der Raum eröffnet wurde. Der Hauptbildschirm (Zuschaueransicht) und die Handys der Mitspieler bleiben still; wer auf der Startseite den Code eintippt, hört die Musik dort kurz, sie blendet beim Wechsel zur Beitrittsseite aus. |

Auch ein Schnellstart aus dem Spielkatalog (#5) ist ein Weg von der Startseite in die Lobby und behält die Musik.

### 8. Tests

| Ebene | Was | Wo |
|---|---|---|
| Einheit | Notentabelle: Schleife ist genau 30 s lang, keine Note ragt über das Ende der Schleife, jede Hüllkurve endet in Stille. Planer: Noten der Schleife k beginnen bei `beginn + k · 30 s` ohne Lücke und doppelt geplante Note. `fadeOut` schließt den Kontext. | `titleTheme.test.ts`, `TitleMusic.test.ts` mit einem Fake, dessen `currentTime` der Test vorstellt |
| Hook / App | Kein Kontext vor der ersten Nutzeraktion; Start mit Klick und Tastendruck; Knopf schaltet stumm und wieder an; Wahl nach Neuladen; Weiterlaufen Startseite → Lobby ohne neuen Kontext; Ausblenden beim Wechsel zur Beitrittsseite; Ausblenden und `openAudioContexts` 0 nach Spielstart; kein Knopf und keine Musik nach Einladungslink, bei Zuschaueransicht und ohne `AudioContext`; `suspend` bei verdecktem Tab | `App.test.tsx`, `HomePage.test.tsx` mit `FakeAudioContext` |
| Browser | Raum eröffnen mit Musik, Lobby ohne Unterbrechung, Spielstart blendet aus; Knopf mit Tastatur; keine Konsolenfehler oder -warnungen zu Autoplay; Axe ohne Verstöße | `web/e2e/` mit `installFakeAudioContext` als Init-Skript |

`FakeAudioContext` bekommt, was die Musik zusätzlich nutzt: ein vorstellbares `currentTime`, `suspend()`, `linearRampToValueAtTime` (gibt es schon) und eine Kennung des Gain-Knotens „Musik“, damit Tests Musik und Show-Klänge unterscheiden. `namesOf` meldet Töne der Musik als `music`, damit bestehende Erwartungen an `playedSounds` gültig bleiben.

### 9. Abweichungen bei der Umsetzung

- **Puffer statt Planer:** Die Schleife wird einmal aus den Noten in einen Puffer von genau 30 s berechnet (Takt für Takt, damit die Seite bedienbar bleibt) und vom Browser selbst wiederholt. Damit gibt es keinen Timer, der im Takt bleiben muss, und die Naht ist auf das Sample genau. Das ersetzt Planer und Oszillatoren aus Entscheidung 2.
- **Eine Klasse:** `TitleMusic` hält Ort, Wahl und Klang zusammen; `useTitleMusic` verbindet sie nur mit React. Ob das Browserfenster schon eine Nutzeraktion hatte, sagt `navigator.userActivation`.
- **Eröffner:** Als Eröffner gilt, wer „Raum eröffnen“ oder ein schnelles Spiel gedrückt hat, nicht wer von der Startseite in die Lobby kommt; sonst zählte auch das Neuladen in der Lobby dazu.
- **Spielebibliothek:** Sie zählt zur Startseite, die Musik läuft dort weiter. Die Abstimmung über die Spiele (`VOTE`) zählt zum Spiel.
- **Platz des Knopfs:** oben rechts statt unten rechts, weil unten inzwischen die Leiste der Lobby steht; auf niedrigen, schmalen Fenstern der Startseite oben links neben dem Logo.
- **Lautstärke:** 0,1, ein Drittel der Show-Klänge.
- **Herkunft** steht in `docs/betrieb.md`, weil das README nur noch zeigt, was FriendsDuel kann.

## Risks / Trade-offs

- [Die selbst komponierte Melodie klingt zufällig wie eine bekannte] → Regeln in Entscheidung 1, Vermerk im Kopf der Notentabelle; Marc hört das Stück vor dem Zusammenführen an und bestätigt es im PR der Umsetzung.
- [Musik nervt bei längerem Warten in der Lobby] → leise (0,08), jederzeit stumm, Wahl wird gemerkt; nach dem ersten Spiel des Raums kommt sie nicht wieder.
- [In der Lobby hört nur der Eröffner die Musik] → Bewusst, damit nicht mehrere Handys unsynchron spielen; Musik am Fernseher wäre ein eigenes Issue.
- [Der Timer der Seite wird im Hintergrund gedrosselt] → Der Planer plant 0,5 s voraus, und bei verdecktem Tab ist der Kontext ohnehin angehalten.
- [Safari auf iOS lässt einen Kontext erst nach `touchend` laufen und kann ihn bei Unterbrechungen auf `interrupted` setzen] → Start auch auf `touchend`; ein nicht laufender Kontext wartet auf die nächste Nutzeraktion und ruft `resume()`.
- [Erster Tipp auf „Raum eröffnen“ startet die Musik genau beim Wechsel in die Lobby] → So gewollt: Sie läuft dann in der Lobby weiter.
