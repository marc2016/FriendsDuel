# Design

## Entscheidungen

1. **Die Flüge stehen fest.** Der Server zieht sie zu Beginn aus dem Startwert und schickt sie in der Sicht. Jedes Gerät rechnet aus der Uhrzeit der Runde aus, wo eine Socke ist. So fliegt sie überall gleich und glatt, egal wie langsam die Verbindung ist. Wer die Daten mitliest, kennt kommende Socken; treffen muss er sie trotzdem.
2. **Das Gerät nennt Ort und Zeitpunkt des Wurfs.** Ein Wurf auf das, was man sieht, trifft dadurch auch bei Verzögerung. Der Server glaubt dem Zeitpunkt höchstens eine Sekunde rückwirkend und nie in der Zukunft.
3. **Wer zuerst ankommt, bekommt die Socke.** Auf langsamere Geräte zu warten, würde jeden Treffer verzögern.
4. **Paare nach Aussehen, nicht nach Nummer.** Zwei gleiche Socken im selben Team sind ein Paar. Niemand muss wissen, welche beiden zusammen gezogen wurden.
5. **Dieselbe Bedienung mit und ohne Fernseher.** Das Handy weiß nicht, ob ein Fernseher zuschaut. Es bietet deshalb immer beides: Steuerknüppel mit Knopf und Antippen.
6. **Der Steuerknüppel hilft über Socken.** Dort wird das Fadenkreuz langsamer und geht 70 % des Weges der Socke mit. Nur langsamer zu werden, reicht nicht: Dann kommt der Daumen der Socke kaum hinterher. In einer Simulation mit verzögerter Hand trafen damit etwa zwei von drei Würfen statt knapp der Hälfte. Kleine Ausschläge bewegen das Fadenkreuz viel langsamer als große.
7. **Durchschnitt je Spieler,** damit ungleich große Teams gerecht bleiben. Ein Team fällt nicht unter 0.
8. **Nach der letzten Klammer wird von selbst nachgeladen.** Der Knopf ist nur für vorher.

## Risiken

- **Zielen am Handy** kann sich langsam anfühlen. Tempo und Abbremsen stehen in `HuntWatch.ts` und brauchen ein Testspiel.
- **Viele Fadenkreuze:** Ob zwölf auf dem Fernseher noch zu unterscheiden sind, zeigt erst ein Testspiel. Jedes hat Farbe und Namen.
