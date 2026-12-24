# Proposal

Issue: #274

## Why

Marc möchte ein Spiel, in dem man sich an Kameras und Wächtern vorbeischleicht. Beim Versteckspiel gewinnt, wer stillhält. Hier muss man ständig unterwegs sein, und das andere Team arbeitet mit zwei verschiedenen Aufgaben zusammen. Der Museumsdirektor hat gewettet, dass niemand an seiner neuen Alarmanlage vorbeikommt: Es ist eine Wette und kein Einbruch, damit das Spiel zu den Inhaltsregeln passt.

## What Changes

- **Neuer Rundentyp „Nacht im Museum“** mit zwei Hälften, in denen jedes Team einmal schleicht und einmal bewacht.
- **Schleichen:** Bilder abhängen und zu einem der beiden Ausgänge tragen, höchstens zwei auf einmal. Jedes Bild macht langsamer.
- **Bewachen:** Kameras drehen und Alarm geben, oder als Wächter mit der Taschenlampe durch die Säle laufen. Ein einzelner Bewacher ist Wächter, und die Kameras drehen sich von selbst.
- **Stromausfall:** Einmal je Hälfte schaltet das Schleichteam alle Kameras für 5 Sekunden ab.
- **Punkte je Hälfte** nach dem Anteil der hinausgebrachten Bilder. Die Zahl der Bilder richtet sich nach der Zahl der Schleicher.
- **Bots** schleichen, bewachen und bedienen Kameras, damit das Spiel auch allein geht.
- **Online und am Tisch:** Der Fernseher zeigt den ganzen Grundriss, aber nur Schleicher, die im Licht stehen. Das eigene Gerät zeigt den eigenen Ausschnitt und die Bedienung.

Nicht Teil dieser Änderung: weitere Gebäude, Werkzeuge für Schleicher, Türen zum Abschließen, KI-Bots.

## Capabilities

### New Capabilities

- `museum-night-round`: der Rundentyp „Nacht im Museum“ mit Einstellungen, Gebäude, Schleichen, Bewachen, Geheimhaltung, Wertung, Bots und Sichten.

### Modified Capabilities

Keine.

## Impact

- **Server:** neues Paket `de.friendsduel.round.museumnight` mit 20 leichten Schritten je Sekunde. Laufen und Wegsuche teilt es mit dem Versteckspiel.
- **Oberfläche:** Bausteine unter `web/src/rounds/museumNight`; was beide Spiele brauchen, liegt in `web/src/rounds/moving`.
- **Vertrag der Rundentypen und Datenbank:** keine Änderung.
