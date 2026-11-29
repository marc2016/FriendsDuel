# Tasks

## 1. Projektgerüst

- [ ] 1.1 `server/` als Spring-Boot-Projekt mit Maven und aktueller Java-LTS-Version anlegen; prüfen, dass `./mvnw verify` grün durchläuft und der Server unter `/api/health` antwortet
- [ ] 1.2 `web/` als React-Projekt mit Vite, TypeScript, Tailwind und shadcn anlegen; prüfen, dass `npm run build` und `npm run typecheck` fehlerfrei durchlaufen
- [ ] 1.3 Entwicklungsbetrieb einrichten, in dem die Oberfläche `/api` und `/ws` an den lokalen Server weiterreicht; prüfen, dass die Startseite im Browser den Zustand von `/api/health` anzeigt
- [ ] 1.4 `README.md` mit Voraussetzungen, Start im Entwicklungsbetrieb und den Prüfbefehlen schreiben; prüfen, dass jeder dokumentierte Befehl wie beschrieben läuft

## 2. Nachrichten und erzeugte Typen

- [ ] 2.1 Nachrichtenformat zwischen Oberfläche und Server als Java-Records festlegen (Absichten, vollständige Sicht, Effekte, Fehlermeldungen); prüfen, dass ein Test jede Nachricht nach JSON und zurück wandelt
- [ ] 2.2 Erzeugung der TypeScript-Typen aus den Java-Records in den Build einbinden; prüfen, dass ein umbenanntes Feld in einem Record `npm run typecheck` in `web/` scheitern lässt
- [ ] 2.3 Eingehende Absichten auf dem Server prüfen (Längen, Wertebereiche, unbekannte Typen); prüfen, dass Tests für ungültige Nachrichten eine Ablehnung mit deutscher Meldung zeigen

## 3. Spielkern

- [ ] 3.1 Raumzustand, Ereignisse und Wirkungen als geschlossene Typen modellieren und die reine Übergangsfunktion anlegen; prüfen, dass ein Test für gleichen Startwert und gleiche Ereignisfolge denselben Endzustand ergibt
- [ ] 3.2 Zeitlimits im Zustand führen und über einen austauschbaren Zeitgeber auslösen; prüfen, dass Tests mit künstlicher Uhr Ablauf, Pause und Fortsetzen mit Restzeit abdecken
- [ ] 3.3 Laufzeithülle je Raum bauen, die Ereignisse einzeln nacheinander verarbeitet, während Räume parallel laufen; prüfen, dass ein Test mit gleichzeitigen Ereignissen aus mehreren Threads keinen verlorenen oder doppelten Übergang zeigt
- [ ] 3.4 Sichten je Empfänger aus dem Zustand ableiten (Spieler, Zuschaueransicht, Hauptadmin); prüfen, dass ein Test in keiner Sicht einen Sitzungsschlüssel oder verdeckten Inhalt findet

## 4. Räume und Verbindung

- [ ] 4.1 Raum eröffnen mit eindeutigem, gut tippbarem Code und Einladungslink; prüfen, dass Tests Eindeutigkeit der Codes und die Meldung für unbekannte Codes abdecken
- [ ] 4.2 WebSocket-Endpunkt bauen, der Absichten annimmt und nach jeder Änderung jedem Empfänger seine vollständige Sicht schickt; prüfen, dass ein Integrationstest mit zwei Verbindungen beide Sichten nach einer Änderung erhält
- [ ] 4.3 Beitritt als Spieler mit Regeln für Spitznamen und der Obergrenze von 12 Spielern; prüfen, dass Tests vergebenen Namen, falsche Länge und vollen Raum ablehnen
- [ ] 4.4 Sitzungsschlüssel und Rückkehr auf den eigenen Platz samt Anzeige von Abwesenheit; prüfen, dass ein Integrationstest nach Trennen und Wiederverbinden denselben Platz und den aktuellen Stand zeigt
- [ ] 4.5 Raum verlassen in der Lobby und Entfernen durch den Raum-Admin; prüfen, dass Tests die Meldung an den Entfernten und die Ablehnung für Nicht-Admins abdecken
- [ ] 4.6 Übergang der Raum-Admin-Rolle nach 2 Minuten Abwesenheit oder Verlassen; prüfen, dass Tests mit künstlicher Uhr kurze Abwesenheit, langen Ausfall und spätere Rückkehr abdecken

## 5. Teams

