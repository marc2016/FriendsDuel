# Design

## Context

Der Server kennt den Zustand jeder Runde, das Handy sieht davon nur einen Teil. Fragen und Begriffe liegen in Katalogtabellen, je Spiel mit eigener Nummer. Der Admin-Bereich hängt an derselben WebSocket-Verbindung wie die Spieler. Handys sollen während eines Spiels nie scrollen (#287).

## Goals / Non-Goals

**Goals:** Melden mit wenigen Griffen mitten im Spiel; Meldungen, mit denen sich der Eintrag wiederfinden lässt; keine Lücke zum Schummeln.

**Non-Goals:** Inhalte bearbeiten, benachrichtigen, Bilder anhängen.

## Decisions

1. **Der Server bestimmt, was im Spiel ist.** Das Handy schickt nie eine Nummer eines Eintrags. So verrät die Oberfläche nichts, und niemand meldet beliebige Einträge.
2. **Der Augenblick zählt beim Öffnen des Formulars.** Bis jemand fertig getippt hat, ist oft schon die nächste Frage dran. Der Server merkt sich deshalb beim Öffnen Spiel und Einträge und verwendet sie beim Absenden. Fällt die Verbindung dazwischen weg, gilt der Augenblick des Absendens.
3. **Jeder Rundentyp nennt seine Einträge selbst**, mit der Nummer im Katalog und einem lesbaren Text, aus der Sicht des meldenden Spielers. Ohne Katalog nennt er nichts, und die Auswahl „Frage oder Antwort“ fehlt im Formular.
4. **Ein Eintrag heißt überall gleich:** Spiel und Nummer im Katalog. Unter diesem Paar öffnet auch die Bearbeitung der Inhalte einen Eintrag.
5. **Verdeckt, solange die Runde läuft.** Der Admin-Bereich zeigt statt der Einträge einen Hinweis, bis genau diese Runde vorbei ist. Ein Super-Admin kann selbst im Raum sitzen.
6. **Text des Eintrags wird mitgespeichert.** So bleibt die Meldung verständlich, auch wenn der Eintrag inzwischen geändert ist.
7. **Kein eigener Platz in den Spielen.** Auf dem Handy steht „Problem melden“ im Menü, das der Raum-Admin schon hat und jetzt auch die anderen Spieler bekommen. Große Bildschirme zeigen eine kleine Fahne in der unteren Leiste, im Vollbild das Menü. Das Formular liegt über der Seite, damit es Wechsel zwischen den Seiten des Spiels übersteht.
8. **Der Admin-Bereich fragt regelmäßig nach**, wie beim Protokoll. So steht die Zahl der offenen Meldungen in jedem Bereich am Menüpunkt.
9. **Tests:** Annehmen, Speichern und Verdecken prüfen Server-Tests gegen eine echte Datenbank, die Einträge je Rundentyp ein Test über alle Spiele mit Katalog. Formular und Liste prüfen Tests der Oberfläche, den ganzen Weg vom Handy zum Super-Admin ein Browsertest.

## Risks / Trade-offs

- [Jemand überschwemmt die Liste] → Höchstens 20 Meldungen je Raum und Stunde, Texte bis 300 Zeichen.
- [Ein neuer Rundentyp vergisst seine Einträge] → `docs/rundentypen.md` verlangt sie bei Spielen mit Katalog; ohne sie geht nur die Auswahl zur Frage verloren.
- [Parallele Änderungen legen eigene Migrationen an] → Nummer erst beim Zusammenführen festlegen.

## Migration Plan

Eine neue Tabelle, sonst nichts. Runden, die beim Neustart gespeichert waren, laufen weiter; bei wenigen Spielen fehlt für sie nur die Auswahl zur Frage.

## Open Questions

Keine.
