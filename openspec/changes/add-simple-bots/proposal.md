# Proposal

Issue: #89

## Why

Jedes Spiel braucht heute echte Mitspieler. Wer zu zweit ist, ein ungleiches Team hat oder ein Spiel erst einmal allein ausprobieren will, kann nicht richtig spielen. Bots füllen diese Lücke: Der Raum-Admin holt sie in der Lobby dazu, und sie spielen wie ein normaler Spieler mit. Das ist die erste Stufe, Bots nach Regeln ohne Sprachmodell; Bots mit einem Sprachmodell (#90) bauen darauf auf.

## What Changes

- **Bots dazuholen:** Der Raum-Admin holt in der Lobby im Abschnitt „Spieler“ Bots mit Stärke (Leicht, Mittel, Schwer) und Team (Rot, Blau oder Auto, das kleinere Team) dazu und entfernt sie wie jeden Spieler. Eine eigene Grenze für Bots gibt es nicht (Entscheidung von Marc): Bots belegen Spielerplätze, mehr begrenzt sie nicht.
- **Eigene Figur:** Bots sind Pixel-Roboter mit Antenne und Visier in ihrer Teamfarbe, heißen Byte, Pixel, Chip, Turbo und so weiter und tragen auf der Bühne ein grünes Schild „Bot“. Niemand sonst kann die Roboter-Figur wählen.
- **Der Server spielt sie:** Jeder Rundentyp kann sagen, ob er Bots kann, und nennt den nächsten Zug eines Bots mit Zeitpunkt. Die Plattform führt ihn zu diesem Zeitpunkt aus wie die Aktion eines Spielers.
- **Stärke ist Trefferquote und Tempo:** Ein Bot kennt die Lösung; je nach Stufe liegt er öfter richtig, schätzt näher und buzzert schneller.
- **Erste Stufe:** Umfragebrett, Filmplakate, Schätzduell und Mehrheit gewinnt. In allen anderen Spielen setzen Bots aus, das Menü und die Playlist der Lobby sagen das.
- **Zählt nicht in Profilen:** Bots bekommen Punkte im Raum, aber keinen Platz in Bestenlisten, Profilen oder Statistiken.

Nicht Teil dieser Änderung: Bots mit einem Sprachmodell (#90), Bots während des Abends dazuholen.
