# Proposal

Issue: #278

## Why

FriendsDuel hat Spiele, in denen man rät, schätzt und buzzert, aber keines, in dem ein Team gemeinsam überlegt, was zuerst kam. „War das vor oder nach der Mondlandung?“ versteht jeder sofort, und jeder kann mitreden, ohne ein Jahr zu wissen.

## What Changes

- **Neuer Rundentyp „Zeitstrahl“:** Die Teams ordnen abwechselnd Karten mit Ereignissen in einen gemeinsamen Zeitstrahl ein.
- **Entscheiden im Team:** Jeder wählt eine Lücke, alle sehen die Tipps, die Mehrheit zählt.
- **Klauen:** Liegt ein Team falsch, darf das andere die Karte für die halben Punkte einordnen.
- **Doppelte Punkte in der zweiten Hälfte,** denn dann gibt es viele Lücken.
- **600 Karten in acht Paketen,** jede Jahreszahl gegen den genannten Wikipedia-Artikel geprüft, mit einem Satz zur Auflösung und einem kleinen Pixelbild.
- **Bots** spielen mit, auch die denkenden.
- **Online und am Tisch:** Fernseher und Rechner zeigen den Strahl quer, das Handy zeigt ihn als Liste.

Nicht Teil dieser Änderung: ein eigener Strahl je Team, eigene Karten der Spieler, Bilder von Wikipedia auf den Karten.

## Capabilities

### New Capabilities

- `timeline-round`: der Rundentyp „Zeitstrahl“ mit Katalog, Einstellungen, Einordnen, Klauen, Wertung, Bots und Sichten.

### Modified Capabilities

Keine.

## Impact

- **Server:** neue Pakete `de.friendsduel.timeline` (Karten und Katalog) und `de.friendsduel.round.timeline` (Regeln).
- **Datenbank:** zwei Migrationen mit den Tabellen `timeline_packs`, `timeline_cards` und `timeline_usage` und den Karten.
- **Oberfläche:** Bausteine unter `web/src/rounds/timeline`; die Kartenbilder schreibt `scripts/covers/timeline-cards.cjs`.
- **Vertrag der Rundentypen:** keine Änderung.
