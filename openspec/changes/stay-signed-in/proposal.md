# Proposal

Issue: #453

## Why

FriendsDuel vergisst Anmeldungen. Im Admin-Bereich gilt die Anmeldung nur, solange die Seite offen ist, und Handys laden Tabs im Hintergrund oft neu. Beim Spielerkonto löscht Safari den Browser-Speicher nach sieben Tagen ohne Besuch, also zwischen zwei Spieleabenden.

## What Changes

- **Admin-Bereich:** Ein Gerät bleibt angemeldet, bis es sich abmeldet oder 90 Tage nicht vorbeischaut.
- **Spielerkonto:** Der Anmelde-Schlüssel liegt zusätzlich in einem Cookie vom Server, und die Anmeldung läuft erst nach einem Jahr ohne Besuch ab statt nach 90 Tagen.

Nicht Teil dieser Änderung: eine Übersicht der angemeldeten Geräte.

## Capabilities

### Modified Capabilities

- `player-accounts`: Ablauf der Anmeldung, geleerter Browser-Speicher.
- `site-admin`: Gerät bleibt angemeldet.

## Impact

- **Datenbank:** eine neue Tabelle `site_admin_keys` mit den Hashes der Schlüssel.
- **Web:** nginx leitet `/device-keys/` an den Server weiter.
- **Doku:** `docs/betrieb.md`, `docs/entwicklung.md`.
