# Proposal

Issue: #26

## Why

In allen bisherigen Rundentypen geht es um Wissen, Schnelligkeit oder darum, wie die anderen denken. Es fehlt eine Runde, in der man bluffen und Mitspieler durchschauen muss: „Undercover“. Alle Spieler bekommen dasselbe geheime Wort, nur einer, der Spion, bekommt ein ähnliches, aber anderes Wort („Kaffee“ und „Tee“). Reihum gibt jeder einen Hinweis zu seinem Wort, danach wird abgestimmt, wer der Spion ist. Keiner weiß, ob er selbst der Spion ist. Zu genaue Hinweise verraten das Wort, zu vage machen verdächtig. Das bringt Gespräch und Spannung an den Tisch, die die anderen Runden nicht haben (Issue #26).

Die Runde steht und fällt mit guten Wortpaaren: ähnlich genug zum Bluffen, aber unterscheidbar. Damit sich an vielen Abenden nichts wiederholt, braucht sie viele davon. Diese Inhalte erzeugen wir selbst, in mehreren Paketen nach Thema und Schwierigkeit, und sie werden vor dem Einsatz geprüft.

## What Changes

- **Neuer Rundentyp „Undercover“:** Ein Playlist-Eintrag spielt mehrere Wortpaare nacheinander, standardmäßig 2. Zu jedem Wortpaar (ein **Durchgang**) bekommt ein zufällig gewählter Spieler aus beiden Teams das Wort des Spions, alle anderen das Wort der Mehrheit. Jeder sieht nur sein eigenes Wort und erfährt nicht, ob er der Spion ist.
- **Hinweise reihum, getippt:** In 2 Hinweisrunden gibt jeder Spieler reihum einen kurzen Hinweis zu seinem Wort, mit Restzeit. Hinweise werden getippt und bleiben für alle sichtbar, im Tisch-Modus wie online. Ein Hinweis darf das eigene Wort nicht enthalten.
- **Abstimmung:** Danach stimmen alle gleichzeitig und geheim ab, wer der Spion ist. Wer die meisten Stimmen allein hat, ist entlarvt. Bei Gleichstand bleibt niemand entlarvt.
- **Letzte Chance des Spions:** Ist der Spion entlarvt, darf er einmal das Wort der Mehrheit raten. Der Raum-Admin kann einen knapp verfehlten Tipp nachträglich anerkennen.
- **Punkte für Teams:** Überlebt der Spion oder errät er das Wort, bekommt sein Team die Punkte des Durchgangs. Sonst bekommt jedes Team die Punkte anteilig danach, wie viele seiner Spieler (ohne Spion) für den Spion gestimmt haben. So passt das Spiel jeder gegen jeden zum Abend mit zwei Teams.
- **Mindestens vier Spieler:** Eine Runde braucht mindestens vier teilnehmende Spieler aus beiden Teams zusammen, sonst endet sie sofort ohne Punkte.
- **Online und am Tisch:** Am Tisch zeigt der Hauptbildschirm, wer dran ist, die bisherigen Hinweise, den Stand der Abstimmung und die Auflösung, aber nie ein Wort vor der Auflösung. Das Handy zeigt das eigene Wort (zum Verdecken antippen), das Feld für den Hinweis und die Abstimmungsknöpfe. Online zeigt jedes Gerät Wort, Hinweisverlauf, Abstimmung und Auflösung selbst. Beide Modi sind dasselbe Spiel (`docs/spielmodi.md`).
- **Verdeckt bleibt verdeckt:** Kein Gerät erfährt vor der Auflösung ein fremdes Wort, wer der Spion ist oder wer für wen gestimmt hat. Auch die Zuschaueransicht nicht.
- **Einstellungen je Playlist-Eintrag:** Zahl der Wortpaare, Paket, Zahl der Hinweisrunden, Zeit je Hinweis, Zeit zum Abstimmen und Punkte je Durchgang, mit spielbaren Standardwerten.
- **Katalog der Wortpaare:** Ein eigener Katalog mit Wort der Mehrheit, Wort des Spions und Schwierigkeit, gegliedert in Pakete. Er wählt nie gespielte Paare zuerst und merkt sich, welche gespielt wurden, wie der Fragenkatalog des Umfragebretts.
- **Inhaltspakete:** Fünf selbst erzeugte Pakete mit zusammen 461 Wortpaaren liegen dieser Änderung als Entwurf bei: „Essen & Trinken“ (104), „Alltag & Zuhause“ (103), „Tiere, Natur & Orte“ (89), „Freizeit, Sport & Kultur“ (85) und „Knifflig: feine Unterschiede“ (80). Jedes Paar hat eine Schwierigkeit und drei wahrscheinliche Hinweise, die auf beide Wörter passen, damit sich die Qualität des Paars einschätzen lässt. Sie werden auf Qualität, Dubletten und Schwierigkeit geprüft, bevor sie in den Startbestand kommen.

Nicht Teil dieser Änderung:

- Ein eigenständiges Spiel außerhalb eines FriendsDuel-Abends. Undercover ist ein Rundentyp der Playlist.
- Die Variante „Mr. White“ mit einem Spieler ganz ohne Wort, und mehr als ein Spion je Durchgang.
- Hinweise nur gesprochen ohne Tippen. Wer mag, sagt seinen Hinweis am Tisch zusätzlich laut.
- Eine Stichwahl bei Gleichstand und mehrere Abstimmungen mit Ausscheiden je Durchgang.
- Eine Pflege-Seite für Wortpaare in der App. Wie beim Fragenkatalog werden Paare bis dahin direkt in der Datenbank geändert.
- Inhalte in anderen Sprachen als Deutsch.

## Capabilities

### New Capabilities

- `undercover-round`: Der Rundentyp „Undercover“. Er umfasst Einstellungen, Mindestzahl an Spielern, Verteilung der Wörter und des Spions, Hinweise reihum mit Prüfung, die geheime Abstimmung, den Tipp des entlarvten Spions mit Anerkennen durch den Raum-Admin, die Wertung je Team, Punkte der Runde, Sichten auf Hauptbildschirm und Handy in beiden Spielmodi, das Verbergen von Wörtern, Rolle und Stimmen sowie das Verhalten bei Anhalten, Entfernen und Neustart.
- `undercover-catalog`: Der Katalog der Wortpaare mit Paketen, Startbestand aus den geprüften Inhaltspaketen, Gültigkeit eines Wortpaars, Ein- und Ausschalten, Auswahl in der Reihenfolge „nie gespielt zuerst“ und Vermerk gespielter Paare.

### Modified Capabilities

Keine. Die Plattform-Regeln aus `match-flow` und `teams` gelten unverändert, und die bestehenden Kataloge bleiben, wie sie sind.

## Impact

- **Server:** ein neuer Rundentyp mit Einstellungen, Zustand, Sichten und Effekten nach dem Vertrag aus `docs/rundentypen.md`, ein eigener toleranter Abgleich für den Tipp des Spions und ein neuer Katalog mit eigenen Tabellen und Startbestand.
- **Oberfläche:** Bausteine des Rundentyps für Handy, Fernseher und Einstellungen, darunter das verdeckbare Wort, der Hinweisverlauf, die Abstimmungsknöpfe und die Auflösung. Das Antwortfeld für Hinweise stellt die Plattform.
- **Vertrag:** keine Änderung. Abstimmung und Tipp laufen über vorhandene Aktionen.
- **Inhalte:** fünf Inhaltspakete als Entwurf in dieser Änderung (`inhaltspakete/`), mit einer Liste zur Durchsicht. Erst die geprüften Pakete gehen in den Startbestand.
- **Dokumentation:** README (Wortpaare liegen in der Datenbank und werden mit gesichert).
- **Abhängigkeiten:** keine vorgezogene Änderung. `docs/spielmodi.md` aus Issue #6 beschreibt die beiden Spielmodi. Parallel zu Schätzduell (#24) und „Mehrheit gewinnt“ (#29), die ebenfalls eigene Kataloge anlegen und die gemeinsame Auswahlreihenfolge nutzen.
