# Proposal

Issue: #32

## Why

Auf der Startseite steht die Figur heute klein (64 Bildpunkte breit) im Formular „Raum eröffnen“, mit einem Textknopf „Figur bearbeiten“ daneben. Dabei ist die Figur das, womit sich ein Spieler auf der Bühne zeigt, und mit dem Pixel-Look (#31) wird sie zum Markenzeichen des Abends. Auf der Startseite und der Beitrittsseite soll sie deshalb groß und als Blickfang dastehen, ohne Einstellungen daneben. Wer sie ändern will, tippt sie an und bekommt die Einstellungen in einem Dialog. Beide Wege zum Raum (eröffnen und beitreten) sollen dabei gleich aussehen.

Marc hat am 17.12.2026 entschieden: Nur die Einstellungen der Figur kommen in den Dialog. Spitzname, Team und alles andere bleiben auf der Seite, wie sie sind.

## What Changes

- **Große Figur statt kleiner Figur mit Textknopf:** Im Formular „Raum eröffnen“ der Startseite und im Formular „Beitreten“ der Beitrittsseite steht die Figur groß und mittig als erstes Element des Formulars, über dem Spitznamen. Neben ihr stehen keine Teile des Baukastens, keine Auswahlfelder und kein Textknopf.
- **Die Figur selbst öffnet den Dialog:** Die große Figur ist ein Knopf mit dem zugänglichen Namen „Figur bearbeiten“ und einem kleinen Stift-Zeichen an der Figur, damit man sieht, dass man sie antippen kann. Der Knopf öffnet den bekannten Dialog „Figur“ mit dem Baukasten; „Fertig“ übernimmt, „Abbrechen“ und Escape verwerfen wie heute.
- **Bedienbar mit Tastatur und Screenreader:** Der Knopf ist mit Tab erreichbar und mit Enter und Leertaste auszulösen. Im Dialog bleibt der Fokus im Dialog, Escape schließt ihn, und danach steht der Fokus wieder auf der Figur.
- **Gewählte Figur wird verwendet:** Nach „Fertig“ zeigt die große Figur sofort die neue Wahl, und mit genau dieser Figur wird der Raum eröffnet oder betreten. Das Merken auf dem Gerät und das Vorausfüllen aus dem Konto bleiben, wie sie sind.

Nicht Teil dieser Änderung:

- Spitzname, Team, Raum-Code und Konto wandern nicht in einen Dialog und ändern sich nicht (Entscheidung Marc).
- Der Inhalt des Baukastens, die angebotenen Teile und die Prüfung der Figur auf dem Server bleiben, wie sie sind.
- Der Zeichenstil der Figur. Den Pixel-Stil bringt #31; die große Figur zeigt einfach die Figur, wie sie gerade gezeichnet wird.
- Der neue Aufbau der Startseite mit Spielkatalog (#5). Diese Änderung legt nur fest, wie die Figur im Formular „Raum eröffnen“ aussieht; #5 übernimmt das Formular samt Figur.
- Die Figur in der Lobby, auf der Bühne und auf dem Hauptbildschirm.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `player-avatars`: „Figur bauen“ macht die Figur selbst zum Knopf, der den Dialog „Figur“ öffnet. Neu kommen hinzu: „Nur die Figur auf Start- und Beitrittsseite“ (groß, ohne Einstellungen daneben), „Figur im Dialog übernehmen oder verwerfen“ (Fertig, Abbrechen, Escape, Verwendung beim Eröffnen und Beitreten) und „Dialog der Figur mit Tastatur und Screenreader“.

## Impact

- **Oberfläche:** das gemeinsame Feld der Figur, das Startseite und Beitrittsseite über das Formular für den Platz nutzen. Dasselbe Feld nutzt die Profilseite; sie bekommt die große Figur mit.
- **Tests:** Komponententests des Felds und der beiden Seiten, Browser-Tests, die den Dialog über „Figur bearbeiten“ öffnen. Der zugängliche Name des Knopfs bleibt „Figur bearbeiten“, damit die Hilfen der Browser-Tests weiter passen.
- **Server und Protokoll:** keine Änderung.
- **Zusammenhang mit anderen Issues:** #31 (Figuren im Pixel-Stil) zeichnet die große Figur später im Pixel-Stil; #5 (Startseite mit Spielkatalog) baut die Startseite um und übernimmt das Formular „Raum eröffnen“ mit der großen Figur. Beide können vor oder nach dieser Änderung landen.
