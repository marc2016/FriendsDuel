# Design

## Context

- **Protokoll:** Alles zwischen Browser und Server läuft über eine WebSocket-Verbindung mit `ClientMessage`/`ServerMessage`-Records (`server/.../protocol`). Die TypeScript-Typen erzeugt der typescript-generator nach `web/src/generated/messages.ts`. Abgelehnt wird überall mit `Rejected` und einem deutschen Hinweis aus `RejectionException`.
- **Hauptadmin:** meldet sich mit `SignInAsSiteAdmin` an. Die Anmeldung gilt nur für diese WebSocket-Sitzung (`SiteAdmins`). `SiteAdminSignIn` sperrt nach 5 Fehlversuchen je Netzadresse für 5 Minuten, gezählt im Speicher. Die Netzadresse kommt aus `DeviceOrigins`.
- **Plätze:** `RoomSocketHandler` vergibt beim Eröffnen oder Beitreten einen Platz und schickt `SeatGranted(sessionKey)`. Das Web speichert den Platz-Schlüssel im `localStorage` (`web/src/connection/sessionKey.ts`) und kehrt mit `ReturnToSeat` zurück. Die Zuordnung Schlüssel → Raum und Spitzname liegt in der Tabelle `seat_keys`. Alle Änderungen eines Raums laufen im Zug dieses Raums (`inTurnOf`).
- **Raum-Zustand:** Ein Raum wird als jsonb-Dokument in `rooms` gespeichert (`RoomJson`, aufgebaut auf dem Jackson-3-Mapper von Spring, der unbekannte Felder ignoriert). `Player` ist ein Record aus Spitzname, Team, Rolle, Verbindung und Figur.
- **Ende eines Abends:** `TransitionEffects` erkennt den Wechsel in die Phase `RESULT` und erzeugt `MatchEffect.EveningFinished(winner)`. Ein Raum, der nach einem Neustart schon im Ergebnis steht, erzeugt keinen neuen Wechsel.
- **Datenbank:** PostgreSQL mit Flyway-Migrationen V1–V3, JDBC-Stores wie `PostgresRoomStore`, Tests mit Testcontainers.
- **Web:** React mit Tailwind 4 und den Look-Bausteinen aus `add-switchable-themes`. Der Admin-Bereich hängt am Pfad `/admin` (`isAdminAreaAddress`). Die Figur merkt sich das Gerät (`rememberedAvatar`), und `SeatForm` dient zum Eröffnen und Beitreten.

## Goals / Non-Goals

**Goals:**

- Konten, Anmeldung, Profil, Bestenliste und Kontenverwaltung fügen sich ins bestehende WebSocket-Protokoll ein, ohne zweites Protokoll.
- Die Raum-Logik bleibt frei von Datenbank und Passwörtern. Ein Platz kennt nur optional die Kennung seines Kontos.
- Jeder Abend, der bis zum Ergebnis gespielt wird, zählt für jedes zugeordnete Konto genau einmal, auch über Neustarts hinweg.
- Passwörter und Anmelde-Schlüssel lassen sich weder aus der Datenbank noch aus einer Sicherung zurückgewinnen.
- Gäste spielen unverändert.

**Non-Goals:**

- Spring Security als Ganzes (Filterkette, Login-Seiten). Nur das Krypto-Modul wird genutzt.
- HTTP-Schnittstelle oder Cookies für Konten.
- Live-Aktualisierung von Profil oder Bestenliste. Beides wird auf Anfrage geladen.
- Ablauf von Anmelde-Schlüsseln nach Zeit, E-Mail, fremde Anmeldedienste und alles, was der Vorschlag ausschließt.

## Decisions

### 1. Architektur: Konten über den bestehenden WebSocket

