# Tasks

## 1. Auf der Startseite läuft nach der ersten Nutzeraktion die eigene Titelmelodie in nahtloser Schleife

- [ ] 1.1 Die Titelmelodie steht als eigene Komposition in `web/src/sound/titleTheme.ts`: 16 Takte bei 128 Schlägen je Minute (30 s), Melodie, Bass, Arpeggio und Schlagzeug aus Oszillatoren, mit Vermerk der Herkunft im Kopf; keine Note ragt über das Ende der Schleife, jede Hüllkurve endet in Stille (Spec „Eigene Titelmelodie“, „Nahtlose Schleife“; design.md, Entscheidung 1). Prüfbar an `titleTheme.test.ts` und daran, dass Marc das Stück im PR der Umsetzung angehört und als eigenständig bestätigt hat.
- [ ] 1.2 `web/src/sound/TitleMusic.ts` spielt die Melodie auf der Uhr des `AudioContext` mit Vorausplanung, schließt jede Schleife lückenlos an, spielt mit Lautstärke 0,08 und blendet mit `fadeOut` aus und schließt den Kontext (Spec „Nahtlose Schleife“, „Leise im Hintergrund“; design.md, Entscheidungen 2 und 6). Prüfbar an `TitleMusic.test.ts` mit einem Fake, dessen Uhr der Test vorstellt: Schleife k beginnt bei Beginn plus k mal 30 s, keine Note doppelt, nach `fadeOut` ist kein Kontext offen.
- [ ] 1.3 `useTitleMusic` in `App` startet die Musik auf der Startseite mit der ersten Nutzeraktion (Tipp, Klick, Tastendruck außer Escape), legt vorher keinen Kontext an und wartet auf eine weitere Nutzeraktion, wenn der Browser den Ton noch sperrt; ohne `AudioContext` bleibt alles still und bedienbar (Spec „Start mit der ersten Nutzeraktion“, „Verdeckte Seite und Geräte ohne Ton“ – Browser ohne Ton; design.md, Entscheidungen 3 und 5). Prüfbar an Tests in `App.test.tsx` mit `FakeAudioContext` (erweitert um vorstellbare Uhr, `suspend` und Kennung der Musik) und an einem Browser-Test ohne Konsolenfehler oder -warnungen zur Autoplay-Sperre.
- [ ] 1.4 Das README nennt in einem Abschnitt zur Titelmusik, dass die Melodie eine eigene Komposition für FriendsDuel ist, im Browser erzeugt wird, keine Audiodatei nutzt und unter der Lizenz des Projekts steht (Spec „Eigene Titelmelodie“; design.md, Entscheidung 1). Prüfbar am Abschnitt im README.

## 2. Der Lautsprecher-Knopf schaltet die Musik stumm und wieder an, und die Wahl übersteht das Neuladen

- [ ] 2.1 `web/src/components/MusicSwitch.tsx` zeigt unten rechts den Knopf „Musik stumm schalten“ bzw. „Musik einschalten“ in der Form des Stumm-Knopfs der Zuschaueransicht; er schaltet sofort um, zählt nicht als Start der Musik und ist mit Tastatur und Screenreader bedienbar (Spec „Lautsprecher-Knopf“; design.md, Entscheidung 3). Prüfbar an Komponententests und an einem Browser-Test mit Tastatur und Axe.
- [ ] 2.2 `web/src/sound/musicMuted.ts` merkt „stumm“ unter `friendsduel.musicMuted`, getrennt vom Ton der Zuschaueransicht, und gilt ohne Speicher bis zum Neuladen als „an“ (Spec „Wahl der Musik wird gemerkt“, „Start mit der ersten Nutzeraktion“ – Gemerkt stumm; design.md, Entscheidung 4). Prüfbar an `musicMuted.test.ts` und an Tests in `App.test.tsx` mit Neuladen.

## 3. Beim Eröffner läuft die Musik ohne Unterbrechung in die Lobby und blendet beim Spielstart aus

- [ ] 3.1 Beim Wechsel von der Startseite in die Lobby nach „Raum eröffnen“ läuft die Musik mit demselben Kontext weiter, die Lobby zeigt den Lautsprecher-Knopf, und ein stummer Eröffner kann sie dort einschalten (Spec „Weiter in die Lobby des Eröffners“ – Raum eröffnen, Erster Klick ist „Raum eröffnen“, Stumm in der Lobby; design.md, Entscheidung 3). Prüfbar an Tests in `App.test.tsx`, die nur einen geöffneten Kontext zählen, und an einem Browser-Test.
- [ ] 3.2 Beim Spielstart blendet die Musik in 2 s aus, der Kontext wird geschlossen, der Knopf verschwindet, und in diesem Raum beginnt sie nicht wieder, auch nicht nach der Rückkehr in die Lobby (Spec „Weiter in die Lobby des Eröffners“ – Spielstart blendet aus, Keine Musik nach dem Ergebnis; design.md, Entscheidungen 2 und 3). Prüfbar daran, dass `window.openAudioContexts` nach dem Spielstart 0 ist, im Komponenten- und im Browser-Test.

## 4. Die Titelmusik spielt nirgends sonst und hält bei verdeckter Seite an

- [ ] 4.1 Beim Wechsel zur Beitrittsseite blendet die Musik in 1 s aus; auf der Beitrittsseite, nach Einladungslink, nach Neuladen in der Lobby, in der Zuschaueransicht und während des Spiels spielt keine Titelmusik und erscheint kein Knopf; nach der Rückkehr auf die Startseite gilt sie wieder wie beim Öffnen (Spec „Wo die Titelmusik nicht spielt“; design.md, Entscheidungen 3 und 7). Prüfbar an Tests in `App.test.tsx` und an einem Browser-Test am Tisch mit Eröffner, zwei Mitspielern und Zuschaueransicht, in dem nur der Eröffner Musik spielt.
- [ ] 4.2 Ist die Seite verdeckt, hält die Musik an und setzt bei der Rückkehr an derselben Stelle fort (Spec „Verdeckte Seite und Geräte ohne Ton“ – Tab wechseln; design.md, Entscheidung 5). Prüfbar an einem Test, der `visibilitychange` auslöst und `suspend` und `resume` am Fake sieht.
- [ ] 4.3 Die Zuschaueransicht spielt ihre Show-Klänge unverändert, kein Handy spielt Show-Klänge, und die Titelmusik des Eröffners zählt nicht als Show-Klang (Spec `spectator-display` „Ton am Fernseher“; design.md, Entscheidung 8). Prüfbar daran, dass die bestehenden Tests in `SpectatorPage.test.tsx` und `web/e2e/spectator.spec.ts` mit `namesOf` unverändert bestehen und ein neuer Test die Titelmusik beim Eröffner neben einer Zuschaueransicht zeigt.

## Workflow follow-up

- Die Änderung nach bestandener Prüfung archivieren.
