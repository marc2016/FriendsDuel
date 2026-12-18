# Design

## Context

Die Zuschaueransicht spielt schon Klänge zu Show-Momenten, nur für live empfangene Ereignisse (`web/src/sound/`, Punkte-Ereignis aus dem Raumzustand). Das Studio kommt aus #112; die Vorlage der Publikumsreihe liegt in `docs/ui-vorschlaege/fernsehstudio/studio.js` (`audienceRow`).

## Goals / Non-Goals

**Goals:** Publikum und Applaus allein in der Oberfläche, ausgelöst von vorhandenen Ereignissen.

**Non-Goals:** neue Server-Ereignisse, Teamfans, „Oooh“.

## Decisions

### Eigene Ebene statt Teil des Bühnenbilds
Das Publikum ist ein eigenes SVG im Pixelraster vor dem Boden, nicht in die Leinwand des Studios gemalt, weil es zwei Zustände (sitzen, klatschen) im Wechsel braucht. Zwei Bilder der Hände wechseln alle 200 ms. Höhe etwa 12 % des Bildschirms, unter den Punktetafeln, die davor liegen.

### Auslöser
Dieselbe Stelle, die heute den Punkte-Klang auslöst, startet den Applaus (3,5 s), Rundenende und Sieg einen Jubel (6 s). Weil nur live empfangene Ereignisse zählen, gibt es nach Neuladen keinen Applaus. Der Applaus-Klang ersetzt den heutigen Punkte-Klang; der Jubel beim Sieg startet nach dem Ende der Fanfare. Der Applaus läuft gleichzeitig mit dem Zwischenstand aus #130.

### Reduzierte Bewegung
Bei reduzierter Bewegung bleiben die Hände oben stehen statt zu wechseln; das Schild leuchtet trotzdem.

## Risks / Trade-offs

- [Publikum verdeckt Figuren am Rand] → Reihe nur zwischen den Punktetafeln dicht, an den Seiten niedriger.
