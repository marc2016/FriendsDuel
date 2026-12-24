# Proposal

Issue: #290

## Why

Es fehlt ein Spiel über die Welt, bei dem ein Blick genügt und trotzdem alle mitreden. Ein Umriss ist sofort verstanden, und die Hinweise helfen auch denen, die in Erdkunde nicht aufgepasst haben.

## What Changes

- **Neuer Rundentyp „Ländersache“:** Ein Umriss erscheint, alle tippen gleichzeitig, welches Land das ist. Alle zehn Sekunden kommt ein Hinweis dazu, und es gibt einen Punkt weniger.
- **265 Umrisse in 6 Paketen:** 152 Länder in drei Stufen, 16 Bundesländer, 50 US-Staaten und 47 Inseln.
- **Auflösung** mit Name, Flagge, Hauptstadt und einem Satz.
- **Bots** erkennen mit jedem Hinweis mehr; KI-Bots sehen sich den Umriss an.

Nicht Teil dieser Änderung: gedrehte Umrisse für Könner. Länder mit umstrittenen Grenzen und Zwergstaaten ohne erkennbare Form fehlen mit Absicht.

## Capabilities

### New Capabilities

- `country-outlines-round`: der Rundentyp mit Einstellungen, Ablauf, Wertung, Bots und Sichten.
- `outline-catalog`: der Katalog der Umrisse mit Paketen, Regeln und Auswahl.

### Modified Capabilities

Keine.

## Impact

- **Server:** neue Pakete `de.friendsduel.round.countryoutlines` und `de.friendsduel.geography`. Der Vergleich mit Tippfehlern aus dem Bildzoom liegt jetzt in `picture/Typos.java` und dient beiden.
- **Datenbank:** drei neue Tabellen und der Startbestand, zwei Flyway-Migrationen.
- **Oberfläche:** Bausteine unter `web/src/rounds/countryOutlines`.
- **Vertrag der Rundentypen:** keine Änderung.
