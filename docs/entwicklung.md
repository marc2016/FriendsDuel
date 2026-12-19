# An FriendsDuel entwickeln

Aufbau, lokaler Start mit allen Einzelheiten, Prüfungen und Arbeitsweise. Den Betrieb per Docker beschreibt [Betrieb](betrieb.md).

## Aufbau

```
friendsduel/
+-- server/    Java 21, Spring Boot: Räume, Spielregeln, WebSocket unter /ws
+-- web/       React, Vite, Tailwind, shadcn: die Oberfläche
+-- docs/      Beschreibungen für Entwickler, etwa der Vertrag für Rundentypen
+-- openspec/  Specs, Design und Aufgaben der Änderungen
+-- scripts/   Prüfungen für das ganze Repository
+-- compose.yaml  Betrieb in drei Containern
```

Server und Oberfläche liegen in einem Repository, weil fast jede Änderung an den Nachrichten beide Seiten betrifft.

Die Nachrichten zwischen Server und Oberfläche sind genau einmal beschrieben: als Java-Records in `server/src/main/java/de/friendsduel/protocol`. Daraus entstehen die TypeScript-Typen in `web/src/generated/messages.ts`. Die Datei wird nicht eingecheckt, sondern bei `npm run typecheck` und `npm run build` jedes Mal neu erzeugt. Ändert sich eine Nachricht nur auf der Serverseite, scheitert deshalb der Bau der Oberfläche.

## Voraussetzungen für die Entwicklung

- Java 21
- Node 22 mit npm 10
- Docker mit dem Compose-Plugin (`docker compose version`), für die Datenbank beim lokalen Start und für die Server-Tests
- Linux oder macOS (die npm-Skripte rufen `./mvnw` auf)

Maven muss nicht installiert sein, `server/mvnw` lädt es selbst.

## Lokal starten

Am schnellsten geht es mit `scripts/lokal-starten.sh` aus dem Wurzelverzeichnis: Das Skript prüft Java, Node und Docker, installiert beim ersten Mal die Pakete der Oberfläche und startet Server und Oberfläche zusammen in einem Terminal; Strg+C beendet beides. Wer beides getrennt sehen will, startet sie so:

Zwei Terminals, beide vom Wurzelverzeichnis des Repositories aus.

Terminal 1, der Server auf Port 8080:

```
cd server
./mvnw spring-boot:run
```

Der Server startet dabei seine PostgreSQL-Datenbank aus `server/compose.yaml` selbst als Docker-Container `friendsduel-dev-db-1` und verbindet sich mit ihr; einzurichten ist nichts. Die Datenbank ist nur von diesem Rechner aus erreichbar, auf einem zufälligen Port. Beim Beenden des Servers hält er den Container an; Räume und Plätze bleiben darin bis zum nächsten Start erhalten. Wer lokal mit leerer Datenbank beginnen will, entfernt den Container samt Daten bei beendetem Server mit `docker compose down --volumes` in `server/`. Das gilt auch für Testkonten (`e2e_…`) und Räume, die Browser-Tests vor ihren eigenen Testdatenbanken hier hinterlassen haben. Ohne laufendes Docker startet der Server nicht.

Terminal 2, die Oberfläche auf Port 5173:

```
cd web
npm install
npm run dev
```

Dann <http://localhost:5173> im Browser öffnen, Spitzname eingeben, Figur bauen, Team wählen und „Raum eröffnen“ drücken. Die Lobby zeigt den Raum-Code, den Einladungslink und beide Teams.

Wer mitspielen will, öffnet in einem anderen Browser oder in einem privaten Fenster den Einladungslink oder gibt dort auf der Startseite den Raum-Code ein und drückt „Raum suchen“. Ein zweites normales Fenster desselben Browsers eignet sich dafür nicht: Der Browser merkt sich seinen Platz und kehrt in jedem seiner Fenster auf ihn zurück, statt die Beitrittsseite zu zeigen. Auf der Beitrittsseite Spitzname eingeben, Figur bauen, Team wählen und „Beitreten“ drücken. Im Baukasten für die Figur wählt man Stufe, Hautfarbe, Frisur oder Kopfbedeckung, Haarfarbe, Oberteil mit Farbe und bis zu drei Extras; die Vorschau zeigt jede Wahl sofort, mit einem Schal in der Farbe des gewählten Teams, und „Zufall“ würfelt eine ganze Figur. Das Gerät merkt sich die Figur und wählt sie beim nächsten Eröffnen oder Beitreten wieder vor, sonst steht dort eine Zufallsfigur. Nach dem Beitritt bleibt die Figur fest; alle Teilnehmer und die Zuschaueransicht sehen sie. In der Lobby kann jeder das Team wechseln oder den Raum verlassen; alle sehen jede Änderung sofort.

