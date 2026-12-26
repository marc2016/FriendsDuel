# Proposal

Issue: #199

## Why

Der Moderator führt durch die Show, ist aber stumm: Wer am Tisch gerade nicht zum Fernseher schaut, verpasst Begrüßung und Ansagen. Marc möchte, dass er am Fernseher auch spricht.

## What Changes

- **Der Moderator spricht am Fernseher:** Er begrüßt die Spieler, sagt das nächste Spiel an, nennt den Zwischenstand, führt in die Pause und wieder hinaus, gratuliert am Ende und kommentiert ab und zu Punkte.
- **Mitgelieferte Aufnahmen:** Alle Sätze liegen fertig bei. Im Betrieb braucht es weder Schlüssel noch fremde Dienste.
- **Spitznamen bleiben in der Sprechblase:** Sie stehen vorher nicht fest und lassen sich deshalb nicht aufnehmen. Die gesprochene Begrüßung nennt nur das Team.
- **Leisere Musik:** Solange er spricht, tritt die Talkshow-Musik zurück.

Nicht Teil dieser Änderung:

- Stimme auf Handys und auf den Rechnern der Spieler im Online-Modus; dort gibt es bisher keine Show-Klänge.
- Sätze, die erst während des Abends entstehen, und das Vorlesen von Fragen.
- Ein eigener Schalter für die Stimme; der Tonschalter des Fernsehers gilt für alles.
- Das Publikum (#129).

## Capabilities

### New Capabilities

- `host-voice`: Wann der Moderator am Fernseher was sagt und wie sich seine Stimme mit den anderen Klängen verträgt.

## Impact

- **Oberfläche:** die Zuschaueransicht und ihre Klänge.
- **Mitgelieferte Dateien:** rund 75 kurze Aufnahmen, zusammen etwa 1 MB; geladen wird nur, was gerade gesagt wird.
- **Neue Spiele:** Jedes neue Spiel braucht eine Aufnahme seiner Ansage.
- **Server und Protokoll:** keine Änderung.
