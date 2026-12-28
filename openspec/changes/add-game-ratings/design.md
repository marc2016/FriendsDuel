# Design

## Context

Nach einem Spiel folgt die Rundenpause oder, nach dem letzten, das Ergebnis. In der Rundenpause beginnt sofort das Glücksrad, wenn es eingestellt ist, und die nächste Runde startet, sobald alle „Annehmen“ drücken.

## Decisions

- **Eigener Zustand statt Pause:** `Room.rating` (`GameRating`) neben dem Abend, nicht als Ursache einer Pause. Pausen gibt es nur im laufenden Abend, bewertet wird aber auch nach dem letzten Spiel.
- **Das Pop-up sperrt die Seite nicht:** Es liegt unten über der Seite, Punktestand und Siegerehrung bleiben sichtbar.
- **Was wartet:** Glücksrad, Aufdecken und die nächste Runde warten, bis alle geantwortet haben oder die Zeit um ist. Solange bleibt auch das nächste Spiel eines Glücksrads verborgen. „Nächste Runde starten“ des Raum-Admins beendet die Bewertung sofort.
- **Wer gefragt wird:** verbundene Menschen, die im Spiel dabei waren. Bots, der Fernseher und später Dazugekommene nicht. Übersprungene Spiele werden nicht bewertet, denn niemand hat sie zu Ende gespielt.
- **Eine Antwort je Spieler und Spiel**, sofort beim Antippen gespeichert, damit ein Neustart des Servers nichts verliert.
- **Anonym:** `game_ratings` enthält nur Spiel, Sterne und Zeitpunkt.
- **Pause:** Während einer Pause ist das Pop-up weg und die Bewertung endet nicht; danach endet sie zur alten Zeit oder sofort, wenn diese vorbei ist.

## Risks / Trade-offs

- Mit der Bewertung dauert die Rundenpause bis zu 30 Sekunden länger → sie ist in neuen Räumen aus, und der Raum-Admin kann weitermachen.
- Wer versehentlich falsch tippt, kann nicht korrigieren → dafür verschwindet das Pop-up sofort.
