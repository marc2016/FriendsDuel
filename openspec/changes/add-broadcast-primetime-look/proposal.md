# Proposal

Issue: #18

## Why

Primetime sieht noch billig aus, vor allem auf dem Fernseher. Die Flächen sind flache, dunkelblaue Kästen mit dünnem Goldrand. Verdeckte Antwortfelder wirken wie leere Formularfelder, der Hintergrund ist im Wesentlichen ein einziger Verlauf, und Lobby, Brett und Punktestand haben kaum Tiefe. In Issue #18 hat Marc den Entwurf „Vorschlag C“ (Broadcast-Look) gewählt: Primetime soll aussehen wie die Grafik einer echten Fernsehshow.

## What Changes

- **Studio statt Tapete:** Hinter der Bühne steht eine gewölbte LED-Wand mit drei Lichtkegeln. Der Boden bekommt eine goldene Horizontlinie, dazu fällt von den Teamseiten rotes und blaues Licht ein.
- **Kopfleiste wie im Fernsehen:** Der Fernseher zeigt oben eine feste Leiste. Links steht das Logo, in der Mitte stehen Runde und Spielart („Runde 2 von 5 · Umfragebrett“), rechts steht der Raum-Code als gold-schwarzes Schild.
- **Glas-Karten mit Goldkante:** Karten mit Inhalt, etwa die Frage, die Einladung und das Ergebnis, sind dunkles Glas mit abgeschrägten Ecken und einer goldenen Lichtkante oben. Sie ersetzen die abgerundeten Kästen mit dünnem Rahmen.
- **Brett aus Chrom-Kacheln:** Antwortfelder sind Kacheln mit Chromrahmen und goldener Sechseck-Nummer. Aufgedeckte Antworten zeigen ihre Punkte in einem eigenen goldenen Feld.
- **Team-Tafeln statt Glasfront-Podeste:** Die Podeste werden zu massiven Tafeln in Teamfarbe mit großer Punktzahl und einer Goldkante unten. Die Figuren stehen auf beleuchteten Sockeln, und der Name des Spielers, der gerade vorne steht, leuchtet in der Teamfarbe.
- **Eine Statusleiste:** Strikes, Topf und die Punkte dieser Runde einer Umfragebrett-Runde stehen auf dem Fernseher in einer gemeinsamen Leiste statt als lose Beschriftungen.
- **Raum-Code im Fallblatt-Stil:** Die Lobby am Fernseher zeigt den Raum-Code in großen Einzelziffern auf eigenen Tafeln. Darüber stehen die Schritte „Handy zücken · Seite öffnen · Code eingeben“, darunter der Einladungslink.
- **Handys im selben Stil:** Auf dem Handy bekommen Karten, Brett, Punktestand, Knöpfe und Eingabefelder dieselben Flächen: Glas, Chrom, Gold und Teamfarben. In der Runde ordnet Primetime das Handy neu: kompakte gemeinsame Punkteleiste oben, das Brett in zwei Spalten, darunter groß der Buzzer und ganz unten das eigene Team (Wunsch von Marc vom 17.12.).
- **Grenzen bleiben:** Kontrast von mindestens 4,5 zu 1, kein waagerechtes Scrollen bei 360 × 640, keine Überdeckung auf dem Fernseher und keine Bewegung bei abgeschalteten Animationen. Das gilt weiter für jeden Bildschirm.

Nicht Teil dieser Änderung:

- **Comic-Pop:** Es sieht genauso aus wie heute.
- **Countdown-Ring um den Buzzer und Admin-Menü hinter einem Knopf:** Das kommt als eigene Änderung. Comic-Pop behält den bisherigen Aufbau des Handys.
- Neue Show-Momente, Töne, Spielregeln oder Abläufe.
- Ein QR-Code in der Lobby.
- Die Seite des Hauptadmins.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `room-looks`: Die Beschreibung von Primetime in „Verfügbare Looks“ wechselt vom Show-Look mit Glasfront-Podesten zum Broadcast-Look: LED-Wand, Kopfleiste, Glas-Karten mit Goldkante, Chrom-Kacheln, Team-Tafeln, Statusleiste und Fallblatt-Code; neue Anforderung „Brett und Tafeln im Broadcast-Look“. Die Vorlage sind die Entwürfe von Vorschlag C in Issue #18.
- `spectator-display`: Der Fernseher zeigt in Primetime eine Kopfleiste mit Runde, Spielart und Raum-Code. In der Lobby zeigt er den Raum-Code in Einzelziffern samt Beitrittsschritten.

## Impact

- **Oberfläche:** das Erscheinungsbild von Primetime auf allen Seiten von Spielern und Fernseher, also die Bühne, die Flächen, das Brett, die Podeste, die Lobby und die Kopfleiste am Fernseher. Dazu kommen die bestehenden Tests für Kontrast, Überdeckung und Größen sowie neue Tests für Kopfleiste und Fallblatt-Code.
- **Nicht betroffen:** Server, Nachrichten, Spielablauf, Comic-Pop, Töne und Show-Momente.