```
 Browser (Handy/Laptop)                         Server (Spring Boot)                    PostgreSQL
 +---------------------------+   WebSocket    +-------------------------------+      +-------------------+
 | Startseite: Registrieren/ |  (ein Proto-   | RoomSocketHandler             |      | rooms (jsonb)     |
 |   Anmelden, Profil,       |   koll, neue   |   + Kontonachrichten          |----->| seat_keys         |
 |   Bestenliste             |   Nachrichten) |                               |      | accounts      NEU |
 | Admin-Bereich: Konten     |<-------------->| Paket account (NEU)           |----->| account_sessions  |
 | localStorage:             |                |   Konten, Anmelde-Schlüssel,  |      |               NEU |
 |   Platz-Schlüssel (da)    |                |   Fehlversuch-Sperre          |      | evenings      NEU |
 |   Anmelde-Schlüssel (NEU) |                | Paket stats (NEU)             |----->| evening_players   |
 +---------------------------+                |   Abende festhalten, Profil,  |      |               NEU |
                                              |   Bestenliste                 |      +-------------------+
                                              | Room/Player: Platz trägt      |
                                              |   optional die Konto-Kennung  |
                                              +-------------------------------+
```

- **Ein Protokoll:** Konten laufen als neue Client- und Server-Nachrichten über den bestehenden WebSocket. Abgelehnt wird wie überall mit `Rejected`, und die TypeScript-Typen erzeugt weiter der typescript-generator.
- **Anmelde-Schlüssel:** Nach Registrieren oder Anmelden bekommt das Gerät einen zufälligen, langen Schlüssel und speichert ihn im `localStorage` wie den Platz-Schlüssel. Bei jeder neuen Verbindung schickt das Web ihn mit `ResumeAccount`. Der Server ordnet damit die WebSocket-Sitzung dem Konto zu, solange sie besteht. In der Datenbank liegt nur ein Hash des Schlüssels, damit eine Sicherung keine gültigen Schlüssel enthält. Das Risiko eines Schlüssels im Browser-Speicher wird bewusst getragen: Die Seite lädt keine fremden Skripte, und der Platz-Schlüssel liegt heute schon genauso.
- **Pakete:** `account` (Konten, Passwörter, Anmelde-Schlüssel, Sperre nach Fehlversuchen) und `stats` (Abende festhalten, Zahlen, Verlauf, Bestenliste) sind neu. `room` bekommt nur die optionale Konto-Kennung am Platz und die Kennung des Abends.
- **Passwörter:** BCrypt aus `spring-security-crypto`, die Version verwaltet Spring Boot. Vom Nutzer gewählt.
- **Speicher:** neue Tabellen per Flyway: V4 für `accounts` und `account_sessions`, V5 für `evenings` und `evening_players`. Konten und Abende sind echte Tabellen und kein jsonb, weil die Bestenliste über alle Konten zählt und sortiert.
- **Web:** Auf der Startseite gibt es Registrieren, Anmelden und Abmelden. Im Raum bekommt jeder Spieler ein eigenes Konto-Feld zum Anmelden und Abmelden, denn ein Gerät mit Platz landet nach jeder Verbindung im Raum und nicht auf der Startseite. Neu sind die Profilseite `/profil`, die Bestenliste `/bestenliste` und im Admin-Bereich ein Abschnitt „Konten“. Alle Seiten nutzen die Look-Bausteine und zeigen ohne Raum Primetime.

### 2. Bausteine

