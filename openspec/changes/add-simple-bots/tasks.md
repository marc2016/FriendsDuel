# Tasks

## 1. Der Raum-Admin holt Bots dazu, und sie spielen auf dem Server

- [x] 1.1 Bots im Raum: Stärke am Spieler, Roboter-Figur nur für Bots, Namen aus einer festen Liste, Team automatisch ins kleinere, keine Rolle Raum-Admin, nicht bei Bereitschaft und Verlassen-Sein, nicht in gezählten Abenden (Spec „Bots dazuholen und entfernen“, „Bots zählen in keiner Statistik“). Prüfbar an `BotAcceptanceTest`.
- [x] 1.2 Vertrag: `botsCanPlay()` und `botMove(state, bot, level)` im Rundentyp, `BotDice` für Zufall aus dem Zustand, Zeitgeber je Zug in der Plattform; Spiele ohne Bots lassen sie aus der Runde (Spec „Bots spielen nach Regeln“, „Bots setzen in anderen Spielen aus“). Prüfbar an `BotAcceptanceTest` und `docs/rundentypen.md`.
- [x] 1.3 Züge für Umfragebrett, Filmplakate, Schätzduell und Mehrheit gewinnt, spürbar verschieden je Stärke. Prüfbar an `PosterRoundBotTest`, `EstimationDuelBotTest` und `BotAcceptanceTest`.

## 2. Oberfläche im Pixel-Look

- [x] 2.1 „Bot dazuholen“ im Abschnitt Spieler mit Stärke, Team und den Spielen, in denen Bots mitspielen; Bots mit „Bot · Stärke“ und ohne „Zum Raum-Admin machen“. Prüfbar an `PlayersSection.test.tsx`.
- [x] 2.2 Roboter-Figur mit Teamfarbe, Schild „Bot“ auf der Bühne, „Bots setzen aus“ in der Playlist. Prüfbar an `pixelFigure.test.ts` und dem Browser-Test `bots.spec.ts`, in dem ein Mensch gegen einen Bot schätzt.
