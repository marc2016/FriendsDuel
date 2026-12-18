# Proposal

Issue: #28

## Why

FriendsDuel hat mit den Filmplakaten schon eine Runde, in der man ein Bild erkennen muss, bevor es ganz zu sehen ist. Sie ist an Filme und TMDB gebunden. Es fehlt eine Bilderrunde für alle, die mit Filmen wenig anfangen können, und eine, die mit dem Herauszoomen anders aussieht als das Aufdecken der Plakate: Ein Bild beginnt stark vergrößert auf einem kleinen Ausschnitt und zoomt langsam heraus, bis das ganze Motiv zu sehen ist. Wer erkennt, was es zeigt, buzzert und tippt die Antwort. Motive sind Alltagsgegenstände, Tiere, Sehenswürdigkeiten, Logos und berühmte Personen (Issue #28).

Damit sich an vielen Abenden nichts wiederholt, braucht die Runde einen großen Bestand an Motiven mit allen Antworten, die als richtig gelten. Diese Listen erzeugen wir selbst, in mehreren Paketen nach Thema. Die Bilder selbst dürfen wir nur zeigen, wenn ihre Lizenz das erlaubt; deshalb kommt jedes Bild aus einer freien Quelle mit nachgewiesener Lizenz und wird mit Urheber genannt. Alle Einträge werden vor dem Einsatz geprüft.

## What Changes

- **Neuer Rundentyp „Bildzoom“:** Ein Playlist-Eintrag spielt mehrere Bilder nacheinander, standardmäßig 5. Jedes Bild beginnt nach einem kurzen Countdown stark vergrößert auf einem Ausschnitt und zoomt in der eingestellten Zeit, standardmäßig 25 Sekunden, gleichmäßig heraus, bis es ganz zu sehen ist. Danach bleibt eine kurze Nachspielzeit.
- **Buzzern und Antwort tippen wie bei den Filmplakaten:** Wer zuerst buzzert, tippt allein binnen 20 Sekunden die Antwort, und der Zoom steht so lange still. Je früher richtig, desto mehr Punkte. Eine falsche Antwort sperrt den Spieler für dieses Bild, die anderen spielen weiter. Ein Stehlen durch das andere Team gibt es nicht.
- **Was als richtig gilt:** Zu jedem Bild gibt es eine Lösung und alle Antworten, die ebenfalls richtig sind (Synonyme, Schreibvarianten, Unterbegriffe, die genau passen). Oberbegriffe („Vogel“ statt „Eisvogel“) und häufige Verwechslungen gelten als falsch, auch wenn sie nur einen Tippfehler entfernt sind; alle sehen dann „zu allgemein“ oder „falsch“. Groß- und Kleinschreibung, Umlaute, Satzzeichen, Artikel und kleine Tippfehler werden wie bei den Filmplakaten toleriert.
- **Online und am Tisch:** Am Tisch zeigt der Hauptbildschirm das zoomende Bild groß mit Punktwert und Auflösung, das Handy ist Buzzer und Eingabefeld. Online zeigt jedes Gerät das Bild selbst. Auf allen Geräten läuft der Zoom gleichzeitig und gleich schnell, und das Bild ist geladen, bevor gebuzzert werden darf. Beide Modi sind dasselbe Spiel (`docs/spielmodi.md`).
- **Kein Vorab-Lesen:** Kein Gerät bekommt vor der Auflösung die Lösung, den Namen oder die Adresse der Bilddatei oder einen größeren Ausschnitt, als gleich zu sehen sein wird.
- **Bilder legal zeigen:** Die Bilder kommen von Wikimedia Commons und nur unter einer Lizenz, die Zeigen und Zuschneiden erlaubt: gemeinfrei, CC0, CC BY oder CC BY-SA. Urheber und Lizenz jedes Bildes erscheinen bei seiner Auflösung, und die Runde nennt Wikimedia Commons als Quelle. Personen sind nur Personen des öffentlichen Lebens, Logos nur solche, deren Bilddatei frei lizenziert ist.
- **Einstellungen je Playlist-Eintrag:** Zahl der Bilder, Paket und Sekunden bis das Bild ganz zu sehen ist, mit spielbaren Standardwerten.
- **Bildkatalog:** Ein eigener Katalog der Bilder mit Lösung, richtigen und falschen Antworten, Schwierigkeit, Bilddatei, Urheber, Lizenz und Bildmitte, gegliedert in Pakete nach Thema. Er wählt nie gezeigte Bilder zuerst und merkt sich, welche gezeigt wurden, wie der Fragenkatalog des Umfragebretts.
- **Inhaltspakete:** Fünf selbst erzeugte Pakete mit zusammen 725 Motiven liegen dieser Änderung als Entwurf bei: „Alltagsgegenstände“ (204), „Tiere“ (152), „Sehenswürdigkeiten“ (139), „Logos & Zeichen“ (99) und „Berühmte Persönlichkeiten“ (131). Erzeugt sind Motive und Antworten; die Bilddatei mit Urheber und Lizenz wird bei der Durchsicht je Motiv auf Commons ausgewählt und eingetragen. Nur geprüfte Einträge mit freier Lizenz kommen in den Startbestand.

Nicht Teil dieser Änderung:

- Eine Variante der Filmplakate mit Herauszoomen oder Filmplakate im Bildkatalog. Die Filmplakate bleiben, wie sie sind.
- Eigene Uploads von Bildern durch Gastgeber oder Hauptadmin und eine Pflege-Seite für den Bildkatalog in der App. Wie beim Fragenkatalog werden Einträge bis dahin direkt in der Datenbank geändert.
- Bilder aus anderen Quellen als Wikimedia Commons, auch keine Profilbilder von Personen aus TMDB.
- Stehlen durch das andere Team, eine Hilfe mit Auswahl wie bei den Filmplakaten und anerkennen einer Antwort durch den Raum-Admin.
- Ein Download der Bilder in dieser Änderung: Erzeugt werden nur Listen und Antworten.
- Inhalte in anderen Sprachen als Deutsch.

## Capabilities

### New Capabilities

- `picture-zoom-round`: Der Rundentyp „Bildzoom“. Er umfasst Einstellungen, Countdown und Herauszoomen eines Bildes, Buzzern und Antworten, Abgleich der Antwort mit richtigen und falschen Antworten, Sperre nach falscher Antwort, Nachspielzeit, Punkte, Auflösung mit Urheber und Lizenz, gleichen Stand auf allen Geräten, das Verbergen von Lösung und Bild, Sichten in beiden Spielmodi, die Quellenangabe und das Verhalten, wenn Bilder nicht geladen werden können, sowie bei Anhalten, Entfernen und Neustart.
- `picture-catalog`: Der Bildkatalog mit Paketen, Startbestand aus den geprüften Inhaltspaketen, Gültigkeit eines Eintrags einschließlich erlaubter Lizenzen, Ein- und Ausschalten, Auswahl in der Reihenfolge „nie gezeigt zuerst“ und Vermerk gezeigter Bilder.

### Modified Capabilities

Keine. Die Plattform-Regeln aus `match-flow` gelten unverändert, und die Filmplakate (`poster-round`) und der Fragenkatalog (`question-catalog`) bleiben, wie sie sind.

## Impact

- **Server:** ein neuer Rundentyp mit Einstellungen, Zustand, Sichten und Effekten nach dem Vertrag aus `docs/rundentypen.md`, ein Weg zum Laden und Zuschneiden der Bilder nach dem Muster der Plakatbilder und ein neuer Katalog mit eigenen Tabellen und Startbestand.
- **Oberfläche:** Bausteine des Rundentyps für Handy, Fernseher und Einstellungen, darunter die Zoom-Anzeige.
- **Betrieb:** Der Server braucht während einer Runde Zugriff auf Wikimedia Commons. Ohne Zugriff endet die Runde mit Hinweis ohne Punkte.
- **Inhalte:** fünf Inhaltspakete als Entwurf in dieser Änderung (`inhaltspakete/`), mit einer Liste zur Durchsicht. Erst die geprüften Einträge gehen in den Startbestand.
- **Dokumentation:** README (Herkunft und Lizenzen der Bilder, Zugriff auf Commons, Bildkatalog liegt in der Datenbank und wird mit gesichert).
- **Abhängigkeiten:** keine vorgezogene Änderung am Vertrag. `docs/spielmodi.md` aus Issue #6 beschreibt die beiden Spielmodi. Das Schätzduell (#24) macht die Auswahlregel des Fragenkatalogs generisch; wer zuerst umsetzt, macht das, der andere nutzt es.
