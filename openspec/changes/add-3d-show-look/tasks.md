# Tasks

## 1. Ein Raum lässt sich auf 3D-Show stellen

- [x] 1.1 Der Raum-Admin wählt „3D-Show“, alle Geräte folgen, und jedes Gerät kann den Look für sich wählen. Prüfbar: `RoomLookAcceptanceTest`, `RoomSection.test.tsx`, `looks.test.tsx`.
- [x] 1.2 Was die Seite selbst zeichnet, sieht aus wie Trickfilm; Handys zeigen nur das. Prüfbar: `stage3d.test.tsx`, `show3d.spec.ts`.

## 2. Fernseher und PC zeigen das Studio in 3D

- [x] 2.1 Das Projekt `stage3d/` wird mit einem Befehl, im Docker-Bau und in der CI exportiert und gepackt ausgeliefert. Prüfbar: CI, `compose.spec.ts`.
- [x] 2.2 In der Runde und bei der Ankündigung des nächsten Spiels: Wand, Pulte mit Punkten und Lampen, Moderator und Publikum stehen dort, wo die Seite sie hat; andere Spiele liegen auf der Wand. Prüfbar: `stage3d.test.tsx`, `show3d.spec.ts`.
- [x] 2.3 Ohne WebGL 2, ohne Export oder nach einem Fehler zeigt das Gerät Trickfilm. Prüfbar: `stage3d.test.tsx`, `show3d.spec.ts`.

## 3. Das Umfragebrett ist in 3D spielbar

- [x] 3.1 Das Brett zeigt den ganzen Stand der Runde und nie eine verdeckte Antwort, auch nach dem Neuladen. Prüfbar: `stage3d/tests/survey_board_test.gd`, `show3d.spec.ts`.
- [x] 3.2 Aufdecken, Strikes und Topf sind bewegt, bei reduzierter Bewegung nicht. Prüfbar: `stage3d/tests/survey_board_test.gd`.

## 4. Die Bildrate ist auf echten Geräten bekannt

- [x] 4.1 `?bildrate` zeigt Bilder je Sekunde und Zeichenaufrufe. Prüfbar: `stage3d.test.tsx`.
- [ ] 4.2 Bildrate auf einem Fernseher, einem PC und einem Tablet gemessen und im Issue festgehalten.
