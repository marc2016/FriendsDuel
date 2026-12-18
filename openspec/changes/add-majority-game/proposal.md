# Proposal

Issue: #29

## Why

In den bisherigen Rundentypen gewinnt, wer etwas weiß oder schneller ist. Es fehlt eine Runde, in der alle gleichzeitig mitmachen und in der es kein Richtig oder Falsch gibt, sondern nur die Frage, wie die anderen am Tisch denken: „Mehrheit gewinnt“. Zu einer offenen Frage („Nenne etwas, das man im Kühlschrank fast immer hat.“) schreibt jeder geheim eine kurze Antwort, und Punkte gibt es dafür, so zu antworten wie die meisten. Die Spielidee hat wenige offene Fragen und eignet sich deshalb als eines der nächsten Spiele (Issue #29).

Die Runde lebt davon, dass gleiche Antworten zuverlässig als gleich erkannt werden, auch bei „Hund“ und „Hunde“. Dafür braucht sie Fragen mit den wahrscheinlichsten Antworten und ihren gleichwertigen Schreibweisen, und zwar sehr viele, damit sich an vielen Abenden nichts wiederholt. Diese Inhalte erzeugen wir selbst, in mehreren Paketen nach Thema, und sie werden vor dem Einsatz geprüft.

## What Changes

- **Neuer Rundentyp „Mehrheit gewinnt“:** Ein Playlist-Eintrag spielt mehrere offene Fragen nacheinander, standardmäßig 5. Zu jeder Frage tippt jeder Spieler beider Teams gleichzeitig und geheim eine kurze Antwort, mit Restzeit. Eine abgegebene Antwort gilt.
- **Gleiche Antworten werden zusammengefasst:** Schreibweise, Umlaute, Satzzeichen, Leerzeichen, ein führender Artikel und Pluralendungen zählen nicht. Für jede Frage kennt der Katalog die wahrscheinlichsten Antworten mit gleichwertigen Formen („Milch“, „Vollmilch“, „H-Milch“) und fasst sie zusammen, auch mit kleinen Tippfehlern.
- **Die größte Gruppe punktet:** Bei der Auflösung erscheinen die Antwortgruppen der Größe nach mit Namen. Wer in der größten Gruppe ist, holt Punkte für sein Team. Damit Teams verschiedener Größe fair gewertet werden, bekommt jedes Team die Punkte der Frage anteilig nach dem Anteil seiner Spieler in der größten Gruppe. Eine größte Gruppe braucht mindestens zwei Spieler.
- **Der Raum-Admin legt Gruppen zusammen:** Erkennt das Spiel zwei gleich gemeinte Antworten nicht, kann der Raum-Admin sie während der Auflösung zusammenlegen, und die Punkte der Frage werden neu berechnet.
- **Online und am Tisch:** Am Tisch zeigt der Hauptbildschirm Frage, wer schon geantwortet hat, und die Antwortgruppen der Auflösung; das Handy zeigt vor allem das Eingabefeld. Online zeigt jedes Gerät Frage, Eingabe und Auflösung selbst. Beide Modi sind dasselbe Spiel (`docs/spielmodi.md`).
- **Verdeckt bleibt verdeckt:** Die Antworten der anderen erreichen kein Gerät, auch nicht die Zuschaueransicht, bevor die Frage aufgelöst ist. Sichtbar ist nur, wer schon geantwortet hat.
- **Einstellungen je Playlist-Eintrag:** Zahl der Fragen, Paket, Zeit zum Antworten und Punkte je Frage, mit spielbaren Standardwerten.
- **Katalog der Mehrheitsfragen:** Ein eigener Katalog mit Fragen, wahrscheinlichsten Antworten, geschätztem Anteil, gleichwertigen Formen und Schwierigkeit, gegliedert in Pakete nach Thema. Er wählt nie gestellte Fragen zuerst und merkt sich, welche gestellt wurden, wie der Fragenkatalog des Umfragebretts.
- **Inhaltspakete:** Vier selbst erzeugte Pakete mit je 150 Fragen liegen dieser Änderung als Entwurf bei: „Alltag & Zuhause“, „Essen, Trinken & Feiern“, „Freizeit, Sport & Unterwegs“ sowie „Medien, Kindheit & Popkultur“. Sie werden auf Inhalt, Dubletten, gleichwertige Formen und Schwierigkeit geprüft, bevor sie in den Startbestand kommen.

Nicht Teil dieser Änderung:

- Ein eigenständiges Spiel außerhalb eines FriendsDuel-Abends. „Mehrheit gewinnt“ ist ein Rundentyp der Playlist.
- Eine Antwort je Team oder eine Absprache im Team. Jeder antwortet für sich.
- Die Variante, in der eine Einzelantwort einen Punkt kostet, und Punkte gleich der Größe der eigenen Gruppe.
- Gruppen wieder trennen. Der Raum-Admin kann nur zusammenlegen.
- Eine Pflege-Seite für Mehrheitsfragen in der App. Wie beim Fragenkatalog werden Fragen bis dahin direkt in der Datenbank geändert.
- Inhalte in anderen Sprachen als Deutsch.

## Capabilities

### New Capabilities

- `majority-round`: Der Rundentyp „Mehrheit gewinnt“. Er umfasst Einstellungen, Ablauf einer Frage mit gleichzeitiger geheimer Antwort, das Zusammenfassen gleicher Antworten, die Auflösung mit Antwortgruppen, die anteilige Wertung, das Zusammenlegen von Gruppen durch den Raum-Admin, Punkte der Runde, Sichten auf Hauptbildschirm und Handy in beiden Spielmodi, das Verbergen der Antworten sowie das Verhalten bei Anhalten, Entfernen und Neustart.
- `majority-catalog`: Der Katalog der Mehrheitsfragen mit Paketen, Startbestand aus den geprüften Inhaltspaketen, Gültigkeit einer Mehrheitsfrage, Ein- und Ausschalten, Auswahl in der Reihenfolge „nie gestellt zuerst“ und Vermerk gestellter Fragen.

### Modified Capabilities

Keine. Die Plattform-Regeln aus `match-flow` gelten unverändert, und Fragenkatalog und Umfragebrett bleiben, wie sie sind.

## Impact

- **Server:** ein neuer Rundentyp mit Einstellungen, Zustand, Sichten und Effekten nach dem Vertrag aus `docs/rundentypen.md`, ein eigener Abgleich von Antworten und ein neuer Katalog mit eigenen Tabellen und Startbestand.
- **Oberfläche:** Bausteine des Rundentyps für Handy, Fernseher und Einstellungen, darunter die Antwortgruppen der Auflösung und das Zusammenlegen für den Raum-Admin. Das Antwortfeld stellt die Plattform.
- **Inhalte:** vier Inhaltspakete als Entwurf in dieser Änderung (`inhaltspakete/`), mit einer Liste zur Durchsicht. Erst die geprüften Pakete gehen in den Startbestand.
- **Dokumentation:** README (Mehrheitsfragen liegen in der Datenbank und werden mit gesichert).
- **Abhängigkeiten:** keine vorgezogene Änderung am Vertrag. `docs/spielmodi.md` aus Issue #6 beschreibt die beiden Spielmodi. Parallel zum Schätzduell (#24), das ebenfalls einen eigenen Katalog anlegt.
