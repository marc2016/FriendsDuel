# Proposal

Issue: #126

## Why

Das Zeichenspiel (#20, Change `add-drawing-game`) zeigt eine Zeichnung, die mehrmals pro Sekunde wächst, live auf allen Geräten. Heute speichert die Plattform nach jeder angenommenen Aktion den Raum und schickt jedem Gerät seine ganze Sicht; Eingaben haben höchstens 200 Zeichen, und es gibt keine Aktion für eine Zeichenfläche. Jedes Strichstück würde so den Raum speichern und allen die ganze Zeichnung neu schicken. Ein Spiel darf den Vertrag nicht selbst erweitern („Was die Spiele nicht ändern“), deshalb kommt die Erweiterung als eigene, vorgezogene Änderung.

## What Changes

- **Aktion `DRAW`:** Bedienung einer Zeichenfläche des Rundentyps, ein Strichstück als `text` oder ein Befehl als `choice`. Die Plattform zeigt dafür kein eigenes Bedienelement.
- **Längere Eingabe für `DRAW`:** Die Schutzgrenze der Plattform ist bei `DRAW` 2.000 statt 200 Zeichen.
- **Leichter Schritt:** `RoundStep.light(state, effects)` übernimmt den Zustand und schickt nur die Effekte, keine Sichten. Der Raum wird 2 Sekunden nach dem ersten ungespeicherten leichten Schritt gespeichert, spätestens mit dem nächsten gewöhnlichen Schritt und beim Herunterfahren. Endet die Runde mit dem Schritt, gilt er als gewöhnlich.
- **Alle Effekte seit der letzten Sicht:** `useShowMomentsSinceView` liefert sie in Reihenfolge, auch auf Geräten ohne Animationen.
- **Dokumentation:** `docs/rundentypen.md` beschreibt Aktion, Grenze, leichte Schritte und den Hook.

Für bestehende Rundentypen ändert sich nichts.
