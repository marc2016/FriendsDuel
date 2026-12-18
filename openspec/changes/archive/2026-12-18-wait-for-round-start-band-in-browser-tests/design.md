# Design

## Context

Siehe proposal.md – Why und die Spec `test-setup` für das verlangte Verhalten. Ausgangslage im Code:

- `web/src/components/RoundStartBand.tsx` zeigt das Band „RUNDE n von m“ mit Countdown, sobald die Show-Nachricht `roundStarted` eintrifft, und blendet es nach `SHOWN_MILLIS` = 2000 ms wieder aus (`usePlayingShowMoment`). Es liegt `absolute` über dem Kopf der Rundenansicht (Handy: `MatchPage`, Fernseher: `SpectatorPage` mit `large`), ist `aria-hidden` und `pointer-events-none` und erscheint mit `animate-pop` (600 ms, Deckkraft und Größe ändern sich).
- Der Server schickt `roundStarted` als eigene Nachricht (`TransitionEffects` → `RoomProjection`), getrennt vom neuen Zustand des Raums. Auf welchem Gerät sie wann ankommt, ist nicht festgelegt.
- `every-look.spec.ts` (`playEveningOfSurveyBoardAndPosters`) klickt „Nächste Runde starten“ und wartet dann mit `expect(roundStartBandOf(page)).toBeHidden()` für Anna, Ben und den Fernseher. `toBeHidden` ist sofort erfüllt, wenn das Band noch gar nicht da ist. Danach prüft der Test nur die Hilfeliste des Fernsehers und ruft in der Phase „Filmplakate“ `settled(page)` und `expectTextContrastOfAtLeast4_5(page)`.
- `settled` (`web/e2e/helpers.ts`) wartet nur auf laufende Animationen, die es schon gibt. Erscheint das Band erst danach, prüft axe den Text des Bands mitten in `animate-pop` bei verminderter Deckkraft und meldet `color-contrast` für „RUNDE 2 von 2“. Das ist die Ursache des Fehlers in PR #36: ein Wettlauf zwischen Ankunft von `roundStarted` und den Prüfungen, kein Farbfehler.
- Dasselbe Muster (`toBeHidden` oder `toHaveCount(0)` direkt nach dem Start einer Runde) steht in `every-look.spec.ts` (2 Stellen), `comic-pop.spec.ts` (2), `same-show.spec.ts` (2), `spectator.spec.ts` (4), `poster-round.spec.ts` (1), `appearance.spec.ts` (3) und `match.spec.ts` (1). `match.spec.ts` prüft an einer Stelle schon richtig: erst `toHaveText(/RUNDE 2 von 2/)`, dann verschwunden.

## Goals / Non-Goals

**Goals:**

- Keine Prüfung nach dem Start einer Runde läuft, bevor das Startband auf allen beteiligten Geräten erschienen und wieder verschwunden ist.
- Eine Stelle im Code der Browser-Tests regelt das Warten; die Tests rufen sie nur auf.
- Ein trotzdem sichtbares Startband führt zu einer verständlichen Meldung.

**Non-Goals:**

- Keine Änderung an `RoundStartBand` oder der Oberfläche.
- Kein Ausnehmen des Bands aus axe und kein Ausblenden per Stil im Test.
- Keine `retries` in `playwright.config.ts`.

## Decisions

### 1. Helfer `roundStartBandPlayed` in `web/e2e/lobby.ts`

Neben `roundStartBandOf` kommt ein Helfer, der für eine Runde und eine Liste von Geräten wartet:

| Schritt | Verhalten |
|---|---|
| 1. Erschienen | Auf allen Geräten gleichzeitig (`Promise.all`) zeigt das Band „RUNDE n von m“. Gleichzeitig, weil das Band auf jedem Gerät nur 2 s steht und ein Warten Gerät für Gerät beim dritten Gerät das Band schon verpasst haben könnte. |
| 2. Verschwunden | Danach auf allen Geräten gleichzeitig kein Band mehr (`toHaveCount(0)`). |
| Zeitlimit | 10 s je Schritt, wie die heutigen Aufrufe; das Band selbst steht 2 s. |

Die Runde wird als Nummer und Zahl übergeben, damit der Helfer nicht ein übrig gebliebenes Band einer früheren Runde für das richtige hält.

Begründung: Das Erscheinen ist das einzige Signal, das sicher nach der Ankunft von `roundStarted` liegt; der Zustand des Raums kommt mit einer anderen Nachricht. Das Band selbst bleibt unverändert, und der Helfer prüft nebenbei weiter, dass jedes Gerät den Start sieht.

### 2. Betroffene Stellen nutzen den Helfer