| Baustein | Ort | Aufgabe |
|---|---|---|
| `Account` (Kennung, Benutzername, Spitzname, Figur, Passwort-Hash, registriert am) | Server, `account` | ein Konto. Benutzername: A–Z, 0–9, `-`, `_`, 3–20 Zeichen, eindeutig ohne Unterschied der Schreibweise. Spitzname nach den Regeln von `Nickname`. |
| `Accounts` | Server, `account` | Registrieren, Anmelden, Spitzname und Figur speichern, Passwort ändern oder zurücksetzen, löschen. Passwörter hasht und prüft `PasswordEncoder` (BCrypt). |
| `AccountSignInGuard` | Server, `account` | Sperre nach 5 Fehlversuchen für 5 Minuten je Netzadresse. Verhalten wie `SiteAdminSignIn`, aber mit eigener Zählung. Die gemeinsame Zähl-Logik wird geteilt. |
| `AccountSessions` (Schlüssel-Hash → Konto) | Server, `account` | gibt Anmelde-Schlüssel aus, prüft und widerruft sie: einen beim Abmelden, alle anderen beim Passwort-Ändern, alle beim Zurücksetzen oder Löschen. Kennt die offenen WebSocket-Sitzungen je Schlüssel. |
| `AccountStore`, `EveningStore` | Server, JDBC wie `PostgresRoomStore` | lesen und schreiben die neuen Tabellen |
| `Player.account` (optionale Konto-Kennung) | Server, `room` | Zuordnung des Platzes zum Konto. Wird beim Beitritt gesetzt und beim eigenen Abmelden auf dem Gerät mit dem Platz oder beim Löschen des Kontos geleert. Gespeichert im jsonb-Raum. |
| Kennung des Abends | Server, `room` (`Match`) | wird beim Start eines Abends vergeben und mit dem Raum gespeichert. Eine Revanche bekommt eine neue. Ein Abend, der vor der Einführung begonnen hat, hat keine und zählt nicht. |
| Haken vor dem Speichern | Server, `RoomRegistry.change` | bekommt vorher und nachher eines Raums, bevor der Raum gespeichert wird. `Evenings` erkennt hier den Wechsel ins Ergebnis. |
| `Evenings` | Server, `stats` | hält beim Wechsel ins Ergebnis den Abend fest und liefert Zahlen, Verlauf und Bestenliste |
| Nachrichten | Server, `protocol` | Client: `Register`, `SignIn`, `ResumeAccount`, `SignOut`, `SaveProfile`, `ChangePassword`, `DeleteOwnAccount`, `ShowProfile`, `ShowLeaderboard`, `ShowAccounts`, `ResetPassword`, `DeleteAccount`. Server: `SignedIn`, `SignedOut`, `ProfileView`, `LeaderboardView`, `AccountOverview`, `SeatMovedAway`. |
| Konto-Zustand im Web | Web, `src/account/` | merkt sich den Anmelde-Schlüssel, schickt `ResumeAccount` bei jeder Verbindung und hält den angemeldeten Spieler mit Spitzname und Figur |
| Seiten | Web | Startseite (Registrieren, Anmelden, Abmelden), `/profil` (Spitzname, Figur, Zahlen, Verlauf, Passwort ändern, Konto löschen), `/bestenliste`, Admin-Bereich „Konten“ |
| Konto-Feld im Raum | Web, Raum-Ansichten der Spieler | ein Knopf für jeden Spieler, nicht nur für den Raum-Admin. Er öffnet Anmelden oder Abmelden, ohne den Platz zu verlassen. Anmelden wirkt erst beim nächsten Beitritt. |
| Beitritts- und Eröffnungsformular | Web, `SeatForm` | füllt für Angemeldete Spitzname und Figur aus dem Konto vor. Die gemerkte Figur des Geräts greift nur bei Gästen. |

### 3. Datenfluss und Zustand

**Anmelden und Wiederverbinden**

```
Web --SignIn(name, pw)--> Accounts.prüfen --> AccountSessions.neu --> SignedIn(schlüssel, profil) --> localStorage
Web (neue Verbindung) --ResumeAccount(schlüssel)--> AccountSessions.prüfen --> Sitzung ist Konto X --> SignedIn(profil)
                                                       |-- ungültig/widerrufen --> SignedOut --> Web vergisst Schlüssel
```

- Ein Konto ist an die WebSocket-Sitzung gebunden. Erst danach folgen Beitritt, Platz-Rückkehr und alles andere.
- Wird ein Anmelde-Schlüssel widerrufen, etwa durch Passwort ändern oder zurücksetzen, schickt der Server allen offenen Sitzungen mit diesem Schlüssel `SignedOut`. Die Sitzungen bleiben verbunden, nur die Anmeldung endet. Einen Platz verändert das nicht.

**Beitreten und Eröffnen mit Konto**

- `JoinRoom` und `OpenRoom` bleiben unverändert. Ist die Sitzung angemeldet, setzt der Server `Player.account` und speichert die Figur, mit der beigetreten wird, im Konto. Danach schickt er ein frisches `SignedIn` mit dem Profil, damit das Web keine alte Figur vorschlägt. Der Spitzname im Raum ist der eingegebene, der gespeicherte bleibt.
- **Platz zieht um:** Sitzt das Konto schon im Raum, entsteht kein neuer Platz.
  - Der bestehende Platz bekommt einen neuen Platz-Schlüssel für das neue Gerät, der alte verfällt.
  - Das alte Gerät bekommt `SeatMovedAway` und kehrt zur Startseite zurück.
  - Die Figur, mit der das neue Gerät beitritt, wird wie bei jedem Beitritt die Figur des Platzes und des Kontos.
  - All das läuft im Zug des Raums.
