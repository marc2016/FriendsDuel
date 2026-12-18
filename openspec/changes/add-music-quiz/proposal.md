# Proposal

Issue: #22

## Why

FriendsDuel hat mit Filmplakaten und Umfragebrett Runden zum Sehen und Lesen, aber keine zum Hören. Ein Musikquiz ist der Klassiker für einen Spieleabend: Ein kurzer Ausschnitt eines Liedes läuft, wer es erkennt, buzzert und nennt den Titel. Je früher man es erkennt, desto mehr Punkte. Die Spielidee passt zu den bestehenden Buzzer-Runden und zur geplanten Sprachantwort nach dem Buzzer (Issue #8).

Anders als bei den anderen Runden ist der Inhalt hier Musik, die FriendsDuel nicht selbst besitzt. Die Ausschnitte müssen aus einer Quelle kommen, die das Abspielen erlaubt, ohne dass der Betreiber Musikdateien sammelt. Außerdem muss der Ton auf allen Geräten zur selben Zeit beginnen, sonst gewinnt die schnellere Leitung, und Browser spielen Ton erst nach einer Berührung ab. Damit sich an vielen Abenden nichts wiederholt, braucht die Runde einen großen Bestand an Liedern mit allen Antworten, die als richtig gelten. Diese Liedlisten erzeugen wir selbst, in mehreren Paketen nach Jahrzehnt und Genre, und sie werden vor dem Einsatz geprüft.

## What Changes

- **Neuer Rundentyp „Musikquiz“:** Ein Playlist-Eintrag spielt mehrere Lieder nacheinander, standardmäßig 5. Zu jedem Lied läuft erst ein Ausschnitt von 2 Sekunden, und wer nicht erkennt, hört danach längere Ausschnitte von 5, 10 und 20 Sekunden, jeweils vom selben Anfang. Je früher gebuzzert wird, desto mehr Punkte: 40, 30, 20 oder 10.
- **Buzzern und Antwort tippen:** Wer zuerst buzzert, hat 20 Sekunden für den Titel, und der Ton verstummt auf allen Geräten. Richtig bringt seinem Team die Punkte der Stufe. Falsch sperrt ihn für dieses Lied, und für die anderen geht es mit der nächsten, längeren Stufe weiter, wie bei den Filmplakaten. Ein Stehlen durch das andere Team gibt es nicht.
- **Titel oder Interpret:** Je Eintrag stellt der Raum-Admin ein, ob nur der Titel zählt (Standard) oder auch der Interpret.
- **Toleranter Abgleich:** Wie bei den Filmplakaten zählen Schreibweisen ohne Rücksicht auf Groß- und Kleinschreibung, Umlaute, Satzzeichen, Artikel und kleine Tippfehler. Dazu kommen Zusätze, die bei Liedern üblich sind („Remastered“, „Radio Edit“, „feat. …“, Klammerzusätze), und die Varianten, die das Inhaltspaket zu jedem Lied nennt. Der Raum-Admin kann in der Auflösung eine falsch gewertete Antwort nachträglich anerkennen.
- **Auflösung:** Nach jedem Lied sehen alle Titel, Interpret, Jahr und Cover, und das Lied läuft weiter. Die Auflösung nennt Deezer als Quelle mit einem Link zum Lied.
- **Online und am Tisch:** Am Tisch kommt die Musik vom Hauptbildschirm, der Restzeit, eine Animation, Punkte und am Ende Titel und Cover zeigt; die Handys sind Buzzer und Eingabefeld. Online spielt jedes Gerät den Ausschnitt selbst. Beide Modi sind dasselbe Spiel (`docs/spielmodi.md`). Wo der Ton spielt, stellt der Raum-Admin je Eintrag ein („auf jedem Gerät“ oder „nur auf dem Hauptbildschirm“); jedes Handy kann den Ton für sich ein- oder ausschalten.
- **Gleicher Start für alle:** Vor jedem Ausschnitt gibt es einen kurzen Vorlauf, in dem alle Geräte ihn laden; dann beginnt er überall im selben Moment. Ein Gerät, das zu spät fertig ist, steigt an der laufenden Stelle ein und bekommt keinen Vorsprung.
- **Ton freischalten:** Vor dem ersten Lied einer Runde bittet jedes Gerät, das Ton spielen soll, um eine Berührung. Der Vorlauf des ersten Liedes ist dafür länger.
- **Verdeckt bleibt verdeckt:** Titel, Interpret, Jahr, Cover und alles, woran man das Lied bei Deezer erkennt, erreichen kein Gerät vor der Auflösung. Ein Gerät bekommt immer nur den Ausschnitt der laufenden Stufe, nie einen längeren.
- **Hörproben von Deezer:** Die Ausschnitte stammen aus den 30-Sekunden-Hörproben der Deezer-API, die keinen Schlüssel braucht. Der Server holt die Hörprobe eines Liedes, wenn es gespielt wird, und speichert sie nicht dauerhaft. Der Hauptadmin schaltet das Musikquiz im Admin-Bereich ausdrücklich ein, nachdem er die Nutzungsbedingungen von Deezer gelesen hat; anfangs ist es aus.
- **Katalog der Lieder:** Ein eigener Katalog mit Titel, Interpret, Jahr, Schwierigkeit, weiteren richtigen Titeln und Interpreten, häufigen Verwechslungen und der Kennung bei Deezer, gegliedert in Pakete. Der Raum-Admin wählt je Eintrag ein Paket oder alle und eine Schwierigkeit oder gemischt. Der Katalog wählt nie gespielte Lieder zuerst und merkt sich, welche gespielt wurden und bei welchen die Hörprobe fehlte.
- **Inhaltspakete:** Sieben selbst erzeugte Pakete mit zusammen 701 Liedern liegen dieser Änderung als Entwurf bei: „Hits der 80er“, „Hits der 90er“, „Hits der 2000er & 2010er“, „Deutsche Hits“, „Schlager & Party“, „Film- & Serienmusik“ und „Klassiker der 50er bis 70er“. Sie werden auf Fakten, Dubletten und Schwierigkeit geprüft und mit der Deezer-Kennung jedes Liedes ergänzt, bevor sie in den Startbestand kommen.

Nicht Teil dieser Änderung:

- Ein eigenständiges Spiel außerhalb eines FriendsDuel-Abends. Das Musikquiz ist ein Rundentyp der Playlist.
- Eigene MP3-Dateien, die ein Admin hochlädt, und das Anbinden der eigenen Musikbibliothek. Beides kann später als weitere Quelle dazukommen.
- Andere Musikdienste. Spotify bietet für neue Apps keine Hörproben mehr, und Apples Bedingungen erlauben Hörproben nicht zur Unterhaltung.
- Stehlen durch das andere Team nach einer falschen Antwort.
- Die Antwort per Sprache. Sie kommt mit Issue #8 für alle Rundentypen und nutzt dasselbe Antwortfeld.
- Eine Pflege-Seite für Lieder in der App. Wie beim Fragenkatalog werden Lieder bis dahin direkt in der Datenbank geändert.
- Inhalte in anderen Sprachen als Deutsch.

## Capabilities

### New Capabilities

- `music-quiz-round`: Der Rundentyp „Musikquiz“. Er umfasst Verfügbarkeit, Einstellungen, Ablauf eines Liedes mit Vorlauf und Stufen, gleichzeitigen Start der Ausschnitte, Buzzern und Antwort, Sperre nach falscher Antwort, Abgleich der Antwort, Punkte, Auflösung mit Quellenangabe, nachträgliches Anerkennen, Ton auf Hauptbildschirm und Handys mit Freischalten, Sichten in beiden Spielmodi, das Verbergen von Lied und längeren Ausschnitten, Verhalten bei fehlender Hörprobe und Ausfall von Deezer sowie bei Anhalten, Entfernen und Neustart.
- `music-catalog`: Der Katalog der Lieder mit Paketen, Startbestand aus den geprüften Inhaltspaketen, Gültigkeit eines Liedes, Ein- und Ausschalten, Auswahl nach Paket und Schwierigkeit in der Reihenfolge „nie gespielt zuerst“, Vermerk gespielter Lieder und fehlender Hörproben.

### Modified Capabilities

- `spectator-display`: „Ton am Fernseher“ verlangt bisher, dass die Ansichten der Spieler stumm bleiben. Das gilt künftig für die Klänge der Show-Momente; die Ausschnitte des Musikquiz dürfen auch Handys abspielen.
- `site-admin`: Der Abschnitt „Einstellungen“ bekommt den Schalter für das Musikquiz mit Hörproben von Deezer, mit einem Startwert aus der Server-Konfiguration wie die Testrunde.

## Impact

- **Server:** ein neuer Rundentyp mit Einstellungen, Zustand, Sichten und Effekten nach dem Vertrag aus `docs/rundentypen.md`, ein Zugriff auf die Deezer-API mit Zwischenspeicher im Arbeitsspeicher, eine Adresse, über die Geräte den Ausschnitt der laufenden Stufe abrufen, ein neuer Katalog mit eigenen Tabellen und Startbestand, ein weiterer Schalter in den Einstellungen des Hauptadmins. Der Titelabgleich der Filmplakate wird zu einem gemeinsamen Baustein, ohne dass sich sein Verhalten für die Filmplakate ändert.
- **Oberfläche:** Bausteine des Rundentyps für Handy, Fernseher und Einstellungen, ein Abspieler für die Ausschnitte mit Freischalten und Schalter je Gerät, der Schalter im Admin-Bereich. Buzzer und Antwortfeld stellt die Plattform.
- **Vertrag:** keine Änderung. Der gleichzeitige Start läuft über einen Effekt der Runde, den alle Geräte im selben Moment bekommen.
- **Inhalte:** sieben Inhaltspakete als Entwurf in dieser Änderung (`inhaltspakete/`), mit einer Liste zur Durchsicht. Erst die geprüften Pakete mit Deezer-Kennung gehen in den Startbestand.
- **Recht und Betrieb:** Der Betreiber prüft vor dem Einschalten die aktuellen Nutzungsbedingungen von Deezer. README und Admin-Bereich weisen darauf hin, dass die Hörproben von Deezer kommen und das Musikquiz für den privaten Spieleabend gedacht ist.
- **Dokumentation:** README (Lieder liegen in der Datenbank und werden mit gesichert; Hinweis zu Deezer).
- **Abhängigkeiten:** keine vorgezogene Änderung. `docs/spielmodi.md` aus Issue #6 beschreibt die beiden Spielmodi. Die Sprachantwort aus Issue #8 wirkt ohne Zutun auch hier. Parallel zum Schätzduell (#24) und „Mehrheit gewinnt“ (#29), die ebenfalls eigene Kataloge anlegen.
