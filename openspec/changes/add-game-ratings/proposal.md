# Proposal

Issue: #421

## Why

Niemand weiß heute, welche Spiele gut ankommen. Christian möchte, dass die Mitspieler jedes Spiel direkt danach mit Sternen bewerten können und der Durchschnitt im Admin-Bereich steht.

## What Changes

- **Einstellung „Spiele bewerten“** im Raum-Menü unter „Spiele“, jederzeit änderbar, nur für den Raum-Admin, dazu die Anzeigedauer (5 bis 30 Sekunden, Standard 8). Standard: aus.
- **Pop-up nach jedem Spiel:** Ist die Einstellung an, fragt nach jedem zu Ende gespielten Spiel ein Pop-up jeden Mitspieler nach 1 bis 5 Sternen.
- **Durchschnitt im Admin-Bereich:** Der Abschnitt „Spiele“ zeigt neben jedem Spiel die Durchschnittsbewertung und die Zahl der Bewertungen.

Nicht Teil dieser Änderung: Bewertungen in der Spielebibliothek oder im Raum anzeigen, Bewertungen zurücksetzen.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `room-settings`: Neue Anforderung „Einstellung Spiele bewerten“.
- `match-flow`: Neue Anforderung „Mitspieler bewerten das Spiel“.
- `site-admin`: Neue Anforderung „Durchschnittsbewertung je Spiel“.

## Impact

- **Server:** Raum-Einstellung und laufende Bewertung am Raum, neue Tabelle `game_ratings`.
- **Protokoll:** `RoomView.ratings`, `RoomView.rating`, Nachrichten `setRatingSettings` und `rateGame`, `SiteGameView` mit Durchschnitt und Anzahl.
- **Oberfläche:** Pop-up auf den Geräten der Spieler, Schalter im Raum-Menü, Sterne im Admin-Bereich.
