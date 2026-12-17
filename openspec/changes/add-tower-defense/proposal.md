# Proposal

Issue: #4

## Why

Alle bisherigen Rundentypen sind Quizrunden: Eine Frage oder ein Plakat erscheint, wer die Antwort weiß, holt Punkte. Es fehlt eine Runde, in der alle gleichzeitig und ohne Wissen gegeneinander spielen, mit eigenen Entscheidungen statt richtiger Antworten. Eine einfache Tower Defense passt dazu: Jeder Spieler verteidigt sein eigenes Spielfeld und schickt zugleich Einheiten auf das Feld eines Gegners. Das Issue #4 wünscht ausdrücklich eine erste, einfache Fassung, auf der sich später aufbauen lässt, mit genau einem Turm, einer Sperre und einer Einheit.

Nach `docs/spielmodi.md` muss das Spiel online und am Tisch spielbar sein. Marc hat im Issue festgelegt, was wo zu sehen ist: Der Hauptbildschirm zeigt alle Spielfelder nebeneinander, das Handy das eigene Spielfeld mit den Knöpfen zum Bauen und Schicken, und online kann man zusätzlich einen Blick auf die anderen Felder werfen.

## What Changes

- **Neuer Rundentyp „Turmverteidigung“:** Eine Runde dauert eine eingestellte Zeit, standardmäßig 3 Minuten, und läuft in Echtzeit in Takten von einer Sekunde. Jeder Spieler der Runde hat ein eigenes Spielfeld, durch das ein Weg von oben nach unten führt.
- **Münzen kommen laufend:** Jeder Spieler beginnt mit Münzen und bekommt in jedem Takt weitere dazu. Er entscheidet selbst, wofür er sie ausgibt: verteidigen oder angreifen.
- **Verteidigen:** Ein Spieler baut auf seinem eigenen Feld Türme neben den Weg, die auf Einheiten in Reichweite schießen, und Sperren auf den Weg, die Einheiten bremsen. Die Sperre kostet weniger als der Turm.
- **Angreifen:** Ein Spieler schickt Einheiten auf sein Gegnerfeld, das Feld eines festen Spielers des anderen Teams. Kommt eine Einheit unten aus dem Feld heraus, ist das ein Durchbruch für das Team, das sie geschickt hat.
- **Wer mehr durchbringt, gewinnt:** Am Ende der Spielzeit bekommt das Team mit mehr Durchbrüchen die eingestellten Punkte. Bei Gleichstand bekommen beide Teams die Punkte.
- **Online und am Tisch:** Der Hauptbildschirm zeigt alle Spielfelder nebeneinander, nach Teams geordnet, mit Durchbrüchen und Restzeit. Jedes Handy zeigt das eigene Spielfeld groß, die Münzen und die Knöpfe zum Bauen und Schicken, darunter alle anderen Felder klein. So trägt das Handy die Runde online allein, und am Tisch sieht man dasselbe groß auf dem Hauptbildschirm (`docs/spielmodi.md`).
- **Nichts Verdecktes:** Alle Felder, Bauten, Einheiten und Münzen sind für alle sichtbar, auch auf der Zuschaueransicht.
- **Einstellungen je Playlist-Eintrag:** Spieldauer und Punkte für den Sieg, mit spielbaren Standardwerten. Preise, Einkommen und Werte von Turm, Sperre und Einheit sind in dieser ersten Fassung fest.

Nicht Teil dieser Änderung:

- Ein eigenständiges Spiel außerhalb eines FriendsDuel-Abends. Die Turmverteidigung ist ein Rundentyp der Playlist.
- Mehr als ein Turm, eine Sperre und eine Einheit, Ausbaustufen, Verkaufen oder Abreißen von Bauten.
- Einheiten, die von selbst kommen (Wellen ohne Angreifer), und Belohnungen für abgeschossene Einheiten.
- Lebenspunkte eines Spielfelds und das Ausscheiden eines Spielers vor dem Ende der Spielzeit.
- Freie Wahl des Gegnerfelds und Spiel jeder gegen jeden ohne Teams.
- Einstellbare Preise und Werte der Bauten und Einheiten.
- Animierte Bewegung der Einheiten zwischen zwei Takten. Einheiten springen einen Platz je Takt weiter.

## Capabilities

### New Capabilities

- `tower-defense-round`: Der Rundentyp „Turmverteidigung“. Er umfasst Einstellungen, Spielfelder und Gegnerfelder, Münzen und Einkommen, Bauen von Turm und Sperre, Schicken von Einheiten, Ablauf eines Takts mit Bewegung, Schüssen und Durchbrüchen, Ende und Wertung, Sichten auf Hauptbildschirm und Handy in beiden Spielmodi sowie das Verhalten bei Anhalten, Entfernen, spätem Beitritt und Neustart.

### Modified Capabilities

Keine. Die Plattform-Regeln aus `match-flow` und der Vertrag der Rundentypen gelten unverändert.

## Impact

- **Server:** ein neuer Rundentyp mit Einstellungen, Zustand, Sichten und Effekten nach dem Vertrag aus `docs/rundentypen.md`. Als erster Rundentyp schaltet er laufend von selbst weiter, einmal je Sekunde; der Raum wird dabei jedes Mal gespeichert und an alle Geräte geschickt.
- **Oberfläche:** Bausteine des Rundentyps für Handy, Fernseher und Einstellungen, darunter die Darstellung eines Spielfelds in groß und klein.
- **Vertrag:** keine Änderung. Bauen und Schicken laufen über Bedienelemente der Rundenansicht des Handys mit einer bestehenden Aktion des Vertrags.
- **Inhalte:** keine. Die Runde braucht keinen Katalog und keine Inhaltspakete.
- **Abhängigkeiten:** `docs/spielmodi.md` aus Issue #6 beschreibt die beiden Spielmodi.
