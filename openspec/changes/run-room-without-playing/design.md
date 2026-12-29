# Design

## Decisions

- **Eigene Liste statt Spieler ohne Team.** Ein `Director` steht im Raum neben den Spielern. So bleiben alle Regeln, die über Spieler und Teams gehen, unverändert richtig, auch bei genau zwei Spielern.
- **Name „Regie“.** Ein solcher Raum-Admin braucht keinen Spitznamen; der Server vergibt „Regie“, „Regie 2“ und so weiter.
- **Dieselbe Sicht wie der Fernseher.** Der Server schickt ihm die Runde wie einem Zuschauer, dazu nur, was der Raum-Admin darf. Die Handys wissen dadurch auch, dass ein Fernseher zuschaut.
- **Die Rolle fällt zuerst an Spieler.** Ist das Gerät zu lange weg, wird der Spieler Raum-Admin, der am längsten im Raum ist, wie bisher.
- **Überraschungen:** In der Lobby plant er den Abend und sieht die Spiele in den Einstellungen, der Bildschirm für alle zeigt sie nicht. Läuft der Abend, erfährt auch er sie nicht.
- **Umschalten nur in der Lobby,** damit sich Teams nicht mitten in einer Runde ändern.
- **Fernseher erkennt der Browser** am User-Agent. Erkennt er ihn nicht, genügt ein Klick auf den Schalter.

## Beide Spielarten

- **Am Tisch:** Der Fernseher eröffnet und führt den Raum, die Handys spielen.
- **Online:** Auch am PC kann jemand den Abend führen, ohne mitzuspielen.
