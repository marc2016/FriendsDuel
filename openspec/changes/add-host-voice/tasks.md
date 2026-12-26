# Tasks

## 1. Der Moderator führt am Fernseher hörbar durch den Abend

- [x] 1.1 Alle Sätze liegen als geprüfte Aufnahmen bei, je Spiel eine Ansage; ein Skript erzeugt fehlende neu. Prüfbar: `web/src/sound/hostLines.test.ts`.
- [x] 1.2 Begrüßung, Ansage, Zwischenstand, Pause und Siegerehrung werden je einmal gesprochen, nie nach dem Neuladen. Prüfbar: `web/src/sound/useHostVoice.test.tsx`.
- [x] 1.3 `docs/betrieb.md` nennt die Herkunft der Stimme, `docs/rundentypen.md` die Aufnahme für ein neues Spiel.

## 2. Der Moderator bleibt neben Punkten, Musik und Tonschalter angenehm

- [x] 2.1 Er kommentiert Punkte höchstens alle 20 Sekunden und fällt sich nicht ins Wort. Prüfbar: `web/src/sound/useHostVoice.test.tsx`.
- [x] 2.2 Die Musik wird leiser, solange er spricht; ein neuer Satz löst den alten ab, „stumm“ beendet ihn, und eine fehlende Aufnahme stört nicht. Prüfbar: `web/src/sound/SoundBoard.test.ts`.