- [ ] 5.1 Zwei Teams je Raum mit Wahl beim Beitritt und Wechsel in der Lobby; prüfen, dass Tests den Wechsel in der Lobby erlauben und außerhalb ablehnen
- [ ] 5.2 Verschieben durch den Raum-Admin in Lobby und Rundenpause; prüfen, dass ein Test das Verschieben während einer Runde ablehnt
- [ ] 5.3 Feste Reihenfolge je Team beim Start, Überspringen Abwesender und Einreihen später Beitritte; prüfen, dass Tests zeigen, dass jeder Spieler einmal drankommt, bevor einer zweimal dran ist

## 6. Ablauf des Abends

- [ ] 6.1 Playlist in der Lobby bearbeiten (hinzufügen, entfernen, umsortieren, Multiplikator 1 bis 5); prüfen, dass Tests ungültige Multiplikatoren, Änderungen durch Nicht-Admins und Änderungen nach dem Start ablehnen
- [ ] 6.2 Vertrag für Rundentypen und ein Verzeichnis der verfügbaren Typen bauen; prüfen, dass ein Test einen nur im Test vorhandenen Rundentyp anmeldet und durch eine Playlist spielt, ohne Plattformcode zu ändern
- [ ] 6.3 Ablauf Lobby, Runde, Pause, Ergebnis mit Startbedingungen und durchlaufendem Punktestand samt Multiplikator; prüfen, dass ein Test einen Abend mit drei Runden bis zum Sieger und einen bis zum Unentschieden durchspielt
- [ ] 6.4 Pause zwischen Runden mit Bereitschaft aller Verbundenen und Start durch den Raum-Admin; prüfen, dass Tests zeigen, dass Getrennte und Zuschaueransichten nicht aufhalten
- [ ] 6.5 Eingriffe des Raum-Admins: pausieren, fortsetzen, Runde überspringen, Punktestand setzen; prüfen, dass Tests Wertebereich, Sichtbarkeit für alle und Ablehnung für Nicht-Admins abdecken
- [ ] 6.6 Testrunde als ersten Rundentyp umsetzen, nur per Server-Konfiguration auswählbar; prüfen, dass Tests ersten Buzzer, abgelaufene Zeit und das Ausblenden im Normalbetrieb abdecken
- [ ] 6.7 Rückkehr vom Ergebnis in die Lobby mit erhaltenen Teams und Playlist; prüfen, dass ein Test nach einem zweiten Start wieder bei 0 Punkten beginnt
- [ ] 6.8 Den Vertrag für Rundentypen in `docs/rundentypen.md` beschreiben, mit der Testrunde als Beispiel; prüfen, dass jede dort genannte Schnittstelle im Code existiert

## 7. Speicherung

- [ ] 7.1 Eingebettete Datenbank im Dateimodus hinter einer Speicher-Schnittstelle anbinden; prüfen, dass ein Test einen Raumzustand speichert und unverändert wieder lädt
- [ ] 7.2 Zustand nach jedem Übergang sichern, bevor Sichten verschickt werden, und beim Start wiederherstellen; prüfen, dass ein Integrationstest einen laufenden Abend über einen Neustart des Servers hinweg fortsetzt
- [ ] 7.3 Räume löschen, in denen 24 Stunden niemand verbunden war; prüfen, dass ein Test mit künstlicher Uhr den Raum entfernt und sein Code danach unbekannt ist

## 8. Hauptadmin

- [ ] 8.1 Anmeldung über ein Geheimnis aus der Server-Konfiguration, gesperrt wenn keines gesetzt ist; prüfen, dass Tests richtiges, falsches und fehlendes Geheimnis abdecken
- [ ] 8.2 Sperre nach 5 Fehlversuchen je Herkunft für 5 Minuten; prüfen, dass ein Test mit künstlicher Uhr Sperre und Freigabe zeigt
- [ ] 8.3 Live-Übersicht aller Räume ohne verdeckte Inhalte und ohne Eingriff in Spiele; prüfen, dass ein Test in der Admin-Sicht weder verdeckte Inhalte noch Sitzungsschlüssel findet
- [ ] 8.4 Raum schließen mit Benachrichtigung aller Teilnehmer; prüfen, dass ein Integrationstest die Meldung bei Spieler und Zuschaueransicht und den ungültigen Code danach zeigt

## 9. Oberfläche: Grundlage