Der Raum-Admin verwaltet den Raum über den Knopf „Einstellungen“, den er in jeder Phase hat. Er öffnet den Dialog „Spielleitung“ mit dem Raum-Code oben und einem Menü mit Pixel-Icons links (auf dem Handy eine schmale Leiste). Jede Änderung gilt sofort, einen Knopf „Übernehmen“ gibt es nicht; ein kurzes „✓ Gespeichert“ bestätigt sie. Der Dialog hat fünf Abschnitte:

- **Raum:** Raum-Code und Einladungslink, in der Lobby die Zahl der Spielerplätze und „Raum schließen“ nach einer Rückfrage; alle landen dann mit einer Meldung auf der Startseite. Es gibt nur noch einen Look, Pixel; er gilt für jeden Raum, die Startseite, den Admin-Bereich und die Beitrittsseite. Räume, die noch mit Primetime oder Comic-Pop gespeichert sind, öffnen in Pixel.
- **Playlist:** in der Lobby Rundentyp wählen und „Zur Playlist hinzufügen“ drücken; Einträge lassen sich verschieben, entfernen und mit einem Multiplikator von ×1 bis ×5 versehen. Während des Abends steht die Playlist fest.
- **Spiele:** die Einstellungen jeder Runde der Playlist, in der Lobby änderbar. Die Runden stehen als nummerierte Knöpfe oben, „Einstellen“ in der Playlist springt direkt zur Runde. Jede Runde zeigt Namen, Beschreibung und ihre Einstellungen in den Gruppen Inhalt, Zeiten und Regeln, mit −/+ für Zahlen und einem Schalter für ja/nein.
- **Spieler:** Spieler ins andere Team verschieben (nicht während einer Runde), entfernen und zum Raum-Admin machen. In der Lobby holt der Raum-Admin hier unter „Bot dazuholen“ Bots dazu (siehe unten).
- **Punkte:** die Punkte je Runde mit Multiplikator, übersprungene Runden und alle Korrekturen; während des Abends lässt sich der Punktestand eines Teams korrigieren.

Alle anderen sehen die Playlist in der Lobby, ändern können sie nichts. Zur Auswahl steht immer das Umfragebrett, dazu „Filmplakate“, wenn ein TMDB-Schlüssel eingerichtet ist, und die Testrunde, wenn sie eingeschaltet ist (siehe unten).

Das **Umfragebrett** spielt Fragen aus dem Fragenkatalog wie „Nenne etwas, das man morgens als Erstes macht.“: Die Antworten einer Umfrage stehen verdeckt auf dem Brett, die häufigste oben. Im Playlist-Editor stellt der Raum-Admin je Runde die Zahl der Fragen (1 bis 10), eine Kategorie oder den ganzen Katalog, die Zahl der Antworten auf dem Brett, die vier Zeitlimits (Buzzern, Antwort im Duell, Zug im Teamspiel, Klauen; je 5 bis 300 Sekunden) und ob geklaut werden darf ein. Je Frage buzzern die beiden Vorderen der Teams; wer zuerst buzzert, tippt eine Antwort, das andere Team darf kontern, und wer die bessere Antwort hat, bekommt die Kontrolle. Dann tippen die Spieler dieses Teams reihum Antworten: Treffer decken ihren Platz auf und kommen in den Topf, falsche Antworten und abgelaufene Zeit sind Strikes. Nach dem dritten Strike darf das andere Team klauen: Alle seine Spieler schlagen Antworten vor, einer reicht ein; trifft er, gehört dem klauenden Team der Topf, sonst dem Team mit der Kontrolle. Danach deckt die Auflösung die übrigen Antworten von unten nach oben auf. Die Erkennung verzeiht Groß- und Kleinschreibung, Umlaute, Artikel und kleine Tippfehler; hat sie eine richtige Antwort verkannt, wählt der Raum-Admin auf seinem Handy „Doch richtig“ und den Platz, bis die nächste Eingabe gewertet ist. Die gewonnenen Töpfe zählen am Ende der Runde als ihre Punkte. Der Fernseher zeigt das Brett groß, aber nie verdeckte Antworten oder die Vorschläge des klauenden Teams. Ein entfernter Spieler fällt aus der Reihenfolge der Runde, wer während der Runde beitritt, spielt ab der nächsten mit, und nach einem Neustart des Servers geht die Runde mit demselben Brett weiter.

