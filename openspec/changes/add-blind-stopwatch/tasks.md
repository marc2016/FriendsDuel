# Tasks

## 1. Der Server spielt eine Runde Blind-Stoppuhr mit gemeldeten Zeiten bis zu den Punkten

- [x] 1.1 Die Blind-Stoppuhr steht immer in der Auswahl, beginnt mit 3 Durchgängen, Ziel 10 Sekunden und 15 Punkten, prüft Durchgänge und Punkte mit deutschen Meldungen und legt zu Beginn die Ziele aller Durchgänge fest, bei „wechselnd“ aus 7, 10 und 15 Sekunden ohne Wiederholung des Vorgängers (Spec „Blind-Stoppuhr in der Auswahl“, „Einstellungen der Blind-Stoppuhr“, „Ziel eines Durchgangs“; design.md, Entscheidung 2: `BlindStopwatchSettings`, `Targets`). Prüfbar an den Szenarien als Server-Tests mit festem Startwert.
- [x] 1.2 Die Wertung rundet gemeldete Millisekunden auf Hundertstel, ordnet nach Abstand zum Ziel, gibt dem Team des Besten die Punkte, bei Gleichstand beider Teams beiden, und wertet „kein Stopp“ nicht (Spec „Wertung eines Durchgangs“; design.md, Entscheidung 2: `StopwatchScoring`). Prüfbar an den Szenarien als Tests von `StopwatchScoring`.
- [x] 1.3 Ein Durchgang läuft vom Startzeitpunkt bis zur Auflösung: Jeder teilnehmende Spieler darf einmal `BUZZ` mit gemessener Dauer schicken, unsinnige oder fehlende Dauern werden abgelehnt, Dauern über der Frist zählen als „kein Stopp“, die Auflösung beginnt, sobald alle gedrückt haben oder die Frist mit Nachfrist abläuft, zeigt nach 10 Sekunden den nächsten Durchgang und gibt am Ende die Summe der Runde an den Abend (Spec „Ablauf eines Durchgangs“, „STOPP drücken“, „Auflösung eines Durchgangs“, „Punkte der Runde“; design.md, Entscheidungen 1 und 2). Setzt die gemessene Dauer und `signalAt` aus #125 voraus. Prüfbar an Tests des Ablaufs über `handle` mit festen Zeitpunkten, `timeLimit` nur in der Auflösung, `signalAt` und `wakeUpAt`, und daran, dass ein später eintreffender Druck mit kleinerer Dauer gewinnt.
- [x] 1.4 Keine Sicht und kein Effekt enthält vor der Auflösung einen fremden Druck, eine Zeit oder spätere Ziele; der Spieler selbst sieht nur, dass er gestoppt hat (Spec „Zeiten bleiben bis zur Auflösung verborgen“; design.md, Entscheidung 3). Prüfbar an Tests von `viewFor` für Spieler, Mitspieler im Team, Gegner und Zuschaueransicht.

## 2. Vier Spieler spielen online eine Runde Blind-Stoppuhr auf ihren Handys

- [x] 2.1 Das Handy plant mit dem Startzeitpunkt aus #125 das Startbild, zeigt Countdown, die Uhr in Hundertsteln für 3 Sekunden und danach „??,??“ ohne Balken und Restzeit, und misst die Dauer vom Startbild bis zum `pointerdown` des STOPP-Knopfs; der Knopf ist im Countdown inaktiv, nimmt genau einen Druck an, verschwindet am Fristende und zeigt danach „Gestoppt – warte auf die anderen“ (Spec „Ablauf eines Durchgangs“, „STOPP drücken“; design.md, Entscheidungen 1 und 4: `useStopwatchStart`, `StopwatchDisplay`, `StopButton`). Prüfbar an Komponententests mit künstlicher Zeit.
- [x] 2.2 Der `PhoneView` zeigt „Durchgang x von y“, Punkte der Runde, Ziel, Uhr, den Hinweis zur blinden Uhr und den Knopf und in der Auflösung die Rangliste mit Zeit, Abweichung mit Vorzeichen, dem markierten Besten und den Punkten; die Plattform zeigt ihren Buzzer dabei nicht (Spec „Sichten in beiden Spielmodi“, „Auflösung eines Durchgangs“; design.md, Entscheidung 4: `PhoneView`, `Ranking`). Prüfbar an Komponententests und an einem Browser-Test, in dem zwei Handys ohne Zuschaueransicht einen Durchgang stoppen, die Rangliste und die Punkte sehen und ein Handy mit verzögerter Verbindung seine gemessene Zeit behält.

