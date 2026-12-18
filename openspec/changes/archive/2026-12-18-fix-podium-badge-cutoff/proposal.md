# Proposal

Issue: #14

## Why

Unter jeder Figur auf dem Podest stehen ihr Spitzname und Kennzeichen wie „Du“, „Raum-Admin“ und „Abwesend“. Auf einem Handy mit 360 × 640 Pixeln wird das Kennzeichen „Raum-Admin“ während der Runde zu „Rau…“ (Primetime) oder „Ra…“ (Comic-Pop) gekürzt, in Pixel mit seiner breiten Schrift noch stärker, und längere Spitznamen werden zu „Ann…“. Das wirkt kaputt statt bewusst verkürzt, und niemand erkennt mehr, wer den Raum leitet. Dasselbe passiert am Hauptbildschirm auf einem Tablet quer (1024 × 768), wo das Kennzeichen zu „Raum-Adm…“ wird (gemeldet in Issue #13).

## What Changes

- **Kennzeichen werden nie abgeschnitten:** Passt „Raum-Admin“ oder „Abwesend“ unter einer Figur nicht ganz hin, steht dort ein eindeutiges Symbol (Krone für Raum-Admin, durchgestrichener Stecker für Abwesend) mit demselben zugänglichen Namen. Passt der Text, bleibt er. „Du“ bleibt immer Text.
- **Spitznamen haben mehr Platz:** Unter einer Figur stehen Spitzname und Kennzeichen auf der Breite, die das Podest für bis zu vier Spieler je Reihe hergibt, auch wenn die Figuren klein bleiben. Ein Spitzname darf auf zwei Zeilen umbrechen; erst danach wird er mit „…“ gekürzt, und sein voller Name bleibt an der Figur abrufbar.
- **Gilt für alle Podeste und Looks:** Handy in Lobby, Runde und Rundenpause sowie die Podeste der Zuschaueransicht, in Pixel, Primetime und Comic-Pop.

Nicht Teil dieser Änderung:

- Größe und Anordnung der Figuren, Zahl der Figuren je Reihe und Höhe der Podeste.
- Neue Kennzeichen oder eine andere Bedeutung der bestehenden.
- Die Mindestgröße von Text in der Rundenansicht am Hauptbildschirm (Issue #13).

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `teams`: Die Anforderung „Team-Podeste auf dem Handy“ verlangt lesbare Kennzeichen und Spitznamen unter den Figuren statt abgeschnittener Texte.
- `spectator-display`: Die Anforderung „Podeste links und rechts, Spiel in der Mitte“ verlangt dasselbe für die Podeste am Hauptbildschirm.

## Impact

- **Oberfläche:** der Platz einer Figur auf dem Podest mit Spitzname und Kennzeichen, für alle Größen des Podests und alle Looks; ein Symbol für Raum-Admin und eines für Abwesend.
- **Server:** keine Änderung.
- **Abhängigkeiten:** keine. Issue #13 erwähnt das Kennzeichen am Fernseher und verweist auf diese Änderung.
