# Proposal

Issue: #20

## Why

In allen bisherigen Rundentypen von FriendsDuel wird getippt, geschätzt oder gebuzzert. Es fehlt eine Runde, in der etwas entsteht, das alle zusammen anschauen und über das sie lachen: das Zeichnen und Raten. Ein Spieler bekommt geheim einen Begriff und zeichnet ihn auf seinem Handy, die Zeichnung erscheint Strich für Strich bei allen anderen, und wer den Begriff zuerst errät, holt Punkte (Issue #20). Gerade am Tisch mit einem Fernseher als Hauptbildschirm ist das ein Höhepunkt des Abends; online funktioniert es genauso, weil jeder die Zeichnung auf seinem Gerät sieht.

Damit sich an vielen Abenden nichts wiederholt und richtige Tipps zuverlässig erkannt werden, braucht die Runde einen großen Bestand an Begriffen, die sich zeichnen lassen, mit den Varianten, die als richtig gelten, und typischen „knapp daneben“-Tipps. Diese Inhalte erzeugen wir selbst, in mehreren Paketen nach Thema und Schwierigkeit, und sie werden vor dem Einsatz geprüft.

## What Changes

- **Neuer Rundentyp „Zeichnen & Raten“:** Ein Playlist-Eintrag spielt mehrere Bilder nacheinander, standardmäßig 2 je Team. Die Teams zeichnen abwechselnd, beginnend mit Team Rot; im Team kommt der Reihe nach jeweils ein anderer Spieler dran. Nur der Zeichner sieht den Begriff.
- **Live-Zeichnung:** Der Zeichner zeichnet mit Finger oder Maus auf einer Zeichenfläche mit wenigen Farben, Radierer und „Alles löschen“. Jeder Strich erscheint praktisch sofort bei allen anderen, auch auf dem Hauptbildschirm.
- **Das eigene Team rät zuerst, das andere darf stehlen:** In den ersten Sekunden eines Bildes, standardmäßig 30, dürfen nur die Mitspieler des Zeichners raten. Danach dürfen auch die Spieler des anderen Teams raten und das Bild stehlen. Hat das Team des Zeichners keinen anderen Spieler in der Runde, darf das andere Team von Anfang an raten.
- **Wer zuerst richtig rät, holt Punkte, je schneller, desto mehr:** Der erste richtige Tipp beendet das Bild. Das Team des Ratenden bekommt Punkte nach der Restzeit: volle Punkte gleich zu Beginn, weniger, je später. Rät das eigene Team richtig, zählen die Punkte für das Team des Zeichners; so wird auch der Zeichner belohnt. Rät niemand richtig, bekommt kein Team Punkte.
- **Tolerante Erkennung richtiger Tipps:** Tipps werden verglichen wie die Antworten der bestehenden Rundentypen: ohne Rücksicht auf Groß- und Kleinschreibung, Umlaute in beiden Schreibweisen, Satzzeichen, einen führenden Artikel und kleine Tippfehler in längeren Wörtern. Als richtig gelten der Begriff und seine hinterlegten Varianten (Synonyme, Schreibvarianten, Singular und Plural).
- **Falsche Tipps sind für alle sichtbar, knappe nicht:** Falsche Tipps erscheinen mit Namen im Tipp-Verlauf aller Geräte. Ein Tipp, der knapp daneben liegt, erscheint dort nur als „Anna ist nah dran“, und nur Anna sieht ihren Tipp mit „Knapp daneben!“.
- **Anderer Begriff:** Vor dem ersten Strich darf der Zeichner seinen Begriff einmal gegen einen anderen tauschen, etwa wenn er ihn nicht kennt.
- **Online und am Tisch:** Am Tisch zeigt der Hauptbildschirm die Zeichnung groß, wer zeichnet, den Tipp-Verlauf und die Auflösung, aber nie den Begriff, solange gezeichnet wird. Das Handy des Zeichners ist die Zeichenfläche mit dem Begriff oben, die Handys der Ratenden zeigen das Feld für Tipps. Online zeigt jedes Gerät die Zeichnung selbst, darunter das Feld für Tipps und den Tipp-Verlauf. Beide Modi sind dasselbe Spiel (`docs/spielmodi.md`).
- **Verdeckt bleibt verdeckt:** Der Begriff, seine Varianten und die „knapp daneben“-Tipps erreichen vor der Auflösung kein Gerät außer dem des Zeichners, auch nicht die Zuschaueransicht.
- **Einstellungen je Playlist-Eintrag:** Bilder je Team, Paket, Schwierigkeit, Zeit zum Zeichnen, Zeit nur für das eigene Team und Punkte je Bild, mit spielbaren Standardwerten.
- **Katalog der Zeichenbegriffe:** Ein eigener Katalog mit Begriffen, Varianten, „knapp daneben“-Tipps und Schwierigkeit, gegliedert in Pakete nach Thema. Er wählt nie gezeichnete Begriffe zuerst und merkt sich, welche gezeichnet wurden, wie der Fragenkatalog des Umfragebretts.
- **Inhaltspakete:** Sechs selbst erzeugte Pakete mit zusammen 669 Begriffen liegen dieser Änderung als Entwurf bei: „Tiere“, „Gegenstände & Alltag“, „Essen & Trinken“, „Berufe & Figuren“, „Freizeit, Orte & Fahrzeuge“ sowie „Redewendungen & Wortbilder“, jeder Begriff mit Schwierigkeit leicht, mittel oder schwer. Sie werden auf Zeichenbarkeit, Varianten, Dubletten und Schwierigkeit geprüft, bevor sie in den Startbestand kommen.

Nicht Teil dieser Änderung:

- Ein eigenständiges Spiel außerhalb eines FriendsDuel-Abends. „Zeichnen & Raten“ ist ein Rundentyp der Playlist.
- Jeder gegen jeden mit Punkten für einzelne Spieler. Punkte gibt es wie im ganzen Abend nur für Teams.
- Eigene Begriffslisten der Spieler oder des Raum-Admins. Begriffe kommen nur aus dem Katalog.
- Eine Pflege-Seite für Zeichenbegriffe in der App. Wie beim Fragenkatalog werden Begriffe bis dahin direkt in der Datenbank geändert.
- Weitere Zeichenwerkzeuge wie Formen, Füllen, Strichstärken oder Rückgängig. Die erste Version hat einen Stift mit wenigen Farben, Radierer und „Alles löschen“.
- Bilder speichern, herunterladen oder am Ende des Abends als Galerie zeigen.
- Ein Hinweis mit den Buchstaben des Begriffs, wie ihn andere Zeichenspiele nach und nach aufdecken.
- Inhalte in anderen Sprachen als Deutsch.

## Capabilities

### New Capabilities

- `drawing-round`: Der Rundentyp „Zeichnen & Raten“. Er umfasst Einstellungen, die Reihenfolge der Zeichner, den Ablauf eines Bildes mit Vorbereitung, Zeichnen, Raten und Auflösung, die Zeichenfläche mit Farben, Radierer und „Alles löschen“, die Live-Übertragung der Striche, das Erkennen richtiger und knapper Tipps, den Tipp-Verlauf, das Stehlen, die Wertung nach Restzeit, Punkte der Runde, Sichten auf Hauptbildschirm und Handy in beiden Spielmodi, das Verbergen des Begriffs sowie das Verhalten bei Anhalten, Entfernen und Neustart.
- `drawing-catalog`: Der Katalog der Zeichenbegriffe mit Paketen, Schwierigkeit, Startbestand aus den geprüften Inhaltspaketen, Gültigkeit eines Begriffs, Ein- und Ausschalten, Auswahl in der Reihenfolge „nie gezeichnet zuerst“ und Vermerk gezeichneter Begriffe.

### Modified Capabilities

Keine. Die Plattform-Regeln aus `match-flow` gelten unverändert, und Fragenkatalog, Umfragebrett und Filmplakate bleiben, wie sie sind.

## Impact

- **Server:** ein neuer Rundentyp mit Einstellungen, Zustand, Sichten und Effekten nach dem Vertrag aus `docs/rundentypen.md` und ein neuer Katalog mit eigenen Tabellen und Startbestand. Der Abgleich von Antworten des Umfragebretts wird für beide Rundentypen nutzbar, ohne sein Verhalten zu ändern.
- **Oberfläche:** Bausteine des Rundentyps für Handy, Fernseher und Einstellungen, darunter eine Zeichenfläche für Finger und Maus und eine Anzeige der Zeichnung, die Striche live nachzeichnet. Das Feld für Tipps stellt die Plattform.
- **Vertrag:** Strich für Strich live zu übertragen, ohne bei jedem Strich den ganzen Raum zu speichern und allen Geräten neu zu schicken, kann der heutige Vertrag nicht. Dafür braucht er eine Erweiterung um kurze, häufige Eingaben eines Spielers, die als Show-Moment an alle gehen. Sie kommt als eigene, vorgezogene Änderung, für die noch ein Issue angelegt werden muss.
- **Inhalte:** sechs Inhaltspakete als Entwurf in dieser Änderung (`inhaltspakete/`), mit einer Liste zur Durchsicht. Erst die geprüften Pakete gehen in den Startbestand.
- **Dokumentation:** README (Zeichenbegriffe liegen in der Datenbank und werden mit gesichert).
- **Abhängigkeiten:** die Vertragserweiterung für Live-Striche (eigenes Issue, noch anzulegen) wird vorher umgesetzt. `docs/spielmodi.md` aus Issue #6 beschreibt die beiden Spielmodi. Parallel zum Schätzduell (#24) und zu „Mehrheit gewinnt“ (#29), die ebenfalls eigene Kataloge anlegen und die Auswahl „nie gestellt zuerst“ wiederverwenden.