Die **Reaktionsrunde** misst, wer am schnellsten reagiert. Jeder Durchgang beginnt mit „Warten …“; nach zufälligen 2 bis 7 Sekunden kommt das Signal „JETZT!“, auf allen Handys und dem Fernseher gleichzeitig. Das Handy ist ein großer Knopf über den ganzen Bereich der Runde; gedrückt wird mit dem Finger oder der Leertaste. Gemessen wird auf dem Gerät selbst, vom Bild, das das Signal zeigt, bis zur Berührung, deshalb kostet eine langsame Verbindung keine Zeit. Wer vor dem Signal oder schneller als 100 ms drückt, hat einen Frühstart und ist für diesen Durchgang raus, ohne Strafpunkte; über 3 Sekunden gilt „keine Zeit“. Sobald alle gedrückt haben, spätestens 5 Sekunden nach dem Signal, zeigt die Rangliste 6 Sekunden lang alle Zeiten; das Team des Schnellsten bekommt die Punkte des Durchgangs, bei Gleichstand auf die Millisekunde beide Teams. Vor der Wertung erfährt niemand, ob ein anderer schon gedrückt hat. Einstellbar sind je Runde die Zahl der Durchgänge (1 bis 10) und die Punkte je Durchgang (1 bis 100). Wird nach dem Signal angehalten, zählt ein vorher gemessener Druck, wer noch nicht gedrückt hatte, bekommt „keine Zeit“.

Das **Tipp-Rennen** ist ein kurzes Minispiel: Jeder Lauf beginnt mit einem Countdown 3, 2, 1, dann tippen alle auf den großen Knopf „TIPP!“, bis 120 Tipps erreicht sind, höchstens 15 Sekunden lang (in der Team-Staffel 20). Das Handy zählt jeden Druck sofort und meldet die gesammelten Tipps alle 200 ms über `SUGGEST` (`text` `tap`, `choice` = Zahl, höchstens 30), am Ziel oder Wechselpunkt sofort. Allein der Server zählt: Ein Eimer je Läufer füllt sich mit 15 Tipps je Sekunde, fasst höchstens 15 und beginnt beim Start leer; was darüber geht, verfällt ohne Meldung. Mit „Jeder für sich“ gibt es je Lauf Rennpunkte nach Platz (20, 15, 10, dann 5, ohne Tipp 0), und das Team mit dem höheren Schnitt je Spieler bekommt die Punkte der Runde. In der Team-Staffel hat jedes Team eine Bahn mit so vielen Abschnitten, wie das größere Team Spieler hat; wer mehr Läufe gewinnt, bekommt die Punkte. Bei Gleichstand bekommen beide Teams die Punkte. Einstellbar sind Ablauf, Läufe (1 bis 5) und Punkte (1 bis 100). Hängt ein Handy länger als eine Sekunde, ohne zu melden, verfallen die Tipps, die über den vollen Eimer hinausgehen.

Der **Stapelturm** nutzt denselben Signalzeitpunkt anders: Er ist der Anker, der Beginn der Bauzeit. Jeder pendelnde Stein steht in der Sicht mit seinem Pendelbeginn als Abstand zum Anker in Millisekunden. Das Gerät rechnet diesen Beginn einmal in seine eigene Uhr (`performance.now()`) um und zeichnet den Stein mit derselben Formel wie der Server (`swing.ts` und `Swing.java`). Beim Tippen schickt es `BUZZ` mit der Nummer des Steins in `choice` und der gemessenen Dauer seit dem Pendelbeginn. Der Server rechnet daraus die Stelle, deshalb zählt genau, was das Handy zeigte. Die festen Testwerte in `server/src/test/resources/stacking-tower/swing-cases.json` prüfen beide Formeln. Ein Stein ohne Tipp verfällt 9 Sekunden nach dem Pendelbeginn; das Gerät lässt nach 8 Sekunden nicht mehr tippen. Einstellbar sind Bauzeit (30 bis 180 Sekunden), Punkte für den Sieg und Bonus je perfektem Stein.
Die **heiße Kartoffel** ist ein Minispiel für zwei Teams: Zu Beginn jedes Durchgangs lost der Server einen Halter und eine geheime Zündschnur von 20 bis 45 Sekunden aus dem `seed` der Runde. Nur der Halter tippt über `SUGGEST` (`text` `tap`, ein Tipp zählt nur mit mindestens 80 ms Abstand) und wirft nach 8 Tipps (`text` `throw`, `choice` = Stelle des Ziels in `players` der Sicht). Nach 10 Sekunden ohne Wurf springt die Kartoffel zu einem ausgelosten Gegner. Platzt sie, bekommt das andere Team die Punkte je Platzer. Die Runde hat keinen Zeitbalken, und keine Sicht enthält einen Zeitpunkt, damit nichts die Zündschnur verrät. Einstellbar sind Durchgänge (1 bis 5) und Punkte je Platzer (1 bis 100).

