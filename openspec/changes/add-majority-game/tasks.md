# Tasks

## 1. Nach dem Start enthält der Katalog die geprüften Mehrheitsfragen in 4 Paketen

- [ ] 1.1 Die vier Inhaltspakete in `inhaltspakete/` sind durchgesehen: Fragen und wahrscheinliche Antworten passen, Formen meinen dasselbe und passen zu keiner anderen Antwort, Dubletten über alle Pakete sind gestrichen, Schwierigkeit und die vom Erzeuger genannten fragwürdigen Inhalte sind entschieden, jedes Paket hat `reviewed: true` (design.md, Entscheidung 7). Prüfbar an `inhaltspakete/zur-durchsicht.md` mit dem Vermerk je Paket und daran, dass jede verbliebene Frage die Regeln der Spec „Gültige Mehrheitsfrage“ erfüllt.
- [ ] 1.2 Beim ersten Start legt das Schema die Tabellen für Pakete, Mehrheitsfragen und ihre Nutzung an und übernimmt die geprüften Pakete als Startbestand; spätere Starts setzen nichts zurück, und der Kopf der Datenmigration sagt, dass sie nicht mehr geändert wird (Spec „Startbestand aus geprüften Inhaltspaketen“; design.md, Entscheidungen 6 und 7). Prüfbar daran, dass eine frisch migrierte Datenbank alle geprüften Fragen eingeschaltet enthält, `maj-al-0001` mit erster Antwort „Milch“ und Form „Vollmilch“ im Paket „Alltag & Zuhause“ vorliegt und eine abgeschaltete Frage einen Neustart abgeschaltet übersteht.
- [ ] 1.3 Der Katalog prüft Mehrheitsfragen nach den Regeln, nennt seine Pakete in fester Reihenfolge mit Anzeigenamen und Zahl auswählbarer Fragen und übergeht ungültige und abgeschaltete Fragen, ohne sie zu löschen (Spec „Pakete“, „Gültige Mehrheitsfrage“, „Keine doppelten Formen in einer Frage“, „Ungültige Mehrheitsfragen werden übergangen“, „Mehrheitsfragen ein- und ausschalten“). Prüfbar daran, dass die Szenarien dieser Anforderungen als Tests bestehen.
- [ ] 1.4 Der Katalog liefert Mehrheitsfragen aus einem Paket oder allen, füllt aus anderen Paketen auf, beachtet Ausschlüsse, liefert nie gestellte zuerst und vermerkt gestellte Fragen über Neustarts hinweg, mit der generischen `QuestionSelection`; die Tests des Fragenkatalogs bestehen unverändert (Spec „Mehrheitsfragen auswählen“, „Reihenfolge der Auswahl“, „Gestellte Mehrheitsfragen vermerken“; design.md, Entscheidung 6). Prüfbar daran, dass die Szenarien als Tests mit festem Zufall bestehen.
- [ ] 1.5 Das README nennt im Betriebsteil, dass die Mehrheitsfragen und ihre Nutzung in der Datenbank liegen und mit `pg_dump` gesichert werden. Prüfbar daran, dass der Abschnitt neben dem Fragenkatalog steht.

## 2. Fünf Spieler spielen online eine Runde „Mehrheit gewinnt“ mit Standardeinstellungen bis zu den Punkten

- [ ] 2.1 „Mehrheit gewinnt“ steht in der Auswahl, solange der Katalog Fragen hat, beginnt mit den Standardeinstellungen, holt seine Fragen aus dem Katalog und vermerkt sie als gestellt; ohne Fragen endet die Runde sofort ohne Punkte (Spec „Mehrheit gewinnt in der Auswahl“, „Fragen der Runde aus dem Katalog“; design.md, Entscheidung 1). Prüfbar an den Szenarien dieser Anforderungen als Server-Tests.
- [ ] 2.2 Alle teilnehmenden Spieler antworten gleichzeitig genau einmal mit höchstens 40 Zeichen, und die Auflösung beginnt, sobald alle geantwortet haben oder die Zeit abläuft (Spec „Gleichzeitig und geheim antworten“; design.md, Entscheidung 1). Prüfbar an den Szenarien als Tests des Ablaufs über `handle` und `checkInput`.
- [ ] 2.3 Antworten werden nach Normalisierung, Katalog mit Tippfehlern und Pluralregel zu benannten Antwortgruppen zusammengefasst, und jede Form der geprüften Pakete landet bei ihrer eigenen Antwort (Spec „Gleiche Antworten werden zusammengefasst“, „Name einer Antwortgruppe“; design.md, Entscheidung 2). Prüfbar an den Szenarien als Tests von `AnswerGrouping` und an einem Datentest über alle Pakete.
- [ ] 2.4 Die Auflösung bestimmt die Mehrheit, vergibt anteilige Punkte je Team, zeigt allen die Gruppen der Größe nach mit Namen und Punkten, schaltet nach 15 Sekunden weiter und gibt am Ende die Summe der Runde an den Abend (Spec „Wertung einer Frage“, „Auflösung einer Frage“, „Punkte der Runde“; design.md, Entscheidungen 1 und 3). Prüfbar an den Szenarien als Tests von `MajorityScoring` und `pointsOnceOver`.
- [ ] 2.5 Keine Sicht und kein Effekt enthält vor der Auflösung fremde Antworten, die wahrscheinlichen Antworten des Katalogs oder spätere Fragen; jeder sieht, wer geantwortet hat, und seine eigene Antwort (Spec „Antworten bleiben verdeckt“; design.md, Entscheidung 4). Prüfbar an Tests von `viewFor` für Spieler, Raum-Admin, Mitspieler im Team und Zuschaueransicht.
- [ ] 2.6 Das Handy zeigt Frage, „Frage x von y“, wer geantwortet hat, die eigene Antwort und in der Auflösung die Gruppen mit Mehrheit, eigener Gruppe und Punkten; das Antwortfeld hat Platzhalter „Deine Antwort“ und höchstens 40 Zeichen (Spec „Sichten in beiden Spielmodi“; design.md, Entscheidung 5). Prüfbar an Komponententests des `PhoneView` und an einem Browser-Test, in dem drei Handys ohne Zuschaueransicht eine Frage beantworten, auflösen und die Punkte sehen.

