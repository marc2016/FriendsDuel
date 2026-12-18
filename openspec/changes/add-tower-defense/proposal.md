# Proposal

Issue: #4

## Why

Alle bisherigen Rundentypen sind Quizrunden: Eine Frage oder ein Plakat erscheint, wer die Antwort weiß, holt Punkte. Es fehlt eine Runde, in der alle gleichzeitig und ohne Wissen gegeneinander spielen, mit eigenen Entscheidungen statt richtiger Antworten. Eine einfache Tower Defense passt dazu: Jedes Team verteidigt sein Spielfeld und schickt zugleich Monster auf das Feld des anderen Teams. Das Issue #4 wünscht ausdrücklich eine erste, einfache Fassung, auf der sich später aufbauen lässt, mit genau einer Kanone, einer Barriere und einem Monster. Nach den Entwürfen im Issue hat Marc festgelegt: Es gibt keinen festen Weg, das ganze Feld ist frei zum Laufen und Bebauen, und man baut sich mit Barrieren und Kanonen selbst ein Labyrinth. Alle Monster sehen gleich aus und unterscheiden sich nur in der Farbe ihres Spielers, die zufällig verteilt wird. Für das Spiel im Team hat er ein großes gemeinsames Teamfeld vorgeschlagen.

Nach `docs/spielmodi.md` muss das Spiel online und am Tisch spielbar sein. Marc hat im Issue festgelegt, was wo zu sehen ist: Der Hauptbildschirm zeigt alle Spielfelder nebeneinander, das Handy das eigene Spielfeld mit den Knöpfen zum Bauen und Schicken, und online kann man zusätzlich einen Blick auf die anderen Felder werfen.

## What Changes

- **Neuer Rundentyp „Turmverteidigung“:** Eine Runde dauert eine eingestellte Zeit, standardmäßig 3 Minuten, und läuft in Echtzeit in Takten von einer Sekunde.
- **Teamfeld oder Feld je Spieler:** Standard ist ein großes Teamfeld je Team (15 × 14 Plätze), das alle Spieler des Teams gemeinsam bebauen, mit einer gemeinsamen Teamkasse. Als Einstellung gibt es stattdessen ein eigenes Feld je Spieler (7 × 14 Plätze) mit einem festen Gegner im anderen Team.
- **Freies Feld, eigenes Labyrinth:** Monster kommen oben aus dem Tor und laufen auf dem kürzesten freien Weg zum Ziel unten. Jeder Platz außer Tor und Ziel ist bebaubar; Kanonen und Barrieren sperren ihren Platz, die Monster laufen herum. Ein Bau, der den Weg ganz verschließen würde, wird abgelehnt.
- **Münzen kommen laufend:** Jeder Spieler bringt Startmünzen mit und bekommt in jedem Takt weitere dazu, mit Teamfeld in die Teamkasse. Man entscheidet selbst, wofür man sie ausgibt: verteidigen oder angreifen.
- **Verteidigen:** Kanonen (30 Münzen) schießen auf Monster in Reichweite; Barrieren (10) sind billige Mauern, die den Weg verlängern.
- **Angreifen:** Ein Monster (5) geht auf das Gegnerfeld. Kommt es unten am Ziel heraus, ist das ein Durchbruch für das Team, das es geschickt hat.
- **Monsterfarben:** Jeder Spieler bekommt zu Beginn zufällig eine eigene Farbe; alle seine Monster tragen sie.
- **Wer mehr durchbringt, gewinnt:** Am Ende der Spielzeit bekommt das Team mit mehr Durchbrüchen die eingestellten Punkte. Bei Gleichstand bekommen beide Teams die Punkte.
- **Online und am Tisch:** Der Hauptbildschirm zeigt alle Spielfelder nebeneinander, nach Teams geordnet, mit Durchbrüchen und Restzeit. Jedes Handy zeigt das Feld, auf das der Spieler baut, groß mit Münzen und den Knöpfen Kanone, Barriere und Monster, Bauen mit Vorschau des neuen Wegs, und die anderen Felder klein. So trägt das Handy die Runde online allein (`docs/spielmodi.md`).
- **Nichts Verdecktes:** Alle Felder, Bauten, Monster, Wege und Münzen sind für alle sichtbar, auch auf der Zuschaueransicht.
- **Einstellungen je Playlist-Eintrag:** Spieldauer, Spielfeld (Teamfeld oder Feld je Spieler) und Punkte für den Sieg. Preise, Einkommen und Werte von Kanone, Barriere und Monster sind in dieser ersten Fassung fest.
- **Entwürfe:** `docs/ui-vorschlaege/tower-defense/` zeigt Hauptbildschirm und Handy im Pixel-Look.

Nicht Teil dieser Änderung:

- Ein eigenständiges Spiel außerhalb eines FriendsDuel-Abends. Die Turmverteidigung ist ein Rundentyp der Playlist.
- Mehr als eine Kanone, eine Barriere und ein Monster, Ausbaustufen, Verkaufen oder Abreißen von Bauten.
- Monster, die von selbst kommen (Wellen ohne Angreifer), und Belohnungen für abgeschossene Monster.
- Monsterfarben, die Spieler selbst wählen. Die Farben werden ausgelost.
- Lebenspunkte eines Spielfelds und das Ausscheiden eines Spielers vor dem Ende der Spielzeit.
- Freie Wahl des Gegnerfelds und Spiel jeder gegen jeden ohne Teams.
- Mehrere Tore oder Ziele je Feld und Wege mit Schrägschritten.
- Einstellbare Preise und Werte der Bauten und Monster.
- Animierte Bewegung der Monster zwischen zwei Takten. Monster springen einen Platz je Takt weiter.

## Capabilities

### New Capabilities

- `tower-defense-round`: Der Rundentyp „Turmverteidigung“. Er umfasst Einstellungen, Teamfelder und eigene Felder, Gegnerfelder, Monsterfarben, Münzen, Teamkasse und Einkommen, Bauen von Kanone und Barriere mit offenem Weg, Schicken von Monstern, die Wege der Monster, Ablauf eines Takts mit Bewegung, Schüssen und Durchbrüchen, Ende und Wertung, Sichten auf Hauptbildschirm und Handy in beiden Spielmodi sowie das Verhalten bei Anhalten, Entfernen, spätem Beitritt und Neustart.

### Modified Capabilities

Keine. Die Plattform-Regeln aus `match-flow` und der Vertrag der Rundentypen gelten unverändert.

## Impact

- **Server:** ein neuer Rundentyp mit Einstellungen, Zustand, Sichten und Effekten nach dem Vertrag aus `docs/rundentypen.md`. Als erster Rundentyp schaltet er laufend von selbst weiter, einmal je Sekunde; der Raum wird dabei jedes Mal gespeichert und an alle Geräte geschickt.
- **Oberfläche:** Bausteine des Rundentyps für Handy, Fernseher und Einstellungen, darunter die Darstellung eines Spielfelds in groß und klein mit Weg und Bauvorschau.
- **Vertrag:** keine Änderung. Bauen und Schicken laufen über Bedienelemente der Rundenansicht des Handys mit einer bestehenden Aktion des Vertrags.
- **Inhalte:** keine. Die Runde braucht keinen Katalog und keine Inhaltspakete.
- **Abhängigkeiten:** `docs/spielmodi.md` aus Issue #6 beschreibt die beiden Spielmodi.
