# Proposal

Issue: #9

## Why

Der Raum-Admin stellt den Abend heute im Einstellungsmenü zusammen: Im Abschnitt Playlist wählt er einen Rundentyp aus einer Liste, fügt ihn hinzu, entfernt, sortiert um und setzt den Multiplikator; die Einstellungen jedes Eintrags stehen getrennt davon im Abschnitt Spiele. Der Abend spielt die Einträge immer in dieser Reihenfolge, und die Lobby zeigt allen die ganze Playlist.

Das reicht für einen schnellen Abend, aber nicht für einen, den jemand vorbereitet: Wer den Abend plant, sieht nicht, welche Spiele es gibt und worum es darin geht, muss für jeden Eintrag zwischen zwei Abschnitten wechseln und kann den Abend weder dem Zufall überlassen noch zur Überraschung machen. Spiele mit Cover und Beschreibung (#10) und eine Spielübersicht auf der Startseite (#5) entstehen gerade; ein Editor, der diese Spiele wie eine Bibliothek anbietet, macht aus der Playlist das Programm eines Spieleabends (Issue #9).

## What Changes

- **Ein Editor für den ganzen Abend:** Der Abschnitt Playlist öffnet eine große Ansicht, keinen kleinen Dialog. Auf der einen Seite steht die **Spielebibliothek** mit jedem Spiel als Karte mit Cover, Name und Kurzbeschreibung (aus #10), auf der anderen **der Abend**, also die Playlist. Oben stehen die Einstellungen des Abends als Ganzes.
- **Ziehen und Ablegen:** Spiele werden aus der Bibliothek an eine Stelle der Playlist gezogen und innerhalb der Playlist umsortiert. Dasselbe Spiel darf mehrmals vorkommen.
- **Einträge direkt im Editor einstellen:** Jeder Eintrag lässt sich im Editor öffnen, mit dem Formular seines Rundentyps und dem Multiplikator. Der getrennte Abschnitt Spiele entfällt.
- **Auf dem Handy ohne Ziehen:** Ein Tipp auf ein Spiel fügt es am Ende an, Einträge lassen sich mit Knöpfen nach oben und unten verschieben. Diese Knöpfe gibt es auch am großen Bildschirm, damit der Editor ohne Maus bedienbar bleibt.
- **Reihenfolge des Abends:** „Feste Reihenfolge“ spielt die Einträge so, wie der Raum-Admin sie angeordnet hat (wie heute). „Glücksrad“ dreht vor jedem Spiel ein Rad mit allen noch nicht gespielten Einträgen; der Eintrag, auf dem es landet, wird gespielt und verlässt das Rad. Jeder Eintrag ist gleich wahrscheinlich. Der Server entscheidet das Ergebnis, bevor das Rad dreht, sodass alle dasselbe sehen und niemand es vom eigenen Gerät aus beeinflussen kann. Das Rad dreht sich am Tisch auf dem Hauptbildschirm und online auf jedem Gerät (`docs/spielmodi.md`), synchron.
- **Wer das Rad dreht:** Das Rad dreht sich, wo heute die nächste Runde beginnt: wenn alle verbundenen Spieler bereit sind oder der Raum-Admin „Rad drehen“ drückt. Vor dem ersten Spiel dreht es sich mit dem Start des Abends von selbst. Ist nur noch ein Eintrag übrig, entfällt das Drehen.
- **Vorschau des Abends:** „Zeigen“ zeigt allen in der Lobby die ganze Abfolge mit Covern (wie heute, nun mit Covern). „Überraschung“ zeigt den Teilnehmern nur, wie viele Spiele es gibt, als verdeckte Karten mit ihrem Multiplikator; jedes Spiel wird erst enthüllt, wenn es beginnt, als kurzer Moment „Nächstes Spiel“ mit Cover und Beschreibung. Mit dem Glücksrad zeigt das Rad dann verdeckte Felder und enthüllt das Spiel, wenn es stehen bleibt.
- **Verdeckt heißt verdeckt:** Im Überraschungsmodus schickt der Server Spiel und Einstellungen eines noch nicht begonnenen Eintrags nur an den Raum-Admin, nicht an die anderen Spieler und nicht an die Zuschaueransicht. Die Reihenfolge, die das Glücksrad spielen wird, erreicht vor dem Drehen kein Gerät, auch nicht das des Raum-Admins.
- **Wie heute, solange nichts eingestellt ist:** Neue und bestehende Räume beginnen mit „Feste Reihenfolge“ und „Zeigen“. Reihenfolge und Vorschau lassen sich nur in der Lobby ändern und bleiben für den nächsten Abend im Raum erhalten.

Nicht Teil dieser Änderung:

- **Playlists im Konto speichern** und später in einen Raum laden. Das ist ein eigenes Thema mit Speicherung im Konto und kommt als Folge-Issue.
- Ein Modus „einmal zufällig mischen ohne Rad“. Das Glücksrad deckt den Zufall ab; wer ohne Rad überrascht werden will, nimmt feste Reihenfolge mit Überraschung.
- Ein gewichtetes Rad, etwa nach Multiplikator, und andere Regeln, wer dreht (das Team, das hinten liegt, oder die Teams abwechselnd).
- Cover und Beschreibungen der Spiele selbst (#10) und die Spielübersicht auf der Startseite (#5). Der Editor zeigt, was #10 liefert.
- Änderungen an der Playlist während eines laufenden Abends. Sie steht wie heute vom Start bis zur Rückkehr in die Lobby fest.

## Capabilities

### New Capabilities

Keine. Editor und Abendablauf gehören zu den bestehenden Fähigkeiten `room-settings` und `match-flow`.

### Modified Capabilities

- `room-settings`: Der Abschnitt Playlist wird zum Editor mit Spielebibliothek, Ziehen und Ablegen, Bedienung ohne Ziehen, Einstellungen je Eintrag und den Einstellungen des Abends (Reihenfolge und Vorschau). Der Abschnitt Spiele entfällt, das Menü hat noch die Abschnitte Raum, Playlist, Spieler und Punkte. „Lobby zeigt die Playlist“ hängt von der Vorschau ab. Während des Abends zeigt der Editor alles nur an.
- `match-flow`: Einträge lassen sich an einer bestimmten Stelle einfügen. „Runden laufen in der Reihenfolge der Playlist“ bekommt das Glücksrad als zweite Reihenfolge, mit eigenen Anforderungen an Drehen, Ergebnis und Gleichlauf auf allen Geräten. Neu sind die Anforderungen der Vorschau: verdeckte Spiele im Überraschungsmodus und der Moment „Nächstes Spiel“. Start, Rundenpause und neuer Abend berücksichtigen Reihenfolge und Vorschau. Szenarien, die auf den Abschnitt Spiele verweisen, verweisen auf den Editor.

## Impact

- **Server:** Raum mit Reihenfolge und Vorschau des Abends, Einfügen an einer Stelle, Reihenfolge des Glücksrads aus dem Zufall des Abends, Drehen des Rads als Schritt der Rundenpause mit Zeitpunkt, Sicht der Playlist je Empfänger. Gespeicherte Räume und Abende ohne diese Angaben spielen weiter wie heute.
- **Oberfläche:** der Editor mit Bibliothek, Abend und Einstellungen des Abends; das Glücksrad für Rundenpause, Handy und Zuschaueransicht; verdeckte Karten in Lobby und Rundenpause; der Moment „Nächstes Spiel“. Der Abschnitt Spiele fällt weg.
- **Vertrag für Rundentypen:** unverändert. Cover und Kurzbeschreibung bringt ein Rundentyp mit #10 mit; der Editor nutzt sie.
- **Dokumentation:** `docs/rundentypen.md` (Formular erscheint im Editor statt im Abschnitt Spiele).
- **Abhängigkeiten:** #10 (Cover und Beschreibungen) liefert, was die Karten der Bibliothek und der Moment „Nächstes Spiel“ zeigen; ohne #10 zeigen sie den Namen. #5 (Spielübersicht auf der Startseite) zeigt dieselben Spiele als Karten; beide sollen sich eine Spielkarte teilen. PR #41 (#40) zeigt im Abschnitt Playlist nicht angebotene Spiele mit Grund; die Bibliothek übernimmt das. `docs/spielmodi.md` aus #6 beschreibt die beiden Spielmodi.
