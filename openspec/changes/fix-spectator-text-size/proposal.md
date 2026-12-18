# Proposal

Issue: #13

## Why

Die Zuschaueransicht ist im Spiel am Tisch der gemeinsame Hauptbildschirm (`docs/spielmodi.md`). Nicht jeder hat dafür einen Fernseher: Oft steht ein Tablet oder ein Laptop auf dem Tisch. Auf allem unter einem 1080p-Fernseher wird aber viel Text der Runde unlesbar klein. Gemessen beim Umfragebrett:

| Ansicht | „Topf“, „Strikes“, „Punkte dieser Runde“ | „Frage 1 von 3“ |
|---|---|---|
| 768 × 1024 (Tablet hochkant) | 6,5 px | 7 px |
| 1024 × 768 (Tablet quer) | 7,3 px | 8 px |
| 1280 × 800 (Laptop) | 8 px | 8,7 px |
| 1920 × 1080 (Fernseher) | 13,9 px | in Ordnung |

Bei 1024 × 768 wird außerdem „Am Zug: Anna“ zu „Am Zug: An…“ gekürzt. Wer am Tisch nicht lesen kann, wer dran ist und wie viel im Topf liegt, kann die Runde am Hauptbildschirm nicht verfolgen. Das betrifft alle drei Looks (Pixel, Primetime, Comic-Pop) und beide Rundentypen mit eigener Fernseher-Ansicht.

## What Changes

- **Mindestgröße für Text der Runde:** In der Zuschaueransicht ist kein Text der laufenden Runde kleiner als 16 Pixel, auch Beschriftungen wie „Topf“, „Strikes“, „Punkte dieser Runde“ und „Frage x von y“. Auf größeren Bildschirmen wächst der Text wie bisher mit.
- **„Am Zug“ zeigt Spitznamen ganz:** Der Fuß der Runde kürzt keinen Spitznamen. Passt eine Zeile nicht, bricht sie um.
- **Lesbar auf Tablet und Laptop:** Die Zuschaueransicht bleibt auf einem Tablet quer (1024 × 768) und einem Laptop (1280 × 800) ohne Scrollen und ohne abgeschnittene Beschriftungen; hochkant (768 × 1024) gelten dieselben Mindestgrößen.
- **Regel für alle Rundentypen:** Der Vertrag für Rundentypen nennt die Mindestgröße, damit auch künftige Spiele sie einhalten.

Nicht Teil dieser Änderung:

- Das gekürzte Abzeichen „Raum-Admin“ unter den Figuren auf den Podesten. Das löst Issue #14 für alle Podeste, auf Handy und Fernseher.
- Ein eigenes Layout für Tablets oder eine Einstellung für die Schriftgröße.
- Die Handy-Ansichten der Spieler.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `spectator-display`: Die Anforderung „Für die Ferne lesbar“ gilt nicht mehr nur für einen Fernseher mit 1920 × 1080, sondern auch für Tablet und Laptop, mit einer Mindestgröße für Text der Runde und vollständigen Spitznamen bei „Am Zug“.

## Impact

- **Oberfläche:** die Zuschaueransichten von Umfragebrett und Filmplakaten, die gemeinsamen Show-Bausteine (Plakette, Zähler) und der Fuß der Runde auf der Zuschaueransicht, in allen Looks.
- **Dokumentation:** `docs/rundentypen.md`, Abschnitt „Die Fernseher-Ansicht“, nennt die Mindestgröße.
- **Server:** keine Änderung.
- **Abhängigkeiten:** keine. Issue #14 behebt das Abzeichen auf den Podesten unabhängig davon.
