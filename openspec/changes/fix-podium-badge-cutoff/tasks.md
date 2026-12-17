# Tasks

## 1. Unter den Figuren auf dem Handy steht nichts mehr gekürzt, in jedem Look

- [ ] 1.1 Ein Browser-Helfer erkennt mit „…“ gekürzte Texte unter Figuren, und `web/e2e/every-look.spec.ts` prüft damit auf 360 × 640 in Pixel, Primetime und Comic-Pop Lobby, Runde und Rundenpause mit Raum-Admin „Annabell“ in einem Team aus 2 Spielern und mit einem Team aus 11 Spielern, darunter ein abwesender (Spec `teams`, „Team-Podeste auf dem Handy“ – „Raum-Admin auf kleinem Handy“, „Spitzname ganz“, „Abwesend im vollen Team“, „Jeder Look“; design.md, Entscheidung 4). Prüfbar daran, dass der Test vor der Änderung mit „Rau…“, „Ra…“ und „Ann…“ scheitert.
- [ ] 1.2 Spitzname und Kennzeichen eines Platzes bekommen bei bis zu 4 Spielern je Reihe die Breite eines Viertels des Podests, während die Figuren ihre Größe behalten; Spitznamen brechen auf zwei Zeilen um und tragen den vollen Namen als `title` (Spec – „Spitzname ganz“, „Langer Spitzname im kleinen Team“; design.md, Entscheidungen 1 und 2). Prüfbar an den Tests aus 1.1 und daran, dass die Tests für 11 Spieler und den Buzzer auf 360 × 640 grün bleiben.
- [ ] 1.3 Die Kennzeichen „Raum-Admin“ und „Abwesend“ zeigen ihren Text, wenn er im Platz ganz passt, sonst Krone oder durchgestrichenen Stecker mit demselben zugänglichen Namen; „Du“ bleibt Text, und kein Kennzeichen wird mehr gekürzt (Spec – „Raum-Admin auf kleinem Handy“, „Abwesend im vollen Team“; design.md, Entscheidung 3). Prüfbar an Komponententests von `TeamPodium` für Text und Symbol mit zugänglichem Namen und an den Tests aus 1.1.

## 2. Am Hauptbildschirm stehen die Kennzeichen auf den Podesten ungekürzt

- [ ] 2.1 Die Podeste der Zuschaueransicht folgen derselben Regel für Kennzeichen (Spec `spectator-display`, „Podeste links und rechts, Spiel in der Mitte“ – „Raum-Admin am Tablet“; design.md, Entscheidung 3). Prüfbar am Browser-Helfer aus 1.1 für die Zuschaueransicht bei 1024 × 768 und 1920 × 1080 in allen Looks.

## Workflow follow-up

- Die Änderung nach bestandener Prüfung archivieren.
