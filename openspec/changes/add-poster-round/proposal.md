# Proposal

## Why

FriendsDuel hat bisher nur die Testrunde und, parallel in Arbeit, das Umfragebrett. Für einen abwechslungsreichen Abend fehlt ein schneller Raterunden-Typ, der vom Bild lebt statt vom Text: Ein Filmplakat erscheint erst unkenntlich und wird nach und nach deutlicher, und wer den Film zuerst erkennt, holt Punkte für sein Team. Filme und Plakate soll die Runde nicht selbst pflegen müssen. Sie kommen aus der frei nutzbaren Filmdatenbank TMDB (The Movie Database), die auch deutsche Titel liefert.

Die Runde funktioniert nur, wenn das Bild vor dem Aufdecken wirklich verdeckt ist. Ein Spieler darf den Titel nicht in den Daten seines Geräts finden und das unverpixelte Plakat nicht vorab laden oder aus einer verpixelten Fassung zurückrechnen können. Sonst wäre die Regel „Verdeckte Inhalte bleiben verdeckt“ der Plattform verletzt.

## What Changes

- **Neuer Rundentyp „Filmplakate“:** Ein Playlist-Eintrag spielt mehrere Plakate nacheinander, standardmäßig 5. Jedes Plakat beginnt unkenntlich und deckt sich über eine einstellbare Dauer bis zum scharfen Bild schrittweise auf.
- **Drei Arten des Aufdeckens, je Runde einstellbar:** verpixelt (das Bild wird immer schärfer), Kacheln (es kommen immer mehr Ausschnitte dazu) oder beides kombiniert.
- **Buzzern und Titel tippen:** Jeder Spieler beider Teams darf buzzern. Wer zuerst buzzert, tippt den Filmtitel auf seinem Handy. Ist er richtig, bekommt sein Team die Punkte, und alle sehen Plakat und Titel. Ist er falsch, ist dieser Spieler für dieses Plakat gesperrt, und das Bild deckt sich weiter auf.
- **Je früher richtig, desto mehr Punkte:** Die Punkte für ein Plakat sinken mit jeder Aufdeckstufe.
- **Auswahl als Hilfe:** Zunächst gibt es nur Freitext. Ab einem einstellbaren Zeitpunkt erscheint eine Auswahl von Titeln, zum Beispiel 4, unter denen der richtige ist. Eine richtige Antwort bringt dann nur noch wenige Punkte. Ob die Hilfe kommt, ab wann und wie viele Titel sie zeigt, ist einstellbar.
- **Toleranter Titelabgleich:** Getippte Titel werden ohne Rücksicht auf Groß- und Kleinschreibung, Umlaute, führende Artikel, Satzzeichen und kleine Tippfehler erkannt. Gefragt ist der deutsche Titel, der Originaltitel gilt ebenfalls als richtig.
- **Filmauswahl einstellbar:** Standard sind populäre Filme. Wahlweise lässt sich auf ein Jahrzehnt oder ein Genre eingrenzen.
- **Einstellungen im Menü des Raum-Admins:** Die Einstellungen des Rundentyps erscheinen über den vorhandenen Weg je Rundentyp im Abschnitt „Spiele“ des Einstellungsmenüs aus `add-room-settings`. Sie gelten je Playlist-Eintrag und haben sinnvolle Standardwerte.
- **Betrieb mit TMDB-Schlüssel:** Der Betreiber hinterlegt einen TMDB-API-Schlüssel als Umgebungsvariable (`FRIENDSDUEL_TMDB_API_KEY`) in `.env`, `.env.example` und Compose. Ohne Schlüssel erscheint der Rundentyp nicht in der Auswahl. Ist TMDB während des Abends nicht erreichbar, endet die Runde ohne Punkte mit einem Hinweis, statt den Abend aufzuhalten.
- **Pflicht-Quellenangabe für TMDB:** Hinweis und TMDB-Logo sind sichtbar, wo die Runde gespielt wird, vor allem im Fuß der Fernseher-Ansicht.
- **Verdeckt bleibt verdeckt:** Kein Gerät erhält den Titel oder die Antwortauswahl, bevor sie aufgedeckt sind. Clients erhalten das Plakat nur in der Stufe, die gerade aufgedeckt ist, und können daraus keine schärfere Stufe gewinnen.
- **Tests ohne echtes TMDB:** Alle automatischen Tests laufen gegen eine nachgebaute TMDB-Schnittstelle.

