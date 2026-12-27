# Design

## Context

Das Spiel lebt vom Vorausplanen, nicht vom Glück oder von der Geschicklichkeit. Bis zu zehn Spieler sollen nicht aufeinander warten müssen.

## Goals / Non-Goals

**Goals:** Regeln in einem Satz je Boden, gleich starke Karten für alle, niemand hängt fest, auf dem Handy ohne Scrollen spielbar.

**Non-Goals:** eine Flugsimulation, Zufall beim Schlag.

## Decisions

1. **Alle spielen gleichzeitig.** Reihum würden zehn Spieler fast nur zusehen.
2. **Ein Schlag trifft immer genau.** Der Zufall steckt nur in den ausgeteilten Karten, sonst ließe sich nicht haushalten.
3. **Jede Hand hat die Summe 15.** Jeder hat andere Karten, aber niemand bessere.
4. **Der Stups.** Jede Karte bewegt den Ball auch um ein Feld. Ohne ihn könnte jemand mit nur noch hohen Karten neben dem Loch festsitzen.
5. **Der Server nennt zu jeder Karte ihre Felder.** So stehen die Regeln nur an einer Stelle, und das Gerät zeigt sie nur an.
6. **Bahnen sind Zeichnungen im Code,** 9 × 11 Felder im Hochformat, damit ein Feld auf dem Handy groß genug zum Antippen ist.
7. **SVG statt Phaser.** Es bewegt sich nur ein Ball je Schlag, dafür reicht ein Übergang.
8. **Durchschnitt je Spieler,** damit ungleich große Teams gerecht verglichen werden.
9. **Bots planen ihre ganze Hand voraus** und spielen je nach Stufe öfter oder seltener den besten Schlag.

## Risks / Trade-offs

- **Weite, Zeit und Par sind an Bots abgestimmt, nicht an Menschen** → Testspiel, die Zeit ist einstellbar.
- **Viele Bälle auf einem Feld** → sie liegen nebeneinander, und nur ein Name mit der Zahl der anderen steht dabei.
