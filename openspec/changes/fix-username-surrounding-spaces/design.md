# Design

## Context

Siehe proposal.md – Why und die Spec `player-accounts` („Registrieren“, „Anmelden und Abmelden“) für das verlangte Verhalten. Ausgangslage im Code:

- Die Oberfläche (`web/src/components/AccountForm.tsx`) schickt den Benutzernamen so, wie er im Feld steht, mit `register` oder `signIn` an den Server. `RoomSocketHandler` gibt ihn unverändert an `Accounts.register` und `Accounts.signIn` weiter.
- `Accounts.signIn` sucht das Konto mit `store.withUsername(username)`; `PostgresAccountStore` vergleicht `lower(username) = lower(?)`. Groß- und Kleinschreibung zählen also nicht, Leerzeichen aber schon.
- `Account.registered` prüft den Benutzernamen gegen `[A-Za-z0-9_-]{3,20}`; ein Leerzeichen irgendwo im Namen ist ungültig.
- Der Spitzname (`de.friendsduel.room.Nickname`) entfernt Leerzeichen am Rand schon im Konstruktor mit `String.strip()`.

**Ursache:** Weder Oberfläche noch Server entfernen Leerzeichen am Rand des Benutzernamens. Beim Anmelden findet `withUsername("tester1 ")` kein Konto, `Accounts.signIn` prüft gegen den Hash „kein Konto“ und lehnt mit „Benutzername oder Passwort stimmt nicht.“ ab; `AccountSignInGuard` zählt das als Fehlversuch. Beim Registrieren scheitert derselbe Name an der Regel für den Benutzernamen.

## Goals / Non-Goals

**Goals:**

- Leerzeichen am Rand des Benutzernamens zählen beim Registrieren und Anmelden nicht, für jede Oberfläche, die den Server anspricht.
- Passwörter bleiben unverändert, die Regeln für den Benutzernamen auch.

**Non-Goals:**

- Keine Änderung an Oberfläche, Protokoll oder Datenbank.
- Keine Normalisierung beim Zurücksetzen des Passworts oder Löschen eines Kontos durch den Hauptadmin; dort kommt der Name aus der Kontenliste.

## Decisions

### 1. Der Server entfernt die Leerzeichen, an einer Stelle je Weg

- `Account.registered` entfernt Leerzeichen am Rand mit `String.strip()` vor der Prüfung und legt das Konto mit dem gekürzten Namen an; ein Name, der dann kürzer als 3 Zeichen ist, scheitert an der bestehenden Regel. Der gespeicherte Spitzname entsteht aus dem gekürzten Namen.
- `Accounts.signIn` entfernt Leerzeichen am Rand, bevor es `store.withUsername` aufruft. `null` bleibt `null` und scheitert wie bisher.

`strip()` wie beim Spitznamen, damit beide Felder dieselbe Nachsicht haben (Unicode-Leerraum wie Leerzeichen, Tabulator, Zeilenumbruch). `register` prüft auf vergebene Namen mit dem gekürzten Namen, weil `addIfUsernameFree` das schon gebaute `Account` bekommt.

Alternative verworfen: Kürzen in der Oberfläche (`AccountForm`). Das hilft nur diesem Client, und der Server bliebe die Quelle der Regel ohne die Nachsicht. Beides zu tun bringt nichts zusätzlich.

### 2. Passwort bleibt unangetastet

Leerzeichen in Passwörtern sind erlaubt und gewollt; ein gekürztes Passwort würde bestehende Konten mit Leerzeichen am Rand aussperren. Die Spec hält das mit einem Szenario fest.

### 3. Tests

- `AccountsTest` mit `InMemoryAccountStore`: Anmelden mit „tester1 “ und „ tester1“, Registrieren mit „ tester1 “ (Kontoname und Spitzname „tester1“), vergebener Name mit Leerzeichen am Rand, „ ab “ zu kurz, Passwort mit angehängtem Leerzeichen abgelehnt, kein Fehlversuch bei der gelungenen Anmeldung mit Leerzeichen.
- `AccountTest`: `registered` mit Leerzeichen am Rand und in der Mitte.
- Browser-Test in `web/e2e/accounts.spec.ts`: registrieren als `tester1`, auf einem zweiten Gerät mit `tester1 ` anmelden.

## Risks / Trade-offs

- **Bestehende Konten:** Die Registrierung hat Leerzeichen bisher abgelehnt, also gibt es keine Konten mit Leerzeichen am Rand; eine Datenmigration ist nicht nötig.
- **In-Memory- und Postgres-Speicher:** Beide bekommen schon den gekürzten Namen; ihr Vergleich bleibt, wie er ist.
- **Spielmodi:** Konten gelten unabhängig vom Spielmodus; die Anmeldung auf dem Handy betrifft online und am Tisch gleich.
