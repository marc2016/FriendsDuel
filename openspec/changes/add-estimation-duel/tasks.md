# Tasks

## 1. Nach dem Start enthält der Katalog die geprüften Schätzfragen in 4 Paketen

- [x] 1.1 Die vier Inhaltspakete in `inhaltspakete/` sind durchgesehen: jede Zahl gegen ihre Quelle geprüft, Dubletten und verratende Fragen gestrichen, Schwierigkeit abgeglichen, jedes Paket mit `reviewed: true` (design.md, Entscheidung 7). Prüfbar an `inhaltspakete/zur-durchsicht.md` mit dem Vermerk je Paket und daran, dass jede verbliebene Frage die Regeln der Spec „Gültige Schätzfrage“ erfüllt.
- [x] 1.2 Beim ersten Start legt das Schema die Tabellen für Pakete, Schätzfragen und ihre Nutzung an und übernimmt die geprüften Pakete als Startbestand; spätere Starts setzen nichts zurück, und der Kopf der Datenmigration sagt, dass sie nicht mehr geändert wird (Spec „Startbestand aus geprüften Inhaltspaketen“; design.md, Entscheidungen 6 und 7). Prüfbar daran, dass eine frisch migrierte Datenbank alle geprüften Fragen eingeschaltet enthält, `est-de-0001` mit 2962 „Meter“ im Paket „Deutschland in Zahlen“ vorliegt und eine abgeschaltete Frage einen Neustart abgeschaltet übersteht.
- [x] 1.3 Der Katalog prüft Schätzfragen nach den Regeln, nennt seine Pakete in fester Reihenfolge mit Anzeigenamen und Zahl auswählbarer Fragen und übergeht ungültige und abgeschaltete Fragen, ohne sie zu löschen (Spec „Pakete“, „Gültige Schätzfrage“, „Schätzfragen ein- und ausschalten“). Prüfbar daran, dass die Szenarien dieser Anforderungen als Tests bestehen.
- [x] 1.4 Der Katalog liefert Schätzfragen aus einem Paket oder allen, füllt aus anderen Paketen auf, beachtet Ausschlüsse, liefert nie gestellte zuerst und vermerkt gestellte Fragen über Neustarts hinweg; `QuestionSelection` ist dafür generisch, und die Tests des Fragenkatalogs bestehen unverändert (Spec „Schätzfragen auswählen“, „Reihenfolge der Auswahl“, „Gestellte Schätzfragen vermerken“; design.md, Entscheidung 6). Prüfbar daran, dass die Szenarien als Tests mit festem Zufall bestehen.
- [x] 1.5 Das README nennt im Betriebsteil, dass die Schätzfragen und ihre Nutzung in der Datenbank liegen und mit `pg_dump` gesichert werden. Prüfbar daran, dass der Abschnitt neben dem Fragenkatalog steht.

## 2. Vier Spieler spielen online eine Runde Schätzduell mit Standardeinstellungen bis zu den Punkten

