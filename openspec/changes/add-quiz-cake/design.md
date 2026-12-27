# Design

## Entscheidungen

1. **Eigener Name.** „Trivial Pursuit“ ist eine Marke, deshalb heißt das Spiel „Quiztorte“. Die Torte mit einem Stück je Thema bleibt als Bild.
2. **Kein Spielbrett.** Würfeln und Ziehen dauert am Abend zu lange. Die Themenwahl des Teams am Zug ersetzt das Feld, auf dem man landet.
3. **Alle antworten auf jede Frage.** Niemand schaut nur zu, und das andere Team hat mit den halben Punkten und dem Stück einen Grund mitzudenken.
4. **Vier Antworten statt freier Eingabe.** Eigennamen wie die aus Star Trek schreibt man am Handy ungern, und Tippfehler müssten sonst bewertet werden.
5. **Vorhandene Aktionen reichen.** `SUGGEST` ändert einen Themenwunsch. `ANSWER` beendet die eigene Wahl, wählt das Thema und beantwortet die Frage. Alle tragen die Nummer in `choice`, der Vertrag der Rundentypen bleibt gleich.
6. **Phasen als eigene Typen:** Abstimmen, Themenwahl, Antworten, Auflösung, Ende. Zeitlimit und Ergebnis hängen an der Phase, zu der sie gehören.
7. **Das Los kommt aus dem Startwert der Runde.** Gleichstand der Themen, die Reihenfolge der Antworten und die Ersatzwahl nach Ablauf der Zeit sind damit nachvollziehbar und in Tests vorhersagbar.
8. **Fragen werden erst beim Stellen gezogen,** weil das Thema vorher nicht feststeht. Die in dieser Runde gestellten sind ausgenommen, lange nicht gestellte kommen zuerst.
9. **Listen statt Zuordnungen mit Anzeigenamen als Schlüssel.** Der Zustand wird als JSON gespeichert, und ein Record als Schlüssel überlebt das nicht. Wünsche und Antworten liegen deshalb als Listen im Zustand.
10. **Geheimes bleibt auf dem Server.** Die Sicht enthält die richtige Antwort und die Wahl des anderen Teams erst bei der Auflösung; das eigene Team sieht seine Antworten sofort und kann sich absprechen. Denkende Bots bekommen nur Frage und Antworten.
11. **Katalog wie bei den anderen Spielen:** Inhalt als JSON in der Tabelle, beim Lesen geprüft, Fragen einzeln abschaltbar, Nutzung getrennt gezählt, bearbeitbar unter „Inhalte“.
12. **Torte als SVG.** Im Look Pixel aus Kästchen auf einem Raster, im Look Trickfilm mit glatten Bögen. Beide zeigen denselben Zustand.
13. **Tests auf drei Ebenen:** Regeln und Bots gegen einen geplanten Katalog, Katalog und Neustart gegen eine echte Datenbank, die Sichten einzeln und eine ganze Frage im Browser mit Fernseher, Handy und Rechner.

## Herkunft der Fragen

Die 1.092 Fragen sind aus Allgemeinwissen geschrieben und auf Form, Doppelungen und die Inhaltsregeln aus `AGENTS.md` geprüft. Sie wurden nicht einzeln mit einer Quelle verglichen, und eine Frage nennt auch keine.

## Risiken

- **Falsche Fragen.** Spieler melden sie im Spiel, der Super-Admin korrigiert oder schaltet sie unter „Inhalte“ ab.
- **Lange Fragen und Antworten auf dem Fernseher.** Die Frage steht über die ganze Breite, lange Antworten bekommen kleinere Schrift, und bei der Auflösung weicht die Themenliste.
- **Ein Thema wird während der Runde abgeschaltet.** Dann endet die Runde mit dem Punktestand bis dahin.
- **Zeiten, Punkte und Schwierigkeit** brauchen ein Testspiel mit echten Leuten.
