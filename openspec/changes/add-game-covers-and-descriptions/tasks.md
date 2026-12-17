# Tasks

## 1. Jeder registrierte Rundentyp nennt allen Teilnehmern Kurzbeschreibung und Steckbrief

- [ ] 1.1 Der Vertrag verlangt von jedem Rundentyp eine Kurzbeschreibung und einen Steckbrief mit Besetzung und Dauer, die ihre Regeln selbst prüfen; ein Rundentyp ohne sie kompiliert nicht, und die Test-Rundentypen der Plattform bringen gültige Angaben mit (Spec „Kurzbeschreibung eines Spiels“, „Steckbrief eines Spiels“; design.md, Entscheidung 1). Prüfbar an Unit-Tests von `RoundTypePresentation` mit 39/40 und 200/201 Zeichen, leerem Text, Dauer 0/1/60/61 und fehlender Besetzung, und daran, dass `./mvnw verify` besteht.
- [ ] 1.2 Testrunde, Umfragebrett und Filmplakate liefern Kurzbeschreibung, Besetzung und Dauer wörtlich wie in der Tabelle der Spec, und die Sicht des Raums nennt sie für jeden registrierten Rundentyp, auch für nicht angebotene, allen Teilnehmern einschließlich Zuschaueransicht (Spec „Cover und Texte der bestehenden Spiele“, „Kurzbeschreibung eines Spiels“ – Nicht angebotener Rundentyp; design.md, Entscheidung 1). Prüfbar an einem Akzeptanztest, der die Sicht eines Spielers ohne Rolle Raum-Admin ohne TMDB-Schlüssel liest und dort alle drei Rundentypen mit ihren Texten findet, und daran, dass der erzeugte TypeScript-Typ `RoundTypeView` die neuen Felder hat.

## 2. Jedes Spiel hat ein Cover im Serienstil in drei Formen

- [ ] 2.1 Die Cover-Vorlage zeigt Motiv, Band, Schriftzug mit dem Namen, Serienzeichen und Rahmen in den Formen Hochformat, Karte und Breitbild, mit Farben aus look-unabhängigen Variablen, ohne Abruf beim Server, mit Ersatz ohne Motiv und mit zugänglichem Namen (Spec „Cover eines Spiels“, „Formen eines Covers“, „Einheitlicher Stil aller Cover“; design.md, Entscheidung 2). Prüfbar an Komponententests von `GameCover`: Seitenverhältnis jeder Form, Schriftzug gleich Name, „Stadt, Land, Fluss“ ohne Abschneiden, kein Serienzeichen in der Karte, gleiches Aussehen unter allen Looks, `aria-label` und dekorative Variante, und daran, dass `fixedColours.test.ts` weiter besteht.
- [ ] 2.2 Testrunde, Umfragebrett und Filmplakate haben je ein eigenes Motiv im Hoch- und Breitformat nach den Motiven und Gestaltungsregeln, ohne echtes Filmplakat oder fremde Marke, von Marc abgenommen (Spec „Cover und Texte der bestehenden Spiele“; design.md, Entscheidung 3). Prüfbar an Screenshots aller drei Formen je Spiel im Pull Request und an der Abnahme dort.

## 3. Kein Spiel kann ohne Cover, Kurzbeschreibung und Steckbrief gebaut werden

- [ ] 3.1 Der Build schlägt fehl und nennt Rundentyp und Grund, wenn ein registrierter Rundentyp, auch ein ausgeschalteter oder nicht angebotener, ungültige Angaben hat oder sein Motiv fehlt, und wenn eine Motivdatei die Regeln verletzt (Spec „Kein Spiel ohne Cover und Texte“; design.md, Entscheidungen 3 und 5). Prüfbar daran, dass `RoundTypePresentationTest` und `covers.test.ts` mit den drei Spielen bestehen und probeweise fehlschlagen, wenn ein Motiv der Testrunde entfernt, eine Kurzbeschreibung auf 201 Zeichen verlängert oder ein `<text>` in ein Motiv geschrieben wird.
- [ ] 3.2 `docs/rundentypen.md` beschreibt `presentation()` mit der Antwort der Testrunde, die Regeln für Kurzbeschreibung und Steckbrief, die Ablage und Regeln der Motive, die Formen der Vorlage und die Prüfung im Build, und nennt die neuen Dateien der Plattform in „Was die Spiele nicht ändern“ (Spec `match-flow` „Vertrag für Rundentypen“; design.md, Entscheidung 6). Prüfbar daran, dass ein neuer Rundentyp allein nach dem Dokument vollständig angelegt werden kann und Prettier das Dokument annimmt.

## 4. Der Raum-Admin wählt Spiele aus Karten, und die Lobby zeigt die Playlist mit Covern

- [ ] 4.1 Der Abschnitt Playlist zeigt in der Lobby jeden angebotenen Rundentyp als Karte mit Cover, Name, Kurzbeschreibung, Steckbrief und eigenem Knopf zum Hinzufügen; während des Abends gibt es keine Karten (Spec `room-settings` „Abschnitt Playlist“, `match-flow` „Vertrag für Rundentypen“ – Neuer Rundentyp stellt sich vor; design.md, Entscheidung 4). Prüfbar an Komponententests von `GameCard`, `factsLine` und `PlaylistSection` mit den Szenarien „Spiele als Karten“, „Karte hinzufügen“ und „Während des Abends keine Karten“.
- [ ] 4.2 Jede Runde der Playlist zeigt im Abschnitt Playlist und in der Lobby aller Teilnehmer ein kleines Cover vor Nummer, Name und Multiplikator (Spec `room-settings` „Abschnitt Playlist“ – Lobby zeigt die Playlist ohne Bedienelemente; design.md, Entscheidung 4). Prüfbar an Komponententests von `Playlist` und `EntryLabel`.
- [ ] 4.3 Online und am Tisch fügt der Raum-Admin über die Karten Testrunde und Umfragebrett hinzu, ein zweiter Spieler sieht beide mit Cover in der Lobby, und eine eingeschaltete Testrunde erscheint ohne Neuladen als Karte; die bestehenden Browser-Tests wählen Spiele über die Karten (Spec `game-presentation` „Cover und Texte der bestehenden Spiele“ – Testrunde wird eingeschaltet; design.md, Entscheidung 5). Prüfbar daran, dass `npm run e2e` mit angepassten Helfern in `e2e/lobby.ts` und `e2e/playlist.spec.ts` besteht.

## Workflow follow-up

- #5 und #9 nach dem Merge auf `GameCover`, `GameCard`, `factsLine` und die neuen Felder in `RoundTypeView` hinweisen; die Specs von #24 (PR #36) und #29 (PR #37) um `presentation()` und ein Motiv ergänzen.
- Die Änderung nach bestandener Prüfung archivieren.
