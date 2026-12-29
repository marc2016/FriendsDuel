# Proposal

Issue: #428

Teil der 3D-Show mit Godot (#436), baut auf dem Gerüst (#423) und den Figuren (#424) auf.

## Why

Punktestand und Finale sind die Höhepunkte des Abends und sollen in der 3D-Show auch in 3D zu sehen sein. Schwächere Geräte, vor allem Fernseher, sollen dabei nicht ruckeln.

## What Changes

- **Punktestand:** Die Teams stehen auf Podesten, die so hoch fahren wie ihre Punkte, während die Punkte hochzählen.
- **Finale:** Die Sieger jubeln auf einer goldenen Bühne, der Moderator bringt den Pokal, und jeder Sieger stemmt ihn einmal. Nach einem Unentschieden steht er zwischen den Teams. Konfetti fällt in Gold und den Farben der Sieger.
- **Reaktionen in Teamfarben:** Bekommt ein Team in einer Runde Punkte, sprüht Konfetti in seiner Farbe über sein Pult.
- **Ladebild:** Eine kleine Karte zeigt, wie weit die 3D-Show geladen ist; bis dahin läuft Trickfilm.
- **Qualitätsstufen:** Ein zu langsames Gerät senkt die Qualität in zwei Stufen selbst und wechselt zu Trickfilm, wenn auch das nicht reicht. Die Stufe merkt sich das Gerät.

## Capabilities

### Modified Capabilities

- `room-looks`: Punktestand, Finale und Qualitätsstufen der 3D-Show.

## Impact

- `stage3d/finale/`, `stage3d/quality/`, kleine Stellen in `stage3d/main.gd` und `stage3d/studio/`.
- Web: `web/src/looks/stage3d/`. Server, Nachrichten und Handys bleiben, wie sie sind.
- Alle Modelle entstehen im Code, es kommt nichts Fremdes dazu.
