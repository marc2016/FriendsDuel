# Proposal

Issue: #400

## Why

FriendsDuel hat viele Spiele mit Fragen, aber keines, in dem die Gruppe selbst sagt, worüber sie gefragt werden will. Wer sich bei Star Trek, Star Wars, Stargate oder Technik auskennt, soll damit am Spieleabend punkten können.

## What Changes

- **Neuer Rundentyp „Quiztorte“:** Die Teams beantworten Fragen aus gewählten Themen und sammeln für jedes Thema ein Tortenstück.
- **Themen aussuchen:** Der Raum-Admin legt die Themen fest oder gibt sie den Spielern vorher zur Wahl.
- **Abwechselnd wählen, gemeinsam antworten:** Das Team am Zug sucht das Thema aus, die Frage beantworten alle. Liegt das Team am Zug falsch, kann das andere das Stück holen.
- **Themen und Fragen:** ein großer Katalog, darunter Star Trek, Star Wars, Stargate und Technik & Computer.
- **Bots** spielen mit, auch die denkenden.
- **Online und am Tisch:** Der Fernseher zeigt Frage und Torten; jeder wählt und antwortet auf dem eigenen Gerät. Ohne Fernseher zeigt das eigene Gerät alles Nötige.

Nicht Teil dieser Änderung: ein Spielbrett mit Würfeln und Figuren, eigene Fragen der Spieler während des Abends, Fragen mit Bildern oder Ton, eine Zusammenfassung mehrerer Themen zu einem.

## Capabilities

### New Capabilities

- `quiz-cake-round`: der Rundentyp „Quiztorte“ mit Katalog, Einstellungen, Themenwahl, Fragen, Wertung, Bots und Sichten.

### Modified Capabilities

Keine.

## Impact

- **Server:** neuer Rundentyp mit eigenem Fragenkatalog.
- **Datenbank:** neue Tabellen für Themen, Fragen und ihre Nutzung.
- **Oberfläche:** neue Sichten für Fernseher, Rechner und Handy, Einstellungen, Cover und Moderatorzeile.
- **Admin-Bereich:** Die Fragen erscheinen unter „Inhalte“ und lassen sich als Problem melden.
- **Vertrag der Rundentypen:** keine Änderung.
