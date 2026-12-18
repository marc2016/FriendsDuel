# Proposal

Issue: #16

## Why

Die Anmeldung scheitert mit „Benutzername oder Passwort stimmt nicht.“, wenn der Benutzername ein Leerzeichen am Anfang oder Ende hat. Handy-Tastaturen hängen nach der Autovervollständigung oft ein Leerzeichen an, der Spieler sieht es nicht und hält sein Passwort für falsch. Jeder solche Versuch zählt außerdem als Fehlversuch für die Sperre nach fünf Fehlversuchen. Beim Registrieren lehnt das System denselben Namen mit dem Hinweis auf die Regeln für den Benutzernamen ab. Beim Spitznamen werden Leerzeichen am Rand schon ignoriert, und der Benutzername gilt schon ohne Unterschied zwischen Groß- und Kleinschreibung; nur die Leerzeichen am Rand fehlen in dieser Nachsicht.

## What Changes

- **Anmelden:** Leerzeichen am Anfang und Ende des Benutzernamens zählen nicht. „tester1 “ meldet am Konto „tester1“ an.
- **Registrieren:** Leerzeichen am Anfang und Ende des Benutzernamens zählen nicht. Das Konto heißt so, wie der Name ohne diese Leerzeichen lautet, und die Prüfung auf einen vergebenen Namen gilt für diesen Namen.
- **Unverändert:** Ein Leerzeichen innerhalb des Benutzernamens bleibt ungültig. Das Passwort wird nie gekürzt; Leerzeichen darin gehören zum Passwort.

Nicht Teil dieser Änderung:

- Leerzeichen im Passwort zu ignorieren.
- Die Regeln für den Benutzernamen selbst (Länge, erlaubte Zeichen).
- Suchen nach Benutzernamen im Admin-Bereich (Passwort zurücksetzen, Konto löschen); dort kommt der Name aus der Kontenliste.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `player-accounts`: Die Anforderungen „Registrieren“ und „Anmelden und Abmelden“ legen fest, dass Leerzeichen am Anfang und Ende des Benutzernamens nicht zählen.

## Impact

- **Server:** Kontenverwaltung (`Accounts`) beim Registrieren und Anmelden.
- **Oberfläche, Protokoll, Datenbank:** keine Änderung. Bestehende Konten haben keine Leerzeichen am Rand, weil die Registrierung sie bisher abgelehnt hat.
- **Spielmodi:** betrifft das Konto auf dem Handy, in beiden Modi gleich (`docs/spielmodi.md`).
- **Tests:** Server-Tests der Kontenverwaltung und ein Browser-Test der Anmeldung.
