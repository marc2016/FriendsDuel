# Proposal

Issue: #115

## Why

Der Server kennt keine Obergrenzen. Ein einziges Gerät kann beliebig viele Räume, Konten und Verbindungen anlegen und ihn so für alle anderen lahmlegen.

## What Changes

- **Räume, Registrierungen und Verbindungen** sind je Gerät begrenzt, Räume auch insgesamt.
- **Playlist:** höchstens 50 Spiele.
- **Nachrichten und Anfragen:** Wer den Server überflutet, wird getrennt oder abgewiesen.
- **Einstellbar:** Der Betreiber kann die Grenzen für Räume, Registrierungen und Verbindungen ändern.

Die Grenzen liegen weit über einem normalen Abend, weil sich alle Handys einer Wohnung meist eine Netzadresse teilen.

Nicht Teil dieser Änderung: Schutz vor verteilten Angriffen von vielen Adressen. Das leistet nur ein vorgeschalteter Dienst.

## Capabilities

### Modified Capabilities

- `rooms`: Obergrenzen für neue Räume.
- `player-accounts`: Obergrenze für Registrierungen.
- `match-flow`: Obergrenze der Playlist.

## Impact

- **Server und `web/nginx.conf`:** Zählung je Netzadresse.
- **Betrieb:** vier neue, freiwillige Einstellungen.
- **Doku:** `docs/betrieb.md`.
