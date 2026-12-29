# Proposal

Issue: #454

## Why

Wer über den Link in ein schnelles Spiel einsteigt, eines aus der Bibliothek eröffnet oder sofort mit Bots spielt, kommt weder an der Startseite noch an einem Knopf „Konto“ vorbei. Er kann sich nicht anmelden und auch nicht den CRT-Filter ausschalten. Marc möchte, dass das auf diesen Wegen genauso geht.

## What Changes

- **Vor dem Spiel:** Der Dialog „Konto“ steht auch auf der Beitrittsseite, in der Spielebibliothek und bei den Details eines Spiels.
- **Im Spiel und in der Pause:** Der Dialog ist über das Menü des Handys erreichbar, auf einem großen Bildschirm über ein kleines Zeichen an der Studiowand und in der Pause in der Leiste unten.
- **Passender Hinweis:** Vor dem Beitritt sagt der Dialog, dass der Abend für das Konto zählt, wenn man angemeldet beitritt.

Nicht Teil dieser Änderung:

- Einen Platz, den man schon als Gast hat, nachträglich einem Konto geben.
- Neue Einstellungen je Gerät.
- Die Zuschaueransicht; sie hat ihren eigenen Knopf für den CRT-Filter.

## Capabilities

### Modified Capabilities

- `player-accounts`: Anmeldung und Geräte-Einstellungen sind auf jedem Weg in ein Spiel und in jedem Spiel erreichbar.

## Impact

- **Oberfläche:** Dialog „Konto“, Beitrittsseite, Bibliothek, Spieldetails, Spielseite, Pause, Menü des Handys.
- **Server und Protokoll:** keine Änderung.
