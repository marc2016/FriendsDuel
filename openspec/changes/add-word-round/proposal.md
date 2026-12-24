# Proposal

Issue: #30

## Why

In den bisherigen Rundentypen geht es um Wissen, Schnelligkeit, Schätzen oder darum, wie die anderen denken. Es fehlt der Klassiker, den fast jeder vom Küchentisch kennt: Stadt, Land, Fluss. Ein Buchstabe wird gezogen, und zu jeder Kategorie muss jeder gegen die Uhr ein passendes Wort mit diesem Anfangsbuchstaben finden. Die Runde lebt vom gleichzeitigen Schreiben und vom gemeinsamen Streit darüber, ob ein Wort gilt (Issue #30).

Am Tisch auf Papier ist das Prüfen der mühsame Teil: Jeder liest vor, die anderen zweifeln an, und am Ende rechnet einer die Punkte zusammen. Damit das im Spiel schnell geht, soll der Server die meisten Antworten selbst erkennen, gleiche Antworten zusammenfassen und die Punkte rechnen; nur Zweifelsfälle kommen zur Abstimmung. Dafür braucht die Runde große Wortlisten je Kategorie und Anfangsbuchstabe. Diese Inhalte erzeugen wir selbst, in mehreren Paketen nach Thema, und sie werden vor dem Einsatz geprüft.

## What Changes

- **Neuer Rundentyp „Stadt, Land, Fluss“:** Ein Playlist-Eintrag spielt mehrere Durchgänge mit derselben Auswahl an Kategorien, standardmäßig 3 Durchgänge mit 5 Kategorien. Je Durchgang wird ein Buchstabe gezogen, nie Q, X, Y oder C und nie zweimal in derselben Runde, und alle füllen gleichzeitig ihre Felder aus, mit Restzeit.
- **Stopp:** Wer alle Felder ausgefüllt hat, kann „Stopp“ drücken. Dann bleiben allen noch 10 Sekunden. Sonst endet das Schreiben mit Ablauf der Zeit.
- **Jeder für sich, das Team im Schnitt:** Jeder Spieler füllt seinen eigenen Zettel aus. Sein Team bekommt den Durchschnitt der Punkte seiner Spieler, damit Teams verschiedener Größe fair gewertet werden.
- **Punkte wie im Klassiker:** 20 Punkte, wenn nur einer in der Kategorie eine gültige Antwort hat, 10 für eine Antwort, die sonst niemand hat, 5 für eine Antwort, die auch ein anderer hat, 0 für ein leeres oder ungültiges Feld.
- **Prüfen mit Wortlisten und Abstimmung:** Ein Wort mit falschem Anfangsbuchstaben nimmt das Spiel gar nicht erst an. Steht eine Antwort in der Wortliste der Kategorie, gilt sie sicher. Eine unbekannte Antwort gilt zunächst auch, kann aber angezweifelt werden; dann stimmen die Mitspieler mit Daumen hoch oder runter ab. Gleiche Antworten fasst der Server zusammen, auch bei Groß- und Kleinschreibung, Umlauten, gleichwertigen Formen und kleinen Tippfehlern.
- **Auflösung als Tabelle:** Nach dem Schreiben zeigen alle Geräte eine Tabelle aller Antworten je Kategorie mit Prüfstand und Punkten, dazu je Kategorie ein paar wahrscheinliche Antworten aus der Liste, die niemand hatte.
- **Online und am Tisch:** Am Tisch zeigt der Hauptbildschirm Buchstabe, Kategorien, Fortschritt und Restzeit, bei der Auflösung die Tabelle. Das Handy zeigt die Eingabefelder und den Stopp-Knopf, bei der Auflösung die Knöpfe zum Anzweifeln und Abstimmen. Online zeigt jedes Gerät Eingabe, Tabelle und Abstimmung selbst. Beide Modi sind dasselbe Spiel (`docs/spielmodi.md`).
- **Verdeckt bleibt verdeckt:** Die Antworten der anderen erreichen kein Gerät, auch nicht die Zuschaueransicht, bevor die Schreibzeit vorbei ist. Sichtbar ist nur, wie viele Felder jeder schon ausgefüllt hat. Die Wortlisten erreichen vor der Auflösung kein Gerät.
- **Einstellungen je Playlist-Eintrag:** Zahl der Durchgänge, Zahl der Kategorien, Paket, Zeit zum Schreiben und Zeit zum Prüfen, mit spielbaren Standardwerten. Die Kategorien zieht das Spiel aus dem gewählten Paket; beim Paket „Klassiker“ sind Stadt, Land und Fluss immer dabei.
- **Katalog der Wortkategorien:** Ein eigener Katalog mit Kategorien und ihren Wortlisten je Anfangsbuchstabe, mit wahrscheinlichen Antworten und Schwierigkeit je Buchstabe, gegliedert in Pakete nach Thema. Er wählt nie gespielte Kategorien zuerst und merkt sich, welche gespielt wurden, wie der Fragenkatalog des Umfragebretts.
- **Inhaltspakete:** Vier selbst erzeugte Pakete mit zusammen 21 Kategorien und rund 3.200 angenommenen Antworten liegen dieser Änderung als Entwurf bei: „Klassiker“, „Essen & Trinken“, „Alltag & Zuhause“ sowie „Freizeit & Kultur“. Sie werden auf Zugehörigkeit, Schreibweise, Dubletten und Schwierigkeit geprüft, bevor sie in den Startbestand kommen.

Nicht Teil dieser Änderung:

- Ein eigenständiges Spiel außerhalb eines FriendsDuel-Abends. „Stadt, Land, Fluss“ ist ein Rundentyp der Playlist.
- Ein gemeinsamer Zettel je Team. Jeder schreibt für sich.
- Die Variante „Wortkette“, in der reihum jeder ein Wort mit dem letzten Buchstaben des vorigen nennt. Sie bleibt für später.
- Kategorien, die der Raum-Admin selbst eintippt, und eine Auswahl einzelner Kategorien von Hand. Der Raum-Admin wählt Paket und Zahl.
- Eine Entscheidung des Raum-Admins über angezweifelte Antworten. Es entscheidet die Abstimmung.
- Eine Pflege-Seite für Kategorien und Wortlisten in der App. Wie beim Fragenkatalog werden sie bis dahin direkt in der Datenbank geändert.
- Inhalte in anderen Sprachen als Deutsch.

## Capabilities

### New Capabilities

- `word-round`: Der Rundentyp „Stadt, Land, Fluss“. Er umfasst Einstellungen, Ziehen von Kategorien und Buchstaben, das gleichzeitige Schreiben mit Stopp, die Prüfung von Anfangsbuchstabe und Wortliste, das Anzweifeln und Abstimmen, das Zusammenfassen gleicher Antworten, die Wertung je Spieler und Team, die Auflösungstabelle, Sichten auf Hauptbildschirm und Handy in beiden Spielmodi, das Verbergen der Antworten sowie das Verhalten bei Anhalten, Entfernen und Neustart.
- `word-catalog`: Der Katalog der Wortkategorien mit Paketen, Wortlisten je Anfangsbuchstabe, wahrscheinlichen Antworten und Schwierigkeit, Startbestand aus den geprüften Inhaltspaketen, Gültigkeit einer Kategorie, Ein- und Ausschalten, Auswahl in der Reihenfolge „nie gespielt zuerst“ und Vermerk gespielter Kategorien.

### Modified Capabilities

Keine. Die Plattform-Regeln aus `match-flow` gelten unverändert, und Fragenkatalog und Umfragebrett bleiben, wie sie sind.

## Impact

- **Server:** ein neuer Rundentyp mit Einstellungen, Zustand, Sichten und Effekten nach dem Vertrag aus `docs/rundentypen.md`, ein eigener Abgleich von Antworten mit Wortlisten und ein neuer Katalog mit eigenen Tabellen und Startbestand.
- **Oberfläche:** Bausteine des Rundentyps für Handy, Fernseher und Einstellungen, darunter die Eingabefelder je Kategorie, die Auflösungstabelle und die Abstimmung. Das Spiel kommt ohne Änderung am Vertrag aus.
- **Inhalte:** vier Inhaltspakete als Entwurf in dieser Änderung (`inhaltspakete/`), mit einer Liste zur Durchsicht. Erst die geprüften Pakete gehen in den Startbestand.
- **Dokumentation:** README (Wortkategorien liegen in der Datenbank und werden mit gesichert).
- **Abhängigkeiten:** keine vorgezogene Änderung am Vertrag. `docs/spielmodi.md` aus Issue #6 beschreibt die beiden Spielmodi. Parallel zu Schätzduell (#24) und „Mehrheit gewinnt“ (#29), die ebenfalls eigene Kataloge anlegen.
