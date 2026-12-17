# Tasks

## 1. Server kennt Pixel als Standard-Look

- [x] 1.1 `RoomLook.PIXEL` („pixel“); neue Räume, Räume ohne Look und Räume mit unbekanntem Look haben Pixel. Prüfbar: `RoomTest`, `PostgresRoomStoreTest`, `RoomLookAcceptanceTest`.

## 2. Web zeigt Pixel

- [x] 2.1 `PixelBackdrop` mit `pixelStage.ts` (Bild breit und hoch, Scanlines), Eintrag als erster Look in `LOOKS`, `DEFAULT_LOOK = 'pixel'`. Prüfbar: `looks.test.tsx`, `PixelBackdrop.test.tsx`.
- [x] 2.2 Variablen und Bausteine unter `[data-look='pixel']` in `web/src/index.css`, Schriften Pixelify Sans und Press Start 2P. Fernseher nutzt den Broadcast-Aufbau (`showsABroadcast`), Handy den Runden-Aufbau von Primetime.
- [x] 2.3 E2E: Pixel in den Prüfungen für jeden Look (Kontrast, Scrollen, Überdeckung); Tests, die Primetime prüfen, wählen Primetime ausdrücklich.