- [ ] 9.1 Erscheinungsbild als Thema festlegen: dunkle Bühne, zwei Teamfarben, Schrift, Größen; prüfen, dass eine Musterseite alle Grundelemente zeigt und der Farbkontrast von Text mindestens 4,5 zu 1 beträgt
- [ ] 9.2 Verbindungsschicht mit automatischem Wiederverbinden, gemerktem Sitzungsschlüssel und Abgleich der Serverzeit; prüfen, dass Tests den Wiederaufbau nach Abbruch und eine richtige Restzeit bei verstellter Geräteuhr zeigen
- [ ] 9.3 Startseite: Raum eröffnen, Code eingeben, Meldung bei unbekanntem Raum; prüfen, dass Komponententests alle drei Wege abdecken
- [ ] 9.4 Beitrittsseite: Spitzname, Teamwahl, „Zuschauen“, Fehlermeldungen; prüfen, dass Komponententests vergebenen Namen und vollen Raum anzeigen

## 10. Oberfläche: Spiel

- [ ] 10.1 Lobby mit Teams, Einladungslink zum Teilen, Teamwechsel und Verlassen; prüfen, dass Komponententests die Sicht eines Spielers und die des Raum-Admins abdecken
- [ ] 10.2 Playlist-Editor für den Raum-Admin, für andere nur lesbar; prüfen, dass Komponententests Hinzufügen, Umsortieren und Multiplikator abdecken
- [ ] 10.3 Spielrahmen fürs Handy: Punktestand, Runde und Multiplikator, Zeitbalken, wer dran ist, Eingabebereich unten; prüfen, dass der Rahmen bei 360 × 640 Bildpunkten ohne waagerechtes Scrollen passt
- [ ] 10.4 Ansicht der Testrunde fürs Handy mit Buzzer und Ergebnis; prüfen, dass ein Komponententest den Buzzer nur zeigt, wenn die Aktion erlaubt ist
- [ ] 10.5 Rundenpause, Pausenzustand und Ergebnisseite; prüfen, dass Komponententests Bereitschaft, Sieger und Unentschieden abdecken
- [ ] 10.6 Bedienleiste des Raum-Admins: pausieren, überspringen, Punkte setzen, Spieler verschieben und entfernen; prüfen, dass sie für andere Spieler nicht erscheint
- [ ] 10.7 Show-Momente als Animationen: Buzzer, Aufdecken, Wechsel des Punktestands; prüfen, dass die Ansicht bei abgeschalteten Animationen im Betriebssystem ohne Bewegung denselben Stand zeigt

## 11. Oberfläche: Zuschaueransicht und Hauptadmin

- [ ] 11.1 Zuschaueransicht im Querformat mit Lobby samt großem Raum-Code, Spielrahmen und Ergebnis, ohne Bedienelemente; prüfen, dass bei 1920 × 1080 Bildpunkten alles ohne Scrollen passt
- [ ] 11.2 Ansicht der Testrunde für die Zuschaueransicht; prüfen, dass sie denselben Stand wie das Handy zeigt und keinen Buzzer anbietet
- [ ] 11.3 Admin-Bereich: Anmeldung, Live-Übersicht der Räume, Schließen mit Rückfrage; prüfen, dass Komponententests Anmeldung, Sperre und Schließen abdecken

## 12. Betrieb

- [ ] 12.1 Container-Image für den Server bauen, mit Daten auf einem Volume und ohne Root-Rechte; prüfen, dass der Container startet und `/api/health` antwortet
- [ ] 12.2 Container-Image für die Oberfläche bauen, das die gebaute Oberfläche ausliefert und `/api` und `/ws` an den Server weiterreicht; prüfen, dass eine WebSocket-Verbindung durch den Web-Container zustande kommt
- [ ] 12.3 `compose.yaml` schreiben, in der nur der Web-Container von außen erreichbar ist, und alle Einstellungen in `README.md` dokumentieren; prüfen, dass `docker compose up` nach der Anleitung ein spielbares System startet

## 13. Gesamtprüfung

- [ ] 13.1 Durchgehenden Browser-Test schreiben: zwei Handys in verschiedenen Teams und eine Zuschaueransicht spielen einen Abend mit zwei Testrunden bis zum Ergebnis; prüfen, dass der Test grün ist
- [ ] 13.2 Durchgehenden Browser-Test für Störungen schreiben: Verbindungsabbruch eines Spielers mitten in der Runde, Neustart des Servers, Übergang der Raum-Admin-Rolle; prüfen, dass der Test grün ist
- [ ] 13.3 Jedes Szenario aus den fünf Specs einem Test zuordnen und Lücken schließen; prüfen, dass `openspec validate add-room-platform --strict` fehlerfrei ist und die Zuordnung in der Zusammenfassung der Änderung steht

## Workflow follow-up

- Die Änderung nach der Prüfung archivieren, damit die fünf Specs in `openspec/specs/` landen.
- Danach die Änderung `add-survey-board-round` vorschlagen und den Vertrag für Rundentypen am Umfragebrett prüfen.
