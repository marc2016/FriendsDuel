# Design

## Context

Siehe proposal.md – Why und die Spec `rooms` („Suche ohne Raum-Code“) für das verlangte Verhalten. Ausgangslage im Code:

- `web/src/pages/HomePage.tsx`: Das Formular „Mit Code beitreten“ ruft bei „Raum suchen“ `onFindRoom(code)` mit dem Inhalt des Felds auf, ohne ihn zu prüfen. `App.tsx` schickt daraus `{ type: 'findRoom', code }`. Die Meldung am Formular ist das `problem` der Verbindung, gezeigt, solange der letzte Versuch eine Suche war.
- `server/.../connection/RoomSocketHandler.java` gibt `FindRoom.code()` an `RoomRegistry.find`. Dort wird ein `null`-Code wie ein unbekannter Code behandelt, ein leerer Text wird großgeschrieben und nicht gefunden; beides endet in `RejectionException("Diesen Raum gibt es nicht. Prüfe den Code oder eröffne selbst einen Raum.")`.

**Ursache:** Weder die Startseite noch `RoomRegistry.find` unterscheiden „kein Code“ von „unbekannter Code“. Die leere Suche geht zum Server, und der antwortet mit der Meldung für unbekannte Codes.

## Goals / Non-Goals

**Goals:**

- Die Startseite meldet einen fehlenden Code selbst, ohne Weg zum Server.
- Der Server meldet einen fehlenden Code mit derselben Meldung, damit jeder Weg zur Suche (`findRoom`, `joinRoom`, `watchRoom`) dieselbe Antwort gibt.

**Non-Goals:**

- Keine Prüfung von Länge oder Zeichen des Codes beim Tippen, kein Kürzen eines eingegebenen Codes.
- Keine Änderung am Protokoll.

## Decisions

### 1. Prüfung auf der Startseite vor dem Senden

`HomePage.findRoom` prüft `code.trim() === ''`. Ist das Feld leer, setzt die Seite einen eigenen Zustand `missingCode` und ruft `onFindRoom` nicht auf. Das Formular zeigt dann „Bitte gib einen Raum-Code ein.“ mit dem vorhandenen `Problem` an Stelle eines noch gezeigten `problem` der Verbindung. Die nächste Suche mit Code setzt `missingCode` zurück, und es gilt wieder das `problem` der Verbindung. Eingaben in andere Formulare (Raum eröffnen, Konto) setzen `missingCode` ebenfalls zurück, wie schon `lastAttempt` die Meldung dem richtigen Formular zuordnet.

Alternative verworfen: das Attribut `required` am Feld. Der Browser zeigte dann seine eigene Sprechblase in der Sprache des Systems, und Tests mit dem Text der Meldung wären vom Browser abhängig.

### 2. Eigene Meldung im Server

`RoomRegistry.find` wirft für `null` oder einen Code aus Leerraum (`isBlank()`) `RejectionException("Bitte gib einen Raum-Code ein.")`, sonst wie bisher. Damit bekommt auch ein anderer Client oder ein `joinRoom`/`watchRoom` ohne Code eine verständliche Antwort. Interne Aufrufe von `find` übergeben immer den Code eines bestehenden Raums und sind nicht betroffen.

### 3. Tests

- `web/src/pages/HomePage.test.tsx`: leeres Feld und nur Leerzeichen zeigen die Meldung und rufen `onFindRoom` nicht; eine gezeigte Server-Meldung wird ersetzt; eine Suche mit Code ruft `onFindRoom` und zeigt wieder die Meldung der Verbindung.
- `web/src/App.test.tsx`: Nach „Raum suchen“ mit leerem Feld hat der `FakeWebSocket` nichts gesendet.
- `RoomRegistryTest`: `find(null)`, `find("")` und `find("   ")` lehnen mit „Bitte gib einen Raum-Code ein.“ ab; ein unbekannter Code weiter mit „Diesen Raum gibt es nicht. …“.

## Risks / Trade-offs

- **Zwei Stellen für dieselbe Meldung:** Startseite und Server führen den Text je einmal. Das ist bei den Meldungen der Startseite üblich, und der Server ist nur das Netz für andere Clients.
- **Zusammenspiel mit Issue #11:** Die Änderung `fix-invitation-link-start-page` ändert die Anforderung „Raum-Code und Einladungslink“. Diese Änderung fügt deshalb eine eigene Anforderung hinzu, statt dieselbe zu ändern; beide lassen sich unabhängig archivieren.
- **Spielmodi:** Die Startseite wird auf dem Handy benutzt, online wie am Tisch gleich.
