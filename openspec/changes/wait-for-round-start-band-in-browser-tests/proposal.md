# Proposal

Issue: #39

## Why

Der Browser-Test „Kontrast in jeder Phase“ für den Look Primetime (`web/e2e/every-look.spec.ts`, Phase „Filmplakate“) schlug in PR #36 einmal fehl und lief beim erneuten Start grün. axe meldete zu wenig Kontrast für „RUNDE 2 von 2“, also für das Startband der Runde, das gerade erschien, während der Test prüfte. PR #36 änderte nur Dokumentation; der Fehler lag im Test, nicht in der Oberfläche.

Ein Test, der zufällig fehlschlägt, kostet bei jedem PR einen erneuten Lauf und lehrt, rote Läufe zu übergehen. Dasselbe Muster („Startband ist weg“ prüfen, bevor es überhaupt erschienen ist) steht in mehreren Browser-Tests, die danach Kontrast, Überlappung oder Bewegung prüfen.

## What Changes

- **Startband erst kommen, dann gehen lassen:** Browser-Tests, die nach dem Start einer Runde etwas prüfen, das ein sichtbares Startband stören würde (Kontrast, Überlappung, Bewegung, Lage im Bild), warten, bis das Startband der richtigen Runde auf jedem beteiligten Gerät erschienen und wieder verschwunden ist. Heute warten sie nur, bis keines zu sehen ist, und das gilt schon, bevor das Startband erscheint.
- **Klare Meldung statt falschem Kontrastfehler:** Steht während einer Kontrastprüfung doch ein Startband im Bild, meldet der Test genau das, statt einen Kontrastfehler für den Text des Bands.
- **Gleiche Regel für alle betroffenen Tests:** Ein gemeinsamer Helfer der Browser-Tests übernimmt das Warten; die bestehenden Stellen nutzen ihn.

Nicht Teil dieser Änderung:

- Das Startband selbst, seine Dauer, sein Aussehen oder seine Farben. Es besteht die Kontrastprüfung, sobald es ruhig steht.
- Das Startband während der Prüfung ausblenden oder von der Prüfung ausnehmen. Das verdeckte Lücken, statt den Zeitpunkt zu klären.
- Andere zufällig fehlschlagende Tests, die nichts mit dem Startband zu tun haben.
- Wiederholungen fehlgeschlagener Tests (`retries`) einschalten.

## Capabilities

### New Capabilities

- `test-setup`: Wie die automatischen Tests ihre Umgebung und ihre Zeitpunkte bekommen. Diese Änderung legt dort fest, dass Browser-Tests nach dem Start einer Runde erst prüfen, wenn das Startband vorbei ist. Dieselbe Capability legt Issue #15 für die Testdatenbanken an; wer später archiviert, ergänzt sie.

### Modified Capabilities

Keine. Das Verhalten des Spiels und des Startbands ändert sich nicht.

## Impact

- **Browser-Tests:** `web/e2e/lobby.ts` (Helfer zum Startband), `web/e2e/helpers.ts` (Kontrastprüfung) und die Tests, die heute nur auf ein verschwundenes Startband warten: `every-look.spec.ts`, `comic-pop.spec.ts`, `same-show.spec.ts`, `spectator.spec.ts`, `poster-round.spec.ts`, `appearance.spec.ts`, `match.spec.ts`.
- **CI:** keine Änderung am Workflow; der Schritt „Browser tests“ wird verlässlicher.
- **Abhängigkeiten:** keine. Berührt sich mit #15 nur in der Capability `test-setup`.
