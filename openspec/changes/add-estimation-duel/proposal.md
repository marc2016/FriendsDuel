# Proposal

Issue: #24

## Why

FriendsDuel hat mit Umfragebrett und Filmplakaten zwei Rundentypen, bei denen es um Wissen und Schnelligkeit geht und immer nur einer antwortet. Es fehlt eine Runde, in der alle gleichzeitig mitspielen und niemand die Antwort wissen muss: das Schätzen. Zu einer Frage mit einer Zahl als Antwort („Wie viele Brücken hat Hamburg?“) tippt jeder geheim eine Zahl, und wer am nächsten dran ist, holt die Punkte für sein Team. Die Spielidee hat wenige offene Fragen und eignet sich deshalb als nächstes Spiel (Issue #24).

Damit sich an vielen Abenden nichts wiederholt, braucht die Runde einen großen Bestand an Schätzfragen mit überprüfbarer Quelle. Diese Inhalte erzeugen wir selbst, in mehreren Paketen nach Thema, und sie werden vor dem Einsatz geprüft.

## What Changes

- **Neuer Rundentyp „Schätzduell“:** Ein Playlist-Eintrag spielt mehrere Schätzfragen nacheinander, standardmäßig 5. Zu jeder Frage tippt jeder Spieler beider Teams gleichzeitig und geheim eine ganze Zahl, mit Restzeit. Eine abgegebene Schätzung gilt.
- **Wer am nächsten dran ist, gewinnt:** Bei der Auflösung erscheinen alle Schätzungen mit Namen auf einem Zahlenstrahl, dann die richtige Zahl mit Quelle. Das Team des Spielers mit dem geringsten Abstand bekommt die Punkte der Frage. Darüber und darunter zählen gleich. Liegen Spieler beider Teams gleich nah, bekommen beide Teams die Punkte. Wer die Zahl genau trifft, holt seinem Team einen Bonus.
- **Abstand auch in Prozent:** Zu jeder Schätzung zeigt die Auflösung, um wie viel Prozent sie daneben lag, damit Schätzungen bei sehr großen Zahlen vergleichbar wirken.
- **Online und am Tisch:** Am Tisch zeigt der Hauptbildschirm Frage, wer schon geschätzt hat, und die Auflösung auf dem Zahlenstrahl, das Handy vor allem das Zahlenfeld. Online zeigt jedes Gerät Frage, Eingabe und Auflösung selbst. Beide Modi sind dasselbe Spiel (`docs/spielmodi.md`).
- **Zahlenfeld:** Das Handy bietet ein Feld für Zahlen mit Zifferntastatur und Tausendertrennung beim Tippen.
- **Verdeckt bleibt verdeckt:** Die Schätzungen der anderen und die richtige Zahl erreichen kein Gerät, auch nicht die Zuschaueransicht, bevor die Frage aufgelöst ist. Sichtbar ist nur, wer schon geschätzt hat.
- **Einstellungen je Playlist-Eintrag:** Zahl der Fragen, Paket, Zeit zum Schätzen, Punkte je Frage und Bonus für einen Volltreffer, mit spielbaren Standardwerten.
- **Katalog der Schätzfragen:** Ein eigener Katalog mit Fragen, richtiger Zahl, Einheit, Quelle, Stand und Schwierigkeit, gegliedert in Pakete nach Thema. Er wählt nie gestellte Fragen zuerst und merkt sich, welche gestellt wurden, wie der Fragenkatalog des Umfragebretts.
- **Inhaltspakete:** Vier selbst erzeugte Pakete mit je rund 200 Fragen liegen dieser Änderung als Entwurf bei: „Deutschland in Zahlen“, „Welt & Natur“, „Alltag, Essen & Konsum“ sowie „Geschichte, Technik & Rekorde“. Sie werden auf Fakten, Dubletten und Schwierigkeit geprüft, bevor sie in den Startbestand kommen.

Nicht Teil dieser Änderung:

- Ein eigenständiges Spiel außerhalb eines FriendsDuel-Abends. Das Schätzduell ist ein Rundentyp der Playlist.
- Eine Schätzung je Team oder eine Absprache im Team vor der Schätzung. Jeder schätzt für sich.
- Abgestufte Punkte für Platz 2 und 3. Bei zwei Teams entscheidet die beste Schätzung.
- Kommazahlen, negative Zahlen und Antworten als Bereich.
- Eine Pflege-Seite für Schätzfragen in der App. Wie beim Fragenkatalog werden Fragen bis dahin direkt in der Datenbank geändert.
- Inhalte in anderen Sprachen als Deutsch.

## Capabilities

### New Capabilities

- `estimation-round`: Der Rundentyp „Schätzduell“. Er umfasst Einstellungen, Ablauf einer Frage mit gleichzeitiger geheimer Schätzung, Eingabe und Prüfung der Zahl, Auflösung auf dem Zahlenstrahl, Wertung mit Bonus, Punkte der Runde, Sichten auf Hauptbildschirm und Handy in beiden Spielmodi, das Verbergen von Schätzungen und Lösung sowie das Verhalten bei Anhalten, Entfernen und Neustart.
- `estimation-catalog`: Der Katalog der Schätzfragen mit Paketen, Startbestand aus den geprüften Inhaltspaketen, Gültigkeit einer Schätzfrage, Ein- und Ausschalten, Auswahl in der Reihenfolge „nie gestellt zuerst“ und Vermerk gestellter Fragen.

### Modified Capabilities

Keine. Die Plattform-Regeln aus `match-flow` gelten unverändert, und der Fragenkatalog des Umfragebretts (`question-catalog`) bleibt, wie er ist.

## Impact

- **Server:** ein neuer Rundentyp mit Einstellungen, Zustand, Sichten und Effekten nach dem Vertrag aus `docs/rundentypen.md` und ein neuer Katalog mit eigenen Tabellen und Startbestand.
- **Oberfläche:** Bausteine des Rundentyps für Handy, Fernseher und Einstellungen, darunter der Zahlenstrahl der Auflösung.
- **Vertrag:** Für Zifferntastatur und Tausendertrennung im Antwortfeld braucht der Vertrag eine kleine Erweiterung des Antwortfelds. Sie kommt als eigene, vorgezogene Änderung (Issue #35) und gilt für alle Rundentypen.
- **Inhalte:** vier Inhaltspakete als Entwurf in dieser Änderung (`inhaltspakete/`), mit einer Liste zur Durchsicht. Erst die geprüften Pakete gehen in den Startbestand.
- **Dokumentation:** README (Schätzfragen liegen in der Datenbank und werden mit gesichert).
- **Abhängigkeiten:** Issue #35 (Zahlenfeld im Antwortfeld) wird vorher umgesetzt. `docs/spielmodi.md` aus Issue #6 beschreibt die beiden Spielmodi.
