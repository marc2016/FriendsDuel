# Proposal

Issue: #107

## Why

Die Rundentypen von FriendsDuel brauchen fast alle Wissen, Worte oder Bluff. Für einen lockeren Abend fehlen kurze Minispiele, die man in einem Satz erklärt und sofort mitspielen kann, auch wer keine Quizfrage weiß. Der „Stapelturm“ ist so ein Spiel (Issue #107, einer der Minispiel-Vorschläge #105 bis #110): Ein Stein pendelt über dem Turm, ein Tipp lässt ihn fallen, und was übersteht, wird abgeschnitten. Er braucht nur Augenmaß und Timing, dauert etwa eine Minute und gehört nach der Einteilung aus #80 zur Stufe Anfänger.

Ein Spiel, in dem es auf den richtigen Moment ankommt, ist nur fair, wenn das gewertet wird, was der Spieler im Moment des Tipps auf seinem eigenen Gerät gesehen hat, nicht der Moment, in dem die Nachricht über eine langsame Verbindung beim Server eintrifft. Dafür gibt es seit der Reaktionsrunde (#23, PR #53) den Plan einer Vertragsänderung (#125) mit Zeitabgleich zwischen Gerät und Server, einem Signalzeitpunkt und einer auf dem Gerät gemessenen Dauer. Der Stapelturm baut darauf auf, statt eine eigene Zeitmessung zu erfinden.

## What Changes

- **Neuer Rundentyp „Stapelturm“:** Beide Teams bauen gleichzeitig je einen eigenen Turm, eine eingestellte Bauzeit lang, standardmäßig 60 Sekunden. Davor zählt ein kurzer Countdown herunter.
- **Pendeln, Tippen, Abschneiden:** Über dem Turm pendelt ein Stein waagerecht hin und her. Wer am Zug ist, lässt ihn mit „Fallen lassen“ fallen. Was über den Stein darunter hinausragt, wird abgeschnitten; der Turm wird bei ungenauen Tipps immer schmaler. Trifft ein Stein gar nicht, ist er weg. Liegt ein Stein fast genau auf dem darunter, gilt er als **perfekt** und wird ohne Verlust aufgesetzt.
- **Schneller mit der Höhe:** Jeder neue Stein pendelt etwas schneller als der vorige, bis zu einer Höchstgeschwindigkeit.
- **Reihum im Team:** Jeder Stein eines Teams kommt vom nächsten Spieler in der Reihenfolge der Runde. Wer zu lange zögert, verliert den Stein, und der Nächste ist dran.
- **Wertung:** Am Ende der Bauzeit gewinnt das Team mit mehr Steinen im Turm die eingestellten Punkte, bei Gleichstand beide. Jeder perfekte Stein bringt seinem Team zusätzlich einen eingestellten Bonus.
- **Fairer Moment des Tipps:** Die Bewegung des Steins steht von Anfang an fest und hängt nur von der Zeit seit Beginn des Pendelns ab. Gewertet wird die Stelle, an der der Stein auf dem Gerät des Spielers stand, als er getippt hat. Laufzeiten über das Netz ändern daran nichts.
- **Online und am Tisch:** Am Tisch zeigt der Hauptbildschirm beide Türme groß nebeneinander mit pendelnden Steinen, Zahl der Steine, Restzeit und wer am Zug ist; das Handy zeigt den eigenen Turm mit dem Knopf „Fallen lassen“. Online trägt das Handy die Runde allein: eigener Turm groß, gegnerischer Turm klein, Restzeit und Stand. Beide Modi sind dasselbe Spiel (`docs/spielmodi.md`).
- **Einstellungen je Playlist-Eintrag:** Bauzeit, Punkte für den Sieg und Bonus je perfektem Stein.
- **Stufe, Cover und Kurzbeschreibung:** Der Stapelturm hat die Stufe Anfänger und ein Cover im Pixel-Look mit Kurzbeschreibung, sobald es diese Angaben im Vertrag gibt (#80, #10).
- **Pixel-Look:** Türme, Steine und Knopf sind eckig wie in den Entwürfen `tv-turm.png` und `phone-turm.png`.

Nicht Teil dieser Änderung:

- Der Zeitabgleich zwischen Gerät und Server, der Signalzeitpunkt und die gemessene Dauer selbst. Sie kommen mit #125 und werden hier nur benutzt.
- Ein Inhaltspaket oder Katalog. Der Stapelturm braucht keine Inhalte.
- Schutz gegen ein manipuliertes Gerät, das eine erfundene Dauer schickt.
- Ausgleich für die Bildverzögerung eines Fernsehers. Gespielt wird auf das Handy.
- Verschieden breite, schwere oder besondere Steine, Wind, Wackeln, Einstürzen und Physik.
- Ein Spiel jeder gegen jeden oder ein Turm je Spieler.
- Einstellbare Geschwindigkeit, Breite der Steine und Bedenkzeit je Stein.
- Ton und Vibration auf dem Handy.

## Capabilities

### New Capabilities

- `stacking-tower-round`: Der Rundentyp „Stapelturm“. Er umfasst Einstellungen, Countdown und Bauzeit, die Türme der Teams, die Reihenfolge der Spieler, die Bewegung des pendelnden Steins, den Tipp mit gemessener Dauer und seine Prüfung, das Aufsetzen mit Abschneiden, Daneben und perfektem Stein, die Bedenkzeit je Stein, das Ende mit Nachfrist, die Wertung, Sichten auf Hauptbildschirm und Handy in beiden Spielmodi sowie das Verhalten bei Anhalten, Entfernen, spätem Beitritt und Neustart.

### Modified Capabilities

Keine. Die Plattform-Regeln aus `match-flow` gelten unverändert; Zeitabgleich, Signalzeitpunkt und gemessene Dauer gehören zur Vertragsänderung #125.

## Impact

- **Server:** ein neuer Rundentyp nach dem Vertrag aus `docs/rundentypen.md`, der Signalzeitpunkt und gemessene Dauer aus #125 nutzt. Anders als die Turmverteidigung braucht er keinen Takt je Sekunde: Der Raum ändert sich nur bei einem Tipp oder wenn ein Stein verfällt.
- **Oberfläche:** Bausteine des Rundentyps für Handy, Fernseher und Einstellungen, darunter ein Turm mit pendelndem Stein, der flüssig aus der abgeglichenen Zeit gezeichnet wird, und der Knopf, der die Dauer misst.
- **Vertrag:** keine eigene Änderung. Abhängig von #125 (Zeitabgleich, Signalzeitpunkt, gemessene Dauer in `RoundInput`), umgesetzt mit der Reaktionsrunde (#23); für Stufe und Cover von #80 und #10.
- **Inhalte:** keine.
