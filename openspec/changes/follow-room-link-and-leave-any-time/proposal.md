# Proposal

Issue: #462

## Why

Ein Handy mit Platz in einem Raum landete auch über den Einladungslink eines anderen Raums wieder im alten. Am Handy stand „Raum verlassen“ nur im Menü hinter der Krone, und während eines Abends ließ sich ein Raum gar nicht verlassen. Wer im falschen Raum war, kam nicht heraus.

## What Changes

- **Link:** Ein Einladungslink führt immer in den Raum, den er nennt: auf den eigenen Platz dort, sonst auf die Beitrittsseite. Der Platz im anderen Raum bleibt, und dessen Link führt dorthin zurück.
- **Mehrere Tabs:** Reißt die Verbindung ab, kehrt jeder Tab in den Raum zurück, den er zeigt.
- **Verlassen:** Spieler und Raum-Admin können den Raum in jeder Phase verlassen. Während eines Abends fragt die App vorher nach.
- **Lobby am Handy:** „Raum verlassen“ steht offen auf der Seite. Ohne Scrollen auskommen müssen nur die Seiten beim Spielen.

## Capabilities

### Modified Capabilities

- `rooms`: Einladungslink auf einem Gerät mit Platz in einem anderen Raum, Verlassen in jeder Phase.

## Impact

Rückkehr auf den Platz (Server und Browser), Verlassen des Raums, Menüs und Leisten der Spielerseiten. Die Datenbank bleibt gleich.
