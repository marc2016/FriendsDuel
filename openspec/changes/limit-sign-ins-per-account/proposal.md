# Proposal

Issue: #114

## Why

Die Sperre nach Fehlanmeldungen zählt je Netzadresse. Läuft FriendsDuel hinter einem weiteren Proxy, etwa für HTTPS, haben für den Server alle Besucher dieselbe Adresse: Eine Sperre trifft dann alle. Umgekehrt lässt sich ein einzelnes Konto von vielen Adressen aus ungebremst durchprobieren.

## What Changes

- **Richtiges Gerät hinter mehreren Proxys:** Der Betreiber gibt an, wie viele Proxys vor FriendsDuel stehen.
- **Grenze je Konto:** Nach mehreren falschen Passwörtern für ein Konto wächst die Wartezeit, statt das Konto hart zu sperren.
- **Alte Fehlversuche verfallen** auch dann, wenn es nie zu einer Sperre kam.
- **Richtig angemeldet entschuldigt nur sich selbst:** Eine erfolgreiche Anmeldung löscht nicht die Fehlversuche derselben Adresse bei anderen Konten.

Nicht Teil dieser Änderung: Anmeldung in zwei Schritten, Captchas und Sperren über einen Neustart hinweg.

## Capabilities

### Modified Capabilities

- `player-accounts`: Grenze je Konto, Verfall alter Fehlversuche.
- `site-admin`: Herkunft hinter mehreren Proxys.

## Impact

- **Server:** Zählung der Fehlversuche und Bestimmung der Herkunft.
- **Betrieb:** neue Einstellung `FRIENDSDUEL_PROXIES_IN_FRONT`. Ohne sie bleibt alles wie bisher.
- **Doku:** `docs/betrieb.md`.
