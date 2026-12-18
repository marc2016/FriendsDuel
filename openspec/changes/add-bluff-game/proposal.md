# Proposal

Issue: #21

## Why

In den bisherigen Rundentypen gewinnt, wer etwas weiß, schneller ist, besser schätzt oder so denkt wie die anderen. Es fehlt eine Runde, in der man mit Fantasie und einem Pokerface punktet: das Bluffen. Zu einer echten, wenig bekannten Quizfrage („Was ist ein ‚Pömpel‘?“) denkt sich jeder geheim eine falsche, aber glaubwürdige Antwort aus. Danach stehen alle erfundenen Antworten zusammen mit der richtigen gemischt da, und jeder stimmt ab, welche wahr ist. Punkte gibt es für die richtige Wahl und dafür, andere mit der eigenen Erfindung hereinzulegen (Issue #21).

Die Runde lebt von Fragen, deren Antwort kaum jemand kennt, die aber kurz und überraschend ist. Damit ein Bluff, der zufällig die richtige Antwort trifft, erkannt wird, braucht jede Frage gleichwertige Formen der richtigen Antwort, und damit die Runde auch mit wenigen Spielern genug Auswahl hat, plausible falsche Antworten als Köder. Diese Inhalte erzeugen wir selbst, in mehreren Paketen nach Thema, und sie werden vor dem Einsatz geprüft.

## What Changes

- **Neuer Rundentyp „Bluff-Quiz“:** Ein Playlist-Eintrag spielt mehrere Fragen nacheinander, standardmäßig 5. Jede Frage hat drei Abschnitte: Bluffen, Abstimmen, Auflösung. Jeder spielt für sich, die Punkte gehen an sein Team.
- **Bluffen:** Die Frage erscheint, und jeder Spieler beider Teams tippt gleichzeitig und geheim eine erfundene Antwort, mit Restzeit. Trifft ein Bluff die richtige Antwort oder eine ihrer gleichwertigen Formen, auch mit kleinem Tippfehler, wird er abgelehnt, der Spieler erfährt, dass er die Lösung getroffen hat, und muss eine andere Antwort schreiben; für die richtige Wahl bekommt er bei dieser Frage keine Punkte. Ein angenommener Bluff gilt.
- **Gleiche Bluffs werden zusammengelegt:** Schreiben zwei Spieler fast dasselbe, erscheint die Antwort nur einmal und zählt für beide.
- **Köder:** Haben weniger als vier Spieler einen Bluff abgegeben, füllt die Runde die Auswahl mit Ködern aus dem Katalog auf, sodass immer mindestens vier falsche Antworten zur Wahl stehen. Wer auf einen Köder hereinfällt, bringt niemandem Punkte.
- **Abstimmen:** Alle Antworten, erfundene, Köder und die richtige, stehen gemischt und ohne Urheber da. Jeder wählt genau eine; die eigene Antwort ist für ihn gesperrt.
- **Punkte:** Wer die richtige Antwort wählt, holt seinem Team die Punkte für die Wahrheit. Für jeden Spieler des anderen Teams, der auf seinen Bluff hereinfällt, holt der Urheber seinem Team Punkte. Wer den eigenen Teamkollegen hereinlegt, bekommt dafür nichts.
- **Auflösung in drei Schritten:** Erst zeigt die Runde, wer welche Antwort gewählt hat, dann, wer welche Antwort geschrieben hat und welche Köder waren, zuletzt die richtige Antwort mit Quelle und die Punkte der Frage.
- **Online und am Tisch:** Am Tisch zeigt der Hauptbildschirm die Frage, wer schon geblufft oder abgestimmt hat, in der Abstimmung die gemischten Antworten groß und am Ende die Auflösung; das Handy zeigt das Eingabefeld für den Bluff und die Antworten als Knöpfe zum Abstimmen. Online zeigt jedes Gerät Frage, Eingabe, Abstimmung und Auflösung selbst. Beide Modi sind dasselbe Spiel (`docs/spielmodi.md`).
- **Verdeckt bleibt verdeckt:** Bluffs, Köder und die richtige Antwort erreichen vor der Abstimmung kein Gerät, auch nicht die Zuschaueransicht. In der Abstimmung ist nicht zu erkennen, welche Antwort richtig ist, wer welche geschrieben hat und welche Köder sind; nur der Urheber sieht seine eigene als gesperrt. Wer was gewählt hat, bleibt bis zur Auflösung verdeckt.
- **Einstellungen je Playlist-Eintrag:** Zahl der Fragen, Paket, Zeit zum Bluffen, Zeit zum Abstimmen, Punkte für die Wahrheit und Punkte je hereingelegtem Spieler, mit spielbaren Standardwerten. Die Einstellungen weisen darauf hin, dass die Runde ab drei Spielern am meisten Spaß macht; mit zwei Spielern ist sie dank der Köder trotzdem spielbar.
- **Katalog der Bluff-Fragen:** Ein eigener Katalog mit Frage, richtiger Antwort, gleichwertigen Formen, Ködern, Quelle und Schwierigkeit, gegliedert in Pakete nach Thema. Er wählt nie gestellte Fragen zuerst und merkt sich, welche gestellt wurden, wie der Fragenkatalog des Umfragebretts.
- **Inhaltspakete:** Vier selbst erzeugte Pakete mit zusammen 459 Fragen lagen dieser Änderung als Entwurf bei; nach der Durchsicht (Fakten und Inhaltsregel aus `AGENTS.md`) bleiben 432: „Wörter & Sprache“ (126), „Tiere, Pflanzen & Körper“ (113), „Geschichte & Kurioses“ (102) und „Alltag, Marken & Kultur“ (118). Sie werden auf Fakten, gleichwertige Formen, Köder, Dubletten und Schwierigkeit geprüft, bevor sie in den Startbestand kommen. Das Ziel des Issues von mehreren hundert Fragen je Paket erreicht dieser erste Bestand nicht; weitere Fragen kommen als eigene Ergänzung der Pakete.

Nicht Teil dieser Änderung:

- Ein eigenständiges Spiel außerhalb eines FriendsDuel-Abends. Das Bluff-Quiz ist ein Rundentyp der Playlist.
- Eine Antwort je Team oder eine Absprache im Team. Jeder blufft und stimmt für sich ab.
- Fragen, die Spieler selbst einreichen, und eine Pflege-Seite für Bluff-Fragen in der App. Wie beim Fragenkatalog werden Fragen bis dahin direkt in der Datenbank geändert.
- Ein nachträgliches Zusammenlegen oder Trennen von Antworten durch den Raum-Admin.
- Eine Sperre für Runden mit weniger als drei Spielern.
- Inhalte in anderen Sprachen als Deutsch.

## Capabilities

### New Capabilities

- `bluff-round`: Der Rundentyp „Bluff-Quiz“. Er umfasst Einstellungen, Ablauf einer Frage mit Bluffen, Abstimmen und Auflösung, das Erkennen von Bluffs, die die richtige Antwort treffen, das Zusammenlegen gleicher Bluffs, das Auffüllen mit Ködern, die Wertung, Punkte der Runde, Sichten auf Hauptbildschirm und Handy in beiden Spielmodi, das Verbergen von Bluffs, Urhebern, Stimmen und Lösung sowie das Verhalten bei Anhalten, Entfernen und Neustart.
- `bluff-catalog`: Der Katalog der Bluff-Fragen mit Paketen, Startbestand aus den geprüften Inhaltspaketen, Gültigkeit einer Bluff-Frage, Ein- und Ausschalten, Auswahl in der Reihenfolge „nie gestellt zuerst“ und Vermerk gestellter Fragen.

### Modified Capabilities

Keine. Die Plattform-Regeln aus `match-flow` gelten unverändert, und Fragenkatalog und Umfragebrett bleiben, wie sie sind.

## Impact

- **Server:** ein neuer Rundentyp mit Einstellungen, Zustand, Sichten und Effekten nach dem Vertrag aus `docs/rundentypen.md`, ein eigener toleranter Abgleich von Antworten und ein neuer Katalog mit eigenen Tabellen und Startbestand.
- **Oberfläche:** Bausteine des Rundentyps für Handy, Fernseher und Einstellungen, darunter die Abstimmung mit Knöpfen und die dreistufige Auflösung. Das Eingabefeld für den Bluff stellt die Plattform.
- **Inhalte:** vier Inhaltspakete als Entwurf in dieser Änderung (`inhaltspakete/`), mit einer Liste zur Durchsicht. Erst die geprüften Pakete gehen in den Startbestand.
- **Dokumentation:** README (Bluff-Fragen liegen in der Datenbank und werden mit gesichert).
- **Abhängigkeiten:** keine vorgezogene Änderung am Vertrag. `docs/spielmodi.md` aus Issue #6 beschreibt die beiden Spielmodi. Parallel zu Schätzduell (#24) und „Mehrheit gewinnt“ (#29), die ebenfalls eigene Kataloge anlegen und die Auswahl „nie gestellt zuerst“ teilen.
