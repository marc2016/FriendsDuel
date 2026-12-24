# Design

## Entscheidungen

- **Eigene Phase `VOTE` statt eines Spiels in der Playlist.** Die Abstimmung bestimmt die Playlist, also kann sie nicht selbst ein Eintrag darin sein. Sie hat weder Punkte noch Runden, und der Abend beginnt danach unverändert mit Intro, Glücksrad oder Karte.
- **Die Spiele zur Wahl werden beim Öffnen festgehalten**, mit ihren Standardeinstellungen. Wird ein Spiel währenddessen abgeschaltet, ändert sich die laufende Abstimmung nicht.
- **Der Zufall steht beim Öffnen fest.** Gleichstand, Lostopf und die Auswahl ohne Stimmen folgen aus einem Startwert, den kein Gerät erfährt.
- **Ein Gerät schickt immer alle seine Stimmen.** Schnelles Tippen und eine neue Verbindung können so keine Stimme verdoppeln.
- **Wer weg ist, hält niemanden auf.** Es zählen nur verbundene Menschen. Stimmen von Abwesenden bleiben, die von Entfernten verfallen.
- **Das Ergebnis folgt „Automatisch weiter“.** Ist es an, beginnt der Abend nach 7 Sekunden, sonst drückt der Raum-Admin „Abend beginnen“. Fehlt ein Team, wartet der Abend immer auf ihn.
- **Ein Neustart des Servers beendet eine laufende Abstimmung in der Lobby**, weil ihre Zeit weitergelaufen ist und alle Geräte neu verbinden.

## Beide Spielarten

- **Am Tisch:** Der Fernseher zeigt alle Spiele mit ihren Stimmen, eine Lampe je Spieler und die Zeit. Die Handys sind die Stimmzettel.
- **Online:** Jeder sieht Stand und Zeit an den Spielen auf dem eigenen Bildschirm; am PC stehen die Teams mit ihren Lampen darunter.