- **Eigenes Abmelden auf dem Gerät mit dem Platz:** `SignOut` von einer Sitzung, die einen Platz hält, leert im Zug dieses Raums `Player.account` des Platzes. `SignOut` von einer Sitzung ohne Platz ändert keinen Raum.
- **Konto löschen:** Der Server geht alle Räume aus `RoomRegistry.all()` durch und leert im Zug jedes Raums `Player.account` dort, wo das Konto sitzt. Danach löscht er das Konto.

**Abend festhalten**

- Beim Übergang ins Ergebnis schreibt `Evenings` über den Haken in `RoomRegistry.change`, also bevor der Raum gespeichert wird und bevor `TransitionEffects` daraus `EveningFinished` macht, in einer Transaktion:
  - eine Zeile in `evenings` mit Kennung des Abends, Raum-Code, Zeitpunkt, Endstand beider Teams und Sieger (leer bei Unentschieden);
  - eine Zeile je Platz in `evening_players` mit dem Spitznamen von damals, dem Team und der Konto-Kennung (leer bei Gästen). `evening_players.account_id` verweist per Fremdschlüssel mit `ON DELETE SET NULL` auf `accounts`. Konto-Kennungen, die es beim Schreiben schon nicht mehr gibt, werden als leer geschrieben, damit ein gleichzeitig gelöschtes Konto den Abend der anderen nicht verhindert.
- **Genau einmal:** Die Kennung des Abends ist Primärschlüssel. Ein zweiter Versuch schreibt nichts.
- **Reihenfolge:** Der Abend wird geschrieben, bevor der Raum im Ergebnis gespeichert wird. So geht er bei einem Absturz zwischen beidem nicht verloren: Der Raum steht nach dem Neustart noch vor dem Ergebnis, und ein erneuter Übergang schreibt wegen der Kennung nichts doppelt. Nach einem Neustart erzeugt ein Raum, der schon im Ergebnis steht, keinen neuen Übergang.

**Lesen**

- **Profil:** Zahlen und Verlauf kommen aus `evening_players` mit der eigenen Konto-Kennung, verbunden mit `evenings`, neueste zuerst. Die Mitspieler stammen aus den Zeilen desselben Abends.
- **Bestenliste:** eine Abfrage über alle Konten mit mindestens einem Abend, sortiert nach Siegen, Siegquote und gespielten Abenden. Den geteilten Platz liefert `RANK()`.
- **Kontenliste des Hauptadmins:** Konten mit Zahl der Abende.

**Löschen**

- Das Konto und seine Anmelde-Schlüssel werden gelöscht.
- In `evening_players` wird seine Konto-Kennung auf leer gesetzt. Der Spitzname von damals bleibt für die Verläufe der anderen erhalten, eigene Zahlen gibt es keine mehr.

### 4. Fehlerfälle

- **Ungültige Eingaben:** Ungültiger Benutzername, ungültiges Passwort oder ungültiger Spitzname, ein vergebener Benutzername und ein falsches bisheriges Passwort enden in `Rejected` mit deutschem Hinweis. Ein unbekannter Benutzername und ein falsches Passwort bekommen beim Anmelden dieselbe Meldung.
- **Gleichzeitige Registrierung desselben Namens:** Ein eindeutiger Index auf dem kleingeschriebenen Benutzernamen entscheidet. Wer verliert, bekommt „vergeben“.
- **Durchprobieren:**
  - `AccountSignInGuard` zählt im Speicher. Nach einem Neustart beginnt die Zählung neu, wie beim Hauptadmin.
  - Die Netzadresse kommt aus `DeviceOrigins` und nicht aus einem Proxy-Header.
- **BCrypt ist absichtlich langsam:**
  - Hashen und Prüfen laufen vor dem Zug eines Raums im Socket-Thread, nie darin.
  - Bei unbekanntem Benutzernamen wird trotzdem ein Hash geprüft, damit die Antwortzeit nicht verrät, ob es das Konto gibt.
