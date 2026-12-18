# Proposal

Issue: #35

## Why

Das Antwortfeld der Plattform kennt heute nur Text: Ein Rundentyp gibt in `answerField` Platzhalter und Höchstlänge an (`docs/rundentypen.md`), mehr nicht. Für Runden, in denen eine Zahl die Antwort ist, reicht das nicht. Auf dem Handy erscheint die Buchstabentastatur, und lange Zahlen wie 2400000 sind beim Tippen kaum zu lesen; man verzählt sich bei den Nullen.

Das Schätzduell (#24, Change `add-estimation-duel`) braucht genau das: ein Zahlenfeld mit Zifferntastatur, Tausendertrennung beim Tippen („2.400.000“) und eigenem Platzhalter „Deine Schätzung“. Ein Spiel darf den Vertrag nicht selbst erweitern („Was die Spiele nicht ändern“). Deshalb kommt die Erweiterung als eigene, vorgezogene Änderung an der Plattform und gilt für alle Rundentypen.

## What Changes

- **Antwortfeld als Zahlenfeld:** Ein Rundentyp kann in seiner Angabe zum Antwortfeld verlangen, dass es ein Zahlenfeld ist. Ohne diese Angabe bleibt das Antwortfeld ein Textfeld wie heute.
- **Zifferntastatur:** Das Zahlenfeld bietet auf dem Handy eine Zifferntastatur an.
- **Tausendertrennung beim Tippen:** Das Feld zeigt die getippte Zahl gleich mit Punkten in Dreiergruppen („2.400.000“), auch nach dem Löschen oder Einfügen von Ziffern mitten in der Zahl, und der Cursor bleibt dabei hinter derselben Ziffer.
- **Nur Ziffern:** Das Zahlenfeld nimmt nur Ziffern an. Andere Zeichen lassen sich nicht tippen; eingefügter Text mit Punkten oder Leerzeichen zwischen Ziffern wird als Zahl übernommen, anderer eingefügter Text nicht. Führende Nullen fallen weg.
- **Geschickt wird die reine Zahl:** Beim Abschicken bekommt der Rundentyp die Ziffern ohne Trennzeichen („2400000“). Ablehnen, Leeren des Felds nach dem Absenden und Zurückholen des Texts nach einer Ablehnung bleiben, wie die Plattform sie heute regelt; ein zurückgeholter Text erscheint wieder mit Trennung.
- **Höchstlänge in Ziffern:** Beim Zahlenfeld zählt die Höchstlänge Ziffern, nicht die Punkte der Trennung.
- **Platzhalter:** Der Platzhalter des Rundentyps gilt auch für das Zahlenfeld.
- **Auch für eigene Eingaben:** Ein Rundentyp, der in seinem `PhoneView` den Baustein des Antwortfelds selbst wiederverwendet, kann ihn ebenso als Zahlenfeld nutzen.
- **Vertrag und Dokumentation:** `docs/rundentypen.md` beschreibt die neue Angabe im Antwortfeld und am wiederverwendbaren Baustein.

Nicht Teil dieser Änderung:

- Kommazahlen, negative Zahlen, Bereiche und Einheiten im Feld. Das Zahlenfeld kennt nur ganze Zahlen ab 0.
- Andere Trennzeichen je nach Spracheinstellung des Geräts. FriendsDuel ist deutsch, getrennt wird immer mit Punkt.
- Prüfung der Zahl auf dem Server durch die Plattform. Ob die Zahl für das Spiel passt (Größe, Bereich), prüft weiter der Rundentyp mit eigener Meldung; der Server bekommt Text wie bisher.
- Ein Rundentyp, der das Zahlenfeld schon nutzt. Das Schätzduell (#24) kommt in seiner eigenen Änderung.
- Änderungen an Buzzer, Zuschaueransicht oder anderen Eingaben.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `match-flow`: Die Anforderung „Eingaben in einer Runde“ sagt, dass ein Rundentyp ein Zahlenfeld anfordern kann und das Antwortfeld sonst ein Textfeld bleibt. Neu kommen „Antwortfeld als Zahlenfeld“ (Zifferntastatur, nur Ziffern, Tausendertrennung beim Tippen, Einfügen, Höchstlänge in Ziffern) und „Zahl aus dem Zahlenfeld beim Rundentyp“ (geschickt ohne Trennzeichen, Ablehnen, Leeren und Zurückholen wie im Textfeld) dazu.

## Impact

- **Oberfläche:** das Antwortfeld der Plattform und seine Angaben je Rundentyp. Die bestehenden Rundentypen (Umfragebrett, Filmplakate, Testrunde) behalten ihr Textfeld, weil sie nichts angeben.
- **Server und Protokoll:** keine Änderung. Das Handy schickt die Zahl als Text über `actInRound` wie jede Antwort.
- **Spielmodi:** Das Antwortfeld gibt es nur auf dem Handy, online wie am Tisch gleich. Die Zuschaueransicht (Hauptbildschirm) hat keine Eingabe und bleibt unverändert (`docs/spielmodi.md`).
- **Vertrag:** `docs/rundentypen.md` (Tabelle der Bausteine und Abschnitt zum Baustein `AnswerField`). Die Erweiterung gehört der Plattform; Rundentypen nutzen sie nur.
- **Abhängigkeiten:** Das Schätzduell (#24, PR #36, Change `add-estimation-duel`) setzt diese Änderung voraus und nutzt das Zahlenfeld mit Platzhalter „Deine Schätzung“.
