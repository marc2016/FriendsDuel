# Tasks

## 1. Der Fernseher zeigt Primetime als Fernsehstudio mit Glas-Karten, Chrom-Brett und Team-Tafeln

- [x] 1.1 Studio-Hintergrund in `PrimetimeBackdrop`: gewölbte LED-Wand, drei Lichtkegel, Boden mit goldener Horizontlinie und rotes bzw. blaues Licht von den Teamseiten. Alle Teile sind dekorativ, und Bewegung gibt es nur bei `motion-safe:`. Prüfbar: bestehende Backdrop-Tests grün, und ohne Animationen bewegt sich nichts.
- [x] 1.2 Primetime-Bausteine in `web/src/index.css` unter `[data-look='primetime']`: Glas-Karte mit abgeschrägten Ecken und Goldkante (`.panel`, `.panel-lit`), Chrom-Kachel (`.panel-quiet`), Gold-Sechseck für Brett-Nummern, Team-Tafel (`.panel-team`/`.podium-desk`), Gold- und Zweitknöpfe sowie eingelassene Eingabefelder. Alles nach `docs/ui-vorschlaege/profi/mock.css`. Prüfbar: Fernseher und Handy entsprechen den Entwürfen, und Comic-Pop sieht aus wie vorher.
- [x] 1.3 Brett des Umfragebretts auf Fernseher und Handy: Verdeckte Felder zeigen nur die Nummer im Sechseck, aufgedeckte zeigen Nummer, Text und Punkte im abgesetzten Goldfeld. Die untere Zeile von `StudioScene` (Strikes, Topf, Punkte dieser Runde) steht in Primetime als eine Statusleiste. Prüfbar: Unit-Tests für verdeckte und aufgedeckte Felder in beiden Looks.
- [x] 1.4 Team-Tafeln in `TeamPodium`: Die Figuren stehen auf einem dekorativen, beleuchteten Sockel (in Comic-Pop unsichtbar), und der Name eines Spielers im Scheinwerfer leuchtet in Primetime in Teamfarbe. Prüfbar: Unit-Tests für Sockel (dekorativ) und Markierung des Namens.
- [x] 1.5 Grenzen in Primetime und Comic-Pop halten: Kontrast mindestens 4,5:1, keine Überdeckung am Fernseher, kein waagerechtes Scrollen bei 360 × 640, Größe der Rundenansicht und Podeste neben der Mitte. Prüfbar: komplette E2E-Suite grün, ohne einen Test zu lockern.

## 2. Der Fernseher zeigt in Primetime eine Kopfleiste mit Runde, Rundentyp und Raum-Code

- [x] 2.1 Kopfleiste in `SpectatorStage` für Primetime: links das Logo, in der Mitte während einer Runde „Runde N von M“ mit Multiplikator und darunter der Name des Rundentyps aus `room.roundTypes`, in Pause und Ergebnis ohne Rundentyp, rechts der Raum-Code als gold-schwarzes Schild. In Primetime entfällt die Rundenzeile von `SpectatorRound`, und das Rundenstart-Band bleibt sichtbar. Comic-Pop zeigt Kopfzeile und Rundenzeile wie bisher. Bei unbekanntem Rundentyp steht nur die Runde da. Prüfbar: Unit-Tests für beide Looks, Pause, Ergebnis und unbekannten Rundentyp.
- [x] 2.2 Die Kopfleiste auf 1920 × 1080 absichern, auch mit 12 Spielern (8 in Rot): Sie überdeckt weder Figuren noch Team-Tafeln noch die Runde, und nichts scrollt. Prüfbar: E2E-Szenarien „Runde läuft“ und „Viele Spieler“ grün.

## 3. Die Lobby am Fernseher zeigt in Primetime den Raum-Code im Fallblatt-Stil mit Beitrittsschritten

- [x] 3.1 Lobby in `SpectatorPage` für Primetime: Jedes Zeichen des Raum-Codes steht auf einer eigenen Tafel. Bildschirmleser hören den Code als ein Wort. Darüber stehen die Schritte „Handy zücken“, „Seite öffnen“ und „Code eingeben“, darunter der Einladungslink. Comic-Pop zeigt die Lobby wie bisher. Prüfbar: Unit-Tests für beide Looks und E2E-Szenario „Raum-Code in Einzelzeichen“ inklusive Kontrast.

## 4. Das Handy zeigt in Primetime Brett und Buzzer als Hauptsache

- [x] 4.1 `MatchPage`, `Board`, `Scene` und `Buzzer` bekommen Klassen, über die Primetime die Reihenfolge, die gemeinsame Punkteleiste, das zweispaltige Brett und den großen Buzzer per CSS setzt. Comic-Pop bleibt unverändert. Prüfbar: E2E-Szenarien „Buzzer groß und im Blick“ und „Comic-Pop bleibt beim alten Aufbau“.

## 5. Primetime auf allen Bildschirmen geprüft und dokumentiert

- [ ] 5.1 Vorher- und Nachher-Screenshots von Lobby, Umfragebrett, Filmplakaten, Pause und Ergebnis auf Fernseher und Handy in beiden Looks: Primetime entspricht Vorschlag C, Comic-Pop ist unverändert. Abweichungen werden behoben, und `README.md` bzw. `docs/` beschreiben den Look, wo sie Primetime erwähnen. Prüfbar: Die Screenshots hängen am PR.
