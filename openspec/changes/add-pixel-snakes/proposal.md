# Proposal

Issue: #110

## Why

Die bisherigen Rundentypen sind Quizrunden, Wortspiele oder die Turmverteidigung, die mehrere Minuten Taktik verlangt. Es fehlt ein kurzes Minispiel für zwischendurch, in dem alle gleichzeitig mit Tempo und Übersicht spielen und das man ohne Erklärung versteht. Pixel-Schlangen ist so ein Spiel (Issue #110): Jeder steuert eine eigene Pixel-Schlange auf einem gemeinsamen Feld, frisst Münzen und wird länger; wer gegen eine Wand oder eine Schlange fährt, schrumpft und fängt kurz neu an. Nach zwei Minuten zählt die Länge.

Es ist das erste Spiel, das in schneller Echtzeit läuft: Eine Schlange bewegt sich mehrmals je Sekunde, und eine Richtung, die zu spät oder gar nicht ankommt, entscheidet über einen Zusammenstoß. Damit das am Tisch und online fair bleibt, muss der Server allein entscheiden, was passiert, kurze Verzögerungen im Netz dürfen keine Eingabe verschlucken, und niemand darf durch übermenschlich schnelles Senden einen Vorteil haben.

Nach `docs/spielmodi.md` muss das Spiel online und am Tisch spielbar sein. Das Issue legt fest: am Tisch das Feld groß auf dem Fernseher und auf dem Handy vor allem das Steuerkreuz, online das Feld klein über dem Steuerkreuz auf dem eigenen Gerät.

## What Changes

- **Neuer Rundentyp „Pixel-Schlangen“:** ein kurzes Minispiel mit der Stufe „Mittel“ (#80), Cover und Kurzbeschreibung (#10). Eine Runde dauert eine eingestellte Zeit, standardmäßig 2 Minuten, nach einem kurzen Countdown.
- **Ein gemeinsames Feld für alle:** Alle Spieler beider Teams, bis zur Höchstzahl des Raums von 12, steuern gleichzeitig je eine Schlange auf demselben Feld. Die Größe des Feldes richtet sich nach der Zahl der Spieler, damit es nie leer und nie überfüllt wirkt, und passt auch online auf einen Handybildschirm.
- **Start an festen Plätzen:** Jede Schlange beginnt mit Länge 3 an einem festen Startplatz am Rand, die ersten vier in den Ecken, in einer zufällig ausgelosten eigenen Farbe.
- **Steuern mit dem Steuerkreuz:** Das Handy schickt nur Richtungswechsel. Eine Schlange kann nicht direkt umkehren. Bis zu zwei Wechsel werden vorgemerkt und in den nächsten Schritten nacheinander ausgeführt, sodass eine schnelle Doppelkurve auch bei kurzer Netzverzögerung gelingt. Mehr Eingaben, als ein Mensch zwischen zwei Schritten machen kann, bleiben ohne Wirkung.
- **Münzen machen länger:** Auf dem Feld liegen immer einige Münzen an zufälligen freien Plätzen. Jede gefressene Münze macht die Schlange um ein Feld länger, und eine neue erscheint.
- **Zusammenstoß:** Wer mit dem Kopf gegen die Wand, eine andere Schlange oder sich selbst fährt, schrumpft auf Länge 3, verschwindet und erscheint nach 2 Sekunden an einem freien Startplatz neu. Stoßen zwei Köpfe zusammen, trifft es beide.
- **Wertung nach Länge:** Am Ende bekommt das Team mit den längeren Schlangen die eingestellten Punkte, standardmäßig 20. Verglichen wird die durchschnittliche Länge je Spieler; bei gleich großen Teams ist das dasselbe wie die Summe aus dem Issue, bei ungleich großen Teams hat das größere Team so keinen Vorteil. Die längste einzelne Schlange bringt ihrem Team einen Bonus, standardmäßig 5. Bei Gleichstand bekommen beide Teams die Punkte.
- **Online und am Tisch:** Der Hauptbildschirm zeigt das Feld groß mit Restzeit und der Liste der Spieler mit ihrer Länge, ohne Bedienelemente. Das Handy zeigt die eigene Farbe, die eigene Länge, das Feld klein und das große Steuerkreuz; online auf einem Rechner steuern auch die Pfeiltasten. So trägt das Handy die Runde online allein.
- **Nichts Verdecktes:** Feld, Schlangen, Münzen und Längen sind für alle sichtbar, auch auf der Zuschaueransicht.
- **Einstellungen je Playlist-Eintrag:** Spieldauer, Punkte für das längere Team und Bonus für die längste Schlange. Tempo, Feldgrößen und Zahl der Münzen sind in dieser ersten Fassung fest.
- **Pixel-Look:** Schlangen, Köpfe und Münzen sind eckige Pixel-Grafiken nach den Entwürfen im Issue.

Nicht Teil dieser Änderung:

- Ein eigenständiges Spiel außerhalb eines FriendsDuel-Abends. Pixel-Schlangen ist ein Rundentyp der Playlist.
- Vorausberechnung der Bewegung auf den Geräten und weiches Gleiten zwischen zwei Schritten. Die Geräte zeigen, was der Server schickt.
- Ein eigener, schlanker Übertragungsweg neben den bestehenden Sichten. Er kommt nur, falls die Messung zeigt, dass die bestehenden Sichten nicht reichen, und dann als eigene Änderung.
- Wischgesten als Steuerung, Vibration und Töne.
- Sonderregeln wie Hindernisse, Tempo-Münzen, Durchfahren der Wand, Schutzzeit nach dem Neustart oder Münzen aus dem Körper einer verunglückten Schlange.
- Einstellbares Tempo, einstellbare Feldgröße oder Münzzahl.
- Ausgleich für ungleich große Teams über den Vergleich der durchschnittlichen Länge hinaus.
- Bots als Gegner (#89).

## Capabilities

### New Capabilities

- `pixel-snakes-round`: Der Rundentyp „Pixel-Schlangen“. Er umfasst Auswahl, Stufe und Vorstellung, Einstellungen, Feldgröße, Startplätze und Farben, Countdown, Steuern mit vorgemerkten Richtungswechseln und Begrenzung der Eingaben, den Ablauf eines Schritts mit Bewegung, Münzen, Wachsen und Zusammenstößen, Neustart einer Schlange, Ende und Wertung, Sichten auf Hauptbildschirm und Handy in beiden Spielmodi sowie das Verhalten bei Anhalten, Verbindungsverlust, Entfernen, spätem Beitritt und Neustart des Servers.

### Modified Capabilities

Keine. Die Plattform-Regeln aus `match-flow` und der Vertrag der Rundentypen gelten unverändert.

## Impact

- **Server:** ein neuer Rundentyp mit Einstellungen, Zustand, Sichten und Effekten nach dem Vertrag aus `docs/rundentypen.md`. Er schaltet wie die Turmverteidigung von selbst weiter, aber sechsmal je Sekunde statt einmal; jeder Schritt wird gespeichert und an alle Geräte geschickt. Das muss gemessen werden.
- **Plattform:** eine kleine, für alle Rundentypen unsichtbare Entlastung: Ein Gerät bekommt eine neue Sicht nur, wenn sie sich geändert hat. Sonst lösten die vielen Richtungswechsel jedes Mal Sendungen an alle Geräte aus.
- **Oberfläche:** Bausteine des Rundentyps für Handy, Fernseher und Einstellungen, darunter das Feld in groß und klein und das Steuerkreuz mit Tastatur, dazu Cover und Kurzbeschreibung.
- **Vertrag:** keine Änderung. Richtungswechsel laufen über eine bestehende Aktion.
- **Inhalte:** keine. Das Spiel braucht keinen Katalog und kein Inhaltspaket.
- **Abhängigkeiten:** Stufe (#80) und Cover mit Kurzbeschreibung (#10) kommen hinzu, sobald diese auf `main` sind. Die Turmverteidigung (#4, PR #122) ist das Vorbild für den Takt über den Weckzeitpunkt. `docs/spielmodi.md` beschreibt die beiden Spielmodi.
