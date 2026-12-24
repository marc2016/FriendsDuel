# Design

## Context

Ein Rundentyp besitzt nur seinen Zustand; Zeit, Punkte, Pausen und „Automatisch weiter“ führt die Plattform (`docs/rundentypen.md`). Zeichenfläche, Strichformat und Farben gibt es schon bei „Zeichnen & Raten“ (`drawingGuess`). Vorlage für Katalog, Einstellungen und Aufbau der Klassen sind `drawingGuess` und `bluffGame`, Vorlage für die Bilder die Entwürfe unter `docs/screenshots/picture-whispers/`.

## Goals / Non-Goals

**Goals:** eine Runde ohne Wartezeiten, bei der jede Störung (Zeit um, Spieler weg, nichts gezeichnet) von derselben einfachen Regel aufgefangen wird.

**Non-Goals:** Bots, Speichern der Bilder, Änderungen am Vertrag der Rundentypen.

## Decisions

1. **Name:** Rundentyp-Id `pictureWhispers`, Paket `de.friendsduel.round.picturewhispers`, Oberfläche `web/src/rounds/pictureWhispers`, Katalog `de.friendsduel.whisper` mit `WhisperCatalog`, `WhisperPack`, `WhisperSentence`, `WhisperSentenceRules` und `storage.PostgresWhisperCatalog` nach dem Vorbild von `PostgresDrawingCatalog`, aber ohne Schwierigkeit.
2. **Weitergeben im Kreis.** Beim Start entsteht eine Reihenfolge aller Spieler: je Team mit dem Startwert gemischt, dann die Teams so gleichmäßig wie möglich ineinandergeschoben (bei gleicher Größe streng abwechselnd). Kette `c` geht in Durchgang `d` an den Spieler `(c + d) mod n`. Damit hat jeder immer genau eine Aufgabe, und niemand kommt in einer Kette zweimal vor.
3. **Die Aufgabe folgt aus dem letzten Schritt, nicht aus der Nummer des Durchgangs.** Ist er Text, wird gezeichnet, ist er ein Bild, wird beschrieben. Ein leerer Schritt wird nicht angehängt. Zeitüberschreitung, Verlassen und Nichtstun brauchen deshalb keine Sonderfälle. In einem Durchgang können dadurch manche zeichnen und andere beschreiben; dann gilt für alle die längere Zeit.
4. **Zustand:** ein Record `PictureWhispers` mit Einstellungen, Teams, Reihenfolge, Entfernten, Ketten (`WhisperChain` aus `WhisperStep`: `Text` oder `Drawing`, je mit Spieler), Stimmen und einer versiegelten Phase `WhisperPhase`: `Choosing`, `Passing`, `Showing`, `Voting`, `Result`, `Over`. `Passing` trägt je Spieler den Entwurf (`Sheet` oder Text) und wer fertig ist.
5. **Striche kommen laufend an, werden aber niemandem gezeigt.** So zählt beim Ablauf der Zeit, was da ist, und ein Neuladen verliert nichts. Jedes Stück ist ein leichter Schritt ohne Effekt; die Fläche schickt nur alle 300 ms statt alle 60 ms, weil bis zu 12 Spieler gleichzeitig zeichnen. Auch getippter Text geht als Entwurf mit kurzer Verzögerung an den Server.
6. **Jede Eingabe nennt ihren Durchgang** (`choice` = Nummer des Durchgangs, beginnend bei 1), damit ein verspätetes Stück nicht im nächsten Bild landet.

   Damit eine verspätete Eingabe nirgends als Fehler erscheint, erlaubt `allows` in `Passing` jedem Teilnehmer, der nicht entfernt ist, `DRAW`, `SUGGEST` und `ANSWER`. Was zu einem früheren Durchgang gehört, nicht zur Aufgabe passt oder von jemandem kommt, der fertig ist, lässt `handle` als leichten Schritt fallen. Nur beim Übergang vom letzten Durchgang zum Zeigen kann noch „Das ist gerade nicht erlaubt.“ kommen, wie heute bei „Zeichnen & Raten“. Was die Oberfläche anbietet, richtet sich nach der Aufgabe in der Sicht, nicht nach `allowedActions`.

   | Phase | Aktion | Eingabe |
   | --- | --- | --- |
   | `Choosing` | `SUGGEST` | `choice` 1 bis 3 |
   | `Passing`, zeichnen | `DRAW` | `choice` Durchgang, `text` ein Strichstück, `undo` oder `done` |
   | `Passing`, beschreiben | `SUGGEST` | `choice` Durchgang, `text` der Entwurf, ohne `text` ist er gelöscht (leeren Text lehnt die Plattform ab) |
   | `Passing`, beschreiben | `ANSWER` | `choice` Durchgang, `text` die fertige Beschreibung |
   | `Voting` | `SUGGEST` | `choice` Nummer des Schritts in der Kette, beginnend bei 1 |

