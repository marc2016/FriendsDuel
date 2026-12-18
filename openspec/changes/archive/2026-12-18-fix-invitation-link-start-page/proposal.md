# Proposal

Issue: #11

## Why

Wer einen Einladungslink (`/r/<code>`) öffnet, sieht für einen Moment die Startseite, bevor die Beitrittsseite des Raums erscheint. Auf dem Handy dauert dieser Moment einen Weg zum Server und zurück. Wer in dieser Zeit schon seinen Spitznamen tippt, tippt ihn in das Feld „Spitzname“ der Startseite. Die Beitrittsseite ersetzt die Startseite, der Name ist weg, und beim Beitreten kommt „Der Spitzname muss 2 bis 20 Zeichen lang sein.“, obwohl der Spieler einen Namen eingegeben hat. In einem von sechs automatischen Läufen ging der Name verloren. Gerade der Einladungslink ist der übliche Weg in einen Raum, am Tisch wie online, deshalb trifft der Fehler fast jeden Mitspieler beim ersten Kontakt.

## What Changes

- **Kein Aufblitzen der Startseite:** Solange der Raum eines Einladungslinks gesucht wird, zeigt das Gerät einen neutralen Wartezustand „Verbinde mit Raum <Code> …“ ohne Eingabefelder, danach die Beitrittsseite. Die Startseite mit „Mit Code beitreten“, „Raum eröffnen“ und „Konto“ erscheint dabei nie.
- **Nichts Getipptes geht verloren:** Es gibt während der Suche kein Feld, in das man tippen könnte. Ein Spitzname, der auf der Beitrittsseite getippt ist, bleibt stehen, auch wenn die Verbindung kurz abreißt und der Raum erneut gesucht wird.
- **Unbekannter Raum:** Gibt es den Raum des Links nicht, endet der Wartezustand auf der Startseite mit der bekannten Meldung, dass es den Raum nicht gibt. Die Startseite bleibt danach stehen und springt nicht in den Wartezustand zurück.
- **Rückkehr auf den eigenen Platz hat Vorrang:** Sitzt das Gerät schon in einem Raum, kehrt es wie bisher zuerst auf seinen Platz zurück.

Nicht Teil dieser Änderung:

- Der Zuschauer-Link (`/r/<code>/zuschauen`); er hat schon einen Wartezustand.
- Ein Zeitlimit für die Suche oder eine eigene Meldung bei fehlender Verbindung im Wartezustand; das Gerät versucht es wie bisher von selbst weiter.
- Änderungen an Startseite, Beitrittsseite oder an der Antwort des Servers.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `rooms`: Die Anforderung „Raum-Code und Einladungslink“ legt fest, was das Gerät zeigt, solange der Raum eines Einladungslinks gesucht wird, und dass dabei keine Eingabe verloren geht.

## Impact

- **Oberfläche:** Verbindung zum Server (`useRoomConnection`) und Auswahl der Seite in `App.tsx`; der vorhandene Wartezustand der Zuschaueransicht wird wiederverwendet.
- **Server:** keine Änderung.
- **Spielmodi:** Online und am Tisch öffnen Mitspieler den Einladungslink auf dem Handy; beide profitieren gleich (`docs/spielmodi.md`). Der Hauptbildschirm nutzt den Zuschauer-Link und ist nicht betroffen.
- **Tests:** Komponententests von `App` und ein Browser-Test für den Einladungslink.
