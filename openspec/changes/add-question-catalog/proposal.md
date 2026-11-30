# Proposal

## Why

Das Umfragebrett, der erste richtige Rundentyp von FriendsDuel, braucht Fragen mit Antworten, Punkten und Synonymen. Bisher hat FriendsDuel keine einzige. Das Vorgängerspiel „Bis der Sack platzt“ hat 60 fertige Fragen mit gut 400 Antworten. Dort liegen sie aber nur als Dateien neben dem Code und lassen sich ohne Entwickler nicht ändern.

Die Fragen sollen Daten der App werden, die später der Hauptadmin pflegt, nicht Dateien im Code. Dieser Katalog wird zuerst und eigenständig gebaut, damit das Umfragebrett danach sofort mit echten Fragen spielen kann. Wie im Vorgängerspiel soll dieselbe Frage nicht schon am nächsten Abend wiederkommen. Der Katalog muss sich also merken, welche Fragen schon gestellt wurden.

## What Changes

- **Fragenkatalog als Daten der App:** Fragen mit Kategorie, Fragetext und ihren Antworten samt Punkten und Synonymen liegen in derselben Datenbank, in der heute schon Räume und Plätze gespeichert werden. Der Katalog überdauert Neustarts und ist in der vorhandenen Sicherung enthalten. Ab jetzt ist die Datenbank die maßgebliche Quelle der Fragen, nicht mehr eine Datei im Repository.
- **Startbestand:** Die 60 Fragen aus „Bis der Sack platzt“ (Kategorien „Alltag“ und „IT“) werden einmalig und unverändert als Startbestand übernommen. Spätere Änderungen an den Fragen gehen nicht mehr den Weg über den Code.
- **Regeln für eine gültige Frage:** Eine Frage gilt nur als gültig, wenn sie die Regeln des Vorgängerspiels erfüllt: 5 bis 8 Antworten, Punkte als positive ganze Zahlen absteigend sortiert, Punktesumme zwischen 70 und 100, je Antwort 2 bis 6 Synonyme, keine doppelten Antworten in einer Frage. Der Startbestand hält diese Regeln ein. Eine ungültige Frage im Katalog wird nicht ausgegeben, verschwindet aber auch nicht.
- **Fragen ein- und ausschalten:** Jede Frage kann abgeschaltet sein. Eine abgeschaltete Frage wird nie ausgewählt, bleibt aber im Katalog. In dieser Änderung gibt es in der App noch keinen Weg, Fragen ab- oder anzuschalten oder zu ändern. Das Schalten und die Regel für ungültige Fragen sind die Grundlage für die spätere Pflege-Seite; bis dahin ginge es nur direkt in der Datenbank.
- **Abwechslung über Abende hinweg:** Der Katalog merkt sich, wann eine Frage zuletzt gestellt wurde und wie oft insgesamt. Bei der Auswahl kommen zuerst nie gestellte Fragen dran, dann die am längsten nicht gestellten. Reicht eine gewünschte Kategorie nicht aus, wird aus den übrigen aufgefüllt.

Nicht Teil dieser Änderung:

- Der Rundentyp Umfragebrett selbst mit Spielablauf, Ansichten und der Zuordnung freier Eingaben zu Antworten über die Synonyme. Das kommt mit `add-survey-board-round`.
- Eine Seite, auf der der Hauptadmin Fragen anlegt, ändert oder abschaltet. Das wird eine spätere eigene Änderung.
- Neue oder überarbeitete Fragen. Der Startbestand wird unverändert übernommen.
- Mischungsregeln für einen ganzen Abend, etwa „ein Viertel IT-Fragen“. Die gehören zum Umfragebrett.
- Ein zweites Datenbanksystem. MongoDB wurde erwogen und verworfen.

## Capabilities

### New Capabilities

- `question-catalog`: Bestand an Fragen mit Antworten, Punkten und Synonymen. Dazu gehören die Regeln für gültige Fragen, das Ein- und Ausschalten und die Auswahl von Fragen nach Kategorie mit Vorrang für lange nicht gestellte Fragen.

### Modified Capabilities

Keine.

## Impact

- **Server:** neue Speicherung für den Fragenkatalog und seine Nutzung, eine neue Schemamigration mit dem Startbestand sowie eine Schnittstelle, über die ein Rundentyp Fragen auswählt und meldet, dass eine Frage gestellt wurde.
- **Server-Tests:** Tests für Regeln, Auswahl und Startbestand gegen die vorhandene Testdatenbank.
- **Betrieb:** Die nächste Version spielt den Startbestand beim ersten Start ein. Die Sicherung per `pg_dump` deckt den Katalog ab, weitere Einstellungen kommen nicht hinzu.
- **Dokumentation:** Das README sagt, dass die Fragen in der Datenbank liegen und mitgesichert werden.
- **Nicht betroffen:** Oberfläche, Spielablauf, Räume, Teams und die vorhandenen Specs.
