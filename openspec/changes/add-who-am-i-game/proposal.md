# Proposal

Issue: #25

## Why

In allen bisherigen und geplanten Rundentypen bekommen alle dieselbe Frage. Es fehlt eine Runde, die vom Fragen und Rätseln am Tisch lebt und bei der jeder etwas anderes sucht: „Wer bin ich?“. Jeder Spieler bekommt einen geheimen Begriff, etwa eine Person, ein Tier oder eine Figur, den alle anderen kennen, nur er selbst nicht, und errät ihn mit Ja/Nein-Fragen an die anderen (Issue #25). Das Spiel ist bekannt und braucht keine Erklärung, passt aber nur dann in einen FriendsDuel-Abend, wenn der Hauptbildschirm am Tisch nichts verrät, die Runde eine absehbare Länge hat und Teams verschiedener Größe fair gewertet werden.

Damit sich an vielen Abenden nichts wiederholt, braucht das Spiel einen großen Bestand an Begriffen mit den Tipps, die als richtig gelten (Namensvarianten, Spitznamen). Diese Inhalte erzeugen wir selbst, in mehreren Paketen nach Kategorie, und sie werden vor dem Einsatz geprüft.

## What Changes

- **Neuer Rundentyp „Wer bin ich?“:** Zu Beginn der Runde bekommt jeder teilnehmende Spieler beider Teams einen eigenen geheimen Begriff aus dem Katalog. Reihum, abwechselnd aus Team Rot und Team Blau, ist ein Spieler am Zug und stellt eine Ja/Nein-Frage über seinen Begriff oder gibt einen Tipp ab.
- **Die anderen antworten per Abstimmung:** Alle anderen teilnehmenden Spieler, aus beiden Teams, stimmen auf ihrem Gerät mit „Ja“, „Nein“ oder „Weiß nicht“ ab. Die Antwort mit den meisten Stimmen gilt; bei Gleichstand oder ohne Stimme gilt die Antwort als „unklar“. Alle sehen nur die Zahl der Stimmen, nicht wer wie gestimmt hat.
- **Fragen tippen oder sprechen:** Online wird die Frage getippt. Am Tisch darf sie laut gestellt werden; der Spieler startet die Abstimmung dann mit „Frage gestellt“ ohne Text. Beides geht in beiden Modi.
- **Tipp statt Frage:** Ein Tipp gilt als richtig, wenn er zu einer der hinterlegten Formen des Begriffs passt, auch mit kleinen Tippfehlern. Passt er nicht, entscheiden die anderen per Abstimmung („Ist es ‚Angie‘?“), damit unerwartete, aber richtige Formen nicht verloren gehen. Ein falscher Tipp kostet eine Frage, danach ist der Nächste am Zug.
- **Je weniger Fragen, desto mehr Punkte:** Jeder Spieler hat eine begrenzte Zahl an Fragen. Ein richtiger Tipp bringt Grundpunkte und Punkte für jede nicht gebrauchte Frage. Wer alle Fragen verbraucht hat, hat noch einen letzten Tipp. Damit Teams verschiedener Größe fair gewertet werden, bekommt jedes Team den Durchschnitt der Punkte seiner Spieler.
- **Begrenzte Dauer:** Neben der Zahl der Fragen begrenzen eine Zeit je Zug, eine Zeit je Abstimmung und eine Höchstdauer der Runde das Spiel. Ist die Höchstdauer erreicht, endet die Runde mit der Auflösung aller Begriffe.
- **Online und am Tisch:** Am Tisch zeigt der Hauptbildschirm keinen ungeratenen Begriff, sondern nur, wer am Zug ist, die bisherigen Fragen mit Antworten, die laufende Abstimmung und den Stand. Die Handys zeigen jedem die Begriffe der anderen, die eigenen bisherigen Fragen und die Knöpfe zum Fragen, Tippen und Abstimmen. Online zeigt jedes Gerät dasselbe und trägt die Runde allein. Beide Modi sind dasselbe Spiel (`docs/spielmodi.md`).
- **Verdeckt bleibt verdeckt:** Den eigenen Begriff erreicht das eigene Gerät erst, wenn er geraten oder die Runde aufgelöst ist; die gültigen Formen erreichen gar kein Gerät. Die Zuschaueransicht bekommt keinen ungeratenen Begriff. Wer wie abgestimmt hat, bleibt geheim.
- **Einstellungen je Playlist-Eintrag:** Paket, Fragen je Spieler, Zeit je Zug, Zeit je Abstimmung, Höchstdauer, Grundpunkte und Punkte je übriger Frage, mit spielbaren Standardwerten.
- **Katalog der Begriffe:** Ein eigener Katalog mit Begriffen, Kategorie, Bekanntheit, gültigen Tipps und Eigenschaften für häufige Ja/Nein-Fragen, gegliedert in Pakete. Er wählt nie gespielte Begriffe zuerst und merkt sich, welche gespielt wurden, wie der Fragenkatalog des Umfragebretts.
- **Inhaltspakete:** Fünf selbst erzeugte Pakete mit zusammen 1.032 Begriffen liegen dieser Änderung als Entwurf bei: „Promis & Stars“, „Köpfe der Geschichte“, „Figuren aus Film, Buch & Märchen“, „Tierreich“ und „Dinge des Alltags“. Sie werden auf Fakten, Dubletten, gültige Tipps und Schwierigkeit geprüft, bevor sie in den Startbestand kommen.

Nicht Teil dieser Änderung:

- Ein eigenständiges Spiel außerhalb eines FriendsDuel-Abends. „Wer bin ich?“ ist ein Rundentyp der Playlist.
- Spracheingabe der Fragen (Issue #8). Am Tisch werden Fragen laut gestellt, ohne dass das Spiel sie erkennt.
- Hilfen oder Bots, die Fragen anhand der Eigenschaften beantworten. Die Eigenschaften werden nur mit erfasst.
- Mehr als eine Frage je Zug, etwa „weiterfragen, solange die Antwort Ja ist“.
- Begriffe, die die Spieler selbst ausdenken oder einander zuteilen.
- Eine Pflege-Seite für Begriffe in der App. Wie beim Fragenkatalog werden Begriffe bis dahin direkt in der Datenbank geändert.
- Inhalte in anderen Sprachen als Deutsch.

## Capabilities

### New Capabilities

- `who-am-i-round`: Der Rundentyp „Wer bin ich?“. Er umfasst Einstellungen, Zuteilung der Begriffe, Reihenfolge der Züge, Fragen (getippt oder gesprochen), Abstimmung und Mehrheit, Tipps mit Abgleich und Abstimmung, Grenzen für Fragen und Zeit, Wertung je Spieler und Team, Ende und Auflösung, Sichten auf Hauptbildschirm und Handy in beiden Spielmodi, das Verbergen der Begriffe sowie das Verhalten bei Anhalten, Entfernen und Neustart.
- `who-am-i-catalog`: Der Katalog der Begriffe mit Paketen, Startbestand aus den geprüften Inhaltspaketen, Gültigkeit eines Begriffs, Ein- und Ausschalten, Auswahl in der Reihenfolge „nie gespielt zuerst“ und Vermerk gespielter Begriffe.

### Modified Capabilities

Keine. Die Plattform-Regeln aus `match-flow` gelten unverändert, und Fragenkatalog und Umfragebrett bleiben, wie sie sind.

## Impact

- **Server:** ein neuer Rundentyp mit Einstellungen, Zustand, Sichten und Effekten nach dem Vertrag aus `docs/rundentypen.md`, ein eigener Abgleich von Tipps und ein neuer Katalog mit eigenen Tabellen und Startbestand.
- **Oberfläche:** Bausteine des Rundentyps für Handy, Fernseher und Einstellungen, darunter die Liste der Begriffe der anderen, der Frageverlauf und die Knöpfe zum Abstimmen. Das Antwortfeld für getippte Fragen stellt die Plattform.
- **Inhalte:** fünf Inhaltspakete als Entwurf in dieser Änderung (`inhaltspakete/`), mit einer Liste zur Durchsicht. Erst die geprüften Pakete gehen in den Startbestand.
- **Dokumentation:** README (Begriffe liegen in der Datenbank und werden mit gesichert).
- **Abhängigkeiten:** keine vorgezogene Änderung am Vertrag. `docs/spielmodi.md` aus Issue #6 beschreibt die beiden Spielmodi. Parallel zu Schätzduell (#24) und „Mehrheit gewinnt“ (#29), die ebenfalls eigene Kataloge anlegen. Die Spracheingabe aus #8 kann später das Fragen am Tisch erleichtern, wird aber nicht vorausgesetzt.
