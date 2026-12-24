# Proposal

Issue: #239

## Why

Wer im selben Raum sitzt, muss heute den Einladungslink bekommen oder den Raum-Code abtippen. Das hält den Beginn des Abends auf und führt zu Tippfehlern. Mit der Kamera des Handys geht es ohne Tippen.

## What Changes

- **QR-Code in der Lobby:** Fernseher, PC und Handy zeigen neben Raum-Code und Einladungslink einen QR-Code. Er enthält genau den Einladungslink.
- **QR-Code in den Einstellungen:** Der Abschnitt Raum zeigt ihn auch, damit der Raum-Admin Nachzügler während des Abends dazuholen kann.
- **Schritte am Fernseher:** „Handy zücken, QR-Code scannen, Team wählen“ statt „Handy zücken, Seite öffnen, Code eingeben“. Raum-Code und Adresse bleiben daneben groß lesbar.

Nicht Teil der Änderung: ein QR-Code auf dem Fernseher während der Runden, ein eigener Scanner in FriendsDuel und eine andere Adresse als der Einladungslink.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `rooms`: Neue Anforderung „QR-Code zum Einladungslink“.
- `spectator-display`: Neue Anforderung „QR-Code auf dem Einladungsschild“.
- `room-settings`: Neue Anforderung „QR-Code im Abschnitt Raum“.

## Impact

Nur die Web-App: Lobby, Zuschaueransicht und der Abschnitt Raum der Einstellungen. Server und Protokoll bleiben gleich. Der QR-Code entsteht im Browser, der Einladungslink geht an keinen fremden Dienst. Am Tisch scannen die Gäste den Fernseher; wer online mitspielt, bekommt weiter den Link.

Die Schritte „Seite öffnen“ und „Code eingeben“ aus der noch nicht archivierten Änderung `add-broadcast-primetime-look` entfallen; beim Archivieren gelten die Schritte dieser Änderung.