Nicht Teil dieser Änderung:

- Das Umfragebrett und seine Regeln (`add-survey-board-round`). Beide Änderungen hängen nicht voneinander ab.
- Das Einstellungsmenü selbst (`add-room-settings`). Diese Änderung liefert nur die Einstellungen ihres Rundentyps.
- Eine nachträgliche Anerkennung falscher Titel durch den Raum-Admin („Doch richtig“).
- Serien, Schauspielerfotos oder andere Bildquellen als Kinofilm-Plakate von TMDB.
- Eine eigene Filmliste oder Pflege von Filmen in FriendsDuel und ein Vermerk gezeigter Filme über Neustarts hinweg.
- Ein Gleichstand-Entscheid innerhalb der Runde. Der Gleichstand am Abendende bleibt Sache der Plattform.
- Weitere Sprachen als Deutsch für Titel und Oberfläche.

## Capabilities

### New Capabilities

- `poster-round`: Der Rundentyp „Filmplakate“. Er umfasst die Auswahl der Filme aus TMDB, das schrittweise Aufdecken der Plakate (verpixelt, Kacheln oder kombiniert), Buzzern und Tippen des Titels samt Sperre nach Fehlern, den toleranten Titelabgleich, die Auswahl als Hilfe, die Punkte, die Einstellungen je Playlist-Eintrag, das Verbergen von Titel und unaufgedecktem Bild, die Verfügbarkeit nur mit TMDB-Schlüssel und die TMDB-Quellenangabe.

### Modified Capabilities

Keine. Die Plattform-Regeln aus `match-flow` („Vertrag für Rundentypen“, „Verdeckte Inhalte bleiben verdeckt“, „Zeitlimits laufen von selbst“) gelten unverändert. Der neue Rundentyp erfüllt sie und nutzt die Anforderungen, die `add-room-settings` in `match-flow` hinzufügt: „Eingaben in einer Runde“, „Zeit der Runde für Fristen und Weiterschalten“ und „Entfernte Spieler in der Runde“.

## Impact

- **Server:** ein neuer Rundentyp mit Einstellungen, Zustand, Sichten und Effekten, ein Zugang zu TMDB und eine Auslieferung der jeweils erlaubten Plakatstufe an die Geräte. Der Rundentyp nutzt den Vertrag, den `add-room-settings` vorher erweitert: getippte Antworten, Fristen in der Zeit der Runde und Weckzeitpunkte, die kein angezeigtes Zeitlimit sind. Am Vertrag selbst ändert diese Änderung nichts.
- **Oberfläche:** Bausteine des Rundentyps für Handy, Fernseher und Einstellungen. Das Antwortfeld für den Titel stellt die Plattform aus `add-room-settings`; der Rundentyp gibt ihm Platzhalter und Länge vor und macht die Titel der Hilfe antippbar. Die TMDB-Quellenangabe mit Logo.
- **Betrieb:** neue Umgebungsvariable `FRIENDSDUEL_TMDB_API_KEY` in `.env.example`, `compose.yaml` und README. Der Server braucht im Compose-Betrieb ausgehenden Zugang zu TMDB; bisher hängt er nur im internen Netz. Der Web-Container reicht die Plakatbilder an den Server weiter.
- **Tests:** eine nachgebaute TMDB-Schnittstelle für Server-, Browser- und Compose-Tests.
- **Dokumentation:** Das README beschreibt Schlüssel, Netz und Quellenangabe. `docs/rundentypen.md` bleibt unverändert; die genutzten Erweiterungen beschreibt `add-room-settings`.
- **Parallel zu `add-survey-board-round`:** Beide bauen auf demselben Vertrag aus `add-room-settings` auf und ändern dessen Dateien nicht. Gemeinsam berührt bleiben nur die Liste der Rundentyp-Bausteine im Web, das README und Hilfen der Browser-Tests; dort wird nur angehängt (design.md, Risiken). Den toleranten Abgleich hat jedes Spiel für sich.
- **Abhängigkeit:** `add-room-settings` wird vorher umgesetzt. Die Einstellungen dieses Rundentyps erscheinen in dessen Abschnitt „Spiele“, und es liefert den erweiterten Vertrag.
