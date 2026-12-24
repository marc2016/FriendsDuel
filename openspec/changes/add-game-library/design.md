# Design

## Context

Die Spiele kannte bisher nur, wer in einem Raum sitzt: Die Lobby bekommt sie mit jedem Stand des Raums. Besucher ohne Raum sind aber schon per WebSocket verbunden. Bots setzen in Spielen aus, die sie nicht können; der Server lässt sie dann aus der Runde.

## Goals / Non-Goals

**Goals:** mit einem Klick von den Spieldetails in eine Lobby oder ins Spiel; kein Raum ohne das gewählte Spiel; dieselben Angaben zu einem Spiel wie in der Lobby.

**Non-Goals:** Bots für weitere Spiele, eigene Einstellungen vor dem Start, eine Ansicht für den Fernseher.

## Decisions

- **Eigene Nachricht statt vieler einzelner.** `openQuickGame` eröffnet den Raum, legt das Spiel in die Playlist und setzt die Bots, bevor der Raum zum ersten Mal gespeichert oder gezeigt wird. `openRoom` bleibt unverändert.
- **Mit Bots gleich in die Runde.** Eine Zahl von Bots heißt: sofort starten. Die Spieldetails haben das Spiel schon erklärt, deshalb entfallen Intro und Ankündigung. Lässt sich das Spiel nicht starten, verschwindet der Raum wieder.
- **Der Server sagt, was allein geht.** `SoloPlay` hat drei Werte: gegen Bots, allein, unmöglich. Er folgt aus dem, was die Rundentypen über Bots sagen, und aus `playableAlone()` für Spiele, die Bots auslassen. So kommt ein Spiel in der Bibliothek von selbst weiter, sobald Bots es können.
- **KI-Bots nur, wo es nötig ist.** Bots spielen mit der Stärke Mittel. Nur wo allein KI-Bots mitspielen können und eingerichtet sind, kommen diese.
- **Namen und Figur sind schon ausgefüllt**, aus dem Konto, vom Gerät oder zufällig, und lassen sich auf der Seite ändern. Das Team ist Rot, Bots füllen immer das kleinere Team auf.
- **Eigene Adressen `/spiele` und `/spiele/<id>`.** Sie wechseln ohne Neuladen. Die Adresse bleibt während des Spiels stehen, deshalb führt „Raum verlassen“ zurück zum Spiel und das nächste ist schnell ausprobiert.
- **Tests:** Annahmetests am Server über echte Verbindungen, darunter einer, der jedes allein spielbare Spiel startet; Komponententests der Seiten; ein Browser-Test für beide Wege.

## Beide Spielarten

- **Am Tisch:** Der Raum-Admin eröffnet das Spiel auf dem Handy. Die anderen scannen den QR-Code der Lobby, der Fernseher öffnet den Link und drückt „Zuschauen“.
- **Online:** Der Raum-Admin verschickt den Link, jeder spielt an seinem Gerät.

## Risks / Trade-offs

- [Ein Spiel wird abgeschaltet, während jemand seine Details ansieht] → Der Server lehnt ab, bevor ein Raum entsteht, und schickt die aktuelle Liste.
- [Allein ohne Gegner fühlt sich ein Spiel anders an] → Die Seite sagt vorher, dass Bots es noch nicht können.
