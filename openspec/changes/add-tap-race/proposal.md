# Proposal

Issue: #105

## Why

Alle bisherigen Rundentypen verlangen Wissen, Bluffen oder Taktik; selbst die Turmverteidigung (#4) muss man erst lernen. Für zwischendurch fehlt ein kurzes, lautes Minispiel, das man in einem Satz erklärt und bei dem alle sofort mitmachen: Das Issue #105 wünscht ein Tipp-Rennen, in dem jeder so schnell er kann auf sein Handy tippt und jeder Tipp die eigene Pixel-Figur ein Stück näher ans Ziel bringt. Es ist das erste der Minispiel-Vorschläge #105 bis #110 und soll nach der Einteilung aus #80 die Stufe **Anfänger** tragen.

Nach `docs/spielmodi.md` muss das Spiel online und am Tisch spielbar sein. Das Issue legt fest: Am Tisch zeigt der Fernseher alle Bahnen groß, das Handy vor allem den Knopf, die Tippzahl und den Platz; online sieht jeder die Bahnen klein oben auf dem eigenen Gerät. Weil ein schnelles Skript jeden Menschen schlagen würde, verlangt das Issue außerdem, dass der Server die Tipps zählt und auf ein menschliches Höchstmaß begrenzt.

## What Changes

- **Neuer Rundentyp „Tipp-Rennen“** mit der Stufe Anfänger, als kurzes Minispiel von etwa einer Minute.
- **Läufe:** Eine Runde besteht aus mehreren kurzen Läufen (Standard 3). Jeder Lauf beginnt mit einem Countdown 3, 2, 1 auf Fernseher und Handys, danach tippen alle auf ihren großen Knopf. Wer 120 Tipps erreicht, ist im Ziel; der Lauf endet, wenn alle im Ziel sind oder nach 15 Sekunden. Zwischen den Läufen steht kurz das Ergebnis des Laufs.
- **Jeder für sich (Standard):** Jeder Spieler läuft auf einer eigenen Bahn. Je Lauf gibt es Rennpunkte nach Platz: 20, 15, 10, danach 5. Wer nicht ins Ziel kommt, wird nach seiner Strecke eingereiht. Das Team mit dem besseren Schnitt an Rennpunkten je Spieler über alle Läufe bekommt die eingestellten Punkte der Runde, bei Gleichstand beide.
- **Variante Team-Staffel (Einstellung):** Je Team gibt es eine Bahn. Die Strecke ist in Abschnitte geteilt; erst läuft ein Spieler, am Wechselpunkt übernimmt der nächste. Nur die Tipps des Läufers zählen, die anderen feuern an. Das Team, das zuerst im Ziel ist, gewinnt den Lauf; wer mehr Läufe gewinnt, bekommt die Punkte der Runde.
- **Fair gegen Skripte:** Der Server zählt allein, wie weit jemand ist. Er nimmt höchstens etwa 15 Tipps je Sekunde und Spieler an; was darüber geht, verfällt. Die Handys schicken ihre Tipps gebündelt, damit ein Raum mit 12 Spielern nicht hunderte Nachrichten je Sekunde erzeugt.
- **Am Tisch:** Der Fernseher zeigt alle Bahnen groß mit den Pixel-Figuren der Spieler, die nach rechts zum Zielbanner laufen, den Hinweis „Tippen, so schnell du kannst · Ziel bei 120 Tipps“ und in der Staffel, wer gerade läuft und wer als Nächstes kommt. Das Handy zeigt den großen Knopf „TIPP!“, die eigene Tippzahl und den eigenen Platz.
- **Online:** Dasselbe Handy zeigt zusätzlich alle Bahnen klein über dem Knopf, sodass es die Runde ohne Fernseher allein trägt.
- **Nichts Verdecktes:** Alle Bahnen, Tippzahlen und Plätze sind für alle sichtbar.
- **Einstellungen je Playlist-Eintrag:** Ablauf (Jeder für sich oder Team-Staffel), Zahl der Läufe und Punkte für den Sieg. Streckenlänge, Zeit je Lauf und die Grenze von 15 Tipps je Sekunde sind in dieser ersten Fassung fest.
- **Kein Inhaltspaket:** Das Spiel braucht keine Fragen und keine Begriffe.
- **Entwürfe:** `docs/ui-vorschlaege/minispiele/tv-rennen.png` und `phone-rennen.png` zeigen Fernseher und Handy im Pixel-Look.

Nicht Teil dieser Änderung:

- Andere Eingaben als Tippen, etwa Schütteln, Wischen oder Neigen des Handys, und Töne oder Vibration.
- Einstellbare Streckenlänge, Zeit je Lauf und Grenze der Tipps je Sekunde.
- Hindernisse, Bonusfelder, Stolpern oder sonstige Spielelemente auf der Bahn.
- Ausgleich für ungleich schnelle Verbindungen über die Grenze hinaus, die die Plattform ohnehin hat.
- Eine Erkennung, ob ein Gerät ein Skript oder ein Mensch bedient; die Grenze je Sekunde ist der einzige Schutz.
- Bestenlisten oder Rekorde über Runden und Abende hinweg.
- Ein eigenständiges Spiel außerhalb eines FriendsDuel-Abends. Das Tipp-Rennen ist ein Rundentyp der Playlist.

## Capabilities

### New Capabilities

- `tap-race-round`: Der Rundentyp „Tipp-Rennen“. Er umfasst Einstellungen, Läufe mit Countdown, das Zählen und Begrenzen der Tipps, Zieleinlauf und Plätze, Rennpunkte und die Wertung je Team, die Variante Team-Staffel mit Wechseln, die Sichten auf Fernseher und Handy in beiden Spielmodi sowie das Verhalten bei Anhalten, Entfernen, spätem Beitritt und Neustart.

### Modified Capabilities

Keine. Die Regeln aus `match-flow` und `spectator-display` gelten unverändert.

## Impact

- **Server:** ein neuer Rundentyp mit Einstellungen, Zustand, Sichten und Effekten nach dem Vertrag aus `docs/rundentypen.md`. Jede gebündelte Meldung von Tipps ist eine Änderung des Raums; Häufigkeit und Größe müssen klein genug bleiben, dass Speichern und Senden mit 12 Spielern mithalten.
- **Oberfläche:** Bausteine des Rundentyps für Handy, Fernseher und Einstellungen. Die Bahnen zeigen die Pixel-Figuren der Spieler, die bisher nur die Plattform selbst zeichnet; die Rundenansicht braucht dafür Zugriff auf die Figuren der Spieler im Raum.
- **Vertrag:** Das Melden der Tipps läuft über eine bestehende Aktion des Vertrags. Der Zugriff auf die Figuren der Spieler kommt als kleine Ergänzung der Oberfläche dazu und wird in `docs/rundentypen.md` beschrieben.
- **Dokumentation:** `docs/spielmodi.md` bekommt eine Zeile für das Tipp-Rennen.
- **Inhalte:** keine.
- **Abhängigkeiten:** Stufe aus #80 und Cover mit Kurzbeschreibung aus #10; sind sie bei der Umsetzung noch nicht auf `main`, bekommt das Tipp-Rennen beides, sobald sie da sind.