## 3. Am Tisch zeigt der Fernseher Ziel, Uhr und Auflösung groß

- [x] 3.1 Die Zuschaueransicht zeigt Ziel, Countdown und Uhr groß mit dem Satz zur Regel, nie, wer gestoppt hat, und in der Auflösung die Rangliste mit Pixel-Figuren in Teamfarbe nach `tv-stoppuhr.png`, ohne Bedienelemente und ohne Scrollen bei 1920 × 1080; beim Effekt `revealed` schauen die Figuren des Teams ohne Punkte traurig, und kein Gerät gibt während eines Durchgangs Ton oder Vibration (Spec „Sichten in beiden Spielmodi“; design.md, Entscheidungen 3 und 4: `SpectatorView`, `avatarCues`). Prüfbar an Komponententests des `SpectatorView` und von `avatarCues` und am Browser-Test mit geöffneter Zuschaueransicht.

## 4. Der Raum-Admin stellt die Blind-Stoppuhr ein und findet sie im Katalog

- [x] 4.1 Das Formular bietet Zahlenfelder für Durchgänge und Punkte und die Auswahl „10 Sekunden“ / „wechselnd“, die Kurzbeschreibung zeigt die Werte (Spec „Einstellungen der Blind-Stoppuhr“; design.md, Entscheidung 4: `summary`, `SettingsFields`). Prüfbar an einem Komponententest von `SettingsFields` und `summary`.
- [x] 4.2 Die Blind-Stoppuhr hat die Stufe „Anfänger“, ein Cover im Pixel-Look und die Kurzbeschreibung der Spec, sobald der Vertrag sie aus #80 und #10 kennt (Spec „Blind-Stoppuhr in der Auswahl“ – Stufe, Cover und Beschreibung; design.md, Entscheidung 2). Prüfbar am Test der Plattform, der Stufe, Cover und Beschreibung für alle Rundentypen verlangt.

## 5. Die Runde verhält sich bei Anhalten, Neuladen, Entfernen, spätem Beitritt und Neustart wie verlangt

- [ ] 5.1 Im angehaltenen Spiel nimmt der Knopf nichts an und zeigt „Angehalten“; nach dem Fortsetzen oder Neuladen misst das Gerät ab dem verschobenen Startzeitpunkt weiter, so dass die Pause nicht zählt, und schickt einen vor der Pause gemessenen, unbestätigten Druck erneut (Spec „Blind-Stoppuhr im Ablauf des Abends“ – Anhalten, „Sichten in beiden Spielmodi“ – Neu geladen; design.md, Entscheidung 5). Prüfbar an Komponententests des `StopButton` mit künstlicher Zeit und einem Raum-Test mit Anhalten und Fortsetzen.
- [x] 5.2 Ein entfernter Spieler zählt nicht mehr, auch nicht mit schon gemeldeter Zeit, und fehlt danach niemand, beginnt die Auflösung; wer später beitritt, spielt ab der nächsten Runde; eine laufende Runde übersteht einen Neustart mit Durchgang, Zielen, Drücken und Punkten (Spec „Blind-Stoppuhr im Ablauf des Abends“, „Laufende Runde übersteht einen Neustart“). Prüfbar an Raum-Tests und an einem Test, der den Zustand mit Jackson speichert und wieder liest.
- [x] 5.3 `docs/rundentypen.md` nennt die Blind-Stoppuhr als zweites Beispiel für die faire Gerätezeit aus #125 (proposal.md, Impact). Prüfbar daran, dass der Abschnitt zur gemessenen Dauer auf sie verweist.

## Workflow follow-up

- Die Änderung nach bestandener Prüfung archivieren.
