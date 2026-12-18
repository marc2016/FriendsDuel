# Proposal

Issue: #23

## Why

Alle Rundentypen von FriendsDuel fragen bisher Wissen ab: Umfragebrett, Filmplakate, bald Schätzduell und „Mehrheit gewinnt“. Es fehlt eine kurze, laute Runde, die ohne Vorwissen funktioniert und zwischen zwei Wissensrunden Tempo bringt: Alle warten auf ein Signal, und wer danach als Erster drückt, gewinnt. Wer zu früh drückt, ist für diesen Durchgang raus (Issue #23).

Die Runde steht und fällt mit der Fairness. Würde der Server einfach den Druck werten, der zuerst bei ihm ankommt, gewänne die schnellere Internetverbindung und nicht der schnellere Daumen. Online sitzen die Spieler an verschiedenen Leitungen, am Tisch schauen alle auf einen Fernseher, der das Bild mit eigener Verzögerung zeigt. Die Reaktionszeit muss deshalb dort gemessen werden, wo der Spieler das Signal sieht und drückt, und das Signal soll auf allen Geräten zum selben Zeitpunkt erscheinen.

## What Changes

- **Neuer Rundentyp „Reaktionsrunde“:** Ein Playlist-Eintrag spielt mehrere Durchgänge nacheinander, standardmäßig 5. In jedem Durchgang zeigen alle Geräte „Warten …“, nach einer zufälligen Wartezeit von 2 bis 7 Sekunden kommt das Signal: Farbwechsel und großes „JETZT!“, auf dem Hauptbildschirm mit Ton. Alle Spieler beider Teams spielen gleichzeitig mit.
- **Schnellster gültiger Druck gewinnt:** Das Team des Spielers mit der kürzesten gültigen Reaktionszeit bekommt die Punkte des Durchgangs. Sind Spieler beider Teams auf die Millisekunde gleich schnell, bekommen beide Teams die Punkte. Jeder spielt für sich, gewertet wird der Beste.
- **Zu früh heißt raus:** Wer vor dem Signal drückt oder unplausibel schnell (unter 100 ms), ist für diesen Durchgang raus. Strafpunkte gibt es nicht.
- **Rangliste nach jedem Durchgang:** Alle Reaktionszeiten in Millisekunden mit Namen und Team, dazu wer zu früh war und wer nicht gedrückt hat.
- **Gemessen wird auf dem Gerät:** Zählt, wie lange zwischen dem Signal auf dem eigenen Gerät und dem Druck vergangen ist, nicht wann der Druck beim Server ankommt. Der Server wartet, bis alle gedrückt haben oder die Frist abgelaufen ist, bevor er wertet. Eine langsame Verbindung kostet so keine Zeit.
- **Gleichzeitiges Signal:** Der Server legt den Zeitpunkt des Signals vorab fest und teilt ihn den Geräten mit, jedes Gerät gleicht seine Uhr mit dem Server ab (Zeitabgleich wie bei NTP) und zeigt das Signal zur selben Zeit.
- **Online und am Tisch:** Online zeigt jedes Gerät Warten, Signal, Knopf und Rangliste selbst. Am Tisch zeigt der Hauptbildschirm Warten und Signal groß, spielt den Ton und danach die Rangliste; das Handy ist ein großer Knopf über den ganzen Bildschirm, der das Signal zugleich selbst zeigt. Gemessen wird in beiden Modi am Signal des Handys, sodass die Verzögerung des Fernsehers niemanden benachteiligt, der aufs Handy schaut, und alle gleich trifft, die auf den Fernseher schauen. Beide Modi sind dasselbe Spiel (`docs/spielmodi.md`).
- **Einstellungen je Playlist-Eintrag:** Zahl der Durchgänge und Punkte je Durchgang, mit spielbaren Standardwerten.

Entscheidungen zu den offenen Fragen aus #23:

- Die Reaktionsrunde ist ein Rundentyp in der Playlist eines FriendsDuel-Abends, kein eigenes Spiel. Als kurze Runde eignet sie sich als Lückenfüller zwischen anderen Runden, ohne dass es dafür eine eigene Art von Eintrag braucht.
- Jeder gegen jeden innerhalb der Runde, gewertet für das Team: Der schnellste Spieler holt seinem Team die Punkte. Ein Teamdurchschnitt würde ein Team mit einem langsamen oder getrennten Spieler bestrafen und lässt sich mit Frühstarts nicht sinnvoll rechnen.
- Die Verzögerung des Fernsehers wird nicht ausgeglichen. Ein Browser kann sie nicht messen. Stattdessen zeigt das Handy das Signal selbst, und gemessen wird dort; wer auf den Fernseher schaut, hat die Verzögerung des Fernsehers, aber alle am selben Fernseher dieselbe.

Nicht Teil dieser Änderung:

- Ein eigenständiges Spiel außerhalb eines FriendsDuel-Abends.
- Fallen wie ein falsches Signal in anderer Farbe, bei dem man nicht drücken darf. Das ist als spätere Erweiterung denkbar.
- Ein Teamdurchschnitt oder abgestufte Punkte für Platz 2 und 3.
- Strafpunkte für einen Frühstart.
- Ein Ausgleich der Bildverzögerung des Fernsehers oder eine Messung per Kalibrierung.
- Ein Ton auf den Handys. Ihr Ton käme je nach Gerät und Bluetooth-Lautsprecher unterschiedlich spät; das Signal zählt sichtbar.
- Schutz gegen ein manipuliertes Gerät, das eine erfundene Reaktionszeit schickt. FriendsDuel ist ein Spiel unter Freunden; die Plausibilitätsgrenze fängt nur grobe Fehler ab.
- Ein Katalog oder Inhaltspakete. Die Runde braucht keine Inhalte.

## Capabilities

### New Capabilities

- `reaction-round`: Der Rundentyp „Reaktionsrunde“. Er umfasst Einstellungen, Ablauf eines Durchgangs mit zufälliger Wartezeit, Signal und Reaktionsfenster, die Messung der Reaktionszeit auf dem Gerät, Frühstart und Plausibilitätsgrenze, Wertung mit Gleichstand, Rangliste, Punkte der Runde, gleichzeitiges Signal auf allen Geräten, Sichten auf Hauptbildschirm und Handy in beiden Spielmodi, das Verbergen fremder Drücke bis zur Wertung sowie das Verhalten bei Anhalten, Entfernen, spätem Beitritt und Neustart.

### Modified Capabilities

Keine. Die Plattform-Regeln aus `match-flow` gelten unverändert. Was die Plattform für Zeitabgleich, Signalzeitpunkt und gemessene Zeit zusätzlich bieten muss, ist eine eigene, vorgezogene Änderung am Vertrag (siehe Impact).

## Impact

- **Server:** ein neuer Rundentyp mit Einstellungen, Zustand, Sichten und Effekten nach dem Vertrag aus `docs/rundentypen.md`.
- **Oberfläche:** Bausteine des Rundentyps für Handy, Fernseher und Einstellungen: der Knopf über den ganzen Bildschirm mit Messung der Reaktionszeit, die Anzeige von Warten und Signal und die Rangliste. Ein Ton für das Signal auf dem Hauptbildschirm.
- **Vertrag:** Die Runde braucht drei Dinge, die der Vertrag heute nicht bietet: einen genauen Zeitabgleich zwischen Gerät und Server, einen Signalzeitpunkt, den die Plattform wie ein Zeitlimit in Serverzeit an die Geräte gibt und bei einer Pause verschiebt, ohne ihn als Restzeit anzuzeigen, und eine auf dem Gerät gemessene Dauer als Teil der Eingabe, mit einem Knopf, den der Rundentyp selbst stellt. Das kommt als eigene, vorgezogene Änderung am Vertrag. Ein Issue dafür gibt es noch nicht; es wird vor der Umsetzung angelegt. Der genauere Zeitabgleich hilft auch den Restzeiten aller anderen Rundentypen.
- **Dokumentation:** keine über `docs/rundentypen.md` hinaus, die die vorgezogene Vertragsänderung anpasst.
- **Abhängigkeiten:** die vorgezogene Änderung am Vertrag (Zeitabgleich, Signalzeitpunkt, gemessene Dauer). `docs/spielmodi.md` aus Issue #6 beschreibt die beiden Spielmodi.
