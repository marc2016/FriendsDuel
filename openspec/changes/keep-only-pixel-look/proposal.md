# Proposal

Issue: #85

## Why

Marc will sich nur noch auf den Pixel-Look konzentrieren. Primetime und Comic-Pop kosten bei jeder neuen Ansicht und jedem neuen Spiel Arbeit und Tests, ohne dass jemand sie spielt.

## What Changes

- **Nur noch ein Look:** Pixel. Primetime und Comic-Pop fallen weg: Bühnen, Variablen und Bausteine in `web/src/index.css`, der Fernseher ohne Kopfleiste (Comic-Pop) und alle Tests dazu.
- **Keine Look-Wahl mehr:** Der Abschnitt „Raum“ im Raum-Menü zeigt keine Auswahl mehr. Die Nachricht `setRoomLook` gibt es nicht mehr; der Server versteht sie nicht.
- **Alte Räume:** Ein Raum, der mit Primetime oder Comic-Pop gespeichert ist, öffnet nach dem Neustart in Pixel.
- Die Plattform behält den Look als Eigenschaft des Raums (`look` in `roomView` und `roomFound`, `data-look` am Dokument), damit ein späterer Look wieder dazukommen kann.

## Capabilities

### Modified Capabilities

- `room-looks`: genau ein Look, Pixel; der Raum-Admin wählt keinen Look mehr.

## Impact

- Server: `RoomLook` hat nur noch `PIXEL`; `SetRoomLook` und `Room.withLookSetBy` entfallen.
- Web: `PrimetimeBackdrop`, `ComicPopBackdrop`, `showsABroadcast` und die Look-Wahl in `RoomSection` entfallen.
- README und `docs/`: Abschnitt „Looks“ und die Bilder in Primetime und Comic-Pop entfallen.
- Das Intro mit rotem Teppich (`add-red-carpet-intro`) läuft vor jedem Abend, nicht mehr nur im Look Pixel; sein Szenario „Andere Looks ohne Intro“ entfällt beim Archivieren.
- Die noch nicht archivierten Änderungen `add-broadcast-primetime-look`, `add-pixel-look` und `add-pixel-avatars` beschreiben die Anforderung „Verfügbare Looks“ noch mit mehreren Looks. Beim Archivieren gilt der Stand dieser Änderung.
