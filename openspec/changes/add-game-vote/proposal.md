# Proposal

Issue: #231

## Why

Der Raum-Admin muss heute die ganze Playlist allein zusammenstellen, sonst startet der Abend nicht. Marc möchte (23.12.2026), dass der Admin auch mit leerer Playlist starten kann und die Spieler dann in einer eigenen Runde selbst über die Spiele abstimmen. Der Admin muss das im Raum ausdrücklich einschalten.

## What Changes

- **Einstellung „Spielauswahl“** unter „Playlist“, nur in der Lobby und nur für den Raum-Admin: „Raum-Admin“ (Standard, wie bisher) oder „Die Spieler stimmen ab“.
- **Vier Verfahren:** Wunschzettel, Mehrheit, Stimmen verteilen, Lostopf. Dazu Zahl der Spiele, Stimmen pro Person und Zeit.
- **Abstimmung vor dem Abend:** Alle stimmen auf dem eigenen Gerät ab, der Fernseher zeigt den Stand. Danach werden die Gewinner gezeigt und der Abend beginnt.
- **Leere Playlist erlaubt**, sobald die Spieler abstimmen. Eingetragene Spiele bleiben gesetzt und kommen zuerst.

Nicht Teil dieser Änderung:

- Abstimmen zwischen zwei Spielen während des Abends.
- Veto gegen Spiele und eine eigene Vorauswahl der Spiele, die zur Wahl stehen.
- Einstellungen der gewählten Spiele; sie laufen mit ihren Standardwerten.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `room-settings`: Neue Anforderung „Einstellung Spielauswahl“.
- `match-flow`: Neue Anforderungen „Abstimmung über die Spiele“ und „Vom Ergebnis der Abstimmung zum Abend“.

## Impact

- **Server:** neue Raum-Einstellung, neue Phase des Raums zwischen Lobby und Abend.
- **Protokoll:** Raumzustand nennt Einstellung und Abstimmung; neue Nachrichten zum Einstellen, Abstimmen, Beenden und Abbrechen.
- **Oberfläche:** Einstellungen, Lobby, eigene Seite zum Abstimmen, Ansicht auf dem Fernseher.
- **Gespeicherte Räume:** Räume ohne die Einstellung behalten den Raum-Admin als Auswahl.
