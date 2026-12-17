# Proposal

Issue: #31

## Why

Mit dem Pixel-Look (Issue #34, PR #38) sieht der Standard-Look von FriendsDuel aus wie ein Retro-Arcade-Spiel: grobe Pixel, harte Kanten, nichts ist rund. Nur die Spielerfiguren passen nicht dazu. Sie werden mit weichen Kurven, Kreisen und Ellipsen gezeichnet und wirken auf der Pixel-Bühne wie aus einem anderen Spiel. Die Entwürfe zum Pixel-Look (`docs/ui-vorschlaege/pixel/`) zeigen die Figuren schon als Retro-Spielfiguren aus sichtbaren Pixeln.

Marc hat am 17.12.2026 entschieden: Der Pixel-Stil **ersetzt** die heutige Zeichnung der Figuren, ohne Auswahl zwischen alt und neu, und an der Figur ist **alles eckig, nichts rund**.

## What Changes

- **Figuren aus Pixeln:** Jede Figur wird auf einem festen Raster aus gleich großen, quadratischen Pixeln gezeichnet und ohne Glättung vergrößert, damit sie auf Fernseher und Handy scharf bleibt.
- **Nichts rund an der Figur:** Kopf, Körper, Arme, Füße, Haare, Kopfbedeckungen, Brille, Sonnenbrille, Bart, Sommersprossen, Schal und Bodenschatten bestehen nur aus waagerechten und senkrechten Kanten. Keine Kurven, keine runden Ecken, keine Kreise. Auch die Stufe „rund“ ist nur breiter und eckig.
- **Gleiche Teile, nur anderer Zeichenstil:** Jedes Teil aus dem Baukasten (vier Stufen, zehn Hautfarben, zwölf Frisuren und Kopfbedeckungen, acht Haarfarben, sechs Oberteile, zwölf Oberteilfarben, vier Extras) bekommt eine Pixel-Fassung. Gespeicherte Figuren in Räumen und Konten bleiben gültig und sehen danach im Pixel-Stil aus.
- **Jede erlaubte Figur ist sauber:** Jede Kombination, die der Server annimmt, wird vollständig gezeichnet: kein Teil fehlt, kein Teil verdeckt das Gesicht oder den Schal, wo es das nicht soll.
- **Farben und Teamschal bleiben erkennbar:** Die Farben des Baukastens bleiben dieselben, und der Schal trägt weiter die Farbe des Teams.
- **Stimmungen und Bewegungen in Pixeln:** Die vier Gesichter (normal, Freude, Schreck, traurig) und die erhobenen Arme bei Freude gibt es als Pixel-Bilder. Wippen und Sprung auf die Bühne bewegen die Figur in ganzen Pixelschritten. Abgeschaltete Animationen werden weiter beachtet.
- **Überall und in jedem Look:** Die Pixel-Figur erscheint überall, wo heute eine Figur steht: in der Vorschau des Baukastens, neben dem Spitznamen beim Eröffnen, Beitreten und im Profil, auf den Podesten in Lobby, Runde, Rundenpause und Ergebnis, auf Handy und Fernseher. Sie gilt in allen drei Looks; der Look bestimmt nur Konturfarbe, Licht und Schatten.
- **Alte Zeichnung entfernt:** Die Kurven-Zeichnung der Figur verschwindet ganz.

Online und am Tisch (`docs/spielmodi.md`) ändert sich nichts am Ablauf: Die Figur sieht auf dem eigenen Gerät, auf den Handys der anderen und auf dem Hauptbildschirm gleich aus, nur verschieden groß.

Nicht Teil dieser Änderung:

- Neue Teile, neue Farben oder neue Extras für den Baukasten. Es bleiben genau die Teile, die der Server heute kennt.
- Änderungen an Server, Protokoll oder gespeicherten Daten. Die Figur besteht weiter aus denselben Angaben.
- Eine Wahl zwischen altem und neuem Stil, je Spieler oder je Look.
- Ein neuer Aufbau des Baukastens oder der Startseite. Dass die Startseite nur die Figur groß zeigt und die Einstellungen in einem Dialog öffnet, regelt Issue #32 mit eigener Spec.
- Bedienelemente des Baukastens (Farbfelder, Auswahlknöpfe). Nur die Figur selbst wird eckig; wie Bedienelemente im Pixel-Look aussehen, regelt der Look.
- Neue Stimmungen, neue Bewegungen oder Bildfolgen für Stimmungen.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `player-avatars`: Neue Anforderungen an den Zeichenstil der Figur (Pixel-Raster, nichts rund, jede erlaubte Kombination vollständig, Farben und Teamschal erkennbar, Stimmungen als Pixel-Bilder). Die Anforderung „Figuren bewegen sich auf der Bühne“ verlangt Bewegung in ganzen Pixelschritten.
- `room-looks`: Die Anforderung „Der Look gilt für alle Bildschirme des Raums“ sagt, dass Figuren in jedem Look im Pixel-Stil erscheinen und der Look nur Konturfarbe, Licht und Schatten bestimmt.

## Impact

- **Oberfläche:** die Zeichnung der Figur in `web/src/avatar/` (Figur, Haare, Oberteile, Linien) wird durch eine Pixel-Zeichnung ersetzt; die Bewegungen der Figur und die Look-Variablen der Figur in `web/src/index.css` passen sich an. Alle Stellen, die die Figur zeigen, nutzen sie unverändert weiter.
- **Server, Protokoll, Datenbank:** keine Änderung.
- **Tests:** die Tests der Figur und des Baukastens, die heute auf Kurven-Formen schauen, prüfen künftig die Pixel-Zeichnung; dazu ein Test über alle erlaubten Kombinationen.
- **Vorlage:** die Pixel-Figuren aus `docs/ui-vorschlaege/pixel/` (Lobby-Entwurf).
- **Abhängigkeiten:** keine harten. Issue #32 (Figur groß auf der Startseite, Einstellungen im Dialog) läuft parallel und zeigt die Figur groß; beide Änderungen lassen sich in beliebiger Reihenfolge umsetzen. Die noch nicht archivierten Änderungen `add-pixel-look` und `add-broadcast-primetime-look` ändern andere Anforderungen von `room-looks`.
