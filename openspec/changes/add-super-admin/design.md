# Design

## Context

Der Admin-Bereich hängt an derselben WebSocket-Verbindung wie die Spieler. `SiteAdmins` merkt sich angemeldete Verbindungen und schickt ihnen bei jeder Raumänderung die Übersicht. Eingriffe in Räume laufen heute über den Spitznamen des Raum-Admins.

## Goals / Non-Goals

**Goals:** Helfen, ohne einen Raum zu schließen; mehrere Betreiber mit eigenem Konto; nachvollziehbare Eingriffe.

**Non-Goals:** Rechtestufen, Eingriffe in Punkte und Runden, Bearbeiten von Inhalten.

## Decisions

1. **Rolle und Sperre sind Eigenschaften des Kontos.** Ein Super-Admin meldet sich im Admin-Bereich mit Benutzername und Passwort an. Der Server prüft Rolle und Sperre bei jeder Anfrage in der Datenbank, nicht nur bei der Anmeldung, und beendet Admin-Verbindungen des Kontos sofort, wenn Rolle, Passwort oder Konto wegfallen.
2. **Das Geheimnis bleibt Voraussetzung.** Ohne eingerichtetes Geheimnis ist der Admin-Bereich auch für Super-Admins zu. So bleibt immer ein Weg zurück, und bestehende Installationen öffnen nichts Neues.
3. **Niemand sperrt sich selbst aus.** Das eigene Konto lässt sich im Admin-Bereich weder sperren noch löschen, die eigene Rolle nicht entziehen.
4. **Raumdetails stehen in der Übersicht**, die der Server ohnehin bei jeder Änderung schickt. So bleiben sie ohne eigene Abfrage aktuell. Sie enthalten nur, was jeder im Raum sieht; das nächste Spiel einer Überraschung nicht.
5. **Eingriffe nutzen dieselben Regeln wie die des Raum-Admins** und laufen im Zug des Raums. Nur die Prüfung, wer eingreift, ist eine andere.
6. **Hinweis und Durchsage sind eine Nachricht** an alle Geräte eines Raums. Hinweise verschwinden nach kurzer Zeit; eine Durchsage bleibt auf dem Handy, bis sie jemand schließt, und auf dem Fernseher eine halbe Minute.
7. **Abgeschaltete Spiele** prüft die eine Stelle, die alle Rundentypen kennt, zusätzlich zu den Gründen des Spiels selbst. Schon gewählte Runden bleiben spielbar, wie bisher bei Testrunde und Musikquiz.
8. **Das Protokoll** liegt in einer eigenen Tabelle mit Klartext-Einträgen und behält 90 Tage. Einträge entstehen erst nach einem gelungenen Eingriff.

## Risks / Trade-offs

- [Ein gekapertes Super-Admin-Konto hat alle Rechte] → Rolle jederzeit entziehbar, Protokoll, Anmeldesperre nach Fehlversuchen; das Geheimnis bleibt außerhalb der App.
- [Die Übersicht wird größer] → Wenige Angaben je Spieler; sie geht nur an angemeldete Hauptadmins.
- [Parallele Änderungen legen eigene Migrationen an] → Nummer erst beim Zusammenführen festlegen.

## Migration Plan

Neue Spalten haben Standardwerte, bestehende Konten sind weder Super-Admin noch gesperrt. Zurückrollen ist ohne Datenverlust an Räumen und Konten möglich.

## Open Questions

Keine.
