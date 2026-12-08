# Proposal

## Why

Die zuschaltbaren Rundentypen „Filmplakate“ und Testrunde schaltet der Hauptadmin heute nur über Umgebungsvariablen ein: `FRIENDSDUEL_TMDB_API_KEY` für „Filmplakate“ und `FRIENDSDUEL_TEST_ROUND_ENABLED` für die Testrunde. Jede Änderung heißt, `.env` auf dem Rechner zu bearbeiten und den Server neu zu starten. Dabei werden alle laufenden Abende angehalten, und Räume mit einer abgeschalteten Runde sind nach dem Neustart nicht mehr erreichbar. Der Nutzer möchte diese Dinge im Admin-Bereich einstellen können („Ich will die Dinge im admin Panel einstellen können“).

## What Changes

- **Neuer Abschnitt „Einstellungen“ im Admin-Bereich:**
  - Er ist wie der Abschnitt „Konten“ nur für den angemeldeten Hauptadmin zugänglich.
  - Er enthält genau zwei Einstellungen: den TMDB-API-Schlüssel und einen Schalter für die Testrunde.
- **TMDB-API-Schlüssel:**
  - Der Hauptadmin kann ihn eintragen, ersetzen und entfernen.
  - Der Admin-Bereich zeigt nur, ob ein Schlüssel eingerichtet ist. Den Schlüssel selbst bekommt kein Browser zurück.
  - Beim Speichern prüft der Server den Schlüssel einmal bei TMDB. Einen abgelehnten Schlüssel weist er mit einer deutschen Meldung zurück, und der bisherige Stand bleibt.
- **Testrunde:** ein Schalter für an und aus.
- **Wirkung sofort, ohne Neustart:**
  - Die Einstellungen bleiben über Neustarts erhalten.
  - Welche Rundentypen jeder Raum zur Auswahl anbietet, folgt einer Änderung sofort. Offene Lobbys und Einstellungsmenüs sehen die Änderung, ohne neu zu laden.
- **Abschalten verbietet nur neue Einträge:**
  - Wird ein Rundentyp abgeschaltet oder der Schlüssel entfernt, bietet die Auswahl ihn für neue Playlist-Einträge nicht mehr an.
  - Einträge dieses Typs, die schon in einer Playlist stehen, bleiben und werden gespielt, so gut es geht.
  - Eine Runde „Filmplakate“ ohne Schlüssel verhält sich wie heute bei einem Ausfall von TMDB: Alle sehen einen Hinweis, und die Runde endet ohne Punkte.
  - Eine Testrunde wird auch abgeschaltet normal gespielt.
- **Räume bleiben nach einem Neustart erreichbar:**
  - Räume mit einer abgeschalteten Runde in der Playlist sind nach einem Neustart weiter erreichbar und spielbar.
  - **BREAKING (Betrieb):** Das bisher im README beschriebene Verhalten entfällt. Bisher waren solche Räume nach einem Neustart „gerade nicht verfügbar“, bis der Server wieder mit eingeschaltetem Rundentyp lief.
- **Bestehende Installationen laufen weiter:**
  - `FRIENDSDUEL_TMDB_API_KEY` und `FRIENDSDUEL_TEST_ROUND_ENABLED` bleiben gültig, aber nur als Startwerte.
  - Ein Startwert gilt, solange der Hauptadmin die jeweilige Einstellung noch nie im Admin-Bereich gespeichert hat.
  - Danach gilt der im Admin-Bereich gespeicherte Wert, auch wenn er „kein Schlüssel“ oder „aus“ ist.
- **Datenschutz und Sicherheit:**
  - Der Schlüssel bleibt auf dem Server. Er erscheint in keinem Log und geht an keinen Browser, auch nicht an den Hauptadmin.
  - Nur der angemeldete Hauptadmin kann die Einstellungen sehen und ändern.
- **README:**
  - Die beiden Umgebungsvariablen werden als optionale Startwerte beschrieben.
  - Neu beschrieben werden der Abschnitt „Einstellungen“ im Admin-Bereich und das neue Verhalten nach einem Neustart.
  - Neu steht dort auch, dass eine Datensicherung den Schlüssel enthält.

