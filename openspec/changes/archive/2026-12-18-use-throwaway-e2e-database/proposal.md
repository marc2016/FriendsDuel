# Proposal

Issue: #15

## Why

`npm run e2e` schreibt Konten, Räume und Abende in die lokale Entwicklungsdatenbank. Der erste Server der Browser-Tests hat keine eigene Datenbank und nimmt deshalb dieselbe wie `./mvnw spring-boot:run` (Container `friendsduel-dev-db-1`). Nach einem einzigen Testlauf waren 13 von 15 Konten in der Entwicklungsdatenbank Testkonten (`e2e_…`), die Bestenliste zeigte sie, und der Admin-Bereich listete rund 150 liegen gebliebene Räume. Wer lokal entwickelt, kann seine eigenen Daten danach kaum noch nutzen und muss die Datenbank von Hand leeren. Jeder weitere Testlauf macht es schlimmer.

Das zweite Paar der Browser-Tests (für die Filmplakate) hat schon eine eigene Datenbank. Sie trennt die Tests aber nur von der Entwicklung; was ein Lauf dort hinterlässt, findet der nächste Lauf wieder vor.

## What Changes

- **Eigene Datenbank für alle Browser-Tests:** Auch der erste Server der Browser-Tests bekommt eine eigene Datenbank, getrennt von der Entwicklungsdatenbank und von der Datenbank des Plakat-Paars. Das gilt auch, wenn von außen eine Datenbank vorgegeben ist.
- **Jeder Lauf beginnt leer und hinterlässt nichts:** Die Datenbanken der Browser-Tests sind Wegwerf-Datenbanken. Jeder Lauf beginnt mit einer frisch angelegten Datenbank (Schema und Startbestand wie bei einem ersten Start), und nach dem Lauf, auch nach einem abgebrochenen, bleiben keine Testdaten zurück, die ein späterer Lauf oder die Entwicklung sieht.
- **Entwicklungsdatenbank bleibt unberührt:** Ein Lauf von `npm run e2e` ändert an der Entwicklungsdatenbank nichts, weder Konten noch Räume, Abende oder Einstellungen.
- **README:** Die Beschreibung von `npm run e2e` nennt beide Testdatenbanken und dass sie nach dem Lauf leer sind; der Abschnitt „Lokal starten“ nennt, wie man eine schon verschmutzte Entwicklungsdatenbank leert.

Nicht Teil dieser Änderung:

- Testdaten, die frühere Läufe schon in die Entwicklungsdatenbank geschrieben haben, automatisch entfernen. Das README nennt den vorhandenen Weg, die Entwicklungsdatenbank zu leeren.
- Änderungen an `npm run e2e:compose`; die Compose-Tests entfernen ihre Container samt Volume schon heute.
- Änderungen an den Server-Tests; sie nutzen schon eigene Datenbanken.
- Ein schnellerer oder parallelerer Testlauf.

## Capabilities

### New Capabilities

- `test-setup`: Wie die automatischen Tests ihre Umgebung bekommen. Diese Änderung legt dort die Datenbanken der Browser-Tests fest: getrennt von der Entwicklung, je Paar eigene, leer zu Beginn jedes Laufs und ohne Rückstände danach.

### Modified Capabilities

Keine. Das Verhalten des Spiels ändert sich nicht.

## Impact

- **Browser-Tests:** die Konfiguration der Server, die `npm run e2e` startet, und die Compose-Dateien ihrer Datenbanken unter `web/e2e/`.
- **CI:** Der Workflow `.github/workflows/build.yml` ruft `npm run e2e` unverändert auf; die Tests laufen dort ebenso gegen die Wegwerf-Datenbanken.
- **Dokumentation:** README, Abschnitte „Lokal starten“ und die Tabelle der npm-Skripte.
- **Entwicklung:** keine Änderung für `./mvnw spring-boot:run`; der Port 8080 bleibt weiter dem einen Server vorbehalten, der gerade läuft.
