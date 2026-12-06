# Proposal

## Why

Wer mitspielt, gibt in jedem Raum seinen Namen neu ein und stellt seine Figur neu zusammen, auf jedem neuen Gerät von vorn. Von vergangenen Abenden bleibt nichts: Niemand sieht, wie oft er gespielt oder gewonnen hat, und es gibt keinen Vergleich im Freundeskreis. Der Nutzer möchte, dass man sich als normaler Spieler registrieren kann, damit Figur und Name erhalten bleiben und es Statistik und Verlauf gibt.

## What Changes

- **Freiwillige Konten:**
  - Jeder kann sich mit Benutzername und Passwort registrieren und anmelden. E-Mail braucht man nicht.
  - Wiederholte falsche Anmeldungen werden wie beim Hauptadmin für kurze Zeit gesperrt.
  - Mitspielen ohne Konto bleibt wie heute möglich, mit Name und Raum-Code als Gast.
- **Figur und Name mitbringen:**
  - Angemeldete Spieler haben einen gespeicherten Namen und eine gespeicherte Figur.
  - Beides bringen sie in jeden Raum mit, auch auf einem anderen Gerät.
  - Ändern sie Name oder Figur, gilt das ab dann überall.
- **Statistik und Verlauf:**
  - Für angemeldete Spieler zählen gespielte Abende, gewonnene Abende und die Siegquote.
  - Dazu gibt es eine Liste ihrer vergangenen Abende mit Datum, eigenem Team, Mitspielern und Endstand.
  - Gezählt werden nur Abende, die nach der Einführung bis zum Ergebnis gespielt wurden.
- **Bestenliste:**
  - Angemeldete Spieler sehen eine Rangliste aller Konten auf dem Server, die schon einen Abend gezählt haben.
- **Konto verwalten:**
  - Jeder kann sein Passwort im Profil ändern und sein eigenes Konto mitsamt Statistik und Verlauf löschen.
  - Der Hauptadmin sieht im Admin-Bereich eine Liste aller Konten. Dort kann er ein Passwort zurücksetzen, wenn jemand es vergessen hat, und Konten löschen.

Nicht Teil dieser Änderung:

- Registrierung oder Passwort-Zurücksetzen per E-Mail.
- Anmeldung mit Google, Apple oder anderen fremden Konten.
- Freundeslisten, Einladungen unter Spielern oder Chat.
- Werte je Rundentyp, etwa Treffer beim Umfragebrett oder erkannte Filmplakate.
- Statistik für Gäste ohne Konto.
- Statistik für Abende, die vor der Einführung gespielt wurden.
- Konto als Pflicht zum Mitspielen oder zum Eröffnen eines Raums.

## Capabilities

### New Capabilities

- `player-accounts`: Registrieren, Anmelden und Abmelden mit Benutzername und Passwort. Gespeicherter Name und gespeicherte Figur, die angemeldete Spieler in jeden Raum mitbringen. Passwort ändern und ein Konto selbst löschen. Gäste spielen weiter ohne Konto.
- `player-stats`: welche Abende für ein Konto zählen, die Zahlen zu Abenden, Siegen und Siegquote, der Verlauf vergangener Abende und die Bestenliste aller Konten.

### Modified Capabilities

- `site-admin`: Der Hauptadmin sieht zusätzlich eine Liste aller Konten. Er kann Passwörter zurücksetzen und Konten löschen.

## Impact

- **Server:**
  - Konten, Anmeldung und gespeicherte Abende kommen neu in die PostgreSQL-Datenbank.
  - Der Beitritt zu einem Raum nimmt einen angemeldeten Spieler mit Namen und Figur auf.
  - Das Ende eines Abends wird für die beteiligten Konten festgehalten.
  - Der Admin-Bereich bekommt die Kontenverwaltung.
- **Web:**
  - Die Startseite bekommt Registrieren und Anmelden.
  - Neu ist eine Profilseite mit Name, Figur, Statistik, Verlauf und Konto löschen.
  - Neu ist eine Bestenliste.
  - Die Beitrittsseite übernimmt für Angemeldete Name und Figur.
  - Der Admin-Bereich bekommt die Kontenliste.
- **Betrieb und Dokumentation:**
  - Das README beschreibt Konten, Datenschutz (was gespeichert wird) und das Zurücksetzen von Passwörtern.
  - Die Sicherung per `pg_dump` umfasst dann auch Konten und Statistik.
- **Abhängigkeit:** Die Änderung baut auf den noch nicht archivierten Änderungen `add-studio-avatars` (Figur) und `add-switchable-themes` (Look der neuen Seiten) auf. Umgesetzt wird sie nach den Looks.