- **Ungültiger oder widerrufener Anmelde-Schlüssel:** Der Server antwortet mit `SignedOut`. Das Web vergisst den Schlüssel und zeigt die Gast-Ansicht, ohne Fehlerbild.
- **Festhalten eines Abends scheitert:** Der Fehler wird geloggt, der Abend zählt dann nicht, und der Wechsel ins Ergebnis geht weiter. Das Spiel geht vor die Statistik. Ist die Datenbank ganz weg, scheitert danach auch das Speichern des Raums. Das verhält sich wie heute: Die Änderung wird nicht gezeigt. Diese Änderung macht daran nichts besser oder schlechter.
- **Konto während eines Abends gelöscht oder auf dem Gerät mit dem Platz abgemeldet:** Nur `Player.account` wird geleert. Der Platz spielt als Gast weiter.
- **Platz zieht um, während das alte Gerät etwas schickt:** Alles läuft im Zug des Raums. Nach dem Umzug gehört die alte Sitzung zu keinem Platz mehr, und ihre Aktionen werden wie bei einem entfernten Spieler abgelehnt.
- **Raum aus der Zeit vor den Konten:** Fehlt `account` am Spieler, gilt er als Gast. Ein laufender Abend ohne Kennung bleibt ohne und wird nicht gezählt, weil er vor der Einführung begann.

### 5. Tests

- **Server, Unit:**
  - `Account`-Regeln: Benutzername, Spitzname, Passwortlänge.
  - `AccountSignInGuard` mit fester Uhr: Sperre, Ablauf, getrennte Zählung.
  - `Room`: `Player.account` beim Beitritt, Platz zieht um, Zuordnung endet nur beim eigenen Abmelden oder Löschen, gespeicherter Raum ohne Konto.
  - Siegquote und geteilter Platz.
- **Server, Integration mit Testcontainers-PostgreSQL** (wie `PostgresRoomStoreTest`):
  - `AccountStore`: Eindeutigkeit ohne Schreibweise, Löschen.
  - `EveningStore`: genau einmal je Abend-Kennung, Verlauf, Bestenliste mit `RANK()`, Löschen leert nur die Konto-Kennung.
  - Flyway V4 und V5 auf einer Datenbank mit vorhandenen Räumen.
- **Server, Socket-Akzeptanztests** (wie `RoomLookAcceptanceTest`), je Anforderung der Spezifikation:
  - Registrieren, Anmelden, Abmelden.
  - `ResumeAccount` nach neuer Verbindung, Widerruf beim Passwort ändern oder zurücksetzen.
  - Beitritt mit Konto, Platz zieht um mit `SeatMovedAway`.
  - Ein Abend zählt nur einmal, auch nach einem Neustart.
  - Kontenverwaltung nur für den Hauptadmin.
- **Web, Vitest:**
  - Konto-Zustand: Schlüssel merken, vergessen, mitschicken.
  - `SeatForm` füllt vor, Konto vor gemerkter Figur.
  - Profil, Bestenliste und Admin-Konten zeigen die Daten.
  - Startseite für Gäste und für Angemeldete.
- **Browser, Playwright:**
  - Registrieren, abmelden und auf einem zweiten Gerät mit derselben Figur anmelden.
  - Ein ganzer Abend mit zwei Konten und einem Gast, danach Profil und Bestenliste.
  - Platz zieht auf ein zweites Handy um.
  - Hauptadmin setzt ein Passwort zurück und löscht ein Konto.
  - Die neuen Seiten durchlaufen die Prüfungen für Kontrast und 360 × 640 ohne waagerechtes Scrollen, nur in Primetime, weil sie keinen Raum haben.
  - Die e2e-Server laufen gegen die Entwicklungsdatenbank. Tests legen Konten mit eindeutigen Namen an, damit sich parallele Läufe nicht stören.

### 6. Einführung und Migration

