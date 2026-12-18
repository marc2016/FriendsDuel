# Proposal

Issue: #109

## Why

Zwischen größeren Spielen eines Abends fehlt eine kurze Pause, die jeder sofort versteht und bei der alle gleichzeitig mitmachen, ohne etwas wissen zu müssen. Die Blind-Stoppuhr ist so ein Minispiel: Eine Stoppuhr läuft los, ist nur die ersten 3 Sekunden zu sehen, dann wird sie blind, und jeder drückt STOPP, wenn er glaubt, dass genau 10,00 Sekunden um sind. Wer am nächsten dran ist, holt die Punkte. Sie ist in einem Satz erklärt und dauert 1 bis 2 Minuten (Issue #109, Stufe Anfänger).

Das Spiel lebt von Hundertstelsekunden. Würde die Zeit gemessen, wenn der Druck beim Server ankommt, entschiede die Verbindung mit. Die Reaktionsrunde (#23) bringt dafür die faire Gerätezeit in den Vertrag der Rundentypen (#125): Jedes Gerät misst selbst ab einem gemeinsamen Startzeitpunkt. Die Blind-Stoppuhr ist das zweite Spiel, das sie nutzt.

## What Changes

- **Neuer Rundentyp „Blind-Stoppuhr“:** Ein Playlist-Eintrag spielt mehrere Durchgänge, standardmäßig 3. Jeder Durchgang beginnt mit einem Countdown, dann läuft die Uhr für alle gleichzeitig los, zeigt die ersten 3 Sekunden die laufende Zeit und danach nur noch „??,??“. Jeder Spieler beider Teams drückt genau einmal STOPP.
- **Faire Zeit:** Die Zeit eines Spielers ist die Dauer vom Start der Uhr bis zu seinem Druck, gemessen auf seinem eigenen Gerät. Netzlaufzeit und Bildverzögerung des Fernsehers verfälschen sie nicht.
- **Ziel:** Standard ist 10,00 Sekunden. Eingestellt werden kann auch ein wechselndes Ziel, das je Durchgang 7, 10 oder 15 Sekunden ist und mit dem Countdown groß angezeigt wird.
- **Wer am nächsten dran ist, gewinnt:** Gewertet wird der Abstand zum Ziel auf Hundertstel, zu früh und zu spät zählen gleich. Das Team des besten Spielers bekommt die Punkte des Durchgangs, standardmäßig 15. Liegen die Besten beider Teams gleich nah, bekommen beide Teams die Punkte. Wer nicht drückt, hat keine Zeit und kann nicht gewinnen.
- **Verdeckt bis alle gestoppt haben:** Bis zur Auflösung erfährt kein Gerät, auch nicht der Hauptbildschirm, wer schon gestoppt hat oder welche Zeit jemand hat, auch der Spieler selbst nicht. Die Auflösung beginnt, sobald alle gestoppt haben oder die Frist des Durchgangs abläuft.
- **Auflösung:** Alle Zeiten mit Namen, Teamfarbe und Abweichung, sortiert nach Abstand zum Ziel, der Beste markiert, dazu die Punkte des Durchgangs.
- **Online und am Tisch:** Am Tisch zeigt der Hauptbildschirm Ziel, die Uhr in ihren 3 sichtbaren Sekunden, dann „??,??“ und die Auflösung; das Handy zeigt das Ziel, die Uhr und den großen STOPP-Knopf. Online zeigt jedes Gerät alles selbst. Beide Modi sind dasselbe Spiel (`docs/spielmodi.md`).
- **Einstellungen je Playlist-Eintrag:** Zahl der Durchgänge, Ziel (10 Sekunden fest oder wechselnd) und Punkte je Durchgang, mit spielbaren Standardwerten.
- **Im Katalog:** Stufe Anfänger (#80), Cover und Kurzbeschreibung (#10), im Pixel-Look.

Nicht Teil dieser Änderung:

- Zeitabgleich, Startzeitpunkt und gemessene Dauer selbst. Sie kommen mit der Vertragsänderung #125 aus der Reaktionsrunde und werden hier nur genutzt.
- Schutz gegen ein manipuliertes Gerät, das eine erfundene Zeit schickt. Unter Freunden reicht eine Plausibilitätsgrenze.
- Wertung nach der Summe der Abweichungen je Team und abgestufte Punkte für Platz 2 und 3. Bei zwei Teams entscheidet der beste Spieler.
- Ein Ziel, das der Raum-Admin frei wählt, und eine einstellbare Dauer der sichtbaren Sekunden.
- Ticken, Vibration oder sonst ein Takt während der blinden Zeit.
- Ein Inhaltspaket. Das Spiel braucht keine Inhalte.

## Capabilities

### New Capabilities

- `blind-stopwatch-round`: Der Rundentyp „Blind-Stoppuhr“. Er umfasst Angebot in der Auswahl mit Stufe, Einstellungen, Ziel je Durchgang, Ablauf eines Durchgangs mit Countdown, sichtbaren und blinden Sekunden, den STOPP-Druck mit auf dem Gerät gemessener Zeit, Frist, Wertung, Auflösung, Punkte der Runde, Sichten auf Hauptbildschirm und Handy in beiden Spielmodi, das Verbergen der Zeiten bis zur Auflösung sowie das Verhalten bei Anhalten, Entfernen, spätem Beitritt und Neustart.

### Modified Capabilities

Keine. Zeitabgleich, Startzeitpunkt und gemessene Dauer im Vertrag der Rundentypen legt die Änderung zu #125 fest; die Blind-Stoppuhr ändert daran nichts.

## Impact

- **Server:** ein neuer Rundentyp mit Einstellungen, Zustand, Sichten und Effekten nach dem Vertrag aus `docs/rundentypen.md`. Keine Datenbank, kein Katalog.
- **Oberfläche:** Bausteine des Rundentyps für Handy, Fernseher und Einstellungen: Uhr mit sichtbaren und blinden Sekunden, STOPP-Knopf, Rangliste der Auflösung; Cover im Pixel-Look.
- **Abhängigkeiten:** Die Vertragsänderung #125 (Zeitabgleich, Startzeitpunkt, gemessene Dauer, eigener Knopf), spezifiziert in `add-reaction-round` (PR #53, design.md Entscheidung 3), muss vorher ausgeliefert sein. Stufe (#80) sowie Cover und Kurzbeschreibung (#10) werden geliefert, sobald es sie im Vertrag gibt.
- **Dokumentation:** `docs/rundentypen.md` nennt die Blind-Stoppuhr als zweites Beispiel für die faire Gerätezeit.
