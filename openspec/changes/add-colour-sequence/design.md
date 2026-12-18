# Design

## Context

Siehe proposal.md – Why und die Specs `colour-sequence-round` und `spectator-display` für das verlangte Verhalten. Ausgangslage im Code:

- Rundentypen folgen dem Vertrag aus `docs/rundentypen.md`: `RoundType<S, R>` mit `defaultSettings`, `checkSettings`, `start(settings, RoundStart)`, `handle`, `allows`, `checkInput`, `viewFor`, `timeLimit`, `wakeUpAt` und `pointsOnceOver`; in der Oberfläche ein Eintrag in `ROUND_TYPE_BLOCKS` mit `summary`, `SettingsFields`, `PhoneView`, `SpectatorView` und optional `avatarCues`.
- `RoundStart` liefert `teams`, `at` und einen `seed` für den Zufall der Runde. `RoundInput` hat `text` und `choice`. `RoundEvent` kennt `PlayerActed` (mit `at` in Rundenzeit, also ohne Pausen), `TimeUp`, `WakeUp` und `PlayerLeft`.
- `Room.withRoundActionBy` lehnt eine Aktion, die `allows` nicht erlaubt, mit „Das ist gerade nicht erlaubt.“ ab, ruft dann `checkInput` ohne Zeitpunkt auf und gibt erst danach `PlayerActed` an `handle`. Die Plattform arbeitet die Ereignisse eines Raums nacheinander ab, speichert den Raum nach jeder Änderung und schickt jedem Gerät seine Sicht; Pausen verschieben Zeitlimit und Weckzeitpunkt.
- Die Turmverteidigung (#4, PR #122) ist der erste Rundentyp, der über `wakeUpAt` von selbst weiterschaltet (Takt je Sekunde) und Spielzüge über `SUGGEST` aus dem eigenen `PhoneView` schickt. Die Farbfolge folgt diesem Vorbild.
- Ton: `SoundBoard` und `useSpectatorSound` spielen nur auf der Zuschaueransicht feste Klänge (`buzzer`, `roundStart`, `points`, `fanfare`) zu Show-Momenten, mit Freischalten und Stummschalter; die Handys sind stumm (Spec `spectator-display`, „Ton am Fernseher“).
- Stufe (#80) und Cover mit Kurzbeschreibung (#10) sind noch nicht im Vertrag.

## Goals / Non-Goals

**Goals:**

- Die Farbfolge ist ein Rundentyp wie die anderen; der Server-Vertrag bleibt unverändert.
- Die Folge verlässt den Server nur Feld für Feld beim Vorspielen; niemand kann sie beim Nachtippen aus einer Sicht ablesen.
- Die Spiellogik (Durchgänge, Prüfen, Ausscheiden, Wertung) ist rein und ohne Zeitgeber, Datenbank und Oberfläche testbar.
- Alle festen Zeiten und Grenzen stehen an einer Stelle, damit sie nach einem Probespiel leicht anzupassen sind.

**Non-Goals:**

- Kein Vorspielen auf den Geräten aus einer mitgeschickten Folge, keine Uhrzeitabgleiche der Geräte.
- Keine Töne auf den Handys, keine Erkennung, ob ein Fernseher offen ist.
- Keine Inhalte, keine neuen Tabellen.

## Decisions

### 0. Entscheidungen zu offenen Fragen aus #108

| Frage | Entscheidung | Grund |
|---|---|---|
| Wer spielt die Folge vor? | Der Server, Feld für Feld über `wakeUpAt`; die Sicht enthält nur das gerade leuchtende Feld | So steht die Folge nie vorab oder beim Nachtippen auf einem Gerät (Spec „Folge nur so weit wie vorgespielt“). Eine mitgeschickte ganze Folge, die das Gerät selbst abspielt, wäre im Browser auslesbar und widerspräche „Bewegung nur aus Effekten“. Kleine Netzschwankungen machen das Leuchten höchstens etwas ungleichmäßig; bei 0,5 s Leuchten ist das unkritisch. |
| Wie wird getippt? | `SUGGEST` aus dem `PhoneView`, `choice` = Feld 0–3, `text` = Stelle im Durchgang (1 bis n) | Wie bei der Turmverteidigung kein Eingriff in den Vertrag; `ANSWER` würde das Antwortfeld der Plattform einblenden. Die Stelle macht doppelte Tipps erkennbar. |
| Zeigt nur der Fernseher die Folge? | Einstellung „Folge auch auf den Handys“, Standard ja | Der Rundentyp weiß nicht, ob ein Fernseher offen ist. Ohne Fernseher muss das Handy die Folge zeigen (`docs/spielmodi.md`); am Tisch kann der Raum-Admin „nein“ wählen, damit alle auf den Fernseher schauen. Bei „nein“ steht das leuchtende Feld trotzdem in der Sicht der Handys; nur der `PhoneView` zeigt es nicht. Das ist kein Geheimnis, denn der Fernseher zeigt es allen. |
| Farbenblinde? | Feste Stellen, eckige Pixel-Zeichen Dreieck, Quadrat, Plus, Raute, Leuchten auch über Helligkeit und hellen Rahmen | Zeichen und Stelle tragen die Information allein; nichts Rundes im Pixel-Look. |
| Ton? | Je Feld ein Ton am Fernseher über eine kleine Erweiterung der Oberflächen-Bausteine (`sounds`), Handys stumm | Die Spec `spectator-display` lässt nur den Fernseher klingen; Töne auf Handys kommen mit der allgemeinen Lösung, die das Musikquiz (#66) plant. |
| Wer gewinnt, wenn die Letzten im selben Durchgang ausscheiden? | Wer in diesem Durchgang mehr gezählte Tipps hatte, sonst Gleichstand | Gedächtnis zählt, nicht Tempo; die Entscheidung fällt erst nach dem Durchgang. |
| Punkte bei Gleichstand? | Je Team die Hälfte, aufgerundet | Das Issue sagt „teilen“. |

### 1. Rundentyp im Paket `de.friendsduel.round.coloursequence`

| Baustein | Aufgabe |
|---|---|
| `ColourSequenceRoundType` | `id()` `colourSequence`, `name()` „Farbfolge“, Spring-Komponente. `offered()` bleibt bei „ja“. Kein `settingsChoices`. Sobald #80 da ist, `level()` = Mittel; sobald #10 da ist, Cover und Kurzbeschreibung. |
| `ColourSequenceSettings` | Record `(startLength, maxLength, points, showOnPhones)` mit Grenzen und deutschen Meldungen im Konstruktor oder in `checkSettings` („Die Startlänge muss zwischen 2 und 6 liegen.“, „Die Höchstlänge muss zwischen der Startlänge und 20 liegen.“, „Die Punkte müssen zwischen 1 und 100 liegen.“). |
| `ColourSequenceRules` | Feste Werte an einer Stelle: „Gut zusehen“ 1,5 s, Leuchten 0,5 s, Pause 0,25 s, Nachtippen 3 s + 1 s je Feld, Pause zwischen Durchgängen 2 s, Ergebnis 5 s, Mindestabstand zweier Tipps 100 ms. |
| `Pad` | Enum der vier Felder `RED`, `BLUE`, `GREEN`, `YELLOW` in fester Reihenfolge (Stelle 0–3). |
| `ColourSequence` | Zustand: Einstellungen, Folge (`List<Pad>` der Höchstlänge, aus `seed` ausgelost), Teams aus `RoundStart`, je Spieler ein `PlayerRun` und die Phase. |
| `PlayerRun` | Record je Spieler: gezählte Tipps im laufenden Durchgang, geschafft ja/nein, ausgeschieden bei Länge n oder nicht, entfernt ja/nein, Zeitpunkt des letzten gezählten Tipps. |
| `ColourSequencePhase` | Versiegelt: `Watching(length, step, lit, nextAt)` (Vorspielen; `step` 0 = „Gut zusehen“, `lit` das leuchtende Feld oder leer in der Pause zwischen zwei Feldern), `Repeating(length, timeLimit)`, `Between(length, until)`, `Result(winners, timeLimit)` und `Over(winners)`. JSON-Namen `watching`, `repeating`, `between`, `result`, `over`. |
| `Taps` | Reine Funktion: einen Tipp gegen Folge, Länge und `PlayerRun` prüfen und das neue `PlayerRun` liefern (gezählt, geschafft, ausgeschieden) oder als verworfen melden. |
| `Verdict` | Reine Funktion: nach einem Durchgang aus allen `PlayerRun` entscheiden, ob es weitergeht, wer gewinnt oder ob Gleichstand ist (Spec „Ende der Runde“, „Wertung“). |
| `ColourSequenceView`, `ColourSequenceEffect` | Sicht und Effekte, siehe Entscheidungen 3 und 4. |

Ablauf in `handle`:

| Ereignis | Phase vorher | Ergebnis |
|---|---|---|
| `WakeUp` | `Watching` | Nächster Schritt: nach „Gut zusehen“ das erste Feld an, nach einem Feld 0,5 s später aus, nach der Pause 0,25 s später das nächste an. Beim Anschalten Effekt `padLit` für alle. Nach dem letzten Feld Phase `Repeating` mit Zeitlimit 3 s + 1 s je Feld; alle `PlayerRun` der Spieler, die dabei sind, auf 0 gezählte Tipps und nicht geschafft. |
| `PlayerActed` `SUGGEST` | `Repeating` | Liegt der Tipp weniger als 100 ms nach dem letzten gezählten Tipp dieses Spielers (`acted.at`), verwerfen. Sonst `Taps`: gezählt, geschafft oder ausgeschieden (Effekt `playerOut` für alle). Sind danach alle, die dabei sind, fertig oder ausgeschieden, Durchgang beenden. |
| `TimeUp` | `Repeating` | Alle, die den Durchgang nicht geschafft haben, scheiden aus (je ein Effekt `playerOut`); Durchgang beenden. |
| Durchgang beenden | – | `Verdict`: weiter → `Between` für 2 s; Ende → `Result` mit 5 s Zeitlimit und Effekt `result`. |
| `WakeUp` | `Between` | Nächster Durchgang: `Watching` mit Länge + 1, Schritt 0. |
| `TimeUp` | `Result` | `Over`. |
| `PlayerLeft` | nicht `Over` | Spieler als entfernt und ausgeschieden merken; in `Repeating` prüfen, ob damit alle fertig sind. |
| jedes | `Over` | Keine Änderung. |

`timeLimit` liefert in `Repeating` und `Result` das Zeitlimit, sonst nichts; so zeigt der Rahmen der Plattform beim Nachtippen Restzeit und Zeitbalken, und die Pause verschiebt das Ende mit. `wakeUpAt` liefert in `Watching` und `Between` den nächsten Schrittzeitpunkt. `pointsOnceOver` liefert in `Over` die Punkte: das Siegerteam die eingestellten, bei Gleichstand beide die Hälfte aufgerundet.

Jeder Schritt setzt `nextAt` auf den Zeitpunkt des `WakeUp` plus die feste Dauer aus `ColourSequenceRules`; die Zeitpunkte sind Rundenzeit, die Pausen verschiebt die Plattform. Weil `nextAt` und Schritt im gespeicherten Zustand stehen, läuft das Vorspielen nach einer Pause oder einem Neustart an derselben Stelle weiter.

### 2. Tippen über `SUGGEST`

`allows(SUGGEST)` gilt nur in `Repeating` für Spieler aus `teams`, die dabei sind, nicht entfernt und den Durchgang noch nicht geschafft haben. Sonst lehnt die Plattform mit ihrer eigenen Meldung ab, und der `PhoneView` sperrt die Knöpfe. Andere Aktionen erlaubt die Farbfolge nicht; deshalb zeigt die Plattform weder Buzzer noch Antwortfeld. In `Repeating` gelten damit alle, die noch tippen, als „am Zug“.

`checkInput` prüft ohne Zeitpunkt nur die Form: `choice` 0–3 („Dieses Feld gibt es nicht.“) und `text` ist die nächste offene Stelle dieses Spielers („Dieser Tipp ist schon angekommen.“ bei einer kleineren Stelle, „Ein Tipp fehlt noch.“ bei einer größeren). Den Mindestabstand prüft `handle` mit `acted.at`, weil `checkInput` keinen Zeitpunkt bekommt; ein zu schneller Tipp wird dort ohne Meldung verworfen (Spec „Tipps in menschlichem Tempo“). Der `PhoneView` schickt selbst nie schneller als alle 100 ms und zählt die Stelle lokal hoch, damit er beim nächsten Tipp nicht auf die Sicht warten muss. Weil die Plattform Ereignisse eines Raums nacheinander abarbeitet, entscheidet über einen Tipp kurz vor dem Ende allein, ob er vor oder nach `TimeUp` ankommt (Spec: Ankunft beim Server zählt). Es gibt keinen Wettlauf zwischen Spielern, deshalb spielt Netzlaufzeit sonst keine Rolle; das Zeitlimit ist großzügig genug für einige hundert Millisekunden Verzögerung.

### 3. Sichten

`viewFor` baut eine `ColourSequenceView`:

| Feld | Inhalt |
|---|---|
| `phase` | `watching`, `repeating`, `between`, `result` |
| `length` | Länge des Durchgangs |
| `step` | beim Vorspielen die Stelle 1 bis n des leuchtenden oder zuletzt leuchtenden Feldes, 0 bei „Gut zusehen“ |
| `lit` | beim Vorspielen das gerade leuchtende Feld, sonst leer |
| `showOnPhones` | aus den Einstellungen |
| `players` | je Spieler der Runde: Spitzname, Team, gezählte Tipps, geschafft, ausgeschieden bei Länge n, entfernt |
| `myTaps` | nur für `Viewer.Player`: die eigenen gezählten Tipps als Felder |
| `me` | eigener Spitzname, nur für `Viewer.Player` |
| `winners` | in `result`: Siegerteam oder beide bei Gleichstand |

Die Folge selbst steht in keiner Sicht. `myTaps` ist der Anfang der Folge, den der Spieler gerade richtig getippt hat, und nur in seiner eigenen Sicht; die Sichten der anderen und der Zuschaueransicht haben nur die Zahlen (Spec „Keine Hilfe von den anderen“).

### 4. Effekte, Figuren und Töne

| Effekt | Inhalt | Wer |
|---|---|---|
| `padLit` | Feld, Stelle im Durchgang | alle |
| `playerOut` | Spitzname, Team, Länge | alle |
| `result` | Sieger-Teams | alle |

`padLit` steht ohnehin in der Sicht aller; der Effekt ist nur der Auslöser für den Ton. `avatarCues` erschreckt bei `playerOut` die Figur dieses Spielers (`shocked`) und macht bei `result` die Figuren eines Teams ohne Sieg traurig. Das Leuchten selbst kommt aus der Sicht (`lit`), nicht aus einer Animation; es wird deshalb auch bei abgeschalteten Animationen gezeigt, nur ohne weichen Übergang.

Töne: `RoundTypeBlocks` bekommt einen optionalen Baustein `sounds(effect)`, der zu einem Effekt der Runde eine Liste von Tönen (Art, Frequenz, Verzögerung, Dauer, wie `Tone` in `SoundBoard`) liefert oder nichts. `useSpectatorSound` ruft ihn für jeden `roundEffect` des laufenden Rundentyps und spielt die Töne über das `SoundBoard`, mit demselben Freischalten und Stummschalter; die Spielerseiten rufen ihn nicht. `SoundBoard` bekommt dafür eine Methode, die freie Töne abspielt. Die Farbfolge gibt für `padLit` je Feld einen kurzen Rechteckton (vier Töne eines Dur-Akkords) von 0,4 s zurück. `docs/rundentypen.md` beschreibt den Baustein.

### 5. Oberfläche in `web/src/rounds/colourSequence/`

Nur Pixel-Look nach den Entwürfen in #108 (`tv-farbfolge.png`, `phone-farbfolge.png`), mit Look-Variablen und Bausteinen aus `web/src/index.css`; die vier Feldfarben als eigene Variablen der Runde, so gewählt, dass sie sich auch in der Helligkeit unterscheiden.

| Baustein | Inhalt |
|---|---|
| `summary` | „3 bis 12 Farben · 20 Punkte“, bei `showOnPhones` nein dazu „· nur am Fernseher“ |
| `SettingsFields` | Zahlenfelder „Startlänge“, „Höchstlänge“, „Punkte für den Sieg“ und ein Schalter „Folge auch auf den Handys“ |
| `PadGrid` | Die vier Felder im Quadrat mit Zeichen (Dreieck, Quadrat, Plus, Raute als Pixel-Grafik), leuchtend heller mit hellem Rahmen. Größe `large` (Fernseher), `buttons` (Handy, antippbar mit `act`) |
| `PlayersStillIn` | Liste „Noch dabei“ mit Figur, Name in Teamfarbe, Zahl der gezählten Tipps, Haken, gedämpft „Raus bei n“ |
| `PhoneView` | Kopf „Farbfolge · Dein Zug“, Zeile „Tippe die Folge nach“ und „4 von 7 richtig“, Leiste der eigenen Tipps mit Zeichen und leeren Plätzen, `PadGrid` als Knöpfe, darunter `problem` und `PlayersStillIn` klein. Ein Tipp zeigt sofort lokal „gedrückt“ und das neue Feld in der Leiste; kommt eine Ablehnung, gilt wieder die Sicht. Beim Vorspielen leuchten die Knöpfe nach `lit`, bei `showOnPhones` nein „Schau auf den Fernseher“. Zustände „Geschafft – warte auf die anderen“, „Raus bei n – schau zu“, Ergebnis. |
| `SpectatorView` | Links Kasten „Folge · 7 Farben“ mit „Gut zusehen … Farbe 5 von 7“ oder „Jetzt nachtippen“ und darunter `PadGrid` `large`; rechts `PlayersStillIn` und der Regeltext. In `result` das Ergebnis groß. Container-Einheiten nach „Die Fernseher-Ansicht“. |

Am Tisch und online laufen dieselben Bausteine.

### 6. Tests

| Ebene | Gegenstand | Infrastruktur |
|---|---|---|
| Unit | `Taps` (richtig, falsch, geschafft, doppelt, nach Ausscheiden), `Verdict` (alle Szenarien aus „Ende der Runde“ und „Wertung“, mit entfernten Spielern), Folge aus festem `seed` | JUnit, keine |
| Unit | `ColourSequenceRoundType`: Ablauf über `handle` mit festen Zeitpunkten (Schritte des Vorspielens, Zeitlimit, Pause, Ergebnis), Mindestabstand über `acted.at`, `allows`, `checkInput`, `viewFor` je Phase (keine Folge, `myTaps` nur eigene), `pointsOnceOver`, Speichern und Lesen des Zustands mit Jackson, Einstellungen mit Grenzen | JUnit |
| Raum | Eine Runde im Raum mit Anhalten mitten im Vorspielen und beim Nachtippen, Entfernen, spätem Beitritt und Neustart | Raum-Tests der Plattform als Vorbild |
| Oberfläche | `PadGrid` (Zeichen, Leuchten), `PhoneView` (Vorspielen mit und ohne `showOnPhones`, Tippen mit lokaler Stelle und 100 ms Sperre, Ablehnung, geschafft, raus), `SpectatorView`, `summary`, `SettingsFields`, `sounds` und `avatarCues`, `useSpectatorSound` mit Klängen eines Rundentyps | Vitest mit Testing Library, `FakeAudioContext` |
| Browser | Eine kurze Runde (Startlänge 2, Höchstlänge 3) mit zwei Handys und einer Zuschaueransicht: Folge sehen, nachtippen, einer vertippt sich, Ergebnis, Punkte | Playwright wie `estimation-duel.spec.ts`; die Folge liest der Test aus den Sichten beim Vorspielen mit |

## Risks / Trade-offs

- [Vorspielen über den Server erzeugt viele Änderungen des Raums: je Feld zwei Schritte, bei 3 bis 12 Feldern rund 160 gespeicherte Zustände je Runde] → Ähnlich der Turmverteidigung (180 Takte); der Zustand ist klein (Folge, je Spieler ein paar Zahlen). Wird Speichern zu langsam, ist das eine Änderung der Plattform, nicht des Spiels.
- [Netzschwankungen lassen das Leuchten ungleichmäßig wirken] → Leuchten 0,5 s und Pause 0,25 s sind lang gegenüber üblicher Laufzeit im Heimnetz; die Stelle „Farbe 5 von 7“ steht immer dabei. Probespiel prüft das.
- [Ein Tipp kurz vor Ablauf kommt wegen der Laufzeit zu spät an] → Das Zeitlimit ist großzügig (mindestens 6 s) und Schnelligkeit zählt sonst nicht; der Zeitbalken der Plattform zeigt die Serverzeit.
- [Mit „Folge auch auf den Handys: nein“ und ohne Fernseher sieht niemand die Folge] → Die Einstellung heißt im Formular eindeutig und die Kurzbeschreibung sagt „nur am Fernseher“; Standard ist ja.
- [Wer die Sicht im Browser mitliest, sieht beim Vorspielen das leuchtende Feld auch bei „nein“] → Das zeigt der Fernseher ohnehin allen; die eigentliche Gedächtnisleistung beim Nachtippen bleibt geschützt, weil die Folge dann in keiner Sicht steht.
- [Mitschreiben auf Papier] → Nicht zu verhindern; ein Spiel unter Freunden.
- [Teams ungleich groß: Das größere Team hat mehr Chancen auf den letzten Spieler] → Wie in anderen Rundentypen nicht ausgeglichen; ein Ausgleich wäre eine spätere Erweiterung.
- [Die festen Zeiten passen nicht] → Alle in `ColourSequenceRules`; ein Probespiel (Task 2.6) darf sie anpassen, mit Anpassung der Szenarien.
- [Die kleine Erweiterung `sounds` berührt den Vertrag der Oberfläche] → Optional, ohne Wirkung auf andere Rundentypen; beschrieben in `docs/rundentypen.md`. Die Töne auf Handys bleiben bei #66.

## Migration Plan

1. Keine Datenbankänderung. Mit der neuen Version steht „Farbfolge“ in der Auswahl der Rundentypen.
2. Rückweg: die Vorversion starten. Ein Raum mit einem Eintrag „Farbfolge“ in der Playlist lässt sich dort nicht wiederherstellen, weil der Rundentyp fehlt; solche Einträge vorher entfernen.
