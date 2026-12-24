# Proposal

Issue: #266

## Why

Der Look Pixel erinnert an alte Spielautomaten, das Bild selbst ist aber glatt wie auf jedem modernen Schirm. Marc wünscht sich ein Röhrenbild (CRT) über dem Pixel-Look, das sich abstellen lässt, weil nicht jeder Bildzeilen mag.

## What Changes

- **CRT-Filter über Pixel:** Bildzeilen, feine Farbstreifen, ein leichtes Leuchten in der Mitte und dunklere, abgerundete Ränder über dem ganzen Bild, auch über Spielen und Dialogen. Er ist an, bis ihn jemand ausschaltet.
- **Abstellbar je Gerät:** Schalter „CRT-Filter“ auf der Startseite, im Dialog „Konto“ und bei der Wahl des Looks in der Spielleitung, dazu ein Knopf „CRT“ in der Zuschaueransicht. Das Gerät merkt sich die Wahl.

Nicht Teil dieser Änderung:

- Ein Filter für Trickfilm.
- Eine Einstellung für den ganzen Raum oder eine regelbare Stärke.
- Flimmern, rollende Streifen oder eine Wölbung des Bildes.

## Capabilities

### Modified Capabilities

- `room-looks`: Pixel bekommt den CRT-Filter und seinen Schalter.

## Impact

- **Oberfläche:** `web/src/looks/crtFilter.ts`, `web/src/index.css`, Schalter auf Startseite, im Konto, in der Spielleitung und in der Zuschaueransicht.
- **Server und Protokoll:** keine Änderung.
