# Proposal

## Why

Was der Raum-Admin einstellen und eingreifen kann, liegt heute verstreut: Die Playlist bearbeitet er in einem Bereich der Lobby, Spieler verschiebt und entfernt er in den Team-Feldern der Lobby oder in der Bedienleiste während des Abends, und den Punktestand setzt er dort auf einen festen Wert. Die Einstellungen einer Runde wählt er nur einmal beim Hinzufügen und kann sie danach nicht mehr ändern. Den Raum schließen, die Zahl der Plätze begrenzen oder die Rolle Raum-Admin bewusst weitergeben kann er gar nicht. Und wenn er Punkte korrigiert, sieht niemand, was sich geändert hat und warum.

Mit dem Umfragebrett (`add-survey-board-round`) und dem Filmplakat-Raten (`add-poster-round`) kommen jetzt die ersten richtigen Rundentypen, jeder mit vielen eigenen Einstellungen wie Anzahl der Fragen, Kategorie, Zeitlimits oder Art des Aufdeckens. Dafür braucht es vorher einen festen Ort, an dem der Raum-Admin alles einstellt und an dem jeder Rundentyp sein Einstellungsformular einhängen kann, ohne dass dieser Ort für jeden neuen Rundentyp umgebaut werden muss.

## What Changes

- **Einstellungsmenü des Raum-Admins:** Ein Menü, das nur der Raum-Admin sieht und öffnen kann, in der Lobby, während des Abends und beim Ergebnis. Es bündelt alles, was er einstellt und eingreift, in fünf Abschnitten: Raum, Playlist, Spiele, Spieler und Punkte. Andere Spieler und die Zuschaueransicht sehen es nicht. Geht die Rolle Raum-Admin über, hat der neue Inhaber das Menü.
- **Abschnitt Raum:** zeigt Raum-Code und Einladungslink. Neu kann der Raum-Admin dort die Zahl der Spielerplätze begrenzen und den Raum schließen. Zeitlimits, die für den ganzen Raum gelten, führt die Plattform heute nicht; alle Zeitlimits gehören zu den Rundentypen und stehen deshalb im Abschnitt Spiele.
  - **Spielerplätze begrenzen:** Der Raum-Admin legt fest, wie viele Spieler höchstens beitreten können. Standard und Höchstwert bleiben 12.
  - **Raum schließen:** Der Raum-Admin kann seinen Raum nach einer Rückfrage schließen, mit derselben Wirkung, die das Schließen durch den Hauptadmin heute schon hat.
- **Abschnitt Playlist:** Runden hinzufügen, entfernen und umsortieren sowie den Multiplikator einstellen. Das zieht aus dem bisherigen Playlist-Bereich der Lobby hierher um. Eine neue Runde bekommt die Standardeinstellungen ihres Rundentyps. Die Lobby zeigt die Playlist weiter allen, aber ohne Bedienelemente.
- **Abschnitt Spiele:** Für jeden Playlist-Eintrag zeigt er das Einstellungsformular seines Rundentyps. Jeder Rundentyp bringt sein Formular und sinnvolle Standardwerte mit, und die Einstellungen gelten je Playlist-Eintrag. Der Raum-Admin kann sie neu auch nach dem Hinzufügen ändern. Ein neuer Rundentyp erscheint hier, ohne dass das Menü angepasst werden muss. Ungültige Einstellungen lehnt das System mit einer verständlichen Meldung ab.
- **Abschnitt Spieler:** Spieler ins andere Team verschieben und aus dem Raum entfernen, wie bisher an zwei Stellen, jetzt an einer. Neu kann der Raum-Admin die Rolle Raum-Admin bewusst an einen anderen verbundenen Spieler übergeben. Bisher geht sie nur von selbst über, wenn er lange weg ist oder die Lobby verlässt.
- **Abschnitt Punkte:** Eine Übersicht zeigt je Runde, welches Team wie viele Punkte bekommen hat, mit Multiplikator, übersprungene Runden und die Korrekturen. Dazu kommt die Korrektur des Punktestands. Statt einen festen Wert zu setzen, gibt der Raum-Admin an, wie viele Punkte ein Team dazu- oder abbekommt. Jede Korrektur sehen alle Teilnehmer, auch der Fernseher, etwa „Punkte korrigiert: Rot +20“. **BREAKING:** Das Setzen des Punktestands auf einen festen Wert entfällt und wird durch die Korrektur ersetzt.
- **Erweiterter Vertrag für Rundentypen:** Damit Umfragebrett und Filmplakat-Raten danach parallel und ohne gegenseitige Abstimmung entstehen können, erweitert diese Änderung den Vertrag einmal für beide. Ein Rundentyp kann dann getippte Antworten und eine angetippte Auswahl empfangen und mit eigener Meldung ablehnen, Aktionen nur dem Raum-Admin erlauben, Fristen ab einem Ereignis setzen, die Pausen von selbst berücksichtigen, sich zu eigenen Zeitpunkten wecken lassen, ohne dass dafür eine Restzeit erscheint, erfahren, dass ein Spieler entfernt wurde, und seinem Einstellungsformular Auswahlwerte wie Kategorien mitgeben. Das Handy bekommt ein Antwortfeld, sobald ein Spieler antworten darf. Die Testrunde verhält sich unverändert.
- **Was während des Abends änderbar bleibt:** Sobald der Abend gestartet ist, kann der Raum-Admin nur noch Spieler verwalten, Punkte korrigieren und das Spiel anhalten oder fortsetzen. Dazu kommt das Schließen des Raums. Playlist, Einstellungen der Runden und die Zahl der Plätze bleiben fest, damit sich die Regeln laufender Runden nicht ändern. Das Menü zeigt sie dann nur an.

