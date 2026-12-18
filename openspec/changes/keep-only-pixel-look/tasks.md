# Tasks

## 1. Server

- [x] 1.1 `RoomLook` nur noch mit `PIXEL`; Räume mit gespeichertem Primetime oder Comic-Pop öffnen in Pixel. Prüfbar: `PostgresRoomStoreTest`.
- [x] 1.2 `SetRoomLook` und `Room.withLookSetBy` entfernen; die Nachricht wird als unverständlich abgelehnt. Prüfbar: `RoomLookAcceptanceTest`.

## 2. Web

- [x] 2.1 `PrimetimeBackdrop`, `ComicPopBackdrop`, `showsABroadcast` und ihre Tests entfernen; `LOOKS` hat nur Pixel. Prüfbar: `looks.test.tsx`.
- [x] 2.2 Variablen, Bühnen und Bausteine von Primetime und Comic-Pop aus `web/src/index.css` entfernen.
- [x] 2.3 Look-Wahl im Abschnitt „Raum“ entfernen. Prüfbar: `RoomSection.test.tsx`, `App.test.tsx`.
- [x] 2.4 E2E: `comic-pop.spec.ts` entfernen, übrige Prüfungen laufen in Pixel; `room-look.spec.ts` prüft, dass alle Geräte Pixel zeigen und es keine Wahl gibt.

## 3. Dokumentation

- [x] 3.1 README ohne Abschnitt „Looks“ und ohne Bilder in Primetime und Comic-Pop; `docs/entwicklung.md`, `docs/rundentypen.md` und `scripts/readme-screenshots.cjs` angepasst.