- [x] 2.1 Das Schätzduell steht in der Auswahl, solange der Katalog Fragen hat, beginnt mit den Standardeinstellungen, holt seine Fragen aus dem Katalog und vermerkt sie als gestellt; ohne Fragen endet die Runde sofort ohne Punkte (Spec „Schätzduell in der Auswahl“, „Fragen der Runde aus dem Katalog“; design.md, Entscheidung 1). Prüfbar an den Szenarien dieser Anforderungen als Server-Tests.
- [x] 2.2 Alle teilnehmenden Spieler schätzen gleichzeitig genau einmal, Eingaben werden als ganze Zahl mit Tausendertrennung angenommen oder mit den Meldungen der Spec abgelehnt, und die Auflösung beginnt, sobald alle geschätzt haben oder die Zeit abläuft (Spec „Gleichzeitig und geheim schätzen“, „Eingabe der Zahl“; design.md, Entscheidungen 1 und 2). Prüfbar an den Szenarien als Tests von `EstimateText` und des Ablaufs über `handle`.
- [x] 2.3 Die Auflösung wertet nach geringstem Abstand mit Gleichstand und Bonus, zeigt allen Schätzungen mit Prozent, richtige Zahl, Quelle und Gewinner, schaltet nach 12 Sekunden weiter und gibt am Ende die Summe der Runde an den Abend (Spec „Wertung einer Frage“, „Auflösung einer Frage“, „Punkte der Runde“; design.md, Entscheidungen 1 und 3). Prüfbar an den Szenarien als Tests von `EstimationScoring` und `pointsOnceOver`.
- [x] 2.4 Keine Sicht und kein Effekt enthält vor der Auflösung fremde Schätzungen, die Lösung oder spätere Fragen; jeder sieht, wer geschätzt hat, und seine eigene Schätzung (Spec „Schätzungen und Lösung bleiben verdeckt“; design.md, Entscheidungen 3 und 4). Prüfbar an Tests von `viewFor` für Spieler, Raum-Admin, Mitspieler im Team und Zuschaueransicht.
- [x] 2.5 Das Handy zeigt Frage, Einheit, „Frage x von y“, wer geschätzt hat, die eigene Schätzung und in der Auflösung den Zahlenstrahl mit Liste, Prozent und Quelle; das Antwortfeld ist ein Zahlenfeld mit Platzhalter „Deine Schätzung“ (Spec „Sichten in beiden Spielmodi“, „Eingabe der Zahl“ – Zahlenfeld; design.md, Entscheidungen 2 und 5; setzt Issue #35 voraus). Prüfbar an Komponententests des `PhoneView` und an einem Browser-Test, in dem zwei Handys ohne Zuschaueransicht eine Frage schätzen, auflösen und die Punkte sehen.

## 3. Am Tisch zeigt der Hauptbildschirm Frage, Fortschritt und den Zahlenstrahl der Auflösung

- [x] 3.1 Die Zuschaueransicht zeigt während der Schätzzeit die Frage groß und wer geschätzt hat, in der Auflösung den Zahlenstrahl über die Breite mit Spitznamen in Teamfarbe, hervorgehobener richtiger Zahl, markierten Gewinnern und Quelle, ohne Eingabe und ohne Scrollen bei 1920 × 1080 (Spec „Sichten in beiden Spielmodi“ – Hauptbildschirm; design.md, Entscheidung 5). Prüfbar an Komponententests des `SpectatorView` und am Browser-Test mit geöffneter Zuschaueransicht.
- [x] 3.2 Der Zahlenstrahl wird bei einem Verhältnis über 100 logarithmisch, versetzt nahe Marken, und die Show-Momente `estimated` und `revealed` lassen Marken aufspringen und Schätzungen nacheinander fallen; Figuren des Teams ohne Gewinn schauen bei `revealed` traurig (design.md, Entscheidungen 4 und 5). Prüfbar an Komponententests von `NumberLine` mit linearer und logarithmischer Achse und an einem Test von `avatarCues`.

## 4. Der Raum-Admin stellt Zahl der Fragen, Paket, Zeit, Punkte und Bonus je Eintrag ein

- [x] 4.1 Die Einstellungen werden mit Grenzen und deutschen Meldungen geprüft, ein unbekanntes Paket wird abgelehnt, das Formular bietet „Alle Pakete“ und die Pakete des Katalogs, und die Kurzbeschreibung zeigt die Werte (Spec „Einstellungen des Schätzduells“; design.md, Entscheidungen 1 und 5). Prüfbar an den Szenarien als Server-Tests und an einem Komponententest von `SettingsFields` und `summary`.

## 5. Die Runde verhält sich bei Anhalten, Entfernen, spätem Beitritt und Neustart wie die anderen Rundentypen

- [x] 5.1 Im angehaltenen Spiel wird keine Schätzung angenommen und keine Zeit läuft weiter; ein entfernter Spieler zählt nicht mehr, auch wenn er während einer Auflösung entfernt wurde, und fehlt danach niemand mehr, beginnt die Auflösung; wer später beitritt, spielt ab der nächsten Runde (Spec „Schätzduell im Ablauf des Abends“; design.md, Entscheidung 1). Prüfbar an den Szenarien als Raum-Tests.
- [x] 5.2 Eine laufende Runde übersteht einen Neustart mit Frage, Schätzungen, Restzeit und Punkten der Runde (Spec „Laufende Runde übersteht einen Neustart“). Prüfbar an einem Test, der den Zustand mit Jackson speichert, wieder liest und nach dem Fortsetzen mit denselben Werten weiterspielt.

## Workflow follow-up

- Die Änderung nach bestandener Prüfung archivieren.
