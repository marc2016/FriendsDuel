# Proposal

Issue: #384

## Why

Bisher wählt nur der Raum-Admin den Look, und zwar für den ganzen Raum. Christian möchte, dass jeder Spieler seinen Look selbst wählt, schon auf der Startseite und an derselben Stelle wie den CRT-Filter.

## What Changes

- **Eigener Look je Gerät:** Auswahl „Look“ auf der Startseite und im Dialog „Konto“, neben dem CRT-Filter. Das Gerät merkt sich die Wahl, und sie geht dem Look des Raums vor.
- **„Wie im Raum“ ist der Standard:** Ohne eigene Wahl folgt das Gerät wie bisher dem Raum und zeigt ohne Raum Pixel.
- **Alle Seiten des Spielers** zeigen den eigenen Look, auch Startseite, Bibliothek, Profil und Bestenliste.
- **Fernseher folgt dem Raum:** Die Zuschaueransicht behält den Look, den der Raum-Admin wählt.

Nicht Teil dieser Änderung:

- Weitere Looks. Neue Looks erscheinen von selbst in der Auswahl.
- Den eigenen Look mit dem Konto auf andere Geräte mitnehmen.

## Capabilities

### Modified Capabilities

- `room-looks`: Ein Gerät kann den Look des Raums für sich überschreiben.

## Impact

- **Oberfläche:** `web/src/looks/ownLook.ts`, `OwnLookSetting`, `App`, Startseite, Dialog „Konto“, Hinweis in der Look-Wahl des Raum-Admins.
- **Server und Protokoll:** keine Änderung.
