# Tasks

## 1. Ein Spieler schaltet die Show-Klänge auf seinem Gerät ein und hört die Show

- [x] 1.1 Eingeschaltet spielt das Gerät Klänge, Stimme und Musik wie der Fernseher, ausgeschaltet nichts und ohne Aufnahmen zu laden. Prüfbar: `web/src/sound/useOwnShowSound.test.tsx`.
- [x] 1.2 Der Schalter steht in jeder Phase in der Leiste unten oder im Menü, ist zunächst aus und wirkt über ein Neuladen hinaus. Prüfbar: `web/src/components/ShowSoundSwitch.test.tsx`, `web/e2e/own-device-sound.spec.ts`.

## 2. Das Gerät schweigt, wenn der Ton stören würde

- [x] 2.1 Im Hintergrund und während einer gesprochenen Antwort bleibt es still. Prüfbar: `web/src/sound/useOwnShowSound.test.tsx`.

## 3. Dokumentation

- [x] 3.1 `README.md`, `docs/entwicklung.md` und `docs/rundentypen.md` beschreiben, wo die Show klingt.