Nicht Teil dieser Änderung:

- Weitere Einstellungen im Admin-Bereich, etwa das Geheimnis des Hauptadmins, der vertrauenswürdige Proxy oder die Test-Adressen von TMDB. Sie bleiben Umgebungsvariablen.
- Einstellungen je Raum, etwa dass ein Raum einen eigenen TMDB-Schlüssel mitbringt oder Rundentypen nur für einzelne Räume freigeschaltet werden.
- Pflege des Fragenkatalogs im Admin-Bereich.
- Ein Schalter für die immer verfügbaren Rundentypen, etwa das Umfragebrett.
- Entfernen oder Kennzeichnen von Playlist-Einträgen, deren Rundentyp abgeschaltet wurde.
- Anzeige, ob ein Wert aus der Umgebungsvariable oder aus dem Admin-Bereich stammt.

## Capabilities

### New Capabilities

Keine. Der Abschnitt „Einstellungen“ gehört zum Admin-Bereich und damit zu `site-admin`.

### Modified Capabilities

- `site-admin`: Der angemeldete Hauptadmin bekommt den Abschnitt „Einstellungen“. Dort trägt er den TMDB-API-Schlüssel ein, ersetzt oder entfernt ihn, und ein ungültiger Schlüssel wird mit Prüfung bei TMDB abgelehnt. Er schaltet dort die Testrunde ein und aus. Der Schlüssel bleibt geheim, und die Umgebungsvariablen gelten als Startwerte, solange nichts gespeichert ist.
- `poster-round`: „Filmplakate“ ist verfügbar, solange ein Schlüssel eingerichtet ist, egal ob über den Admin-Bereich oder als Startwert. Das folgt einer Änderung ohne Neustart. Bestehende Einträge bleiben nach dem Entfernen des Schlüssels in der Playlist und enden beim Spielen wie bei einem Ausfall von TMDB.
- `match-flow`: Die Testrunde ist auswählbar, solange der Hauptadmin sie eingeschaltet hat oder der Startwert sie einschaltet. Bestehende Testrunden bleiben spielbar. Räume mit einem abgeschalteten Rundentyp bleiben über einen Neustart erreichbar.
- `room-settings`: Die Auswahl der Rundentypen im Abschnitt Playlist folgt einer Änderung der Einstellungen sofort, auch in einem schon geöffneten Menü. Bestehende Einträge eines abgeschalteten Rundentyps bleiben bedienbar.

## Impact

- **Server:**
  - Die beiden Einstellungen werden in der PostgreSQL-Datenbank gespeichert. Dazu kommt eine neue Datenbank-Migration.
  - „Filmplakate“ und Testrunde werden nicht mehr beim Start ein- oder ausgeblendet. Sie richten sich zur Laufzeit nach den Einstellungen.
  - Die Verbindung zu TMDB (Vorrat bekannter Filme, Plakate) richtet sich nach dem aktuell gültigen Schlüssel. Beim Speichern eines Schlüssels fragt der Server TMDB einmal zur Prüfung.
  - Offene Räume bekommen die geänderte Auswahl der Rundentypen geschickt.
  - Der Server lässt die Einstellungen nur nach Anmeldung als Hauptadmin lesen und ändern.
- **Web:**
  - Der Admin-Bereich bekommt den Abschnitt „Einstellungen“.
  - Die Auswahl der Rundentypen im Einstellungsmenü des Raums aktualisiert sich live.
- **Tests:** TMDB wird in allen Tests nur über die bestehenden Nachbildungen angesprochen, nie das echte TMDB. Das gilt auch für die Prüfung des Schlüssels.
- **Betrieb und Dokumentation:**
  - README: Die Tabellen der Einstellungen im Compose-Betrieb und des Betreibers, der Abschnitt „Rundentyp ‚Filmplakate‘“, der Admin-Bereich und der Datenschutz werden angepasst.
  - Eine Sicherung per `pg_dump` enthält künftig den gespeicherten TMDB-Schlüssel.
  - Bestehende `.env`-Dateien funktionieren unverändert weiter.