Das **Schätzduell** stellt Fragen mit einer Zahl als Antwort, etwa „Wie hoch ist die Zugspitze in Metern?“. Alle Spieler beider Teams tippen gleichzeitig und geheim eine ganze Zahl in ein Zahlenfeld, jeder einmal; man sieht nur, wer schon geschätzt hat. Sobald alle geschätzt haben oder die Zeit abläuft, zeigt die Auflösung alle Schätzungen auf einem Zahlenstrahl, die richtige Zahl mit Quelle und wie viel Prozent jede Schätzung danebenlag. Das Team der nächsten Schätzung bekommt die Punkte der Frage, bei Gleichstand beider Teams beide; ein Volltreffer bringt zusätzlich einen Bonus. Einstellbar sind je Runde die Zahl der Fragen (1 bis 10), ein Paket oder alle, die Zeit zum Schätzen (10 bis 120 Sekunden), die Punkte je Frage (1 bis 100) und der Bonus (0 bis 100).

Das **Bluff-Quiz** stellt echte, wenig bekannte Quizfragen aus dem Katalog der Bluff-Fragen. Jede Frage hat drei Abschnitte: Beim Bluffen tippen alle Spieler gleichzeitig und geheim eine erfundene Antwort (höchstens 40 Zeichen). Trifft sie die richtige Antwort oder eine gleichwertige Form, auch mit kleinem Tippfehler, wird sie nicht angenommen, der Spieler muss neu bluffen und bekommt bei dieser Frage keine Wahrheitspunkte. Fast gleiche Bluffs werden zusammengelegt; fehlen falsche Antworten, füllen Köder aus dem Katalog auf mindestens vier auf. Beim Abstimmen stehen alle Antworten gemischt und anonym da, jeder wählt per `SUGGEST` mit der Nummer genau eine, nie die eigene. Die Auflösung zeigt nach 0, 5 und 10 Sekunden erst die Wähler, dann Urheber und Köder, dann die Lösung mit Quelle und Punkten; nach 18 Sekunden kommt die nächste Frage. Die richtige Wahl bringt die Punkte für die Wahrheit, jeder hereingelegte Spieler des anderen Teams dem Urheber die Punkte je Hereingelegtem. Einstellbar sind die Zahl der Fragen (1 bis 10), ein Paket oder alle, die Zeit zum Bluffen (20 bis 180 Sekunden) und zum Abstimmen (10 bis 90 Sekunden) und beide Punktwerte (1 bis 100).

Hat die Playlist mindestens eine Runde und jedes Team einen verbundenen Spieler, startet der Raum-Admin mit „Abend starten“. Ab dann ist die Playlist gesperrt, die Runden laufen in ihrer Reihenfolge, und die Punkte jeder Runde zählen mal ihrem Multiplikator. Nach jeder Runde außer der letzten folgt die Rundenpause: Sie zeigt, welche Runde als Nächstes kommt und wie oft sie zählt; die nächste Runde beginnt, sobald alle verbundenen Spieler „Bereit“ gedrückt haben, auch wenn sich der letzte, der noch nicht bereit war, dafür trennt, oder sobald der Raum-Admin „Nächste Runde starten“ drückt. Nach der letzten Runde sehen alle das Ergebnis, und der Raum-Admin führt mit „Zurück in die Lobby“ alle in die Lobby desselben Raums zurück; Spieler, Teams und Playlist bleiben, der nächste Abend beginnt wieder bei 0 Punkten.

Während des Abends hat nur der Raum-Admin unter dem Spiel eine Bedienleiste mit „Anhalten“, „Fortsetzen“ und „Runde überspringen“. Mit „Anhalten“ und „Fortsetzen“ hält er den Abend in einer Runde oder in der Rundenpause an; solange angehalten ist, stehen alle Zeitlimits still, niemand kann buzzern oder sich bereit melden, und alle sehen statt „Am Zug“ den Hinweis. Ist bei einem Team kein Spieler mehr verbunden, weil er sich getrennt hat, entfernt oder verschoben wurde, hält das Spiel von selbst an und nennt das fehlende Team als Grund; fehlt ein Team erst, während das Spiel schon angehalten ist, etwa nach „Anhalten“ oder einem Neustart des Servers, nennt der Hinweis es zusätzlich; weiter geht es erst, wenn der Raum-Admin fortsetzt, auch ohne das Team. Überspringen beendet die laufende Runde ohne Punkte. Eine Korrektur im Abschnitt „Punkte“ ändert den Stand eines Teams um einen Betrag, nach dem er zwischen 0 und 99 999 liegen muss; alle Teilnehmer, auch der Fernseher, sehen sie kurz als Hinweis wie „Punkte korrigiert: Rot +20“. Wird ein Spieler entfernt, der gerade an der Reihe war und nicht bloß einer von allen, die gerade handeln dürfen, zählt das wie ein abgelaufenes Zeitlimit. Verschobene Spieler stehen am Ende der Reihenfolge ihres neuen Teams.

