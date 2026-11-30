# Proposal

## Why

Räume und Sitzplatz-Schlüssel liegen heute in einer eingebetteten Datenbankdatei, die nur der laufende Server öffnen kann. Wer die Daten sichern will, muss deshalb den Server anhalten. Wer sie ansehen will, kommt nur über den Server heran. Für Gastgeber, die FriendsDuel selbst betreiben, ist ein eigenständiger, verbreiteter Datenbankserver vertrauter: Sie können ihn im laufenden Betrieb sichern, mit Standardwerkzeugen untersuchen und unabhängig vom Spielserver aktualisieren.

Der Zeitpunkt ist günstig, weil die Plattform gerade fertig geworden ist und noch kein Rundentyp eigene Daten speichert. Jeder spätere Rundentyp, etwa das Umfragebrett mit seinem Fragenkatalog oder die Filmplakate, würde sonst noch auf der eingebetteten Datei aufbauen und den Wechsel teurer machen.

## What Changes

- **Eigener Datenbank-Container:** Compose startet PostgreSQL als dritten Dienst neben Oberfläche und Server. Er ist nur im internen Netz erreichbar und speichert seine Daten in einem eigenen Volume. Der Server startet erst, wenn die Datenbank bereit ist.
- **Zugangsdaten aus der Umgebung:** Das Datenbank-Passwort kommt aus der `.env`-Datei des Gastgebers und steht nicht im Repository.
- **Speicherung im neuen Datenbankserver:** Räume und Sitzplatz-Schlüssel werden dort gespeichert. Das sichtbare Verhalten bleibt gleich: Räume überstehen einen Neustart, ein laufender Abend ist danach angehalten, Zeitlimits behalten ihre Restzeit, und Räume ohne Spieler verschwinden nach 24 Stunden.
- **Versioniertes Datenbankschema:** Das Schema wird über nachvollziehbare, versionierte Migrationen angelegt und weiterentwickelt, nicht mehr beim Programmstart nebenbei.
- **BREAKING – eingebettete Datenbank entfällt:** Die eingebettete Datenbankdatei wird nicht mehr gelesen oder geschrieben. Vorhandene Räume aus ihr werden nicht übernommen. Annahme, weil die Frage offen blieb: Räume leben höchstens 24 Stunden ohne Spieler, ein Verlust beim einmaligen Wechsel ist also vertretbar.
- **Lokale Entwicklung und Tests:** Wer am Server entwickelt oder dessen Tests ausführt, bekommt automatisch eine Datenbank derselben Art wie im Betrieb, ohne sie von Hand aufsetzen zu müssen.
- **Betriebsanleitung:** Das README beschreibt die neue Einstellung, das Sichern im laufenden Betrieb und das Wiederherstellen.

Nicht Teil dieser Änderung:

- Keine Übernahme vorhandener Daten aus der eingebetteten Datenbank.
- Kein Umbau des gespeicherten Raumformats in viele Tabellen. Ein Raum bleibt ein gespeichertes Dokument.
- Keine automatischen, zeitgesteuerten Sicherungen. Das README zeigt nur, wie man von Hand sichert.
- Keine Anbindung einer externen oder gehosteten Datenbank außerhalb von Compose. Sie wird weder eigens unterstützt noch getestet.
- Keine Hochverfügbarkeit, Replikation oder mehrere Server-Instanzen.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

Keine. Das beobachtbare Verhalten aller Specs bleibt gleich, auch die Anforderung „Lebensdauer eines Raums“ in `rooms`. Deshalb setzt die Änderung `skip_specs: true`.

## Impact

- **Server:** Speicherschicht für Räume und Sitzplatz-Schlüssel, Konfiguration, Abhängigkeiten, Container-Abbild (kein Datenverzeichnis mehr für die Datenbank).
- **Server-Tests:** Speichertests und die Neustart-Abnahmetests brauchen eine echte Datenbank derselben Art. Docker ist damit Voraussetzung für die Server-Tests.
- **Betrieb:** `compose.yaml` bekommt den dritten Dienst und ein neues Volume, `.env` bekommt das Datenbank-Passwort. Bestehende Installationen verlieren beim Umstieg ihre Räume.
- **Compose-Ende-zu-Ende-Tests:** Sie müssen mit drei Containern laufen.
- **Dokumentation:** README-Abschnitte zu Einstellungen, Datenablage und Sicherung.
- **Nicht betroffen:** Oberfläche, Spielablauf, Rundentyp-Schnittstelle und alle Specs.

