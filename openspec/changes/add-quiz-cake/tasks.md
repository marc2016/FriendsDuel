# Tasks

## 1. Eine Quiztorte mit festen Themen spielen

- [x] 1.1 Katalog mit 1.092 Fragen in 17 Themen (`inhaltspakete/`), der fehlerhafte und abgeschaltete Fragen auslässt. Prüfbar an `QuizQuestionRulesTest` und `PostgresQuizCatalogTest`.
- [x] 1.2 Themenwahl des Teams am Zug, Antworten im Team, Stücke, Punkte und Ende der Runde, auch wenn Spieler gehen. Prüfbar an `QuizCakeRoundTypeTest`.
- [x] 1.3 Geheimhaltung bis zur Auflösung und Neustart des Servers. Prüfbar an `QuizCakeAcceptanceTest`.
- [x] 1.4 Fernseher, Rechner und Handy zeigen Themenwahl, Frage, Auflösung und Ende ohne Scrollen auf dem Handy. Prüfbar an `quizCake.test.tsx`, `quiz-cake.spec.ts` und `phone-without-scrolling.spec.ts`.

## 2. Die Spieler suchen die Themen aus

- [x] 2.1 Abstimmung mit bis zu drei Wünschen, die beliebtesten sechs Themen kommen in die Torte. Prüfbar an `QuizCakeRoundTypeTest` und `quiz-cake.spec.ts`.
- [x] 2.2 Der Raum-Admin schaltet zwischen Abstimmung und festen Themen um und schränkt die Auswahl ein. Prüfbar an `quizCake.test.tsx`.

## 3. Mit Bots spielen

- [x] 3.1 Bots nach Regeln und denkende Bots wünschen, wählen und antworten. Prüfbar an `QuizCakeBotTest`.

## 4. Das Spiel in der Spielesammlung finden und pflegen

- [x] 4.1 Cover, Icon, Kurzbeschreibung, Beispiel und Einstellungen.
- [ ] 4.2 Der Moderator sagt das Spiel an (Aufnahme offen, #413).
- [x] 4.3 Der Super-Admin bearbeitet die Fragen unter „Inhalte“, Spieler melden falsche. Prüfbar an `SiteAdminContentAcceptanceTest` und `ReportableEntriesAcceptanceTest`.

## 5. Einen Abend lang damit spielen

- [ ] 5.1 Testspiel mit mindestens vier Spielern für Zeiten, Punkte und Schwierigkeit der Fragen.
