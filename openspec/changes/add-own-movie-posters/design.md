# Design

## Context

Eine Runde wählt ihre Filme aus einem Vorrat, den der Server bei TMDB lädt, und zeichnet jede Stufe eines Plakats selbst, damit kein Gerät mehr erhält, als zu sehen sein soll.

## Goals / Non-Goals

**Goals:** eigene Plakate ohne Verbindung nach außen, derselbe Ablauf und derselbe Schutz vor dem Vorabsehen wie bei TMDB.

**Non-Goals:** ein eigener Rundentyp, eine Verwaltung der Plakate im Admin-Bereich.

## Decisions

- **Bilder als Pixel in der Auslieferung.** Die Motive sind mit 100 × 150 Bildpunkten gespeichert (zusammen etwa 0,5 MB) und werden ohne Glättung auf 500 × 750 vergrößert. Gezeichnet werden sie mit `scripts/posters/`. Eine Datenbanktabelle bräuchte es nur, wenn jemand sie im Betrieb ändern sollte.
- **Quelle als Einstellung des Eintrags.** `OWN` oder `TMDB`. Ein gespeicherter Eintrag ohne Angabe gilt als `TMDB`, weil es vorher nichts anderes gab. Mischen wäre möglich, verwischt aber die Quellenangabe.
- **Ein gemeinsamer Weg zum Bild.** Ein eigenes Plakat hat statt des TMDB-Pfads die Kennung `own:<Nummer>`, immer gleich lang, damit auch die Länge der verschlüsselten Bildadresse nichts verrät.
- **Stufen je Art des Aufdeckens.** „verpixelt“ behält zehn Schritte. Mit Quadraten sind es 23: Das erste Quadrat ist gleich da, das vierundzwanzigste erscheint, wenn das Plakat vollständig sein soll. Die Punkte fallen in beiden Fällen gleichmäßig von 50 auf 10.
- **Weitere gültige Titel.** Eigene Filme tragen gebräuchliche andere Namen, etwa „Harry Potter“ oder „Indiana Jones“, weil das Motiv oft die Reihe und nicht den Teil zeigt.

## Risks / Trade-offs

- [Nach zehn vollen Runden wiederholen sich die Filme] → Kürzlich gezeigte kommen zuletzt; mit einem Schlüssel gibt es TMDB dazu.
- [Kleine Genres wie Western füllen keine ganze Runde] → Die Runde spielt dann die vorhandenen Plakate, die Hilfe ergänzt Titel anderer Genres.
