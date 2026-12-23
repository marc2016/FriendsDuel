# Design

## Context

Zwischen zwei Spielen zeigt jeder Bildschirm die Ansage aus #214. Sie braucht die breite Wand, für hohe Podeste ist darunter kein Platz.

## Goals / Non-Goals

**Goals:** Zwischenstand und Siegerehrung im Studio auf Fernseher, PC und Handy.

**Non-Goals:** Änderungen am Server, neue Wartezeiten für die Spieler.

## Decisions

### 1. Der Zwischenstand ist eine kurze Szene vor der Ansage
Er dauert sechs Sekunden und läuft nur im Browser. „Annehmen“ und „Nächste Runde starten“ sind von Anfang an da, niemand muss warten.

### 2. Nur wer das Spielende gesehen hat, sieht ihn
`useStandings` merkt sich den Wechsel von der Runde in die Pause. Wer neu lädt, sieht gleich die Ansage.

### 3. Die Höhe folgt dem Anteil am besten Team
Das führende Team steht ganz oben, das andere so hoch wie sein Anteil an dessen Punkten. Null und Minuspunkte bleiben am Boden. In niedrigen Fenstern werden die Podeste flacher.

### 4. Rot bleibt links, Blau rechts
Bei der Siegerehrung steht das andere Team auf seiner gewohnten Seite und der Moderator gegenüber. Bei Gleichstand stehen beide Teams an ihren Seiten.
