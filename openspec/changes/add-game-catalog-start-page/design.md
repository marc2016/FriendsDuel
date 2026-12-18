# Design

## Context

Siehe proposal.md – Why und die Specs `game-catalog` und `rooms` für das verlangte Verhalten. Ausgangslage im Code:

- Die Startseite ist `web/src/pages/HomePage.tsx`: eine Spalte mit dem Formular „Mit Code beitreten“, `SeatForm` („Raum eröffnen“ mit Spitzname, `FigureField` und Team) und Konto (`AccountForm` oder „Angemeldet als …“). `App.tsx` schickt beim Eröffnen `openRoom` über den WebSocket.
- Alles zwischen Browser und Server läuft über einen WebSocket mit `ClientMessage` und `ServerMessage` (`de.friendsduel.protocol`), verteilt in `RoomSocketHandler`. Auch ein Besucher ohne Raum ist verbunden (Raum suchen, Konto). Es gibt keine REST-Schnittstelle außer den Plakatbildern.
- Die Rundentypen kennt nur die Lobby: `RoomView.roundTypes` ist eine Liste von `RoundTypeView(id, name, defaultSettings, settingsChoices, offered)`, gebaut in `RoomProjection` aus `RoundTypes.available()`. `RoundTypes.requireOffered` lehnt ein nicht angebotenes Spiel mit „Dieser Rundentyp wird gerade nicht angeboten.“ ab. Ob ein Spiel angeboten wird, hängt von den Einstellungen des Hauptadmins ab (TMDB-Schlüssel, Testrunde).
- `OpenRoom(nickname, team, avatar)` eröffnet einen Raum über `RoomRegistry.open`, setzt den Eröffnenden auf seinen Platz und speichert bei einem angemeldeten Spieler die Figur im Konto (`saveFigureOfSeat`). Ein neuer Raum hat eine leere Playlist; `Room.withPlaylistEntryAddedBy` fügt Einträge mit geprüften Einstellungen hinzu.
- Spieler sind im Raum über ihren `Nickname` erkannt: in `Room`, in `Seat(roomCode, nickname)` der Verbindung und in den gespeicherten `SeatKey`s (`seat_keys`), mit denen ein Browser auf seinen Platz zurückkehrt. `Player.withAvatar` und `Room.withSeatTakenOverBy` ändern schon heute die Figur eines Platzes. Das Team wechselt ein Spieler mit `ChangeTeam`.
- Die Oberfläche merkt sich die Figur auf dem Gerät (`rememberedAvatar.ts`, `localStorage`) und erzeugt Zufallsfiguren (`randomAvatar`). Den Spitznamen und das Team merkt sie sich bisher nicht.
- Die Lobby (`LobbyPage.tsx`) zeigt Raum-Code und Einladungslink (`invitationLink`, `/r/<code>`) in einem `LitPanel`, aber ohne Kopieren oder Teilen.
- Parallel spezifiziert: #10 (Cover und Beschreibung je Spiel: `description()` im Vertrag der Rundentypen, Cover in `web/src/rounds/<typ>/`), #9 (Playlist-Editor mit Spielebibliothek aus denselben Karten), #32 (große Figur, Einstellungen im Dialog, auch auf der Beitrittsseite), #33 (Musik auf Startseite und Lobby), #40 (abgeschaltete Spiele in der Playlist-Auswahl mit Grund).

## Goals / Non-Goals

**Goals:**

- Ein Klick von der Startseite in eine spielbereite Lobby, mit genau einer Nachricht an den Server, damit nie ein Raum ohne das gewählte Spiel entsteht.
- Der Katalog zeigt dieselben Spiele, die die Playlist-Auswahl der Lobby anbietet, aus derselben Quelle auf dem Server.
- Die Karte eines Spiels ist ein Baustein, den auch die Spielebibliothek aus #9 nutzen kann.
- Spitzname und Figur lassen sich in der Lobby ändern, ohne dass ein Spieler seinen Platz, seine Rolle oder die Rückkehr nach einem Verbindungsabbruch verliert.

**Non-Goals:**

