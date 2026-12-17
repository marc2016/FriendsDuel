# Tasks

## 1. Ein Spieler meldet sich mit „tester1 “ am Konto „tester1“ an

- [ ] 1.1 `Accounts.signIn` sucht das Konto mit dem Benutzernamen ohne Leerzeichen am Rand und prüft das Passwort unverändert (Spec „Anmelden und Abmelden“ – „Benutzername mit Leerzeichen am Rand“, „Passwort mit Leerzeichen am Rand“; design.md, Entscheidungen 1 und 2). Prüfbar an Tests in `AccountsTest`: „tester1 “ und „ tester1“ melden an und zählen nicht als Fehlversuch, ein Passwort mit angehängtem Leerzeichen wird abgelehnt.
- [ ] 1.2 Ein Browser-Test registriert `tester1` auf einem Gerät und meldet sich auf einem zweiten mit `tester1 ` und dem richtigen Passwort an (design.md, Entscheidung 3). Prüfbar daran, dass der Test in `web/e2e/accounts.spec.ts` besteht und der angemeldete Name „tester1“ zu sehen ist.

## 2. Ein Besucher registriert sich mit „ tester1 “ und erhält das Konto „tester1“

- [ ] 2.1 `Account.registered` prüft und speichert den Benutzernamen ohne Leerzeichen am Rand; ein Leerzeichen in der Mitte und ein danach zu kurzer Name bleiben ungültig, und ein so geschriebener vergebener Name wird als vergeben abgelehnt (Spec „Registrieren“ – „Registrierung mit Leerzeichen am Rand“, „Benutzername mit Leerzeichen am Rand ist vergeben“, „Ungültiger Benutzername“, „Nach Abzug der Leerzeichen zu kurz“; design.md, Entscheidung 1). Prüfbar an Tests in `AccountTest` und `AccountsTest`, die Kontoname und gespeicherten Spitznamen „tester1“ prüfen.

## Workflow follow-up

- Die Änderung nach bestandener Prüfung archivieren.
