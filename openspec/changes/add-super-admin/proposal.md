# Proposal

Issue: #272

## Why

Wer FriendsDuel betreibt, kann im Admin-Bereich heute nur Räume auflisten und schließen, Konten zurücksetzen oder löschen und einige Einstellungen ändern. Hängt ein Raum, weil der Raum-Admin nichts tut, hilft nur Schließen. Alle teilen sich ein Geheimnis, niemand sieht, wer was getan hat, und vor einem Neustart lässt sich niemand warnen. Marc wünscht sich einen Super-Admin für den kompletten Server.

## What Changes

- **In Räume hineinsehen und helfen:** Spieler, Raum-Admin, laufendes Spiel und Stelle in der Playlist sehen; Raum-Admin bestimmen, Spieler entfernen, Abend anhalten und fortsetzen. Der Raum erfährt davon.
- **Super-Admins mit eigenem Konto:** Der Hauptadmin gibt Konten die Rolle und nimmt sie wieder weg. Das Geheimnis bleibt für die Einrichtung und für Notfälle.
- **Server im Blick:** Version, Laufzeit, Datenbank, Räume, Verbundene und Konten.
- **Durchsage und Wartungsmodus:** eine Nachricht an alle Räume; keine neuen Räume, während laufende Abende weitergehen.
- **Spiele für den ganzen Server** an- und abschalten.
- **Konten sperren** und entsperren.
- **Protokoll:** wer wann was getan hat, ohne Schlüssel und Passwörter.
- **Aufteilung in Bereiche** mit Menü, auf dem PC in voller Breite, auf dem Handy bedienbar.

Nicht Teil dieser Änderung:

- Punkte ändern, Runden überspringen oder verdeckte Inhalte sehen: Das bleibt dem Hauptadmin verwehrt, damit niemand Schummeln vermutet.
- Abgestufte Rechte unter Super-Admins.
- Inhalte der Spiele (Fragen, Begriffe) bearbeiten.
- Grenzen für Räume und Verbindungen (#115) und die Anmeldesperre hinter einem HTTPS-Proxy (#114).

## Capabilities

### Modified Capabilities

- `site-admin`: Hilfe in Räumen, Rolle Super-Admin, Sperren, Serverstand, Durchsage, Wartungsmodus, Spiele-Schalter, Protokoll und Bereiche.

## Impact

- **Server und Protokoll:** neue Nachrichten des Admin-Bereichs, Rolle und Sperre an Konten, Tabelle für das Protokoll.
- **Oberfläche:** Admin-Bereich in Abschnitten; Hinweis und Durchsage auf Handys und Zuschaueransicht.
- **Betrieb:** `docs/betrieb.md` beschreibt Rolle, Wartungsmodus und Protokoll.