Nicht Teil dieser Änderung:

- Die Rundentypen Umfragebrett und Filmplakat-Raten und der Inhalt ihrer Einstellungsformulare. Diese Änderung liefert nur den Abschnitt Spiele, in den sie sich einhängen, und den erweiterten Vertrag, auf dem sie aufbauen.
- Neue Zeitlimits der Plattform, etwa für die Rundenpause. Die Rundenpause bleibt ohne Zeitlimit.
- Änderungen an Playlist oder Einstellungen während eines laufenden Abends, auch nicht für noch nicht gespielte Runden.
- Teamnamen, Teamfarben oder mehr als zwei Teams.
- Punktekorrektur nach dem Ergebnis des Abends. Der Endstand bleibt, wie er ist.
- Gespeicherte Vorlagen für Playlists oder Einstellungen über einen Raum hinaus.
- Eine Lösung für Gleichstand am Abendende. Das Ergebnis weist weiter ein Unentschieden aus.
- Neue Rechte für den Hauptadmin. Er greift weiterhin nicht in laufende Spiele ein.

## Capabilities

### New Capabilities

- `room-settings`: das Einstellungsmenü des Raum-Admins mit seinen Abschnitten Raum, Playlist, Spiele, Spieler und Punkte. Dazu gehören wer es sieht, was in welcher Phase änderbar ist, das Einhängen der Einstellungsformulare der Rundentypen und die Übersicht der Punkte je Runde.

### Modified Capabilities

- `rooms`: Die Obergrenze an Spielern ist je Raum einstellbar, höchstens 12. Der Raum-Admin kann seinen Raum schließen und die Rolle Raum-Admin bewusst an einen anderen Spieler übergeben.
- `match-flow`: Neue Playlist-Einträge bekommen die Standardeinstellungen ihres Rundentyps, und ihre Einstellungen sind in der Lobby änderbar. Der Rundentyp-Vertrag verlangt Standardwerte und eine Prüfung der Einstellungen, erlaubt Auswahlwerte für das Formular und nimmt getippte Eingaben, Aktionen nur für den Raum-Admin, Fristen in der Zeit der Runde und Weckzeitpunkte ohne angezeigte Restzeit auf. Das Setzen des Punktestands wird zu einer Korrektur um einen Betrag, die alle Teilnehmer sehen.

## Impact

- **Oberfläche:** neues Einstellungsmenü für den Raum-Admin auf Lobby, Spiel, Rundenpause und Ergebnis. Der Playlist-Bereich der Lobby wird zur reinen Anzeige, die Bedienelemente für Spieler in Lobby und Bedienleiste ziehen ins Menü. Neuer Hinweis auf Punktekorrekturen für Handys und Fernseher. Die Schnittstelle der Einstellungsformulare der Rundentypen wird so erweitert, dass mehrere Formulare gleichzeitig nebeneinander stehen können.
- **Server:** neue Admin-Aktionen für Spielerplätze, Raum schließen, Rolle übergeben, Einstellungen eines Eintrags ändern und Punkte korrigieren. Die Punkte je Runde und die Korrekturen werden im Spielstand mitgeführt und überdauern einen Neustart. Bereits gespeicherte Räume laden weiter.
- **Nachrichten zwischen Browser und Server:** neue Nachrichten für die Aktionen oben und für den Hinweis auf eine Korrektur. Die Nachricht zum Setzen des Punktestands entfällt. Eine neue Nachricht trägt jede Aktion in einer Runde samt Text oder Nummer; die Beschreibung der Rundentypen bekommt ihre Auswahlwerte.
- **Vertrag für Rundentypen:** Aktionen, Ereignisse und Rundentyp-Schnittstelle auf dem Server, die Bausteine eines Rundentyps im Web und `docs/rundentypen.md` werden erweitert. Die Testrunde und die Test-Rundentypen der Server-Tests ziehen mit, ohne ihr Verhalten zu ändern.
- **Tests:** Server-, Komponenten- und Ablauftests für Menü und Aktionen. Bestehende Tests für Playlist, Eingriffe und Raum-Admin werden auf das Menü umgestellt.
- **Abhängige Änderungen:** `add-survey-board-round` und `add-poster-round` bauen auf dem Abschnitt Spiele und auf dem erweiterten Vertrag auf. Sie werden danach parallel umgesetzt und ändern die Dateien des Vertrags nicht mehr.
- **Nicht betroffen:** Fragenkatalog, Hauptadmin-Seite, Betrieb und Compose.
