# Tasks

## 1. Vier Spieler spielen online einen Durchgang heiße Kartoffel bis zum Platzen

- [ ] 1.1 Die heiße Kartoffel steht immer in der Auswahl und beginnt mit 3 Durchgängen und 20 Punkten je Platzer; ohne Spieler in beiden Teams endet sie sofort ohne Punkte; sonst bekommt ein ausgeloster Spieler die Kartoffel, und die Zündschnur wird geheim zwischen 20 und 45 Sekunden ausgelost, mit gleichem Ergebnis bei gleichem Startwert (Spec „Heiße Kartoffel in der Auswahl“, „Spieler in beiden Teams nötig“, „Beginn eines Durchgangs“; design.md, Entscheidungen 0 und 1 – `HotPotatoRoundType`, `HotPotatoSettings`, `HotPotatoRules`, `PotatoDraw`). Prüfbar an den Szenarien als Server-Tests mit festem Startwert.
- [ ] 1.2 Nur der Halter tippt über `SUGGEST`; Tipps zählen bis 8 und nur mit mindestens 80 Millisekunden Abstand; nach dem Abkühlen wirft er an einen gewählten Spieler des anderen Teams, der sofort Halter mit Zähler 0 ist; ungültige Würfe werden mit den Meldungen der Spec abgelehnt, und von zwei Würfen kurz nacheinander gilt der erste (Spec „Abkühlen durch Tippen“, „Werfen an einen gewählten Gegner“, „Ungültige Würfe“; design.md, Entscheidung 2). Prüfbar an Tests von `allows`, `checkInput` und `handle` mit festen Zeitpunkten für jedes Szenario.
- [ ] 1.3 Mit Ablauf der Zündschnur platzt die Kartoffel beim Halter, ein später ankommender Wurf zählt nicht, das Ergebnis steht 4 Sekunden, und `timeLimit` bleibt leer (Spec „Platzen“, „Geheime Zündschnur“; design.md, Entscheidungen 1 und 3). Prüfbar an Tests über `handle` und `wakeUpAt` und an einem Test, der jede Sicht in jeder Phase serialisiert und prüft, dass kein Zeitpunkt und keine Dauer des Durchgangs darin steht.
- [ ] 1.4 Das Handy zeigt die Reihe der Figuren klein mit der Kartoffel über dem Halter; der Halter sieht „Du hast die Kartoffel!“, den Tippknopf mit Stand und je Gegner einen Wurfknopf mit Figur und Name, bedienbar erst ab 8/8; alle anderen sehen, wer sie gerade hat; nach dem Platzen steht das Ergebnis da; beim Erhalt vibriert das Handy, wo es geht (Spec „Sicht auf dem Handy“, „Steuerung des Halters auf dem Handy“; design.md, Entscheidungen 4, 5 und 6 – `PhoneView`, `PlayerRow`). Prüfbar an Komponententests von `PhoneView` für Halter und Zuschauer und an einem Browser-Test mit zwei Handys, die tippen, werfen und das Platzen sehen.

## 2. Die Runde läuft über alle Durchgänge und vergibt die Punkte an das jeweils andere Team

- [ ] 2.1 Nach jedem Platzer beginnt 4 Sekunden später der nächste Durchgang mit neuem Halter und neuer Zündschnur, nach dem letzten endet die Runde, und jedes Team bekommt die Punkte je Platzer für jeden Platzer des anderen Teams, ohne Abzüge (Spec „Beginn eines Durchgangs“, „Wertung“; design.md, Entscheidung 1). Prüfbar an Tests über `handle`, `wakeUpAt` und `pointsOnceOver` mit dem Szenario „Drei Durchgänge“.

## 3. Am Tisch zeigt der Hauptbildschirm Kartoffel, Flug und Puff für alle