## 3. Der Raum-Admin legt in der Auflösung zwei Antwortgruppen zusammen, und die Punkte stimmen danach

- [ ] 3.1 In der Auflösung wählt der Raum-Admin eine Gruppe aus, hebt die Auswahl durch erneutes Antippen auf oder lässt eine zweite Gruppe in ihr aufgehen; Mehrheit, Punkte der Frage und Punkte der Runde werden neu berechnet und allen gezeigt, andere Spieler und Zeitpunkte außerhalb der Auflösung sind ausgeschlossen (Spec „Raum-Admin legt Antwortgruppen zusammen“; design.md, Entscheidungen 1, 3 und 4). Prüfbar an den Szenarien als Server-Tests und an Komponententests des `PhoneView` mit und ohne `ACCEPT_ANSWER`.
- [ ] 3.2 Der Browser-Test aus 2.6 legt als Raum-Admin zwei Gruppen zusammen und sieht auf allen Handys die neuen Punkte. Prüfbar am bestandenen Browser-Test.

## 4. Am Tisch zeigt der Hauptbildschirm Frage, Fortschritt und die Antwortgruppen der Auflösung

- [ ] 4.1 Die Zuschaueransicht zeigt während der Antwortzeit die Frage groß und alle Spieler in Teamfarbe mit Haken bei denen, die geantwortet haben, in der Auflösung die Gruppen als Balken der Größe nach mit der Mehrheit im Bühnenlicht, ohne Eingabe und ohne Zusammenlegen, ohne Scrollen bei 1920 × 1080; die Show-Momente `answered`, `revealed` und `merged` werden gezeigt, und Figuren eines Teams ohne Punkte in der Frage schauen traurig (Spec „Sichten in beiden Spielmodi“ – Hauptbildschirm; design.md, Entscheidungen 4 und 5). Prüfbar an Komponententests des `SpectatorView`, einem Test von `avatarCues` und am Browser-Test mit geöffneter Zuschaueransicht.

## 5. Der Raum-Admin stellt Zahl der Fragen, Paket, Zeit und Punkte je Eintrag ein

- [ ] 5.1 Die Einstellungen werden mit Grenzen und deutschen Meldungen geprüft, ein unbekanntes Paket wird abgelehnt, ein Paket ohne auswählbare Frage bleibt gültig, das Formular bietet „Alle Pakete“ und die Pakete des Katalogs, und die Kurzbeschreibung zeigt alle Werte (Spec „Einstellungen von Mehrheit gewinnt“; design.md, Entscheidungen 1 und 5). Prüfbar an den Szenarien als Server-Tests und an einem Komponententest von `SettingsFields` und `summary`.

## 6. Die Runde verhält sich bei Anhalten, Entfernen, spätem Beitritt und Neustart wie die anderen Rundentypen

- [ ] 6.1 Im angehaltenen Spiel wird keine Antwort und kein Zusammenlegen angenommen und keine Zeit läuft weiter; ein entfernter Spieler zählt ab dann nicht mehr, auch wenn er während einer Auflösung entfernt wurde, und fehlt danach niemand mehr, beginnt die Auflösung; wer später beitritt, spielt ab der nächsten Runde (Spec „Mehrheit gewinnt im Ablauf des Abends“; design.md, Entscheidungen 1 und 3). Prüfbar an den Szenarien als Raum-Tests.
- [ ] 6.2 Eine laufende Runde übersteht einen Neustart mit Frage, Antworten, zusammengelegten Gruppen, Restzeit und Punkten der Runde (Spec „Laufende Runde übersteht einen Neustart“). Prüfbar an einem Test, der den Zustand mit Jackson speichert, wieder liest und nach dem Fortsetzen mit denselben Werten weiterspielt.

## Workflow follow-up

- Die Änderung nach bestandener Prüfung archivieren.
