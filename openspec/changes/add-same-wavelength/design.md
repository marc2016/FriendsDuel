# Design

## Entscheidungen

1. **Skala von 0 bis 100, Ziel zwischen 5 und 95.** Ganz am Rand wäre die halbe Zone abgeschnitten.
2. **Zonen von 4, 8 und 12** Schritten um das Ziel für 4, 3 und 2 Punkte. Zusammen ist das ein Viertel der Skala.
3. **Jeder hat einen eigenen Zeiger, gewertet wird die Mitte.** So reden alle mit, und keiner kann den gemeinsamen Zeiger wegziehen.
4. **Das Ziel verlässt den Server erst bei der Auflösung,** außer an das Gerät des Hinweisgebers. Tipps der Gegner sieht bis dahin nur ihr Team; alle anderen sehen, wer getippt hat.
5. **Bewegte Zeiger sind leichte Schritte** und gehen als kleiner Effekt an alle, höchstens alle 150 ms je Gerät. Der eigene Zeiger folgt dem Finger sofort.
6. **Letzter Aufruf von 10 Sekunden.** Stehen alle Zeiger, bekommen die Gegner noch Zeit für ihren Tipp; vorher raten sie auf einen Zeiger, der sich bewegt.
7. **Mit weniger als zwei Spielern in einem Team spielen alle gemeinsam.** Einer allein kann sich keinen Hinweis geben. Beide Teams bekommen dann dieselben Punkte, der Seitentipp entfällt.
8. **Zahlen, Zahlwörter, „Prozent“ und die Wörter an den Enden sind verboten,** auch als Teil eines längeren Worts. Sonst wäre „siebzig“ der beste Hinweis.
9. **Alle Bots geben Hinweise.** Ohne Sprachmodell nehmen sie den Beispielhinweis der Skala, der dem Ziel am nächsten liegt. So geht das Spiel auch allein mit Bots.
10. **Wer am seltensten dran war, gibt den nächsten Hinweis.** Das bleibt auch fair, wenn jemand dazukommt oder geht.

## Risiken

- **Zeiten und Zonen** brauchen ein Testspiel. Sie stehen in `SameWavelengthSettings` und `Dial`.
- **Beispielhinweise sind Geschmack.** Sie liegen nur ungefähr an ihrer Stelle, deshalb liegen auch schwere Bots nicht immer richtig.
