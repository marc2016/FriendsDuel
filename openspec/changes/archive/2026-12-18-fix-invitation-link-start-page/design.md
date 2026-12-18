# Design

## Context

Siehe proposal.md – Why und die Spec `rooms` („Raum-Code und Einladungslink“) für das verlangte Verhalten. Ausgangslage im Code:

- `web/src/connection/useRoomConnection.ts` schickt beim Öffnen der Verbindung zuerst `resumeAccount` (falls gespeichert), dann `returnToSeat` (falls ein Sitzungsschlüssel gespeichert ist) und dann `findRoom` mit dem Code aus `invitedRoomCode()` (`web/src/lib/invitation.ts`, Adresse `/r/<code>`). Erst die Antwort `roomFound` setzt `foundRoom`. Ein `rejected` auf die Suche setzt nur `problem`.
- `web/src/App.tsx`, `PlayerAndSpectatorScreens`, wählt die Seite so: `room` → Seiten des Raums, `watchedCode` → `SpectatorWaitingPage`, `foundRoomCode` → `JoinPage`, sonst `HomePage`.

**Ursache:** Der Code des Einladungslinks ist schon beim ersten Rendern aus der Adresse bekannt, aber `App.tsx` fragt nur `foundRoomCode` ab. Bis `roomFound` ankommt (Aufbau der WebSocket-Verbindung plus ein Weg zum Server und zurück), fällt die Auswahl auf `HomePage`. Die Startseite hat ein eigenes Feld „Spitzname“ in ihrem `SeatForm`. Was dort getippt wird, liegt im Zustand der `HomePage` und verschwindet, wenn `JoinPage` sie ersetzt; deren `SeatForm` beginnt leer, und das Beitreten scheitert an der Länge des Spitznamens.

Für den Zuschauer-Link gibt es dieses Problem nicht: `watchedCode` kommt sofort aus der Adresse, und `SpectatorWaitingPage` zeigt „Verbinde mit Raum <Code> …“, bis der Server antwortet.

## Goals / Non-Goals

**Goals:**

- Vom ersten Rendern an zeigt ein Einladungslink entweder den Wartezustand, die Beitrittsseite, die Seiten des eigenen Raums oder – nach einer Ablehnung – die Startseite mit Meldung, nie die Startseite vorab.
- Die Lösung bleibt in der Oberfläche; Protokoll und Server bleiben unverändert.

**Non-Goals:**

- Kein Zeitlimit und keine eigene Meldung bei fehlender Verbindung im Wartezustand.
- Kein Umbau der Seitenauswahl oder des Zuschauer-Links.
- Keine Übernahme eines auf der Startseite getippten Spitznamens in die Beitrittsseite; mit dem Wartezustand gibt es nichts mehr zu übernehmen.

## Decisions

### 1. Wartezustand aus der Adresse statt aus der Antwort

`useRoomConnection` führt einen Zustand `invitationPending`, der beim ersten Rendern `true` ist, wenn `invitedRoomCode()` einen Code liefert und die Adresse weder Profil noch Bestenliste ist. Er wird `false`, sobald die Suche des Einladungslinks beantwortet ist:

| Nachricht | Wirkung |
|---|---|
| `roomFound` | `foundRoom` setzen, `invitationPending` = `false` |
| `roomView` (z. B. Rückkehr auf den Platz) | Raum zeigen, `invitationPending` = `false` |
| `rejected`, das die Suche des Einladungslinks beantwortet | Meldung wie bisher als `problem`, `invitationPending` = `false`, Adresse auf `/` setzen |

Welche Ablehnung die Suche beantwortet, folgt aus der Reihenfolge der Antworten, wie schon bei `returnUnanswered`: Eine lokale Marke `invitationUnanswered` wird beim Senden von `findRoom` aus `open` gesetzt; das erste `rejected`, das nicht die Rückkehr auf den Platz beantwortet, gehört zur Suche. `App.tsx` zeigt bei `invitationPending` (nach `room` und `watchedCode`, vor `foundRoomCode`) den Wartezustand.

Alternative verworfen: die Beitrittsseite sofort mit dem Code aus der Adresse zeigen. Dann stünde bei einem unbekannten Code kurz eine Beitrittsseite zu einem Raum, den es nicht gibt, und das Aussehen des Raums (`foundRoomLook`) wäre noch unbekannt, die Seite wechselte also sichtbar das Aussehen.

### 2. Wartezustand wiederverwenden

Der Wartezustand ist `SpectatorWaitingPage` mit dem Code des Links („Verbinde mit Raum K7PQM …“). Die Komponente zeigt nur Logo und Text und passt deshalb ohne Änderung. Eine eigene Komponente brächte nichts.

### 3. Abgelehnter Einladungslink verlässt die Einladungsadresse

Nach der Ablehnung ersetzt `history.replaceState` die Adresse durch `/` (eine Funktion `leaveInvitationAddress` neben `leaveSpectatorAddress` in `invitation.ts`). Sonst würde jede neue Verbindung nach einem Abriss wieder `findRoom` mit dem unbekannten Code schicken, die Meldung erneut setzen und – falls man `invitationPending` neu setzen wollte – die Startseite samt Eingaben verdrängen. `invitationPending` wird nach dem ersten Mal nie wieder `true`; eine Wiederverbindung auf der Beitrittsseite schickt `findRoom` wie bisher, lässt `foundRoom` und damit die Eingaben der `JoinPage` stehen.

### 4. Tests

- Komponententests in `web/src/App.test.tsx` mit dem vorhandenen `FakeWebSocket`: Wartezustand vor dem Öffnen und vor `roomFound` (kein Feld „Spitzname“, keine Schaltfläche „Raum eröffnen“), Beitrittsseite nach `roomFound`, Startseite mit Meldung und Adresse `/` nach `rejected`, keine Rückkehr in den Wartezustand nach Wiederverbindung, Rückkehr auf den Platz mit `roomView` ohne Startseite.
- Browser-Test in `web/e2e/join-room.spec.ts`: Ein `MutationObserver`, vor dem Laden der Seite eingesetzt (`addInitScript`), meldet, ob „Raum eröffnen“ je im Dokument stand, während der Einladungslink geöffnet wird; der Spitzname wird sofort getippt, sobald ein Feld da ist, und der Beitritt gelingt.

## Risks / Trade-offs

- **Dauerhafter Wartezustand ohne Server:** Ist der Server nicht erreichbar, bleibt der Wartezustand stehen, während das Gerät sich jede Sekunde neu verbindet. Das ist dasselbe Verhalten wie beim Zuschauer-Link und ehrlicher als eine Startseite, die so tut, als gäbe es keinen Link. Eine Meldung nach einer Wartezeit wäre eine spätere Verbesserung.
- **Zuordnung der Ablehnung über die Reihenfolge:** Der Server beantwortet Nachrichten einer Verbindung der Reihe nach; darauf beruht schon `returnUnanswered`. Schickt der Besucher im Wartezustand nichts (es gibt keine Bedienelemente), kann keine andere Ablehnung dazwischenkommen.
- **Spielmodi:** Online und am Tisch öffnen Mitspieler den Einladungslink auf dem Handy, beide Modi sind gleich betroffen und gleich behoben. Der Hauptbildschirm am Tisch nutzt den Zuschauer-Link.