Für einen Fernseher oder einen zweiten Bildschirm gibt es die Zuschaueransicht: Einladungslink öffnen oder auf der Startseite den Raum-Code suchen und auf der Beitrittsseite „Zuschauen“ drücken, ohne Spitznamen und ohne Team. Sie belegt keinen Platz, auch nicht im vollen Raum, und mehrere Bildschirme können denselben Raum zeigen. Sie ist für ein großes Querformat gebaut: in der Lobby Raum-Code, Beitrittsadresse und die Spieler nach Teams, während des Abends Punktestand, Runde, Inhalt der Runde, wer am Zug ist, Restzeit und weiterhin den Raum-Code, am Ende das Ergebnis. Sie zeigt nur, was beide Teams sehen dürfen, bietet außer dem Lautsprecher-Knopf für den Ton keine Bedienelemente und zählt bei der Bereitschaft nicht mit. Ihre Adresse endet auf `/zuschauen`; nach einem Verbindungsabbruch oder Neuladen zeigt sie von selbst wieder den aktuellen Stand.

Nur die Zuschaueransicht spielt Ton, die Handys der Spieler bleiben stumm: ein Buzzer-Klang, wenn jemand buzzert, ein Klang zum Start jeder Runde, ein heller Ton, wenn ein Team Punkte bekommt, und eine Fanfare beim Sieg. Die Klänge spielen nur, wenn es gerade passiert, nie nachträglich nach einem Verbindungsabbruch oder Neuladen. Der Ton ist von Anfang an eingeschaltet. Erlaubt der Browser Ton erst nach einer Berührung, zeigt die Zuschaueransicht nach jedem Öffnen oder Neuladen unten das Band „🔊 Ton an – einmal klicken oder tippen“: einmal irgendwo auf die Ansicht klicken oder tippen, dann verschwindet das Band, und ab da ist alles Folgende zu hören. Bis dahin läuft das Spiel auf dem Bildschirm ganz normal weiter, nur ohne Ton. Der runde Lautsprecher-Knopf unten rechts schaltet den Ton stumm (🔇) und wieder ein (🔊); das Gerät merkt sich das auch über ein Neuladen hinaus, und stumm geschaltet erscheint kein Band. Der Knopf ändert nichts am Spiel und wirkt nur auf diesem Bildschirm.

**Bots** sind Mitspieler, die der Server spielt. Der Raum-Admin holt sie in der Lobby im Abschnitt „Spieler“ dazu: Stärke Leicht, Mittel oder Schwer, Team Rot, Blau oder „Auto“ (das kleinere Team, bei Gleichstand Rot). Eine feste Grenze gibt es nicht, nur die Spielerplätze des Raums; die Zahl der Bots bestimmt allein der Raum-Admin. Bots heißen Byte, Pixel, Chip, Turbo und so weiter, sind kleine Pixel-Roboter mit Antenne und Visier in ihrer Teamfarbe und tragen auf der Bühne ein grünes Schild „Bot“. Entfernt und verschoben werden sie wie jeder Spieler; Raum-Admin werden können sie nicht. Sie sind immer verbunden, zählen also für „jedes Team hat einen verbundenen Spieler“, aber nicht bei „Bereit“ in der Rundenpause und nicht dafür, ob ein Raum verlassen ist. Bots spielen Umfragebrett, Filmplakate, Schätzduell und Mehrheit gewinnt mit; sie kennen die Lösung aus dem Inhaltspaket und liegen je nach Stärke öfter oder seltener richtig, schätzen näher oder weiter daneben und buzzern schneller oder langsamer, jeweils mit kleiner zufälliger Verzögerung. In allen anderen Spielen setzen sie aus: Das Menü „Bot dazuholen“ zeigt, wo sie mitspielen, und die Playlist der Lobby markiert die übrigen Einträge mit „Bots setzen aus“. Bots bekommen Punkte für ihr Team, landen aber in keiner Bestenliste und keinem Profil. Wie ein Rundentyp Bots mitspielen lässt, beschreibt `docs/rundentypen.md` unter „Bots“.

Während des Abends kann niemand selbst das Team wechseln oder den Raum verlassen. Wer das Spiel schließt, gilt als getrennt und behält Platz und Team; derselbe Browser kehrt auf seinen Platz zurück. Wer während einer Runde beitritt, sieht sofort mit und spielt ab der nächsten Runde mit. Wie ein Rundentyp in den Ablauf eingehängt wird, beschreibt `docs/rundentypen.md`.