Jede Stelle, die heute direkt nach „Abend starten“ oder „Nächste Runde starten“ auf ein verschwundenes Band wartet, ruft stattdessen den Helfer mit der Runde und allen Geräten, die danach geprüft werden. Stellen, deren Gerät das Band nicht zu sehen bekommt (etwa weil es erst nach dem Start der Runde dazukommt), wählt die Umsetzung aus: dort bleibt das Warten auf „kein Band“, und ein Kommentar sagt, warum. Ob eine Stelle das Band sieht, zeigt sich beim Umstellen am Test selbst: Der Helfer schlägt dort fehl.

### 3. Kontrastprüfung meldet ein sichtbares Startband

`expectTextContrastOfAtLeast4_5` prüft vor axe, dass auf der Seite kein Startband steht, mit der Meldung „Startband der Runde ist noch sichtbar; vorher auf das Ende des Startbands warten“. Ein künftiger Test, der den Helfer vergisst, scheitert dann zuverlässig mit dieser Meldung oder läuft grün, statt zufällig einen Kontrastfehler zu melden. `overlappingPiecesOn` braucht das nicht; es übergeht das Band schon als dekorative Einblendung.

### 4. Tests

| Ebene | Gegenstand | Infrastruktur |
|---|---|---|
| Browser | Der Helfer in `helpers.spec.ts`: wartet in einem echten Abend auf Erscheinen und Verschwinden auf Handy und Fernseher; schlägt mit Meldung fehl, wenn für eine falsche Rundennummer gewartet wird | Playwright wie die übrigen Helfer-Tests |
| Browser | Die Kontrastprüfung scheitert mit der Meldung zum Startband, wenn sie während des Bands läuft | Playwright, `helpers.spec.ts` |
| Browser | Wiederholte Läufe von `every-look.spec.ts` ohne Fehler | `--repeat-each` lokal, Ergebnis im PR |

### 5. Helfer `boardRevealPlayed` für das Umdrehen eines Platzes

Nachtrag nach dem Fehler in PR #64: Der Kontrasttest für Comic-Pop meldete in der Phase „Umfragebrett mit Antwort“ für die Platznummer „1“ auf dem Fernseher ein Kontrastverhältnis von 0 (axe `incomplete`, `shortTextContent`, weil axe keinen Hintergrund fand). Ursache ist derselbe Wettlauf wie beim Startband: Der Server schickt erst den Zustand mit dem Ergebnis „vom Raum-Admin anerkannt: Platz 1“ und danach die Show-Nachricht `revealed` (`Participants.tellEveryoneIn`, „Effects follow the view“). Erst diese setzt in `StudioBoard` einen neuen `key` und startet `animate-flip-in` (700 ms, `rotateX(-90deg)`) und `animate-points-in` (350 ms Verzögerung, 450 ms). Der Test wartete nur auf den Text, und `settled` fand noch keine laufende Animation; axe prüfte dann den Platz mitten im Umdrehen.

Der Helfer wartet auf jedem übergebenen Fernseher gleichzeitig, bis am Platz mit der Nummer eine Animation `flip-in` hängt und alle Animationen des Platzes `finished` sind. Das geht, weil beide Animationen mit `both` ihren Endzustand halten und daher nach dem Ende in `getAnimations()` bleiben. Bei `prefers-reduced-motion: reduce` gibt es kein Umdrehen; der Helfer wartet dann nicht. Die Handys bekommen jede Show-Nachricht vor dem Fernseher; ihr `animate-pop` hinterlässt keine Spur und läuft, wenn der Fernseher fertig ist, höchstens noch, sodass `settled` es abwartet. Die Oberfläche, die axe-Regeln und die Grenze 4,5 zu 1 bleiben unverändert.

## Risks / Trade-offs

- [Ein sehr langsamer Rechner verpasst das 2-Sekunden-Band] → Die Geräte warten gleichzeitig, und Playwright prüft in kurzen Abständen; ein verpasstes Band führt zu einem klaren Fehler „Band nicht erschienen“, nicht zu einem falschen Grün.
- [Ein Gerät bekommt `roundStarted` nie, etwa nach einem Wiederverbinden] → Dann schlägt der Helfer fehl; das wäre ein echter Fehler der Oberfläche und gehört gemeldet.
- [Die Tests werden etwas länger] → Je Rundenstart höchstens die 2 s des Bands, die die Tests bisher schon meist abwarteten.
- [Die Capability `test-setup` entsteht auch in #15] → Beide Änderungen fügen nur Anforderungen mit verschiedenen Namen hinzu; wer später archiviert, ergänzt die schon vorhandene Spec.
