# Proposal

Issue: #275

## Why

Bisher zeichnet in FriendsDuel immer nur einer, und die anderen raten. Beim Klassiker „Stille Post mit Bildern“ zeichnen und beschreiben alle gleichzeitig, niemand wartet, und am Ende lachen alle zusammen darüber, was aus einem harmlosen Satz geworden ist. Marc hat das Spiel aus den sechs neuen Spielideen zum Planen und Umsetzen freigegeben.

## What Changes

- **Neuer Rundentyp „Stille Post“** ab vier Spielern: Jeder wählt einen von drei Sätzen und beginnt damit eine Kette. Danach wird abwechselnd gezeichnet und beschrieben, und jeder sieht nur den letzten Schritt.
- **Höchstens fünf Schritte je Kette,** bei vier Spielern vier. Niemand kommt in einer Kette zweimal vor, und Rot und Blau wechseln sich möglichst ab.
- **Alle Ketten werden gezeigt,** Schritt für Schritt auf jedem Gerät zugleich. Danach wählt jeder den lustigsten Schritt, aber nicht den eigenen.
- **Punkte für das Team des Gewählten,** nur für Stimmen aus dem anderen Team und auf die Teamgröße umgerechnet.
- **Mindestens 400 Startsätze** in mehreren Paketen, durchgesehen nach den Inhaltsregeln in `AGENTS.md`.
- **Online und am Tisch:** Der Fernseher zeigt beim Zeichnen und Beschreiben nur, wer fertig ist, und später die Ketten groß. Das eigene Gerät reicht allein zum Spielen.

Nicht Teil dieser Änderung: Bilder nach dem Abend speichern, Bots, Zeichnungen live übertragen, die Stufe „Anfänger“ (#80).

## Capabilities

### New Capabilities

- `picture-whispers-round`: der Rundentyp „Stille Post“ mit Einstellungen, Startsätzen, Weitergeben, Zeigen, Abstimmen, Wertung und Sichten.

### Modified Capabilities

Keine.

## Impact

- **Server:** ein neuer Rundentyp und ein Katalog mit Startsätzen in der Datenbank. Der Vertrag der Rundentypen bleibt, wie er ist.
- **Oberfläche:** neue Ansichten für Handy, PC und Fernseher. Die Zeichenfläche von „Zeichnen & Raten“ wird mitbenutzt und bekommt „Zurück“.
- **Dokumentation und Webseite:** das neue Spiel in den Übersichten.