Der Server speichert jeden Raum mit Spielern, Teams, Playlist, Punktestand und Stelle im Ablauf sowie die Plätze, auf die Browser zurückkehren. Nach einem Neustart des Servers besteht jeder Raum weiter; die Browser kehren von selbst auf ihre Plätze zurück. Ein laufender Abend ist danach angehalten, seine Zeitlimits behalten die Restzeit vom Zeitpunkt des Neustarts, und der Raum-Admin setzt ihn fort. Ein Raum, in dem 24 Stunden lang kein Spieler verbunden war, wird gelöscht, auch wenn noch eine Zuschaueransicht verbunden ist; sein Code führt dann zur Meldung, dass es den Raum nicht gibt, und eine verbliebene Zuschaueransicht kehrt mit der Meldung „Diesen Raum gibt es nicht mehr.“ auf die Startseite zurück.

Der Hauptadmin öffnet <http://localhost:5173/admin> und meldet sich mit dem Geheimnis aus der Server-Konfiguration an (siehe unten). Er sieht alle Räume mit Code, Stand im Ablauf, Zahl der Spieler und der Verbundenen, Eröffnung und letzter Aktivität; die Übersicht aktualisiert sich von selbst. Mit „Schließen“ und der Bestätigung „Ja, schließen“ löscht er einen Raum: Alle Spieler und Zuschaueransichten kehren mit der Meldung „Dieser Raum wurde geschlossen.“ auf die Startseite zurück, und der Code gilt nicht mehr. In laufende Spiele greift er nicht ein und sieht keine verdeckten Inhalte; wer mitspielen will, tritt einem Raum wie jeder andere bei.

