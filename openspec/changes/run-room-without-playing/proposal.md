# Proposal

Issue: #455

## Why

Wer einen Raum eröffnet, muss bisher mitspielen. Sitzen zwei Leute auf der Couch und eröffnen den Raum am Fernseher, wäre der Fernseher ein dritter Spieler. Er soll den Abend stattdessen nur zeigen und verwalten.

## What Changes

- **Schalter „Ich spiele selbst mit“:** beim Eröffnen eines Raums, bei „Schnelles Spiel eröffnen“ und in der Lobby in den Raum-Einstellungen. An Fernsehern ist er von Anfang an aus.
- **Raum-Admin ohne Platz:** Er zählt nicht als Spieler, hat kein Team und stimmt nicht ab.
- **Steuern am Fernseher:** Sein Gerät zeigt die Zuschaueransicht und dazu die Knöpfe des Raum-Admins.

Nicht Teil der Änderung: ein Wechsel mitten im Abend und eine Fernsteuerung des Fernsehers vom Handy. Die Rolle Raum-Admin lässt sich wie bisher an ein Handy übergeben.

## Capabilities

### Modified Capabilities

- `rooms`: neue Anforderungen „Raum ohne Mitspielen führen“ und „Mitspielen in der Lobby umschalten“.
- `game-library`: neue Anforderung „Schnelles Spiel ohne Mitspielen“.

## Impact

Raum, Protokoll und Projektion auf dem Server, Startseite, Spieldetails, Zuschaueransicht und Raum-Einstellungen. Gespeicherte Räume ohne das neue Feld laden weiter.