- [ ] 3.1 Die Zuschaueransicht zeigt Namen, Durchgang, die Figuren in einer Reihe nach Teams, die Kartoffel mit „Heiß!“ über dem Halter, seinen Zähler, die Platzer je Team, die Regelzeile und den Hinweis zur geheimen Zündschnur, ohne Bedienelemente, auch mit 12 Spielern (Spec „Sicht auf dem Hauptbildschirm“; design.md, Entscheidung 6 – `SpectatorView`, `PlayerRow` `large`). Prüfbar an Komponententests mit 4 und 12 Spielern und in der Zuschaueransicht des Browser-Tests.
- [ ] 3.2 Die Effekte `thrown`, `jumped` und `popped` lassen die Kartoffel im Bogen fliegen, „Zu heiß! Sie springt von selbst.“ erscheinen und einen Pixel-Puff mit Kartoffelbrei-Konfetti und „Geplatzt bei Carla! +20 für Rot“ aufspringen; die Figur des Halters schaut beim Platzen erschrocken; alle Texte und Grafiken bleiben harmlos ohne Bombe, Explosion oder Sprengstoff (Spec „Sicht auf dem Hauptbildschirm“, „Harmlose Darstellung“; design.md, Entscheidung 4). Prüfbar an Komponententests mit Effekten, einem Test von `avatarCues` und einem Test, der die Texte der Runde auf die verbotenen Wörter prüft.

## 4. Der Raum-Admin stellt Durchgänge und Punkte je Eintrag ein

- [ ] 4.1 Die Einstellungen werden mit Grenzen und deutschen Meldungen geprüft, das Formular bietet „Durchgänge“ und „Punkte je Platzer“, und die Kurzbeschreibung zeigt „5 Durchgänge · 10 Punkte je Platzer“ (Spec „Einstellungen der heißen Kartoffel“; design.md, Entscheidungen 1 und 6). Prüfbar an den Szenarien als Server-Tests und an einem Komponententest von `SettingsFields` und `summary`.

## 5. Die Runde bleibt spielbar bei untätigem Halter, Entfernen, Anhalten, spätem Beitritt und Neustart

- [ ] 5.1 Wirft der Halter 10 Sekunden lang nicht, ob verbunden oder nicht, springt die Kartoffel zu einem ausgelosten Spieler des anderen Teams, außer sie platzt vorher (Spec „Selbstspringen bei untätigem Halter“; design.md, Entscheidungen 0 und 1). Prüfbar an Tests über `handle` und `wakeUpAt` mit allen Szenarien der Anforderung.
- [ ] 5.2 Ein entfernter Halter gibt die Kartoffel sofort an einen ausgelosten Mitspieler ab, entfernte Spieler sind kein Wurfziel mehr, und ein leeres Team beendet die Runde mit den Punkten der beendeten Durchgänge (Spec „Entfernte Spieler“; design.md, Entscheidung 1). Prüfbar an Tests über `handle` und `pointsOnceOver` und an den Wurfknöpfen im Komponententest.
- [ ] 5.3 Im angehaltenen Spiel zählen weder Tipps noch Würfe, und Platzen und Selbstsprung verschieben sich um die Pause; wer später beitritt, spielt ab der nächsten Runde; eine laufende Runde übersteht einen Neustart mit Halter, Zähler, Durchgang, Platzern und geheimem Zeitpunkt (Spec „Anhalten und später Beitritt“, „Laufende Runde übersteht einen Neustart“; design.md, Entscheidung 5). Prüfbar an Raum-Tests und an einem Test, der den Zustand mit Jackson speichert, wieder liest und gleich weiterspielt.

## 6. Die heiße Kartoffel erscheint mit Stufe und Cover im Katalog

- [ ] 6.1 Sobald Stufe (#80) und Cover mit Kurzbeschreibung (#10) auf `main` sind, hat die heiße Kartoffel die Stufe Anfänger, ein Pixel-Cover mit Kartoffel und Dampfwölkchen und eine Kurzbeschreibung, und die Prüfungen dieser Änderungen für alle Rundentypen gehen durch (Spec „Heiße Kartoffel in der Auswahl“; design.md, Entscheidung 0). Prüfbar an den Vollständigkeitstests aus #80 und #10.
- [ ] 6.2 `docs/spielmodi.md` nennt die heiße Kartoffel in der Tabelle der Beispiele mit Hauptbildschirm (Reihe der Figuren, Kartoffel, Puff) und Handy (Tippknopf und Wurfknöpfe) (design.md, Entscheidung 5). Prüfbar am Dokument.

## Workflow follow-up

- Die Änderung nach bestandener Prüfung archivieren.
