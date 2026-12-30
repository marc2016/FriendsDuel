# Tasks

## 1. Die acht Spiele stehen in 3D auf der Wand

- [x] 1.1 Jedes Spiel hat ein Brett in `stage3d/games/` und eine Probe in `stage3d/demo/`. Prüfbar: `stage3d/tests/skill_boards_test.gd`.
- [x] 1.2 Der pendelnde Stein steht dort, wo der Server ihn sieht. Prüfbar: dieselben Fälle wie `swing-cases.json`.
- [x] 1.3 Vorderseite und Zündschnur bleiben geheim; bei reduzierter Bewegung fliegt nichts. Prüfbar: `stage3d/tests/skill_boards_test.gd`.

## 2. Wer am PC spielt, bedient die Wand

- [x] 2.1 Die Seite sagt Godot, wo Tasten, Drähte, Zeichen und Bauplätze liegen und was gewählt ist. Prüfbar: `web/src/looks/stage3d/skillGames.test.tsx`.
- [x] 2.2 Die Zeichen der Bombe sind in beiden Zeichnungen gleich. Prüfbar: `web/src/looks/stage3d/skillGames.test.tsx`.

## 3. Die Bildrate ist auf einem echten Fernseher bekannt

- [ ] 3.1 Zwölf Felder der Turmverteidigung mit `?bildrate` auf einem Fernseher messen.
