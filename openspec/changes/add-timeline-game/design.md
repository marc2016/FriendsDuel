# Design

## Entscheidungen

1. **Ein gemeinsamer Strahl für beide Teams.** Er wächst doppelt so schnell wie zwei getrennte, passt auf den Fernseher, und das andere Team denkt schon beim Zuschauen mit.
2. **Punkte 10 und 5 statt 2 und 1.** Das Issue nennt 2 und 1. Das Verhältnis bleibt, aber die Größe passt zu den anderen Spielen, damit eine Runde Zeitstrahl am Abend nicht weniger zählt.
3. **`SUGGEST` zeigt einen Tipp, `ANSWER` loggt ihn ein.** Beide tragen die Lücke in `choice`, der Vertrag der Rundentypen bleibt gleich. Tipps sind für alle offen: Das andere Team kommt erst dran, wenn die Lücke als falsch feststeht.
4. **Jahr, Satz und Quelle bleiben auf dem Server.** Die Sicht enthält die offene Karte ohne sie, und die Zahl der Karten statt des Stapels. Auch die Frage an denkende Bots nennt das Jahr nicht.
5. **Kein Klauen bei nur einer übrigen Lücke.** Bei der ersten Karte gibt es zwei Lücken; ist eine falsch, wäre die andere geschenkt.
6. **Gleiches Jahr, beliebige Reihenfolge.** Eine Karte passt, wenn ihr Jahr nicht kleiner als das davor und nicht größer als das danach ist.
7. **Jahre mit Abstand.** Beim Austeilen liegen die Jahre mindestens vier Jahre auseinander, solange der Katalog das hergibt, sonst weniger. Lange nicht gespielte Karten kommen zuerst. Die mittlere Karte liegt von Anfang an offen, damit es in beide Richtungen weitergeht.
8. **Katalog wie beim Schätzduell:** Inhalt als JSON in der Tabelle, beim Lesen geprüft, Karten einzeln abschaltbar, Nutzung getrennt gezählt.
9. **Pixelbilder statt Fotos.** 53 kleine Zeichnungen reichen für alle Karten, brauchen keine Lizenzangaben und passen zum Look.
10. **Bots nach Regeln** kennen die richtige Lücke so oft, wie ihre Stufe sagt. In einem Team mit anderen warten sie länger, weil bei Gleichstand der frühere Tipp zählt.

## Prüfung der Karten

Die Jahreszahlen wurden mit einem Skript gegen den deutschen Wikipedia-Artikel gehalten, der als Quelle bei der Karte steht: Das Jahr muss dort vorkommen, und die Fundstellen wurden gelesen. Karten ohne eindeutiges Jahr und Karten gegen die Inhaltsregeln aus `AGENTS.md` sind nicht dabei.

## Risiken

- **Ungefähre Jahre** wie beim Buchdruck stehen mit „um“ auf der Karte und zählen mit der angegebenen Zahl.
- **Viele Karten auf dem Fernseher:** Ab sechs Karten steht der Strahl in zwei Reihen, auf einem hochkant gehaltenen Tablet in Reihen zu je höchstens vier Karten. Bis 13 Karten bleibt alles lesbar, deshalb ist bei 12 zu ordnenden Karten Schluss.
- **Zeiten und Punkte** brauchen ein Testspiel mit echten Leuten.