7. **`Sheet` und `StrokePiece` ziehen nach `de.friendsduel.drawing`** und werden öffentlich, samt Test. `Sheet` lernt `withoutLastStroke()`. In der Oberfläche bleibt `DrawingPad` bei `drawingGuess` und bekommt drei optionale Eigenschaften: Abstand des Sendens, `onUndo` (zeigt „Zurück“) und `onClear` (ohne sie kein „Alles löschen“). Dazu nimmt sie Kinder für die Reihe der Werkzeuge an („Fertig“), und `DrawingBoard` zeichnet die Stifte auf den kleinen Karten der Ketten mit `penScale` dicker. Zurückgenommene Striche merkt sich die Fläche mit ihrer Nummer und vergibt die Nummer nie neu; sonst brächte eine ältere Sicht des Servers den Strich zurück.
8. **Zeigen läuft von selbst, angehalten wird nach dem Ergebnis.** Ein Satz steht 3 Sekunden, bevor der nächste Schritt kommt, ein Bild 4; das sind Weckzeitpunkte (`wakeUpAt`) ohne sichtbare Uhr. Danach 20 Sekunden Abstimmung und 6 Sekunden Ergebnis mit `resultEndsAt`, sodass die Plattform dort auf den Raum-Admin wartet. Bei sechs Spielern wären es sonst 30 Mal Weiterschalten.
9. **Sicht:** ein Record `PictureWhispersView` mit Phase, Spielern, wer fertig ist, der eigenen Aufgabe samt eigenem Entwurf (nur für den Spieler selbst, damit ein Neuladen nichts verliert), den aufgedeckten Schritten der gezeigten Kette und dem Ergebnis. Für `Viewer.Spectator` ist die Aufgabe immer leer.
10. **Effekte** nur beim Zeigen: ein Schritt erscheint (`stepShown`), das Ergebnis erscheint (`votesShown`, mit den Spielern mit den meisten Stimmen). Daraus kommen das Aufspringen und ein kurzer Ton am Fernseher.
11. **Ansichten:** `taskPanel` mit `camera: 'close'`, damit die Zeichenfläche auf die hohe Wand passt, und Lampen für „fertig“. Der Fernseher ordnet die Schritte wie im Entwurf im Zickzack: links oben, rechts oben, rechts Mitte, links Mitte, unten, mit Pfeilen dazwischen. Das Handy zeigt die Kette untereinander.
12. **Prüfen:** die Regeln am `PictureWhispersRoundTypeTest` ohne Spring, der Katalog an `PostgresWhisperCatalogTest`, die Geheimhaltung über echte Verbindungen an `PictureWhispersAcceptanceTest`, Ansichten mit Vitest und der ganze Ablauf mit vier Geräten und Fernseher an `web/e2e/picture-whispers.spec.ts`.

**Migration:** `V49__whisper_catalog.sql` und `V50__whisper_catalog_seed.sql`, erzeugt aus `inhaltspakete/`. Weil Flyway keine Lücken nachholt, liegen die Nummern über denen aller anderen offenen Branches; ist `main` beim Merge trotzdem weiter, werden sie neu nummeriert.

## Risks / Trade-offs

- **Viele Ketten dauern.** Bei zehn Spielern dauert das Zeigen rund acht Minuten. Alle Ketten zu zeigen ist aber der Witz des Spiels; die Abstimmung endet, sobald alle gewählt haben.
- **Die Umrechnung auf die Teamgröße** ist schwer zu durchschauen. Die Oberfläche zeigt deshalb Stimmen je Schritt und erst am Ende die Punkte.
- **Verbindung weg beim Zeichnen:** Striche aus dieser Zeit fehlen auf dem Server. Das Gerät zeigt die fehlende Verbindung schon an.