Im Abschnitt „Einstellungen“ des Admin-Bereichs sieht der Hauptadmin, ob ein TMDB-Schlüssel eingerichtet ist, trägt ihn ein, ersetzt oder entfernt ihn, siehe [Rundentyp „Filmplakate“](betrieb.md#rundentyp-filmplakate). Den Schlüssel selbst zeigt der Admin-Bereich nie, auch nicht nach dem Speichern; das Feld ist ein leeres Passwortfeld. Dort schaltet der Hauptadmin auch die Testrunde ein und aus. Das gilt sofort, ohne Neustart: Jede Lobby bietet sie gleich an oder nicht mehr an, auch in einem schon geöffneten Einstellungsmenü, und ein Raum mitten im Abend bei der Rückkehr in die Lobby. Testrunden, die schon in einer Playlist stehen, bleiben dort, lassen sich weiter einstellen, verschieben und entfernen und werden gespielt, auch nach einem Neustart. Der Server speichert die Einstellung dauerhaft. Ein gespeicherter Wert hat Vorrang vor dem Startwert aus `FRIENDSDUEL_TEST_ROUND_ENABLED` bzw. `friendsduel.test-round.enabled`; der Startwert gilt nur, solange der Hauptadmin die Testrunde nie umgeschaltet hat, und eine spätere Änderung des Startwerts wirkt dann nicht mehr.

Die Oberfläche reicht `/ws` an den Server auf Port 8080 weiter und hängt dabei wie im Compose-Betrieb die Adresse des Browsers an `X-Forwarded-For` an. Läuft der Server nicht, meldet die Startseite beim Eröffnen „Keine Verbindung zum Server“.

### Konten

Gäste spielen wie bisher ohne Konto. Wer seine Abende gezählt haben will, gibt auf der Startseite Benutzername und Passwort ein und drückt „Registrieren“. Der Benutzername hat 3 bis 20 Zeichen aus den Buchstaben A bis Z, Ziffern, `-` und `_` und ist eindeutig, ohne Unterschied zwischen Groß- und Kleinschreibung; das Passwort hat mindestens 8 Zeichen. Auf einem anderen Gerät meldet man sich mit „Anmelden“ an. Das Gerät bleibt angemeldet, auch über ein Schließen des Browsers hinaus, bis man sich abmeldet. Nach 5 falschen Anmeldungen hintereinander lehnt der Server weitere Versuche von derselben Netzadresse 5 Minuten lang ab, getrennt von der Sperre des Admin-Bereichs.

- **Profil:** unter `/profil`, auf der Startseite über „Profil“. Hier speichert man Spitzname und Figur, die beim Eröffnen und Beitreten vorgewählt sind, und sieht gespielte und gewonnene Abende, die Siegquote und den Verlauf mit Datum, Endstand und den Spitznamen beider Teams. „Passwort ändern“ verlangt das bisherige Passwort; danach sind alle anderen Geräte abgemeldet. „Konto löschen“ verlangt das Passwort zur Bestätigung und entfernt Anmeldung, Spitzname, Figur, Zahlen und Verlauf; alle Geräte sind abgemeldet, und der Benutzername ist wieder frei. In den Verläufen der anderen bleibt der Spitzname von damals stehen.
- **Bestenliste:** unter `/bestenliste`, nur für Angemeldete. Sie zeigt alle Konten mit mindestens einem gezählten Abend, geordnet nach Siegen, dann Siegquote, dann gespielten Abenden; Gleichstand teilt sich einen Platz.
- **Im Raum:** Wer angemeldet eröffnet oder beitritt, sitzt auf einem Platz seines Kontos. Jeder Abend, der bis zum Ergebnis gespielt wird, zählt für jeden Platz mit Konto genau einmal, auch wenn der Spieler beim Ergebnis gerade getrennt ist; für Gäste wird nichts gezählt. Tritt dasselbe Konto von einem zweiten Gerät bei, zieht der Platz dorthin um, und das erste Gerät kehrt mit einer Meldung auf die Startseite zurück. Jeder Spieler hat im Raum den Knopf „Konto“ zum Anmelden und Abmelden, ohne den Platz zu verlassen. Eine Anmeldung dort gilt erst beim nächsten Beitritt. Wer sich auf dem Gerät mit dem Platz abmeldet oder sein Konto löscht, spielt auf demselben Platz als Gast weiter, und der Abend zählt für ihn nicht mehr. Abmeldungen auf anderen Geräten, durch „Passwort ändern“ oder durch den Hauptadmin lassen den Platz beim Konto.

Im Admin-Bereich zeigt der Abschnitt „Konten“ jedes Konto mit Benutzername, Spitzname, Datum der Registrierung und Zahl der gezählten Abende, aber nie ein Passwort. Hat jemand sein Passwort vergessen, drückt der Hauptadmin bei dessen Konto „Passwort zurücksetzen“, gibt ein neues Passwort mit mindestens 8 Zeichen ein und drückt „Festlegen“; das bisherige kennt er nicht und braucht es nicht. Danach sind alle Geräte des Kontos abgemeldet, Zahlen, Verlauf, Spitzname und Figur bleiben, und ein Platz in einem Raum bleibt beim Konto. Das neue Passwort gibt er dem Spieler selbst weiter, der es im Profil gleich ändern kann. Mit „Löschen“ und der Bestätigung „Ja, löschen“ löscht er ein Konto mit derselben Wirkung wie der Spieler selbst; ein Platz des Kontos in einem laufenden Raum spielt als Gast weiter.

### Datenschutz

Der Server speichert für ein Konto nur Benutzername, Spitzname, Figur, Registrierungsdatum, das Passwort als BCrypt-Hash und die SHA-256-Hashes der Anmelde-Schlüssel angemeldeter Geräte; weder Passwort noch Schlüssel lassen sich daraus oder aus einer Datensicherung zurückgewinnen. Dazu kommen die gezählten Abende mit Raum-Code, Zeitpunkt, Endstand und je Platz Spitzname und Team. Darin stehen auch die Spitznamen der Gäste, die mitgespielt haben, als reiner Text, und sie bleiben dort, auch wenn ein Konto gelöscht wird. E-Mail-Adressen, Netzadressen oder Geräteangaben speichert der Server nicht; die Zählung der Fehlanmeldungen liegt nur im Speicher und beginnt nach einem Neustart neu. Der Anmelde-Schlüssel liegt im Browser im `localStorage`, wie der Platz-Schlüssel.

Einen im Admin-Bereich gespeicherten TMDB-Schlüssel speichert der Server im Klartext in der Tabelle `site_settings` der Datenbank, weil er ihn für jede Anfrage an TMDB braucht; damit steht er auch in jeder Sicherung mit `pg_dump`. An einen Browser geht er nie, auch nicht an den Hauptadmin, und ins Log des Servers schreibt der Server ihn nicht, auch nicht bei Fehlern von TMDB.

## Prüfen

Server, in `server/`:

| Befehl | Prüft |
|---|---|
| `./mvnw test` | Tests. Braucht Docker: Die Tests starten einmal je Lauf einen eigenen PostgreSQL-Container und legen darin für jeden Spring-Kontext und jeden Speichertest eine frische, leere Datenbank an; die Datenbank aus `server/compose.yaml` bleibt dabei unberührt. |
| `./mvnw spotless:check` | Formatierung (`./mvnw spotless:apply` behebt sie) |
| `./mvnw verify` | Vollständiger Bau; Warnungen des Compilers gelten als Fehler |

Oberfläche, in `web/`:

| Befehl | Prüft |
|---|---|
| `npm run test` | Tests der Bausteine (Vitest) |
| `npm run lint` | ESLint |
| `npm run format:check` | Formatierung (`npm run format` behebt sie) |
| `npm run typecheck` | Erzeugt die Nachrichtentypen neu und prüft die Typen |
| `npm run build` | Erzeugt die Nachrichtentypen neu und baut die Oberfläche |
| `npm run e2e` | Browser-Tests (Playwright); startet Server (mit eingeschalteter Testrunde und dem Geheimnis `sesam-oeffne-dich` für den Admin-Bereich) und Oberfläche selbst, dazu für den Rundentyp „Filmplakate“ eine Nachbildung von TMDB auf Port 8091 und ein zweites Paar aus Server und Oberfläche mit einem Schlüssel für diese Nachbildung und demselben Geheimnis auf den Ports 8082 und 5174. Jedes Paar hat eine eigene Testdatenbank, auch wenn von außen eine Datenbank vorgegeben ist: das erste über `web/e2e/compose.db.yaml` (Compose-Projekt `friendsduel-e2e-db`), das zweite über `web/e2e/compose.poster-db.yaml` (Compose-Projekt `friendsduel-e2e-poster`), damit Einstellungen, die die Tests im Admin-Bereich des einen Paars speichern, das andere nicht sieht. Die Entwicklungsdatenbank `friendsduel-dev-db-1` bleibt unberührt. Die Testdatenbanken halten ihre Daten nur im Speicher, und jeder Lauf entfernt vor dem Start ihre Container: Jeder Lauf beginnt leer, auch nach einem abgebrochenen, und hinterlässt keine Daten, höchstens je einen angehaltenen, leeren Container; die Ports 8080, 5173, 8091, 8082 und 5174 müssen frei sein; braucht Docker, weil der Server dabei wie unter [Lokal starten](#lokal-starten) seine Datenbank startet |
| `npm run e2e:compose` | Browser-Tests gegen die drei Container: Abend über die eine Adresse, Neustart von `server` und von `web`, Sperre nur für das auslösende Gerät, ein Plakat der Runde „Filmplakate“ samt Plakatbildern über `/poster-images/` von `web`. Dafür startet `web/e2e-compose/compose.fake-tmdb.yaml` eine Nachbildung von TMDB als Dienst `tmdb` und richtet `server` mit Schlüssel und Basisadressen darauf ein; das echte TMDB wird nie gefragt. Baut die Abbilder aus dem Arbeitsstand mit `compose.build.yaml` (`docker compose build`), startet die Container als eigenes Compose-Projekt `friendsduel-e2e` auf Port 8090 und entfernt sie samt Volume danach wieder, auch wenn der Start scheitert. Braucht Docker; als zweites Gerät dient ein Container aus dem Abbild `node:22.23.5-bookworm-slim`. |

Für die Browser-Tests braucht Playwright einmalig einen Chromium: `npx playwright install chromium`.

## Änderungen planen mit OpenSpec

Jede Änderung beginnt mit einem Issue und wird als OpenSpec-Change unter `openspec/changes/<name>/` geplant. Zwei Regeln prüft der Workflow `.github/workflows/openspec.yml` bei jedem Pull Request (auch wenn nur die Beschreibung geändert wird) und bei jedem Push auf `main`:

- Jeder aktive Change, also jeder Ordner unter `openspec/changes/` außer `archive`, hat ein `proposal.md`, das in seinen ersten zehn Zeilen eine Zeile `Issue: #<n>` enthält, bei mehreren Issues `Issues: #<n>, #<m>`. Das Archiv wird nicht geprüft.
- Archiviert ein Pull Request einen Change, schließt seine Beschreibung jedes Issue dieses Change mit einem Schlüsselwort von GitHub, etwa `Closes #<n>` (auch `Fixes`, `Resolves` und ihre Formen). Ein Schlüsselwort gilt nur für die Nummer direkt dahinter: `Closes #12, #13` schließt nur #12, also `Closes #12, closes #13`. `Refs #<n>` schließt nichts.

Lokal, im Wurzelverzeichnis des Repositories, ohne Installation:

| Befehl | Prüft |
|---|---|
| `node scripts/check-openspec-issues.mjs` | nur die aktiven Changes |
| `node scripts/check-openspec-issues.mjs --base origin/main --pr-body pr.md` | dazu die Changes, die der Stand gegenüber `origin/main` archiviert, gegen die geplante PR-Beschreibung in `pr.md` |
| `node --test 'scripts/*.test.mjs'` | Tests des Skripts |

Das Skript endet mit Code 0 und „OpenSpec-Issues: alles verknüpft“, mit Code 1 und einer Zeile je Verstoß, oder mit Code 2 bei falschem Aufruf, fehlender Datei oder unbekannter Basis.

## Screenshots im README

Die Bilder im README liegen in `docs/screenshots/`. Bei lokal laufendem Server ohne Testrunde und laufender Oberfläche spielt `node scripts/readme-screenshots.cjs <ordner>` einen Abend mit vier Handys und einem Fernseher durch, legt dabei zwei Konten an und nimmt alle Bilder neu auf.