- **Flyway V4** legt `accounts` und `account_sessions` an, **V5** `evenings` und `evening_players`, damit jeder Umsetzungsschritt seine eigene Migration hat. Bestehende Tabellen bleiben unverändert. Es gibt keine Datenübernahme, weil Abende vor der Einführung nicht zählen.
- **Gespeicherte Räume:** Fehlt `account` am Spieler, gilt er als Gast, nachsichtig wie bei `maxPlayers` und `look`.
- **Zurückrollen:** Eine ältere Server-Version ignoriert die neuen Tabellen und, weil der Raum-Mapper auf dem Jackson-3-Mapper von Spring aufbaut, auch das Feld `account` im jsonb. Zurückrollen geht ohne Aufräumen.
- **Betrieb:**
  - `spring-security-crypto` kommt ins Server-Image. Neue Einstellungen gibt es keine.
  - `pg_dump` sichert die neuen Tabellen automatisch.

### 7. Sicherheit, Datenschutz, Leistung, Doku

- **Sicherheit:**
  - **Passwörter:** BCrypt mit Kostenfaktor 10.
  - **Anmelde-Schlüssel:** 32 zufällige Bytes aus `SecureRandom`. Gespeichert wird nur ihr SHA-256-Hash, und verglichen wird über den Hash.
  - **Was der Server verschickt:** Weder Passwort noch Hash noch Schlüssel anderer Geräte verlassen ihn. Nur das anfragende Gerät bekommt seinen eigenen Schlüssel.
  - **Kontenverwaltung:** Die Nachrichten des Hauptadmins prüfen `SiteAdmins.require`. Ein Spielerkonto gibt keine Admin-Rechte.
  - **Eigenes Konto:** `ShowProfile`, `ShowLeaderboard`, `SaveProfile`, `ChangePassword` und `DeleteOwnAccount` verlangen eine angemeldete Sitzung und wirken nur auf deren Konto.
  - **Verfall:** Anmelde-Schlüssel verfallen nur durch Abmelden, Passwort ändern, Zurücksetzen oder Löschen. Ihre Zahl je Konto ist klein, ein Aufräumjob ist nicht nötig.
- **Datenschutz:**
  - **Gespeichert werden nur:** Benutzername, Spitzname, Figur, Passwort-Hash, Registrierungsdatum, die Hashes gültiger Anmelde-Schlüssel und die Abende mit Spitznamen, Teams und Endstand.
  - **Nicht gespeichert werden:** E-Mail, Netzadressen oder Geräteangaben.
  - **Gäste:** Ihr Spitzname steht als reiner Text in den Abenden der Konten, mit denen sie gespielt haben.
- **Leistung:**
  - Die Bestenliste ist eine Abfrage über einen Index auf `evening_players(account_id)` und wird nur auf Anfrage geladen.
  - Für einen Freundeskreis-Server mit wenigen hundert Konten ist das unkritisch.
- **Doku:** Das README bekommt die Abschnitte Konten, Datenschutz und Passwort zurücksetzen (Hauptadmin → Konten). `docs/rundentypen.md` bleibt unberührt, denn Rundentypen sehen keine Konten.

## Risks / Trade-offs

- [Ein Anmelde-Schlüssel im `localStorage` ist für ein eingeschleustes Skript lesbar] → Die Seite lädt keine fremden Skripte. In der Datenbank liegt nur ein Hash. Abmelden, Passwort ändern und Zurücksetzen widerrufen Schlüssel sofort.
- [Ohne Ablauf bleiben Schlüssel auf vergessenen Geräten gültig] → Vom Nutzer so gewollt. Passwort ändern meldet alle anderen Geräte ab.
- [Fällt die Datenbank genau beim Ergebnis aus, zählt dieser Abend nicht] → bewusst: Das Spiel geht vor. Der Fehler wird geloggt.
- [BCrypt kostet je Anmeldung etwa 100 ms] → Läuft außerhalb des Zugs eines Raums. Die Sperre nach Fehlversuchen begrenzt die Last durch Durchprobieren.
- [Die Sperre nach Fehlversuchen zählt im Speicher und beginnt nach einem Neustart neu] → wie beim Hauptadmin. Für einen privaten Server reicht das.
- [Bestenliste über alle Konten wird langsamer mit sehr vielen Abenden] → Index auf der Konto-Kennung. Bei der erwarteten Größe unkritisch.
- [Spitznamen von Gästen stehen dauerhaft in den Abenden der Konten] → im README unter Datenschutz beschrieben. Vom Nutzer so gewählt („Name bleibt stehen“).
