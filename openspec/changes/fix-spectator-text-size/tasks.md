# Tasks

## 1. Auf Tablet und Laptop ist am Hauptbildschirm kein Text der Runde kleiner als 16 Pixel, in jedem Look

- [ ] 1.1 Ein Browser-Helfer misst die kleinste Schriftgröße und gekürzte Texte in Rundenansicht und Fuß der Zuschaueransicht, und `web/e2e/every-look.spec.ts` prüft damit Umfragebrett und Filmplakate bei 768 × 1024, 1024 × 768 und 1280 × 800 in Pixel, Primetime und Comic-Pop (Spec „Für die Ferne lesbar“ – „Tablet quer auf dem Tisch“, „Laptop“, „Tablet hochkant“, „Jeder Look“; design.md, Entscheidung 5). Prüfbar daran, dass der Test vor der Änderung mit den Werten aus Issue #13 scheitert.
- [ ] 1.2 Die Rundenansichten von Umfragebrett und Filmplakaten und die Show-Bausteine (Plakette, Zähler, Ergebnis, falsche Titel, Hilfe-Kacheln) nutzen benannte Textgrößen mit Untergrenze; Zeilen mit mehreren Angaben brechen um, statt zu kürzen, und hochkant ist die Rundenansicht mindestens halb so hoch wie der Bildschirm (design.md, Entscheidungen 1 und 2). Prüfbar daran, dass die Tests aus 1.1 bestehen und die bestehenden Prüfungen auf Kontrast, Überdeckung und kein Scrollen bei 1920 × 1080 und 1024 × 768 grün bleiben.
- [ ] 1.3 Am Fernseher mit 1920 × 1080 bleiben alle Texte mindestens so groß wie bisher (Spec – „Fernseher bleibt groß“). Prüfbar an einer Messung im selben Browser-Test.

## 2. „Am Zug“ zeigt Spitznamen am Hauptbildschirm vollständig

- [ ] 2.1 Der Fuß der Runde gibt „Am Zug“ den nötigen Platz, bricht um statt zu kürzen und passt seine Schrift der Breite an (Spec – „Am Zug ungekürzt“, „Lange Spitznamen am Zug“; design.md, Entscheidung 3). Prüfbar an einem Browser-Test bei 1024 × 768 mit „Anna“ und mit zwei Spitznamen aus 20 Zeichen, in allen Looks.

## 3. Der Vertrag für Rundentypen nennt die Mindestgröße

- [ ] 3.1 `docs/rundentypen.md` nennt im Abschnitt „Die Fernseher-Ansicht“ die Untergrenze von 16 Pixeln, die benannten Textgrößen und dass Zeilen umbrechen statt zu kürzen (design.md, Entscheidung 4). Prüfbar daran, dass die Zeile „Einheiten“ die Regel nennt und die Testrunde sie einhält.

## Workflow follow-up

- Die Änderung nach bestandener Prüfung archivieren.
