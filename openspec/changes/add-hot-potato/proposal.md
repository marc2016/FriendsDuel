# Proposal

Issue: #106

## Why

Die Rundentypen von FriendsDuel sind bisher Quiz-, Rate- und Taktikrunden; ein kurzes, lautes Spiel für zwischendurch, das jeder in einem Satz versteht, fehlt. Die heiße Kartoffel ist so ein Minispiel: Eine Kartoffel wandert zwischen den Teams hin und her, und wer sie hält, wenn sie platzt, kostet sein Team Punkte. Issue #106 schlägt sie als eines von sechs Minispielen (#105 bis #110) vor, mit Stufe Anfänger und einer Dauer von ein bis zwei Minuten, gedacht für viel Geschrei auf dem Sofa.

Nach `docs/spielmodi.md` muss das Spiel online und am Tisch spielbar sein. Weil der Zeitpunkt des Platzens geheim ist und alle gleichzeitig hektisch tippen, muss allein der Server entscheiden, wer die Kartoffel wann hält, und kein Gerät darf den Zeitpunkt vorher kennen.

## What Changes

- **Neuer Rundentyp „Heiße Kartoffel“:** ein kurzes Minispiel in Echtzeit mit Stufe Anfänger. Eine Runde besteht aus mehreren Durchgängen (Standard 3); jeder Durchgang endet, wenn die Kartoffel platzt.
- **Geheime Zündschnur:** Zu Beginn jedes Durchgangs lost der Server aus, wann die Kartoffel platzt, zufällig zwischen 20 und 45 Sekunden. Kein Gerät und keine Ansicht kennt diesen Zeitpunkt, auch keine Restzeit, aus der er sich ablesen ließe.
- **Abkühlen und Werfen:** Wer die Kartoffel hält, muss sie erst durch 8-maliges Tippen abkühlen und wählt dann auf seinem Handy klar einen Spieler des anderen Teams (Knopf mit Figur und Name), dem er sie zuwirft. Tippen schneller als ein Mensch zählt nicht.
- **Platzen und Punkte:** Platzt die Kartoffel, bekommt das andere Team die eingestellten Punkte (Standard 20). Es gibt keine Abzüge; die Punkte jedes Durchgangs werden am Ende der Runde vergeben.
- **Niemand blockiert das Spiel:** Hält ein Spieler die Kartoffel zu lange, weil er nicht reagiert oder die Verbindung verloren hat, springt sie nach 10 Sekunden von selbst zu einem zufälligen Spieler des anderen Teams. Wird der Halter aus dem Raum entfernt, springt sie sofort zu einem Spieler seines Teams.
- **Am Tisch (Sofa-Modus):** Der Hauptbildschirm zeigt alle Figuren in einer Reihe, nach Teams geordnet, die Kartoffel über dem Halter, den Flug beim Werfen und den Pixel-Puff beim Platzen. Das Handy des Halters wird zum Tippknopf mit den Wurfzielen; alle anderen Handys zeigen, wer sie gerade hat.
- **Online:** Dieselbe Reihe der Figuren steht klein auf jedem Gerät, dazu die eigene Steuerung; so trägt jedes Gerät das Spiel allein. Was zählt, ist die Reihenfolge, in der Tippen und Würfe beim Server ankommen.
- **Einstellungen je Playlist-Eintrag:** Zahl der Durchgänge und Punkte je Platzer. Zündschnur, Zahl der Tipper und die Zeit bis zum Selbstspringen sind fest.
- **Harmlose Darstellung:** eine Kartoffel und ein Puff mit Kartoffelbrei-Konfetti im Pixel-Look, kein Sprengstoff, keine Explosion (Regel zu Spielinhalten in `AGENTS.md`).
- **Präsentation:** Stufe Anfänger (#80), Cover und Kurzbeschreibung (#10), sobald diese Bausteine der Plattform vorhanden sind.

Nicht Teil dieser Änderung:

- Abzüge vom Punktestand. Die Punkte gehen an das andere Team.
- Werfen an Spieler des eigenen Teams und Zurückwerfen innerhalb desselben Teams.
- Einstellbare Zündschnur, einstellbare Zahl der Tipper oder Hinweise, wie lange die Zündschnur noch brennt (etwa schnelleres Ticken gegen Ende).
- Spiel jeder gegen jeden ohne Teams und mehr als eine Kartoffel zugleich.
- Ein Inhaltspaket; das Spiel braucht keine Inhalte.
- Mitspielende Bots (#89); wie sie die Kartoffel halten und werfen, gehört zu deren Änderung.
- Ein Spiel ohne Spieler im anderen Team. Fehlt einem Team ein Spieler, findet die Runde nicht statt.

## Capabilities

### New Capabilities

- `hot-potato-round`: Der Rundentyp „Heiße Kartoffel“. Er umfasst Aufnahme in die Auswahl und Einstellungen, Durchgänge mit geheimer Zündschnur, Abkühlen durch Tippen mit Grenze für menschliches Tempo, Werfen an einen gewählten Gegner, Platzen und Wertung, das Selbstspringen bei untätigem Halter, das Verhalten bei Entfernen, Anhalten und Neustart sowie die Sichten auf Hauptbildschirm und Handy in beiden Spielmodi.

### Modified Capabilities

Keine. Die Plattform-Regeln aus `match-flow` und der Vertrag der Rundentypen gelten unverändert.

## Impact

- **Server:** ein neuer Rundentyp nach dem Vertrag aus `docs/rundentypen.md`, der wie die Turmverteidigung (#4) ohne Aktion eines Spielers weiterschaltet, hier aber nur zu wenigen Zeitpunkten (Platzen, Selbstspringen, nächster Durchgang).
- **Oberfläche:** Bausteine des Rundentyps für Handy, Hauptbildschirm und Einstellungen sowie Pixel-Grafiken für Kartoffel und Puff.
- **Vertrag:** keine Änderung. Tippen und Werfen laufen über eine bestehende Aktion aus der Rundenansicht des Handys.
- **Inhalte:** keine.
- **Abhängigkeiten:** Stufe (#80) und Cover mit Kurzbeschreibung (#10) sind eigene Änderungen; die heiße Kartoffel bekommt Stufe und Cover, sobald sie auf `main` sind. Die Entwürfe liegen auf dem Branch von #105.