- Keine Katalogeinträge aus mehreren Runden und keine gespeicherten Playlists (#9).
- Kein Live-Abgleich einer schon geöffneten Startseite, wenn der Hauptadmin ein Spiel ein- oder ausschaltet. Die Startseite fragt den Katalog bei jedem Anzeigen neu ab, und ein Klick auf ein inzwischen abgeschaltetes Spiel wird mit Meldung abgelehnt.
- Keine Speicherung des Teams im Konto.
- Kein Umbenennen während eines Abends.

## Decisions

### 1. Katalog über den WebSocket: `ShowGameCatalog` → `GameCatalog`

| Nachricht | Richtung | Inhalt |
|---|---|---|
| `ShowGameCatalog` | Browser → Server | keiner; erlaubt nur ohne Platz und ohne Zuschaueransicht |
| `GameCatalog` | Server → Browser | `games`: Liste von `RoundTypeView` der angebotenen Spiele in der Reihenfolge von `RoundTypes.available()` |

`RoomProjection` bekommt eine kleine Funktion `roundTypeView(roundType)`, die Lobby und Katalog gemeinsam nutzen, damit beide dieselben Felder tragen. Die Beschreibung aus #10 kommt dort als Feld von `RoundTypeView` dazu, sobald #10 umgesetzt ist; der Katalog braucht dafür keine eigene Änderung. Nicht angebotene Spiele lässt der Katalog weg (anders als die Lobby, die nach #40 abgeschaltete Spiele mit Grund zeigen soll): Wer auf der Startseite steht, kann am Admin-Bereich nichts ändern, und eine ausgegraute Karte im Schaufenster wäre nur Rauschen.

Die Startseite schickt `ShowGameCatalog`, sobald die Verbindung steht, und nach jeder Rückkehr auf die Startseite (Raum verlassen, Raum geschlossen, Wiederverbinden). Bis die Antwort da ist, zeigt der Katalog Platzhalterkarten in Kartengröße, damit die Seite nicht springt.

Alternative verworfen: eine REST-Schnittstelle `GET /games`. Das wäre der einzige JSON-Endpunkt neben dem WebSocket, mit eigener Fehlerbehandlung und eigenem Testaufbau; die Startseite ist ohnehin verbunden.

### 2. Schnellstart als `OpenRoom` mit erstem Spiel

`OpenRoom` bekommt ein optionales Feld `game` (Kennung eines Rundentyps, `null` wie bisher für einen leeren Raum). Im `RoomSocketHandler`:

1. `requireInNoRoom`, Spitzname prüfen wie bisher.
2. Ist `game` gesetzt: `roundTypes.requireOffered(game)` **vor** dem Eröffnen. Ein unbekanntes oder nicht angebotenes Spiel lehnt der Server mit „Dieses Spiel ist gerade nicht verfügbar.“ ab, und es entsteht kein Raum. Danach schickt er dem Browser einen frischen `GameCatalog`, damit die Karte verschwindet.
3. `RoomRegistry.open(…)` eröffnet den Raum und legt im selben Schritt den Eintrag mit `defaultSettingsOf(game)` und Multiplikator 1 an (neue Überladung `open(nickname, team, avatar, account, firstGame)`, die `Room.openedBy(…).withPlaylistEntryAddedBy(admin, game, settings)` vor dem ersten Speichern anwendet). So sieht schon der erste `RoomView` die Playlist mit dem Spiel, und es gibt keinen gespeicherten Zwischenstand ohne Spiel.
4. Platz nehmen und Figur im Konto speichern wie bisher.

Die Lobby öffnet sich danach wie nach jedem Eröffnen; es gibt keinen gesonderten Zustand „Schnellstart“ im Raum. Spielmodus-Einstellungen aus #9 (Reihenfolge, Aufdecken) bekommen bei einem Schnellstart ihre Standardwerte, sobald #9 sie einführt.

Alternative verworfen: im Browser `openRoom` und danach `addPlaylistEntry` schicken. Zwei Nachrichten bedeuten einen kurzen Raum ohne Spiel, einen Fehlerfall „Raum da, Spiel abgelehnt“ und ein Flackern der leeren Playlist.

### 3. Platz beim Schnellstart wird im Browser zusammengestellt

Der Server bekommt wie bei „Raum eröffnen“ Spitzname, Team und Figur; die Wahl trifft die Oberfläche in einer reinen Funktion `quickSeat(account, device)`:

| | angemeldet | Gast |
|---|---|---|
| Spitzname | gespeicherter Spitzname des Kontos | `randomNickname()` |
| Figur | gespeicherte Figur des Kontos, sonst die auf dem Gerät gemerkte, sonst Zufallsfigur | auf dem Gerät gemerkte Figur, sonst Zufallsfigur |
| Team | auf dem Gerät zuletzt gewähltes Team, sonst zufällig | zufällig |

- `randomNickname()` setzt ein Adjektiv und ein Tier zusammen („Flinker Fuchs“, „Kluge Eule“), aus festen deutschen Listen mit grammatisch passender Endung, und liefert nur Namen mit 2 bis 20 Zeichen. Ein Test prüft alle Kombinationen gegen die Regeln für Spitznamen. Da der Raum neu ist, kann der Name nicht vergeben sein.
- `rememberedTeam.ts` merkt sich das Team neben der Figur im `localStorage` (`friendsduel.team`), geschrieben bei jedem Eröffnen, Beitreten und Teamwechsel, gelesen nur beim Schnellstart eines angemeldeten Spielers. Ohne Speicher gilt „zufällig“. Der Spitzname eines Gastes wird nicht gemerkt; so verlangt es die Entscheidung im Issue.
- Die gemerkte Figur gilt auch für Gäste, weil `player-avatars` („Figur wird auf dem Gerät gemerkt“) das für jedes Eröffnen auf dem Gerät verlangt. Erst ohne gemerkte Figur gibt es eine Zufallsfigur, wie im Issue für Gäste vorgesehen.
- Ist ein angemeldeter Spieler nach einer Kontolöschung oder einem Fehler nicht mehr angemeldet, gilt die Spalte „Gast“.

Alternative verworfen: den Platz auf dem Server auswürfeln. Der Server kennt weder die gemerkte Figur noch das gemerkte Team des Geräts, und der Weg über „Raum eröffnen“ bliebe nicht derselbe.

### 4. Spitzname und Figur in der Lobby: `ChangeSeat`

Neue Nachricht `ChangeSeat(nickname, avatar)` mit beiden Werten, immer vollständig (der unveränderte Wert wird mitgeschickt):

1. Nur in der Phase Lobby; sonst „Spitzname und Figur lassen sich nur in der Lobby ändern.“, im Stil der Meldung zu den Spielerplätzen.
2. Spitzname nach den Regeln für Spitznamen prüfen; ist er im Raum bei einem anderen Spieler vergeben (ohne Groß- und Kleinschreibung), „Dieser Name ist schon vergeben.“ wie beim Beitritt. Der eigene Name in anderer Schreibweise ist erlaubt.
3. `Room.withSeatChangedBy(requester, nickname, avatar)`: ersetzt den `Player` mit neuem Spitznamen und neuer Figur und behält Team, Rolle, Verbindung, Platz in der Reihenfolge des Teams und Kontozuordnung. Alle Stellen im `Room`, die einen Spieler über den Namen nennen (Raum-Admin, ausstehende Übergabe der Rolle, Reihenfolge im Team), folgen dem neuen Namen.
4. `Participants` setzt den `Seat` der Verbindung und den `SeatKey` des Platzes auf den neuen Namen (Upsert über `session_key`), damit die Rückkehr nach einem Abbruch und nach einem Neustart den Platz findet.
5. Bei einem angemeldeten Spieler wird die neue Figur wie beim Beitreten zur gespeicherten Figur des Kontos (`saveFigureOfSeat`); der gespeicherte Spitzname des Kontos bleibt.
6. Alle Teilnehmer bekommen den neuen `RoomView`.

In der Oberfläche zeigt die Lobby beim eigenen Platz „Bearbeiten“. Das öffnet einen Dialog mit Spitzname und Figur; die Figur bearbeitet der Spieler dort mit demselben `FigureField` und demselben Baukasten-Dialog wie auf der Startseite (nach #32: die große Figur, ein Tipp öffnet die Einstellungen). „Speichern“ schickt `ChangeSeat`, merkt die Figur auf dem Gerät und schließt den Dialog erst nach dem neuen `RoomView`; eine Ablehnung bleibt im Dialog stehen.

### 5. Einladung in der Lobby: Kopieren und Teilen

Ein Baustein `InvitationPanel` ersetzt die heutige Anzeige in `LobbyPage` und zeigt Code, Link, „Link kopieren“ und „Teilen“:

- „Link kopieren“ nutzt `navigator.clipboard.writeText`. Danach zeigt der Knopf für 2 Sekunden „Kopiert“ und eine `role="status"`-Meldung „Link kopiert“. Fehlt die Zwischenablage oder schlägt sie fehl, wird der Link markiert und die Meldung lautet „Bitte kopiere den Link von Hand.“.
- „Teilen“ erscheint nur, wenn `navigator.share` vorhanden ist (Handys), und teilt Titel „FriendsDuel“, Text „Spiel mit mir FriendsDuel! Raum-Code <code>“ und den Link. Ein Abbruch des Teilen-Dialogs zeigt keine Meldung.
- Steht in der Playlist genau ein Eintrag, nennt der Text das Spiel („… Filmplakate! …“), damit die Einladung zum Schnellstart passt.

Der Baustein gilt für alle Spieler in der Lobby, nicht nur für den Raum-Admin, weil jeder weitere Freunde einladen darf (die Spec verlangt Code und Link schon heute für alle Teilnehmer).

### 6. Startseite: Aufbau und Karten

| Baustein | Inhalt |
|---|---|
| `HomePage` | Kopf mit Logo und Slogan über die ganze Breite. Darunter ab `lg` (1024 px) zwei Spalten: links `GameCatalog` (etwa zwei Drittel), rechts die bisherigen Bausteine Raum-Code, `SeatForm` „Raum eröffnen“ und Konto. Unter `lg` eine Spalte: Raum-Code, `GameCatalog`, „Raum eröffnen“, Konto, Admin-Link. |
| `GameCatalog` | Abschnitt mit Überschrift „Schnell ein Spiel starten“ und einem Raster aus `GameCard`s (1 Spalte unter 640 px, 2 ab 640 px, 3 ab 1280 px in der linken Spalte). Platzhalter während des Ladens; ohne angebotenes Spiel der Hinweis „Gerade ist kein Spiel verfügbar. Du kannst trotzdem einen Raum eröffnen.“ |
| `GameCard` | Ein Knopf über die ganze Karte: Cover im Format 3:4 aus #10, darunter Name und Beschreibung. Zugänglicher Name „<Name> sofort spielen“, Beschreibung als `aria-describedby`. Hover und Fokus heben die Karte an, wie die Lit-Panels der Looks. Während der Schnellstart läuft, sind alle Karten gesperrt und die geklickte zeigt „Raum wird eröffnet …“. Der Baustein nimmt Cover, Name, Beschreibung und `onSelect`, damit #9 ihn für die Bibliothek nutzen kann. |

Die Startseite bleibt im Look nach „Look ohne Raum“. Schaufenster heißt: Cover groß, Bühne aus `Stage` mit Scheinwerfern, kein zusätzlicher Look und keine neuen Farben. Eine Meldung zum Schnellstart (abgelehntes Spiel, Verbindung weg) steht über dem Katalog, eine zu Code oder Formular wie heute bei diesem Formular (`lastAttempt` bekommt dafür den Wert `quickStart`).

#33 startet die Musik mit der ersten Nutzeraktion; ein Klick auf eine Karte ist eine solche Aktion, der Katalog braucht dafür nichts Eigenes.

### 7. Spielmodi

- **Online:** Der Raum-Admin startet auf seinem Gerät, teilt den Link aus der Lobby (Messenger), die anderen öffnen ihn und treten auf ihrem Gerät bei. Jedes Gerät zeigt Lobby und Runde selbst.
- **Am Tisch:** Der Raum-Admin startet auf dem Handy. Die Mitspieler öffnen den geteilten Link oder tippen den Code ab, den die Lobby groß zeigt. Der Fernseher öffnet denselben Link und wählt auf der Beitrittsseite „Zuschauen“; die Zuschaueransicht zeigt Code und Adresse groß („Einladung bleibt sichtbar“). Der Katalog wird am Fernseher nicht gebraucht und dort auch nicht angeboten.

Beide Modi brauchen keine Unterscheidung in Katalog, Schnellstart oder Lobby.

### 8. Tests

| Ebene | Gegenstand | Infrastruktur |
|---|---|---|
| Unit (Server) | `Room.withSeatChangedBy`: Name, Figur, Rolle, Reihenfolge, Übergabe, Phase, vergebener Name | keine |
| Unit (Server) | `RoomRegistry.open` mit erstem Spiel: Playlist mit Standardeinstellungen und Multiplikator 1 | `ArtificialTime` |
| Verbindung | `ShowGameCatalog`, `OpenRoom` mit `game` (angeboten, nicht angeboten, unbekannt, schon im Raum), `ChangeSeat` mit Rückkehr nach Abbruch und nach Neustart, Figur im Konto | bestehende Tests von `RoomSocketHandler` als Vorbild, Testdatenbank |
| Oberfläche | `quickSeat`, `randomNickname` (alle Kombinationen gültig), `rememberedTeam`, `GameCatalog`, `GameCard`, `InvitationPanel` (Zwischenablage da, fehlt, schlägt fehl; Teilen da und fehlt), Lobby-Dialog „Bearbeiten“, `HomePage` in beiden Breiten | Vitest mit Testing Library, `navigator.clipboard` und `navigator.share` als Testdoubles |
| Browser | Schnellstart als Gast mit Umfragebrett, Beitritt eines zweiten Browsers über den Link, Umbenennen in der Lobby, Code-Eingabe und „Raum eröffnen“ unverändert; Handy-Breite mit Code vor dem Katalog | Playwright wie die bestehenden Tests |

## Risks / Trade-offs

- [#10 ist noch nicht umgesetzt] → Der Katalog setzt Cover und Beschreibung aus #10 voraus und wird erst danach ausgeliefert. Server-Nachrichten, Schnellstart, Umbenennen und Einladung (Tasks 1, 3, 4) hängen nicht davon ab und können vorher beginnen; bis dahin zeigt die Karte den Namen auf einem neutralen Rahmen.
- [Umbenennen berührt alles, was einen Spieler über den Namen kennt] → Nur in der Lobby, wo keine Runde läuft und kein Rundenzustand Namen hält. Tests für Rolle, Übergabe, Reihenfolge und Rückkehr nach Abbruch und Neustart sichern die Stellen ab.
- [Ein Spiel wird zwischen Anzeigen und Klick abgeschaltet] → Der Server prüft vor dem Eröffnen, lehnt mit Meldung ab und schickt den aktuellen Katalog.
- [Viele Schnellstarts erzeugen viele leere Räume] → Räume ohne verbundene Spieler laufen wie heute nach „Lebensdauer eines Raums“ ab; ein Schnellstart erzeugt nicht mehr Räume als „Raum eröffnen“.
- [Zufallsnamen wirken albern oder unpassend] → Feste, durchgesehene Listen, kein Zufall aus Silben; ein Test prüft Länge und Zeichen aller Kombinationen.
- [Zwischenablage oder Teilen fehlen in manchen Browsern] → Der Link bleibt sichtbar und markierbar, wie heute.
- [Parallele Änderungen an Startseite und Lobby (#32, #33, #9)] → Diese Änderung fasst `SeatForm` und den Ton nicht an; die Lobby bekommt nur das Einladungsfeld und den Dialog „Bearbeiten“. Wer später landet, passt sich an den Aufbau der anderen an.

## Migration Plan

1. Keine Datenmigration: `OpenRoom` ohne `game` verhält sich wie bisher, und `ChangeSeat` nutzt die bestehende Tabelle `seat_keys`.
2. Ein alter Browser mit geöffneter Startseite schickt nach dem Update kein `ShowGameCatalog`; er lädt die Seite beim nächsten Wiederverbinden neu wie bei jeder Auslieferung.
3. Rückweg: Die Vorversion übergeht das unbekannte Feld `game` und eröffnet einen leeren Raum; `ShowGameCatalog` und `ChangeSeat` kennt sie nicht und lehnt sie mit „Diese Nachricht verstehe ich nicht.“ ab. Beim Testen des Rückwegs ist das zu prüfen. Räume aus einem Schnellstart sind gewöhnliche Räume mit einer Playlist und laufen in der Vorversion weiter.
