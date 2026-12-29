# Rundentypen

Ein Rundentyp ist eine Spielidee für eine Runde des Abends, zum Beispiel die Testrunde „wer zuerst buzzert, bekommt die Punkte“. Die Plattform spielt jeden Rundentyp über denselben Vertrag; ein neuer Rundentyp wird spielbar, ohne dass sich am Ablauf des Abends etwas ändert.

Dieses Dokument beschreibt den Vertrag am Beispiel der Testrunde. Ihr Code liegt in `server/src/main/java/de/friendsduel/round/testround/` und `web/src/rounds/testRound.tsx`.

## Wer was besitzt

Die Plattform besitzt Raum, Teams, Playlist, Punktestand, Multiplikator, Zeitüberwachung und die Reihenfolge der Runden. Ein Rundentyp besitzt nur den Zustand seiner eigenen Runde. Er rechnet keine Punkte in den Stand ein, stellt keinen Zeitgeber und schickt selbst keine Nachrichten.

## Der Vertrag auf dem Server

Ein Rundentyp implementiert `RoundType<S, R>` aus `de.friendsduel.round`. `S` ist der Record seiner Einstellungen, `R` der Typ seines Rundenzustands.

| Methode                                    | Frage der Plattform                                                                                                                                                 | Antwort der Testrunde                                                                                                          |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `id()`                                     | Unter welchem Namen steht der Rundentyp in der Playlist?                                                                                                            | `testRound`                                                                                                                    |
| `name()`                                   | Wie heißt er in der Auswahl?                                                                                                                                        | `Testrunde`                                                                                                                    |
| `presentation()`                           | Wie stellt er sich vor: Kurzbeschreibung, Besetzung und Dauer? (Pflicht)                                                                                            | „Eine kurze Runde zum Ausprobieren: Wer zuerst buzzert, holt die Punkte für sein Team.“, `EVERYONE`, 1 Minute                  |
| `level()`                                  | Wie schwer kommt man hinein: `BEGINNER` (Anfänger), `INTERMEDIATE` (Mittel) oder `EXPERT` (Experte)? (Pflicht)                                                      | `BEGINNER`                                                                                                                     |
| `offered()`                                | Steht er gerade zur Auswahl, sodass ein Raum-Admin ihn neu in die Playlist aufnehmen kann? (optional)                                                               | nur, solange sie eingeschaltet ist, im Admin-Bereich oder als Startwert in der Server-Konfiguration                            |
| `notOfferedReason()`                       | Warum steht er gerade nicht zur Auswahl? (optional)                                                                                                                 | „Im Admin-Bereich ausgeschaltet.“                                                                                              |
| `defaultSettings()`, `settingsType()`      | Welche Einstellungen hat er, und womit beginnt ein neuer Eintrag?                                                                                                   | `TestRoundSettings(points)`, anfangs 10 Punkte                                                                                 |
| `checkSettings(settings)`                  | Passen die Einstellungen zu den Daten des Servers? (optional)                                                                                                       | prüft nichts                                                                                                                   |
| `settingsChoices()`                        | Welche Auswahlwerte braucht das Formular der Einstellungen? (optional)                                                                                              | keine                                                                                                                          |
| `stateType()`                              | Als welcher Typ wird der gespeicherte Rundenzustand nach einem Neustart wieder gelesen?                                                                             | `TestRound`                                                                                                                    |
| `start(settings, start)`                   | Die Runde beginnt mit diesen Einstellungen und Teams. Wie sieht ihr Anfangszustand aus?                                                                             | `Open`: die Punkte aus dem Eintrag, die Teams und ein Zeitlimit von 20 Sekunden                                                |
| `handle(state, event)`                     | Dieses Ereignis ist eingetroffen. Wie sieht der Zustand danach aus, und welche Effekte gehören dazu?                                                                | Der erste Buzzer führt zu `Won` mit dem Effekt `Buzzed`, das abgelaufene Zeitlimit zu `TimedOut` ohne Effekt                   |
| `allows(state, player, action)`            | Darf dieser Spieler diese Aktion gerade ausführen?                                                                                                                  | Nur Buzzern, und das darf jeder Spieler der beiden Teams, solange die Runde `Open` ist                                         |
| `checkInput(state, player, action, input)` | Ist diese Eingabe für den Rundentyp in Ordnung? (optional)                                                                                                          | prüft nichts                                                                                                                   |
| `viewFor(state, viewer)`                   | Was sieht dieser Empfänger?                                                                                                                                         | `TestRoundView` mit dem Spieler, der zuerst gebuzzert hat, sonst leer                                                          |
| `timeLimit(state)`                         | Läuft gerade ein Zeitlimit, wann hat es begonnen und wann endet es?                                                                                                 | Die 20 Sekunden ab dem Start, solange die Runde `Open` ist                                                                     |
| `wakeUpAt(state)`                          | Wann will der Rundentyp als Nächstes von selbst weiterschalten? (optional)                                                                                          | nie                                                                                                                            |
| `pointsOnceOver(state)`                    | Ist die Runde zu Ende, und wie viele Punkte bekommt jedes Team?                                                                                                     | Bei `Won` die Punkte für das Team des ersten Buzzers, bei `TimedOut` keine Punkte; solange `Open`, ist die Runde nicht zu Ende |
| `entriesInPlay(state, player)`             | Welche Einträge seines Katalogs sind für diesen Spieler gerade im Spiel? Sie hängen an einer [Meldung](entwicklung.md). (optional, Pflicht bei Spielen mit Katalog) | keine                                                                                                                          |
| `botsCanPlay()`                            | Spielen Bots in diesem Rundentyp mit? (optional)                                                                                                                    | nein                                                                                                                           |
| `playableAlone()`                          | Kann ein einzelner Spieler etwas damit anfangen, obwohl Bots aussetzen? Dann bietet die Spielebibliothek „Allein ausprobieren“ an. (optional)                       | nein                                                                                                                           |
| `botMove(state, bot, level)`               | Was tut dieser Bot als Nächstes, und wann? (optional, siehe [Bots](#bots))                                                                                          | nichts                                                                                                                         |

Die mit „optional“ markierten Methoden haben in `RoundType` eine Vorgabe, die nichts tut; ein Rundentyp überschreibt nur, was er braucht. Die Vorgabe von `offered()` ist „ja“, die von `notOfferedReason()` „Wird gerade nicht angeboten.“.

`offered()` fragt die Plattform bei jeder Ansicht eines Raums neu, die Antwort darf sich also zur Laufzeit ändern. Ein Rundentyp ist immer registriert, auch wenn er gerade nicht angeboten wird: Die Auswahl im Abschnitt Playlist bietet ihn dann nicht an, sondern listet ihn darunter unter „Gerade nicht verfügbar“ mit dem Grund aus `notOfferedReason()`, und die Plattform lehnt neue Einträge mit „Dieser Rundentyp wird gerade nicht angeboten.“ ab. Einträge, die schon in einer Playlist stehen, bleiben, lassen sich weiter einstellen und werden gespielt, und ein gespeicherter Raum lässt sich nach einem Neustart immer lesen. Ändert sich die Antwort, weil eine Einstellung im Admin-Bereich umgeschaltet wurde, zeigt die Plattform jedem Raum seine Ansicht neu.

### Kurzbeschreibung und Steckbrief

`presentation()` liefert eine `RoundTypePresentation(description, lineup, minutes)`. Die Methode hat keine Vorgabe: Ein Rundentyp ohne sie kompiliert nicht. Der Konstruktor prüft die Regeln und wirft sonst `IllegalArgumentException` mit dem Grund:

- `description`: ein oder zwei Sätze auf Deutsch, was das Spiel ist und wie man gewinnt, nach dem Kürzen der Leerzeichen am Rand 40 bis 200 Zeichen. Nichts Verdecktes, unabhängig von den Einstellungen.
- `lineup`: `ONE_ON_ONE` („Eins gegen eins“), `TEAM_VS_TEAM` („Team gegen Team“), `EVERYONE` („Alle gleichzeitig“) oder `IN_TURN` („Reihum“).
- `minutes`: ungefähre Dauer eines Eintrags mit Standardeinstellungen, 1 bis 60.

`level()` nennt die Stufe des Spiels, ebenfalls ohne Vorgabe. Faustregel: _Anfänger_ ist in einem Satz erklärt und braucht keine Taktik, _Mittel_ braucht Wissen, Tempo oder Bluffen, _Experte_ hat eigene Regeln und Taktik über mehrere Minuten. Die Spielebibliothek und der Playlist-Editor zeigen sie als Abzeichen (`LevelBadge`) und filtern danach.

Die Plattform schickt alle drei Angaben in `RoundTypeView` an jeden Teilnehmer, auch für nicht angebotene Rundentypen. Die Oberfläche zeigt sie als Zeile „Alle gleichzeitig · ca. 1 Min.“ (`factsLine` in `web/src/rounds/presentation.ts`). Vorgabe-Texte für geplante Spiele stehen in der Spec `game-presentation`.

### Einstellungen

Die Einstellungen sind ein Record. Seine Prüfungen stehen im Konstruktor und lehnen mit `RejectionException` ab; die Meldung sieht der Raum-Admin. `TestRoundSettings` lehnt weniger als 1 Punkt mit „Die Testrunde braucht mindestens 1 Punkt.“ ab. Die Plattform speichert die geprüften Einstellungen am Playlist-Eintrag und übergibt sie beim Start der Runde an `start`. Zeitlimits einer Runde, die einstellbar sein sollen, sind Felder dieses Records; die Plattform hat keine eigenen.

Was der Record allein nicht prüfen kann, etwa ob eine gewählte Kategorie im Katalog des Servers existiert, prüft `checkSettings(settings)`. Die Plattform ruft sie gleich nach dem Konstruktor; auch sie lehnt mit `RejectionException` und deutscher Meldung ab, die der Raum-Admin im Einstellungsmenü sieht.

Braucht das Formular Auswahlwerte vom Server, etwa die Kategorien des Katalogs, liefert sie `settingsChoices()` als Record, dessen Name auf `Choices` endet. Die Plattform schickt ihn als `settingsChoices` im `RoundTypeView` an die Geräte (ohne Auswahlwerte `null`), und das Formular bekommt ihn als `choices`. Auswahlwerte gehen an alle Geräte; sie dürfen nichts Verdecktes enthalten.

### Anfang der Runde

`RoundStart` bringt die Teams mit ihren Spielern (`teams`), den Zeitpunkt des Starts in der Zeit der Runde (`at`, siehe [Zeit der Runde](#zeit-der-runde)) und einen Startwert für Zufall (`seed`).

Die Plattform legt beim Start des Abends je Team eine feste Reihenfolge der Spieler fest; wer während des Abends beitritt, kommt ans Ende seines Teams, wer entfernt wird, fällt heraus. In `teams` stehen je Team nur die Spieler, die beim Start der Runde verbunden sind, in dieser Reihenfolge und reihum so gedreht, dass vorne der Spieler steht, der in dieser Runde an der Reihe ist: in der ersten Runde der erste verbundene Spieler, danach jeweils der nächste verbundene nach dem, der in der Runde davor vorne stand. Wird der Spieler, der vorne stand, entfernt, ist der nächste nach ihm an der Reihe, nach dem letzten wieder der erste. Wer beim Start getrennt ist, fehlt in dieser Runde, behält aber seine Stelle in der Reihenfolge für die späteren Runden.

Ein Rundentyp, der je Runde einen Spieler eines Teams nach vorne holt, nimmt den ersten; braucht er in der Runde weitere, geht er die Liste der Reihe nach durch. Die Liste gibt wieder, wer beim Start der Runde verbunden war. Trennt sich ein Spieler mitten in der Runde, fängt das Zeitlimit der Runde das ab: Wer nicht handelt, lässt die Zeit ablaufen. Spieler, die erst während der laufenden Runde beigetreten oder zurückgekehrt sind, fehlen in `teams` und nehmen ab der nächsten Runde teil; ihre Aktionen lehnt die Plattform bis dahin ab. Ein Rundentyp, in dem alle minutenlang zugleich spielen, kann sie stattdessen gleich mitspielen lassen: `withLatePlayer(state, player, team)` gibt dann den Zustand mit dem neuen Spieler zurück, so wie bei den Pixel-Schlangen, sonst `Optional.empty()`. Das betrifft vor allem Handys, die beim Start gesperrt waren. Wer mitten in der Runde entfernt wird, steht zwar weiter in `teams` des Rundenzustands, aber die Plattform reicht für ihn keine Aktion mehr weiter, auch nicht für einen Neuen, der unter demselben Spitznamen beitritt; der nimmt wie jeder Neue teil. Damit der Rundentyp ihn nicht mehr drannimmt, erfährt er das Entfernen über `PlayerLeft` (siehe [Entfernte Spieler](#entfernte-spieler)). Ein Rundentyp, der würfeln oder mischen will, nimmt dafür nur diesen Startwert; so ergibt dieselbe Folge von Ereignissen immer denselben Verlauf. Die Testrunde braucht keinen Zufall und lässt den Startwert liegen.

### Zustand

Der Zustand ist unveränderlich und geschlossen: eine versiegelte Schnittstelle mit Records, damit der Compiler bei jedem `switch` prüft, dass kein Fall fehlt. Die Testrunde hat drei Zustände: `Open` (es läuft, niemand hat gebuzzert), `Won` (jemand war zuerst) und `TimedOut` (die Zeit ist abgelaufen).

Zeitlimits stehen mit Beginn und Ende als `TimeLimit` im Zustand, wie die 20 Sekunden in `Open`. Die Plattform fragt sie über `timeLimit` ab. Hält der Raum-Admin den Abend an oder hält er von selbst an, merkt sich die Plattform die Dauer und verschiebt jedes Zeitlimit der Runde um sie; der Rundentyp bemerkt davon nichts. Solange angehalten ist, reicht die Plattform keine Aktion, kein `TimeUp` und kein `WakeUp` weiter. Überspringt der Raum-Admin die Runde, beendet die Plattform sie ohne Punkte, ohne den Rundentyp zu fragen.

### Zeit der Runde

Jeder Zeitpunkt, den ein Rundentyp sieht oder nennt, liegt auf der Zeitachse der Runde: Serverzeit minus die Dauer, die der Abend in dieser Runde bisher angehalten war. Solange angehalten ist, steht diese Zeit beim Beginn des Anhaltens still. Auf dieser Achse liegen `RoundStart.at`, das `at` jedes Ereignisses, jedes `TimeLimit` und jeder Weckzeitpunkt. Die Plattform rechnet beim Anzeigen und Planen in Serverzeit um.

Eine Frist ab einem Ereignis setzt ein Rundentyp deshalb einfach als `at` plus Dauer. Gibt er einem Spieler 20 Sekunden ab dessen Buzzer, steht im Zustand `new TimeLimit(acted.at(), acted.at().plus(Duration.ofSeconds(20)))`, und alle Teilnehmer sehen 20 Sekunden Restzeit, auch wenn der Abend vorher eine Minute angehalten war oder der Server neu gestartet ist. Die Uhr des Servers (`Instant.now()`) fragt ein Rundentyp nie.

| Ereignis                                | `at`                                                                                          |
| --------------------------------------- | --------------------------------------------------------------------------------------------- |
| `PlayerActed`                           | Zeit der Runde beim Eintreffen der Aktion                                                     |
| `TimeUp` nach Ablauf                    | das Ende des Zeitlimits, wie es im Zustand steht, auch wenn der Zeitgeber etwas später feuert |
| `TimeUp` beim Entfernen oder Fortsetzen | Zeit der Runde in diesem Moment                                                               |
| `WakeUp`                                | der Weckzeitpunkt, wie ihn `wakeUpAt` genannt hat                                             |
| `PlayerLeft`                            | Zeit der Runde beim Entfernen, im angehaltenen Spiel der Beginn des Anhaltens                 |

### Weckzeitpunkt

Will ein Rundentyp ohne Aktion eines Spielers weiterschalten, etwa nach 3 Sekunden zur nächsten Aufdeckstufe, nennt er den Zeitpunkt in `wakeUpAt(state)`. Ist er erreicht, schickt die Plattform `WakeUp(at)` an `handle`. Danach muss `wakeUpAt` einen späteren Zeitpunkt oder nichts liefern; die Plattform fragt nach jedem Ereignis neu.

Die Plattform behandelt den Weckzeitpunkt wie das Ende eines Zeitlimits: Sie verschiebt ihn um die Dauer des Anhaltens, schickt im angehaltenen Spiel nichts und plant nach dem Fortsetzen und nach einem Neustart neu. Anders als ein Zeitlimit steht er in keiner Sicht: Restzeit und Zeitbalken zeigen weiter nur `timeLimit`. Sind Weckzeitpunkt und Ende des Zeitlimits zugleich fällig, kommt `WakeUp` zuerst und dann `TimeUp`. Ist die Runde zu Ende, verfällt der Weckzeitpunkt. Die Testrunde braucht keinen und lässt die Vorgabe stehen; `WakeUp` lässt ihren Zustand unverändert.

### Lesezeit, Spannung und Zwischenstand

Damit alle mitkommen, nimmt sich die Show um jede Frage herum Zeit. Die Längen stehen in `ShowPace` und gelten für alle Spiele.

- **Lesezeit:** Nennt der Rundentyp in `questionStartsAt(state)`, wann die aktuelle Frage erschienen ist, hält die Plattform die Runde dort für 4 Sekunden an: Die Frage steht da, die Zeit läuft noch nicht, Eingaben werden abgelehnt. Spiele mit eigener Einleitung oder ohne Frage zum Lesen lassen die Methode weg.
- **Zwischenstand:** Nennt er in `resultEndsAt(state)`, wann die Auflösung endet, bleibt die Show dort 5 Sekunden beim Punktestand oder, wenn der Raum-Admin weiterführt, bis zu seinem „Weiter“. Heißt das Feld für die Punkte der Runde im Inhalt `roundPoints`, zählt die Oberfläche sie zum Punktestand dazu.
- **Spannung:** Erscheinen die Antworten sonst alle auf einmal, bekommt der Rundentyp vor der Auflösung eine eigene Phase der Länge `ShowPace.suspenseFor(Antworten)` und schickt eine `SuspenseView` mit. `UncoveredAnswers` deckt sie auf Fernseher und Handy einzeln auf. Punkte und Effekte kommen erst mit der Auflösung.

### Signalzeitpunkt und Zeitabgleich

Soll auf allen Geräten im selben Moment etwas erscheinen, ohne dass der Server in diesem Moment eine Nachricht schickt, etwa das Signal der Reaktionsrunde, nennt ein Rundentyp den Zeitpunkt in `signalAt(state)`, in der Zeit der Runde; die Vorgabe ist „nie“. Die Plattform verschiebt ihn bei Pausen und nach einem Neustart wie ein Zeitlimit, rechnet ihn in Serverzeit um und gibt ihn als `signalAt` im `RoundView` an alle Geräte, Handys wie Zuschaueransichten; im angehaltenen Spiel steht dort `null`. Anders als ein Zeitlimit zeigt der Rahmen ihn nirgends an. Wer ihn aus den Nachrichten liest, weiß, wann das Signal kommt; ein Rundentyp, für den das ein Geheimnis wäre, das Betrug verhindern soll, kann ihn nicht nutzen.

Damit das Signal überall gleichzeitig erscheint, stellt jedes Gerät seine Uhr nach dem Server wie bei NTP: Gleich nach dem Verbinden und dann alle 30 Sekunden schickt es einige Nachrichten `syncClock` mit seiner Zeit, der Server antwortet sofort mit `clockSynced` und seiner Zeit. Aus der Antwort mit der kürzesten Umlaufzeit rechnet das Gerät den Versatz seiner Uhr; sein Fehler ist höchstens die halbe Umlaufzeit, bei gleich schnellen Hin- und Rückwegen nur wenige Millisekunden. Bis die erste Antwort da ist, gilt wie früher `serverTime` der letzten Sicht. Der Versatz gilt auch für Restzeiten.

Die Blind-Stoppuhr nutzt `signalAt` als Start ihrer Uhr: Jedes Gerät lässt die Uhr in dem Bild bei 0,00 loslaufen, in dem der Zeitpunkt erreicht ist, und misst die gestoppte Zeit selbst, vom Startbild bis zur Berührung, als gemessene Dauer in `RoundInput`. Weil Anfang und Ende auf derselben Uhr desselben Geräts liegen, verschiebt ein ungenauer Versatz nur, wann die Uhr auf diesem Gerät losläuft, nicht die gemessene Zeit. Nach einer Pause oder einem Neuladen misst das Gerät ab dem verschobenen `signalAt`.

### Speichern

Die Plattform speichert den Raum nach jeder Änderung, damit ein laufender Abend einen Neustart des Servers übersteht. Den Rundenzustand legt sie dabei als JSON unter der `id` des Rundentyps ab und liest ihn nach dem Neustart als `stateType()` wieder ein. Damit das gelingt, muss der Zustand mit Jackson hin und zurück dieselben Werte ergeben:

- Records mit Feldern aus einfachen Werten, Listen, Maps, `Nickname`, `Team`, `TimeLimit` und `Instant` gehen ohne Weiteres.
- Ist der Zustand eine versiegelte Schnittstelle, braucht sie `@JsonTypeInfo` und `@JsonSubTypes`, jeder Record einen Namen in `@JsonTypeName`. `TestRound` speichert ihn im Feld `state` als `open`, `won` oder `timedOut`.

Ein Raum, dessen Rundentyp nach einem Neustart nicht mehr angeboten wird, lässt sich nicht wiederherstellen; ein Rundentyp sollte seine `id` deshalb nicht ändern.

Nach dem Neustart ist ein laufender Abend angehalten. Der Rundentyp merkt davon nichts: Wie beim Anhalten durch den Raum-Admin verschiebt die Plattform Zeitlimit und Weckzeitpunkt um die Dauer des Anhaltens, gerechnet ab dem Zeitpunkt des Neustarts.

### Ereignisse und Aktionen

`handle` bekommt ein `RoundEvent`; jedes trägt seinen Zeitpunkt `at` in der [Zeit der Runde](#zeit-der-runde):

- `PlayerActed(player, action, input, at)`: Ein Spieler hat eine Aktion ausgeführt, mit seiner Eingabe `input` (siehe [Eingaben](#eingaben)). Die Plattform reicht nur Aktionen weiter, die `allows` für diesen Spieler gerade erlaubt; alle anderen lehnt sie mit „Das ist gerade nicht erlaubt.“ ab, ohne dass sich etwas ändert.
- `TimeUp(at)`: Das Zeitlimit aus `timeLimit` ist abgelaufen. Was dann geschieht, bestimmt der Rundentyp; in der Testrunde endet die Runde ohne Punkte. Dasselbe Ereignis schickt die Plattform, wenn ein Spieler entfernt wird, der gerade am Zug ist (siehe [Entfernte Spieler](#entfernte-spieler)).
- `WakeUp(at)`: Der Weckzeitpunkt aus `wakeUpAt` ist erreicht (siehe [Weckzeitpunkt](#weckzeitpunkt)).
- `PlayerLeft(player, at)`: Der Raum-Admin hat einen Spieler der Runde entfernt (siehe [Entfernte Spieler](#entfernte-spieler)).

Die Testrunde lässt ihren Zustand bei `WakeUp` und `PlayerLeft` unverändert und braucht `at` nicht.

Die Aktionen sind die Werte von `RoundAction`:

| Aktion          | Bedeutung                                                                                                                                             | Wer sie schickt                                    |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `BUZZ`          | Buzzern                                                                                                                                               | der Buzzer der Plattform                           |
| `ANSWER`        | eine Antwort, getippt oder durch Antippen einer angebotenen Auswahl                                                                                   | das Antwortfeld der Plattform oder der `PhoneView` |
| `SUGGEST`       | ein Vorschlag, den der Rundentyp etwa nur dem eigenen Team zeigt                                                                                      | der `PhoneView`                                    |
| `ACCEPT_ANSWER` | der Raum-Admin erkennt eine Eingabe nachträglich an; nur für den Raum-Admin (`roomAdminOnly()`)                                                       | der `PhoneView` des Raum-Admins                    |
| `DRAW`          | Bedienung einer Zeichenfläche: ein Strichstück oder ein Befehl als `text`, ein Befehl auch als `choice`; die Plattform zeigt dafür kein Bedienelement | der `PhoneView`                                    |

Das Handy schickt jede Aktion mit der Nachricht `actInRound` (`action`, dazu optional `text`, `choice` und `durationMillis`). Die Nachricht `buzz` ist eine gleichwertige Kurzform für `actInRound` mit `BUZZ`.

### Eingaben

Eine Eingabe ist ein `RoundInput(text, choice, durationMillis)`: getippter Text, die Nummer einer Auswahl, die der Rundentyp in seiner Sicht angeboten hat, etwa ein Platz auf dem Brett, oder eine Dauer in ganzen Millisekunden, die das Gerät selbst gemessen hat, etwa eine Reaktionszeit. Jedes davon kann fehlen; für Aktionen ohne Eingabe wie `BUZZ` steht dort `RoundInput.none()`, nie `null`. Eine gemessene Dauer prüft die Plattform nicht; ob sie stimmen kann, prüft der Rundentyp in `checkInput`.

Die Plattform prüft jede Aktion in dieser Reihenfolge und lehnt bei der ersten Verletzung mit deutscher Meldung ab, ohne den Raum zu ändern:

1. Das Spiel ist nicht angehalten („Das Spiel ist angehalten.“).
2. Bei einer Aktion nur für den Raum-Admin hat der Spieler diese Rolle („Das darf nur der Raum-Admin.“), sonst nimmt er an der Runde teil.
3. `allows` des Rundentyps erlaubt die Aktion („Das ist gerade nicht erlaubt.“).
4. Text wird an den Rändern gekürzt. Ist er danach leer: „Bitte gib eine Antwort ein.“; hat er mehr als 200 Zeichen, bei `DRAW` mehr als 2.000 (`RoundAction.maxInputLength()`): „Die Eingabe ist zu lang.“ Das ist nur die Schutzgrenze der Plattform.
5. `checkInput(state, player, action, input)` des Rundentyps mit dem gekürzten Text. Engere Grenzen und jede spielrelevante Regel gehören hierher; der Rundentyp lehnt mit `RejectionException` und eigener Meldung ab, etwa „Die Antwort ist zu lang.“. Eine Nummer prüft er hier ebenfalls, etwa ob der Platz frei ist.

Auch ein Rundentyp, der das Antwortfeld als Zahlenfeld anfordert (`kind: 'number'`, siehe [Der Vertrag in der Oberfläche](#der-vertrag-in-der-oberfläche)), prüft den Text in `checkInput` selbst, denn `actInRound` kann von jedem Gerät kommen, auch ohne Zahlenfeld. Das Zahlenfeld ist Bequemlichkeit, kein Schutz.

Erst danach bekommt `handle` das `PlayerActed` mit dem gekürzten Text. Die Meldung einer Ablehnung erscheint beim Spieler unter dem Antwortfeld, und sein Text bleibt stehen.

### Aktionen nur für den Raum-Admin

Eine Aktion, deren `roomAdminOnly()` wahr ist (heute `ACCEPT_ANSWER`), nimmt die Plattform nur vom Raum-Admin an, auch wenn er an der Runde nicht teilnimmt. Der Rundentyp entscheidet in `allows` nur, ob die Aktion im Zustand gerade möglich ist; die Rolle prüft die Plattform. Die Plattform bietet die Aktion in `allowedActions` nur dem Raum-Admin an und nur, solange die Runde läuft und nicht angehalten ist.

Solche Aktionen zählen nicht für „am Zug“: Weder `atTurn` und `everyoneAtTurn` in der Sicht noch die Frage beim Entfernen, ob jemand am Zug war, betrachten sie. `Viewer` kennt keine Rolle. Was der Raum-Admin für eine solche Aktion sehen muss, etwa die Eingabe, die er anerkennen könnte, steht deshalb in der Sicht aller und darf nichts Verdecktes enthalten.

### Entfernte Spieler

Entfernt der Raum-Admin einen Spieler, der an der laufenden Runde teilnimmt, schickt die Plattform zuerst `PlayerLeft(player, at)`, auch im angehaltenen Spiel. Der Rundentyp nimmt ihn danach nicht mehr dran, etwa indem er ihn aus seiner Reihenfolge streicht; die Runde geht mit den übrigen Spielern weiter.

War der Entfernte vor dem Entfernen am Zug und erlaubt ihm `allows` nach `PlayerLeft` noch eine Aktion, folgt `TimeUp`, im angehaltenen Spiel erst beim Fortsetzen. „Am Zug“ heißt: `allows` erlaubt ihm eine Aktion, und entweder darf ein anderer Spieler der Runde gerade nichts tun, oder nach ihm darf niemand mehr etwas tun. Gibt der Rundentyp den Zug bei `PlayerLeft` selbst weiter, folgt kein `TimeUp`. Wer `PlayerLeft` nicht beachtet, wie die Testrunde, bekommt wie bisher `TimeUp`, wenn der Entfernte am Zug war. Dürfen alle anderen Spieler der Runde ebenfalls handeln, wie beim Buzzern in der Testrunde, läuft die Runde ohne ihn weiter.

### Beispiel: Antwortfrist ab dem Buzzern, Weckzeitpunkt, Aktion nur für den Raum-Admin

Ein Rundentyp, der nach dem Buzzern 20 Sekunden für eine getippte Antwort lässt, nach einer falschen Antwort nach 3 Sekunden von selbst zum nächsten Spieler weiterschaltet und den Raum-Admin eine Antwort nachträglich anerkennen lässt, sieht in groben Zügen so aus:

```java
public RoundStep<State> handle(State state, RoundEvent event) {
  return switch (event) {
    case PlayerActed acted when acted.action() == RoundAction.BUZZ ->
        RoundStep.withoutEffects(state.answering(
            acted.player(), new TimeLimit(acted.at(), acted.at().plus(TIME_TO_ANSWER))));
    case PlayerActed acted when acted.action() == RoundAction.ANSWER ->
        RoundStep.withoutEffects(state.judged(acted.input().text(), acted.at().plusSeconds(3)));
    case PlayerActed acted -> RoundStep.withoutEffects(state.accepted()); // ACCEPT_ANSWER
    case TimeUp timeUp -> RoundStep.withoutEffects(state.nextPlayer());
    case WakeUp wakeUp -> RoundStep.withoutEffects(state.nextPlayer());
    case PlayerLeft left -> RoundStep.withoutEffects(state.without(left.player()));
  };
}

public boolean allows(State state, Nickname player, RoundAction action) {
  return switch (action) {
    case BUZZ -> state.isOpenForBuzzing();
    case ANSWER -> player.equals(state.answerer());
    case ACCEPT_ANSWER -> state.hasJudgedAnswer();
    case SUGGEST -> false;
  };
}

public void checkInput(State state, Nickname player, RoundAction action, RoundInput input) {
  if (action == RoundAction.ANSWER && input.text() != null && input.text().length() > 80) {
    throw new RejectionException("Die Antwort ist zu lang.");
  }
}

public Optional<TimeLimit> timeLimit(State state) {
  return Optional.ofNullable(state.answerTime());
}

public Optional<Instant> wakeUpAt(State state) {
  return Optional.ofNullable(state.nextPlayerAt()); // nextPlayer() setzt ihn wieder auf null
}
```

Die Plattform sorgt dafür, dass die 20 Sekunden für alle gleich ablaufen, auch über Pausen und Neustarts, dass während der 3 Sekunden keine Restzeit erscheint und dass nur der Raum-Admin die Antwort anerkennen kann.

### Effekte

`handle` antwortet mit einem `RoundStep`: dem neuen Zustand und einer Liste von Effekten. Ein Effekt ist ein kurzer Show-Moment für eine Animation, etwa „jemand hat gebuzzert“. Für einen Schritt ohne Show-Moment gibt es `RoundStep.withoutEffects(state)`.

Jeder Effekt ist ein `RoundEffect` und nennt, wer ihn erfährt:

- `ForEveryone(content)`: alle Teilnehmer, auch Zuschaueransichten.
- `ForTeam(team, content)`: nur die Spieler dieses Teams, keine Zuschaueransicht.

Für den Inhalt eines Effekts gelten dieselben Regeln wie für Sichten: Was verdeckt ist, gehört in keinen Effekt, bevor der Rundentyp es aufdeckt, und was nur ein Team sehen darf, gehört in einen `ForTeam`-Effekt. Die Effekte eines Rundentyps sind geschlossen wie sein Zustand: eine versiegelte Schnittstelle mit Records, jeder Record mit einem Namen in `@JsonTypeName`, über den die Oberfläche ihn erkennt. Die Testrunde hat einen Effekt, `TestRoundEffect.Buzzed` (Name `buzzed`) mit dem Spitznamen des ersten Buzzers, für alle.

### Leichte Schritte

Ändert ein Ereignis nur, was seine Effekte schon vollständig mitteilen, etwa ein neues Stück eines Strichs, antwortet `handle` mit `RoundStep.light(state, effects)`. Die Plattform übernimmt dann den Zustand und schickt nur die Effekte, aber keine neuen Sichten. Sie speichert den Raum nicht sofort, sondern 2 Sekunden nach dem ersten ungespeicherten leichten Schritt, spätestens mit dem nächsten gewöhnlichen Schritt und beim Herunterfahren; bei einem Absturz gehen also höchstens die leichten Schritte der letzten 2 Sekunden verloren. Die nächste gewöhnliche Sicht enthält alles, was leichte Schritte geändert haben. Endet die Runde mit dem Schritt, behandelt die Plattform ihn wie einen gewöhnlichen.

Die Oberfläche holt alle Effekte seit der letzten Sicht über `useShowMomentsSinceView` aus `web/src/connection/showMoments.ts`, in der Reihenfolge ihres Eintreffens und auch auf Geräten, die Animationen abgeschaltet haben; ein Rundentyp mit leichten Schritten zeigt Sicht plus diese Effekte.

Effekte, die nur sagen, wo gerade etwas ist, und vielmals je Sekunde kommen, wie die Schritte beim Versteckspiel und in der Nacht im Museum, die Aliens beim Alien-Alarm, die Autos beim Pixel-Rennen, die Schlangen der Pixel-Schlangen, die Fadenkreuze und Würfe der Sockenjagd und die Spieler und Bälle der Schneeballschlacht, stehen in `web/src/connection/movements.ts`. Sie werden keine Show-Momente, sondern gehen über `onMovement` direkt an das Bild, ohne dass die Seite neu gerechnet wird.

### Zustellung der Effekte

Eine Sicht, die sich für ein Gerät bis auf die Serverzeit nicht von der zuletzt an dieses Gerät geschickten unterscheidet, schickt die Plattform nicht noch einmal; Effekte schickt sie immer. Eine Eingabe, die nur die Sicht des eigenen Spielers ändert, geht so nur an ihn, eine Eingabe ohne Wirkung an niemanden. Das hält Echtzeit-Runden mit vielen Eingaben leicht.

Die Plattform schickt jeden Effekt als eigene Nachricht `roundEffect` mit der `id` des Rundentyps, und zwar im selben Zug wie die Sicht, zu der er gehört, und nach ihr. Eigene Effekte erzeugt die Plattform dort, wo ihr der Moment gehört: Ändert sich der Punktestand eines Teams, folgt nach den Effekten der Runde die Nachricht `scoreChanged` mit Team und neuem Stand.

Die Sicht muss ohne jeden Effekt richtig sein. Ein Gerät, das sich neu verbindet oder neu lädt, bekommt nur die Sicht und keine vergangenen Effekte; es zeigt denselben Stand, nur ohne Animation. Deshalb steht auch in `TestRoundView`, wer zuerst gebuzzert hat.

### Sichten und verdeckte Inhalte

`viewFor` beantwortet für jeden Empfänger einzeln, was er sieht. Die Plattform schickt nur diese Sicht, nie den Zustand selbst. Daraus folgen zwei Regeln für jeden Rundentyp:

- Was verdeckt ist, steht in keiner Sicht, bis der Rundentyp es aufdeckt. Das gilt auch für den Raum-Admin, weil er mitspielt.
- Was nur ein Team sehen darf, steht nur in den Sichten von Empfängern dieses Teams. `Viewer` ist dafür geschlossen: `Viewer.Player` nennt Spitzname und Team eines Spielers, `Viewer.Spectator` steht für eine Zuschaueransicht. Eine Zuschaueransicht gehört zu keinem Team und bekommt nur, was beide Teams sehen dürfen.

Die Testrunde hat nichts zu verbergen: Wer zuerst gebuzzert hat, sehen alle in `TestRoundView`.

### Ende der Runde und Punkte

Sobald `pointsOnceOver` Punkte liefert, ist die Runde zu Ende. Die Punkte gelten je Team und vor dem Multiplikator; ein Team, das fehlt, bekommt 0. Die Plattform nimmt sie mal den Multiplikator des Playlist-Eintrags in den Punktestand auf und legt die Rundenpause vor der nächsten Runde der Playlist ein oder zeigt nach der letzten das Ergebnis. Ereignisse, die eine beendete Runde noch erreichen, ändern den Punktestand nicht mehr. Die Testrunde liefert bei `Won` nur das Team des ersten Buzzers und bei `TimedOut` eine leere Zuordnung.

### Bots

Bots sind Spieler, die der Server spielt (siehe `docs/entwicklung.md`). Ein Rundentyp, der sie mitspielen lässt, antwortet mit `botsCanPlay()` „ja“ und nennt in `botMove(state, bot, level)` den nächsten Zug eines Bots als `BotMove(action, input, at)`: dieselbe Aktion und Eingabe, die ein Handy schicken würde, und den Zeitpunkt `at` in der [Zeit der Runde](#zeit-der-runde). Die Plattform fragt nach jeder Änderung des Raums für jeden Bot der Runde neu, stellt einen Zeitgeber auf `at` und fragt beim Ablauf noch einmal. Ist der Zug dann noch derselbe, fällig und erlaubt, führt sie ihn aus wie die Aktion eines Spielers, mit denselben Prüfungen; sonst verfällt er, und der nächste Zug gilt. Im angehaltenen Spiel handelt kein Bot.

Der Zug muss deshalb allein aus dem Zustand folgen: Zufall zieht ein Rundentyp mit `BotDice.of(level, …)` aus dem, was den Moment kennzeichnet, etwa Bot, Frage und Beginn des Zeitlimits, nie aus `Random` ohne festen Startwert. `BotDice` kennt die Stärke: `hits()` trifft mit der Trefferquote der Stufe, `after(from, typical, latest)` wählt einen Zeitpunkt etwa `typical` nach `from`, bei einem schweren Bot früher, bei einem leichten später, und nie nach `latest`. Die Stufen selbst stehen in `BotLevel`. Ein Bot liest den ganzen Zustand, also auch die Lösung; wie oft er sie nutzt, bestimmt seine Stufe.

Spielt ein Rundentyp keine Bots, lässt die Plattform sie in seinen Runden aus `RoundStart.teams` weg: Sie setzen die Runde aus, und der Rundentyp bemerkt sie nicht. Ein Team, das nur aus Bots besteht, ist in einer solchen Runde leer.

**KI-Bots** (`BotLevel.thinks()`) fragt die Plattform mit `thinkingBotMove(state, bot, level, mind)`; ohne eigene Umsetzung spielen sie wie die anderen Bots. `thinkingBotsCanPlay()` sagt, ob sie mitspielen, `thinkingBotsCanPlay(settings)`, ob auch mit diesen Einstellungen. Das Sprachmodell steckt hinter `BotMind.thought(new BotQuestion(…))`: Der erste Aufruf schickt die Frage los und ist leer, spätere Aufrufe mit derselben Frage liefern die Antwort, sobald sie da ist. Deshalb gilt:

- Eine Frage enthält nur, was der Bot wissen darf, nie die Lösung, und sie ändert sich nicht mit jedem Ereignis der Runde, denn jede neue Frage kostet eine Anfrage.
- Solange die Antwort fehlt, wartet der Bot höchstens bis `ThinkingBots.giveUpAt(…)` und zieht dann ohne sie oder setzt aus.
- Was das Modell schreibt, prüft der Rundentyp vor dem Zug selbst. Ein Zug, den die Runde ablehnt, würde sofort wieder geplant.
- `BotQuestion.showing(…)` schickt ein Bild mit, `withLongestReply(…)` erlaubt mehr als 400 Zeichen.

### Einhängen

Ein Rundentyp ist eine Spring-Komponente. Die Plattform sammelt alle Komponenten, die `RoundType` implementieren, im Verzeichnis `RoundTypes`; daraus entsteht die Auswahl in der Lobby. Die Testrunde ist zusätzlich an die Einstellung `friendsduel.test-round.enabled` gebunden (`@ConditionalOnBooleanProperty`) und fehlt in der Auswahl, solange der Betreiber sie nicht einschaltet.

## Der Vertrag in der Oberfläche

Aus Records, deren Name auf `Settings`, `Choices` oder `View` endet und die unter `de.friendsduel.round` liegen, sowie aus Schnittstellen, deren Name auf `Effect` endet und die im Paket eines Rundentyps liegen, entstehen beim Bau TypeScript-Typen in `web/src/generated/messages.ts`, für die Testrunde `TestRoundSettings`, `TestRoundView` und `TestRoundEffectUnion` mit `Buzzed`.

Je Rundentyp gibt es in `web/src/rounds/roundTypes.ts` einen Eintrag in `ROUND_TYPE_BLOCKS` unter seiner `id`, mit diesen Bausteinen (`RoundTypeBlocks`):

| Baustein           | Aufgabe                                                                                                                                         | Testrunde                                       |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| `summary`          | Kurzbeschreibung der Einstellungen in der Playlist                                                                                              | „30 Punkte“                                     |
| `SettingsFields`   | Eingabefelder für die Einstellungen eines Playlist-Eintrags im Playlist-Editor des Einstellungsmenüs                                            | ein Zahlenfeld „Punkte“                         |
| `PhoneView`        | Inhalt der Runde auf dem Handy, aus dem `content` der Sicht                                                                                     | „Wer buzzert zuerst?“, danach „Anna war zuerst“ |
| `SpectatorView`    | Inhalt der Runde groß auf der Zuschaueransicht, aus dem `content` der Sicht für `Viewer.Spectator`                                              | dieselben Sätze in Anzeigeschrift               |
| `answerField`      | optional: `{ placeholder, maxLength, kind? }` für das Antwortfeld der Plattform; ohne Angabe „Antwort eingeben“ und 200 (siehe unten zu `kind`) | keine Angabe                                    |
| `avatarCues`       | optional: welche Effekte Figuren erschrecken oder traurig machen (siehe [Gesichter der Figuren](#gesichter-der-figuren))                        | keine Angabe                                    |
| `applauds`, `oohs` | optional: bei welchen Effekten das Publikum klatscht oder „Oooh“ ruft (siehe [Publikum](#publikum))                                             | kein Applaus; „Oooh“ aus `avatarCues`           |
| `ownBuzzer`        | optional: Der `PhoneView` stellt für `BUZZ` einen eigenen Knopf, die Plattform zeigt dann ihren Buzzer nicht                                    | keine Angabe                                    |
| `sounds`           | optional: welche Töne der Fernseher zu einem Effekt der Runde spielt (siehe [Töne der Rundentypen](#töne-der-rundentypen))                      | keine Angabe                                    |

Die Bausteine bekommen diese Props:

| Baustein         | Props                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `SettingsFields` | `settings` (aktueller Entwurf), `onChange(settings)` (meldet einen geänderten Entwurf, sendet nichts), `idPrefix` (eindeutiges Präfix je Eintrag, etwa `entry-2`; jede Element-Id und jedes `htmlFor` im Formular beginnt damit, weil mehrere Formulare zugleich im Abschnitt stehen), `choices` (die `settingsChoices` des Rundentyps, sonst `null`)                                                                                                                                      |
| `PhoneView`      | `content`, `allowedActions` (die Aktionen, die der Betrachter gerade ausführen darf), `act(action, input?)` (schickt `actInRound`; `input` ist `{ text?, choice?, durationMillis? }`), `problem` (eine Ablehnung, die auf ein `act` dieses `PhoneView` antwortet, solange dessen Aktion noch erlaubt ist), `signalAt` (der Signalzeitpunkt der Runde in der Zeit dieses Geräts wie `Date.now()`, schon mit dem Versatz aus dem Zeitabgleich; `null` ohne Signal und im angehaltenen Spiel) |
| `SpectatorView`  | `content`, `signalAt` wie beim `PhoneView`; Töne zu einem selbst bestimmten Moment, etwa im Bild des Signals, spielt sie über `usePlaySound()` aus `web/src/sound/playSound.ts`, nur auf der Zuschaueransicht                                                                                                                                                                                                                                                                              |

Mit `act` schickt der `PhoneView` alles, was nicht Buzzer oder Antwortfeld ist: Vorschläge, das Anerkennen durch den Raum-Admin und Antworten per Antippen, etwa `act('ANSWER', { choice: 3 })`. Er zeigt solche Bedienelemente nur, wenn `allowedActions` die Aktion enthält. Eine Ablehnung antwortet immer auf das, was dieses Gerät zuletzt geschickt hat, und die Plattform zeigt sie dort, woher das kam: Ablehnungen für Buzzer, Antwortfeld der Plattform, Bedienleiste und Einstellungsmenü zeigt sie an deren eigener Stelle, auch wenn der Rundentyp gerade eigene Eingaben anbietet. `problem` bekommt der `PhoneView` nur, wenn sein eigenes letztes `act` abgelehnt wurde und dessen Aktion noch in `allowedActions` steht; ist sie inzwischen weggefallen, weil die Runde schneller war, zeigt die Plattform die Meldung an ihrer eigenen Stelle. Der `PhoneView` zeigt `problem` an dem Bedienelement, über das er zuletzt `act` aufgerufen hat, etwa unter seinem eigenen `AnswerField`, und merkt sich dafür selbst, welches das war. Scheitert schon das Senden („Keine Verbindung zum Server.“), zeigt die Plattform die Meldung selbst. Für eigene Texteingaben wie Vorschläge darf er den Baustein `AnswerField` aus `web/src/components/AnswerField.tsx` wiederverwenden. Dessen Props sind `placeholder`, `maxLength`, `view` (die aktuelle Sicht der Runde; ändert sie sich nach dem Absenden, leert sich das Feld, und kommt gleich danach doch eine Ablehnung, steht der Text wieder darin), `onSubmit(text)`, `problem` (die Meldung einer Ablehnung, erscheint unter dem Feld), `label` (Name des Eingabefelds für Screenreader, ohne Angabe „Antwort“), `submitLabel` (Beschriftung des Knopfs, ohne Angabe „Abschicken“), etwa `label="Vorschlag"` und `submitLabel="Vorschlagen"`, und `kind` (siehe unten).

`kind` in `answerField` und als Prop von `AnswerField` wählt die Art des Felds: `'text'` (Vorgabe) ist das Textfeld, `'number'` ein Zahlenfeld. Das Zahlenfeld bietet auf dem Handy eine Zifferntastatur an (`inputMode="numeric"`), nimmt nur Ziffern an, lässt führende Nullen weg und zeigt die Zahl schon beim Tippen mit Punkten in Dreiergruppen (`2.400.000`); eingefügter Text aus Ziffern mit Punkten oder Leerzeichen gilt als Zahl, anderer Text ändert das Feld nicht. `maxLength` zählt dort Ziffern ohne Trennpunkte. Geschickt werden nur die Ziffern (`2400000`); Ablehnen, Leeren und Zurückholen gelten wie im Textfeld, ein zurückgeholter Text steht wieder mit Trennung da. Ein leeres Zahlenfeld schickt einen leeren Text, den die Plattform wie gewohnt ablehnt.

Den Rahmen um den Inhalt stellt die Plattform: Punktestand beider Teams, Runde und Multiplikator, wer am Zug ist, Restzeit mit Zeitbalken und unten den Bereich für die Eingabe. Auf der Zuschaueransicht stellt sie den Rahmen für den Fernseher, mit dem Raum-Code und ohne Eingabe (siehe „Die Fernseher-Ansicht“). Den Buzzer zeigt sie, wenn `allows` dem Spieler `BUZZ` erlaubt. Erlaubt `allows` ihm `ANSWER`, zeigt sie im Bereich für die Eingabe ein Antwortfeld mit „Abschicken“, das `actInRound` mit `ANSWER` und dem getippten Text schickt. Lehnt die Plattform oder der Rundentyp ab, erscheint die Meldung unter dem Feld, auch beim Raum-Admin, und der Text bleibt stehen; mit der nächsten Sicht der Runde nach dem Absenden leert sich das Feld. Kam diese Sicht durch die Aktion eines anderen und folgt dann die Ablehnung dieser Antwort, steht der abgeschickte Text wieder im Feld; Ablehnungen anderer Eingaben bringen ihn nicht zurück. Die Testrunde erlaubt nur `BUZZ` und hat deshalb kein Antwortfeld. Restzeit und Zeitbalken rechnet sie aus Beginn und Ende des Zeitlimits und der Serverzeit, die mit jeder Sicht kommen, sodass eine falsch gehende Geräteuhr nichts ausmacht.

### Cover

Jedes Spiel hat ein Cover: ein Motiv in `web/src/rounds/<id>/cover/` (Ordner nach der `id` des Rundentyps) und darüber die gemeinsame Vorlage `components/GameCover.tsx` mit Rahmen, Band, dem Namen als Schriftzug in „Press Start 2P“ und dem Serienzeichen „FRIENDSDUEL“. Die Vorlage gibt es in drei Formen: `portrait` (3 : 4), `card` (3 : 4, ab 64 CSS-Pixel lesbar, lange Namen in zwei Zeilen, ohne Serienzeichen) und `wide` (16 : 9 für den Hauptbildschirm). Die Farben der Vorlage stehen in den Variablen `--cover-*` in `index.css`.

Ein Motiv besteht aus zwei Dateien, beide reine Grafik ohne Text:

| Datei          | `viewBox`      |
| -------------- | -------------- |
| `portrait.svg` | `0 0 600 800`  |
| `wide.svg`     | `0 0 1600 900` |

Erlaubt ist nur Grafik: kein `<text>`, `<image>`, `<script>` oder `<foreignObject>`, `href` nur auf `#…`, höchstens 40 KB je Datei. Das untere Viertel liegt unter dem Band. Die Motive entstehen im Pixel-Stil aus einem 16 × 16-Raster mit `scripts/covers/covers.cjs` (Raster in `scripts/covers/motifs.cjs`, Hintergrundfarben in `GAMES`): `node scripts/covers/covers.cjs <id>` schreibt beide Dateien. Keine fremden Bilder, Plakate oder Marken.

Der Bau schlägt fehl, wenn ein registrierter Rundentyp, auch ein ausgeschalteter, keine gültige `presentation()` oder kein Motiv hat (`EveryGameIsPresentedAcceptanceTest` im Server liest dafür `web/src/rounds/<id>/cover/`), und wenn ein Motiv die Regeln verletzt (`web/src/rounds/covers.test.ts`).

Jedes Spiel hat auch eine gesprochene Ansage: ein Eintrag in `SPOKEN_GAMES` (`web/src/sound/hostLines.ts`) und dazu die Aufnahme `web/public/sounds/host/game-<id>.mp3`, die `scripts/host-voice/generate.mjs` mit einem Gemini-Schlüssel erzeugt. `hostLines.test.ts` schlägt fehl, solange eins von beiden fehlt.

Jedes Spiel hat außerdem ein eigenes Icon: `web/src/rounds/<id>/icon.svg`, ein 16 × 16-Pixel-Raster aus `<rect>`-Quadraten (`viewBox="0 0 16 16"`, `shape-rendering="crispEdges"`, nur Farben der Pixel-Palette). `components/GameIcon.tsx` zeigt es neben dem Namen, in der Playlist, in der Spielebibliothek und in der Rundenpause, immer in ganzen Vielfachen (16, 32, 64 oder 128 px). `web/src/rounds/icons.test.ts` schlägt fehl, wenn ein Rundentyp aus `ROUND_TYPE_BLOCKS` kein Icon hat oder ein Icon andere Elemente enthält. Für den Look Trickfilm kommt eine weiche Zeichnung dazu: `web/src/looks/softIcons/<id>.svg` (`viewBox="0 0 64 64"`, flache Farben ohne Text und Verweise); Licht und Schatten legt `looks/softIcon.ts` darüber, und `looks/SoftCover.tsx` baut daraus auch das Cover. `components/softPictures.test.tsx` prüft, dass jedes Spiel eine hat.

### Die Fernseher-Ansicht

Die Zuschaueransicht steht in allen Phasen im selben Rahmen: links das Podest von Team Rot, rechts das von Team Blau, jeweils mit Figuren, Teamname und Punkten auf dem Pult, dazwischen die Bühnenmitte. Wer an der Reihe ist, steht auf seinem Podest im Scheinwerfer. Während einer Runde ist die Mitte eine LED-Wand im Studio: oben der Rundenkopf („Runde 2 von 5“, Name des Rundentyps, Multiplikator), darin die Rundenansicht und unter der Wand der Fuß mit „Am Zug“ und der Restzeit als Lichtband. Logo und Raum-Code hängen neben der Wand, auf kleineren Bildschirmen darüber. Mit `camera` wählt ein Rundentyp, wie das Studio zu sehen ist: `'close'` (Vorgabe) stellt die Wand hoch zwischen die Teams und hängt die Punkte auf Schilder darüber, gut für Spielfelder. `'wide'` hängt sie ab 1600 Pixeln Breite breit und flach über beide Teams, die an ihren Pulten stehen, gut für Fragen. Für die breite Wand hat die Ansicht die Tailwind-Variante `wide-wall:`. Das Startband einer Runde liegt nur über dem Rundenkopf, nie über der Rundenansicht. Ist niemand am Zug (`atTurn` leer, `everyoneAtTurn` falsch), zeigt der Fuß kein „Am Zug“: Läuft dann ein Zeitlimit, etwa die Pause vor dem nächsten Plakat, steht dort „Gleich geht es weiter“ mit der Restzeit, sonst bleibt der Fuß leer und unsichtbar an seinem Platz. Auf dem Handy gilt dasselbe, nur fällt der leere Fuß dort ganz weg. Beim Ergebnis des Abends zeigt die Mitte nur Sieger und Endstand, nichts mehr aus der letzten Runde. Der `SpectatorView` eines Rundentyps füllt nur die Rundenansicht:

| Punkt                       | Festlegung                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bereich                     | ein Element `section aria-label="Runde"` mit `data-testid="round-view"`, ein CSS-Größencontainer mit dem Namen `round-view` (`container: round-view / size`) und `position: relative`; er füllt den Platz zwischen Rundenkopf und Fuß                                                                                                                                                                                                                                                                                                                                                                     |
| Größe                       | bei 1920 × 1080 etwa 1000 × 700 CSS-Pixel, das Seitenverhältnis liegt ungefähr zwischen 4 : 3 und 3 : 2; unter der Breite `lg` so breit wie der Bildschirm und mindestens 30 % so hoch, ab der Breite `md` (768 px) mindestens halb so hoch                                                                                                                                                                                                                                                                                                                                                               |
| Einheiten                   | Die Ansicht füllt den Bereich (`h-full w-full`) und skaliert mit Container-Einheiten (`cqw`, `cqh`, `cqmin`) oder Tailwind-Varianten auf `@container/round-view`, nicht mit `vw`, `vh` oder `dvh`. Text hat mindestens 16 Pixel: Größen unter `5cqmin` setzt die Ansicht mit den benannten Textgrößen aus `web/src/index.css` (`text-round-caption` bis `text-round-answer`, jeweils `max(<n>cqmin, 1rem)` oder `max(<n>cqmin, 1.125rem)`), nicht mit freien `text-[<n>cqmin]`. Zeilen mit mehreren Angaben brechen um (`wrap-anywhere`, Spalten mit `minmax(0, …)`), statt mit „…“ zu kürzen.            |
| Pflichten                   | kein `position: fixed`; nichts ragt aus dem Bereich, ein Überlauf bleibt innen                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Was die Ansicht nicht zeigt | keine Punktestände der Teams, keine Spielerlisten, keine Podeste mit Figuren, keinen Raum-Code, keine Restzeit, kein „Am Zug“; das zeigt der Rahmen                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Was sie zeigen darf         | alles, was zur Runde gehört: Brett, Plakat, Topf, Strikes, Hilfe-Titel, Quellenangaben am unteren Rand, auch eigene Show-Momente über `useLatestShowMoment`, solange sie im Bereich bleiben                                                                                                                                                                                                                                                                                                                                                                                                               |
| Look                        | nur Look-Variablen und Bausteine aus `web/src/index.css`, keine festen Farbwerte: Farben wie `--gold`, `--ink` (die Farbe, die sich von Gold abhebt, nicht wörtlich schwarz), `--outline` (Konturen, in jedem Look dunkel), `--foreground` und die Teamfarben, Rahmen mit `frame` und `frame-quiet`, Flächen mit `panel`, `panel-lit` (ein Panel im Bühnenlicht), `panel-quiet` und `panel-team`, leuchtende Ziffern mit `show-number` und die Neigung mit `sticker`; den Bühnenhintergrund holt die Plattform aus der Look-Liste in `web/src/looks/`, die Ansicht bleibt durchsichtig oder ist ein Panel |

Die Plattform sorgt dafür, dass Podeste und Fuß nie über der Rundenansicht liegen, auch wenn ein Team 11 Spieler hat. Die Testrunde zeigt ihren Satz mittig in Anzeigeschrift mit der Größe `12cqmin`. Auf dem Handy ändert sich nichts: Dort steht der `PhoneView` im Bereich `Runde` der Spielseite, das Podest darunter.

Bewegung gibt es nur in den Show-Momenten, und nur, wenn das Gerät Animationen nicht abgeschaltet hat. Ausgelöst werden sie allein von Effekten, nie vom Erscheinen einer Sicht; die Oberfläche merkt sich die Effekte, die seit der letzten Sicht eingetroffen sind, und vergisst sie mit der nächsten Sicht. Hat ein langsames Gerät sie bis dahin noch nicht gezeichnet, holt es das vorher nach; davon ausgenommen sind Effekte, die vielmals je Sekunde kommen und in der nächsten Sicht enthalten sind (`CONTAINED_IN_THE_NEXT_VIEW` in `web/src/connection/showMoments.ts`). Ein Baustein findet den jüngsten passenden Effekt über `useLatestShowMoment`. Die Testrunde lässt „Anna war zuerst“ aufspringen, sobald ihr Effekt `buzzed` eintrifft; den Wechsel des Punktestands lässt die Plattform beim Effekt `scoreChanged` aufspringen.

### Der eigene Bildschirm im Studio

Mit `taskPanel` zeigt ein Rundentyp auch den Spielern die Bühne: die Wand mit der `PhoneView`, darunter das Lichtband und die Teams an ihren Pulten.

- `progress` steht im Kopf der Wand neben der Rundennummer, etwa „Frage 2 von 5“.
- `finished` sagt, wer fertig ist, und schaltet die Lampen an den Pulten. `null` lässt die Teams beiseitetreten, wenn die Wand ihren Platz braucht. `undefined` heißt keine Lampen: Das Lichtband nennt dann, wer am Zug ist.
- `figures` legt am PC Sprechblasen über die Köpfe, etwa den Tipp oder den Fortschritt eines Spielers (`says`), und macht Ausgeschiedene grau (`out`). Für längere Texte vorher mit `roomAboveHeads` prüfen, ob über den Köpfen Platz ist; das gilt bis vier Spieler je Team. Auf dem Handy gibt es keine Sprechblasen, dort sagt es die `PhoneView` selbst.
- `ownAnswerField` sagt, dass die Knöpfe des Rundentyps selbst ein Feld für `ANSWER` mitbringen. Die Plattform zeigt dann keins.
- `onTelevision` sagt, wann die `PhoneView` weglässt, was auch der Fernseher zeigt, etwa die Frage oder das Bild. Schaut eine Zuschaueransicht zu, ist das Handy dann nur das Pult mit Eingabe und Knöpfen; die `PhoneView` fragt dafür `useOnTelevision()`. Was nur dieser Spieler sehen darf, etwa die eigene Antwort, bleibt stehen. „Auch hier zeigen“ holt alles zurück. Ohne `onTelevision` zeigt das Handy immer die ganze Wand, so bei Spielen mit eigenem Feld.
- `Choices` sind die Knöpfe und Felder, die am PC in der Leiste am unteren Rand stehen. Auf dem Handy zeigt die `PhoneView` dieselbe Komponente selbst, solange `useWideScreen()` falsch ist.

Mit `taskPanel.camera: 'close'` stehen die Teams am PC links und rechts der Wand, für Spiele mit Spielfeld oder Bild. Das Handy zeigt dann nur ihre Punkte. Die `PhoneView` bekommt dafür diese Helfer:

- `<InBar>` um Knöpfe, die am Zustand der Ansicht hängen: Sie erscheinen am PC in der Leiste und auf dem Handy unter den Punkten.
- `fieldSize(verhältnis, rest)` mit der Klasse `studio-field` macht ein Feld so groß, wie die Wand erlaubt.
- `<OnTheWall>` zeigt am PC das große Bild des Fernsehers und auf dem Handy das kleine.

`camera` darf auch eine Funktion des Inhalts sein, etwa um bei vielen Spielern auf die hohe Wand zu wechseln. Auf der breiten Wand wachsen die Schriftgrößen `text-round-*` von selbst mit.

### Figuren als Spielfiguren

Braucht eine Rundenansicht die Figuren der Spieler als Spielfiguren, etwa die Läufer des Tipp-Rennens, holt sie sie mit `useRoomPlayer(spitzname)` aus `web/src/connection/roomPlayers.ts`: Team und `Avatar` des Spielers aus dem Raum, nur lesend. Fehlt der Spieler, etwa nach dem Entfernen, ist das Ergebnis leer, und die Ansicht zeigt eine schlichte Figur in Teamfarbe. Die Podeste des Rahmens wiederholt sie nicht.

### Gesichter der Figuren

Die Figuren auf den Podesten schauen normal, solange nichts passiert. Ihre Gesichter wählt niemand; die Plattform leitet sie aus den Show-Momenten ab, und jede Reaktion dauert etwa 2 Sekunden. Bekommt ein Team Punkte (`scoreChanged` über dem vorigen Stand), freuen sich seine Figuren, und die des anderen Teams schauen traurig, außer es bekommt im selben Schritt selbst Punkte; dann freuen sich beide. Verliert ein Team Punkte, etwa durch eine Korrektur des Raum-Admins, schauen seine Figuren traurig. Wie alle Show-Momente gibt es Gesichter nur live: Nach Neuladen oder Neuverbinden schauen alle normal. Beim Ergebnis des Abends bestimmt das Ergebnis die Gesichter, solange es zu sehen ist, auch nach Neuladen: Die Figuren des Siegerteams freuen sich, die des anderen schauen traurig, bei Unentschieden freuen sich beide. Das geht jeder Reaktion auf die letzten Punkte vor.

Was ein Effekt der Runde für die Figuren bedeutet, weiß nur der Rundentyp. Er sagt es optional mit `avatarCues(effect)`: Die Plattform ruft die Funktion für jeden `roundEffect` seiner `id` mit dem Inhalt des Effekts und bekommt eine Liste von `AvatarCue = { mood, team?, player? }` zurück. `mood` ist `'shocked'` (Strike, Fehler) oder `'sad'` (daneben, leer ausgegangen). `team` trifft alle Figuren eines Teams, `player` die Figur mit diesem Spitznamen. Für eine Figur gilt ein Cue für ihren Spieler vor einem Cue für ihr Team; trifft sie keiner, ändert der Effekt ihr Gesicht nicht. Kommen mehrere Show-Momente kurz hintereinander, zeigt jede Figur die Reaktion auf den jüngsten, der sie betrifft. Ein Rundentyp mit Strikes gibt sie etwa so an:

```ts
avatarCues: (effect) => {
  const { type, team } = effect as BoardEffect
  return type === 'strike' ? [{ mood: 'shocked', team }] : []
},
```

Die mitgelieferten Rundentypen geben diese Cues: Beim Umfragebrett erschreckt `struck` die Figuren des Teams, das den Strike bekommt; der Effekt nennt es in `team`, es ist das Team mit der Kontrolle, auch bei abgelaufener Zeit und beim dritten Strike vor dem Klauen. Ein gescheitertes Klauen ist kein Strike: Der Topf geht an das Team mit der Kontrolle, und dessen Punkte machen das klauende Team ohnehin traurig. Bei den Filmplakaten erschreckt `wrongTitle` die Figur des Spielers, der den falschen Titel geraten hat, und bei `unsolved` schauen die Figuren beider Teams traurig.

Ohne `avatarCues` bleiben die Gesichter bei Effekten der Runde normal; Punkte bewegen sie trotzdem, weil die von der Plattform kommen. Die Testrunde braucht deshalb keine Angabe: Ihr Buzzern bringt Punkte und damit `scoreChanged`. `avatarCues` liest nur den Effekt, schickt nichts und ändert nichts. Die Funktion läuft auf jedem Gerät, das den Effekt bekommt, also für einen `ForTeam`-Effekt nur bei diesem Team.

## Publikum

Das Publikum im Studio reagiert auf dem Fernseher mit Bild, Ton und dem Schild „Applaus“, auf den Geräten der Spieler mit Bild und Schild und nur bei eingeschalteten Show-Klängen auch mit Ton. Am Ende einer Runde (`scoreChanged`) und beim Sieg jubelt es von selbst. Punkte in einer einzelnen Frage kennt nur der Rundentyp: `applauds(effect)` sagt, ob das Publikum zu einem Effekt etwa 3,5 Sekunden klatscht. Ein „Oooh“ gibt es von selbst, wenn `avatarCues` jemanden erschreckt oder beide Teams traurig macht; passt das nicht, entscheidet `oohs(effect)`. Kommt beides zusammen, klatscht das Publikum. Jeder neue Rundentyp mit Punkten während der Runde gibt `applauds` an, aber nicht für Punkte, die alle paar Sekunden fallen.

## Töne der Rundentypen

Ein Rundentyp kann zu seinen Effekten Töne am Fernseher angeben: `sounds(effect)` gibt für einen `roundEffect` seiner `id` eine Liste von `Tone = { type, frequency, delay, duration }` zurück oder `undefined`. Die Zuschaueransicht spielt sie wie ihre eigenen Klänge, also erst nach dem Freischalten, nicht bei stummgeschaltetem Ton und nur für Show-Momente, die live ankommen. Die Geräte der Spieler spielen sie nur, wenn der Spieler die Show-Klänge eingeschaltet hat; `usePlaySound()` klingt dort nie. Ein Ton darf deshalb nichts verraten, was der Empfänger des Effekts nicht wissen soll. Die Farbfolge gibt so jedem Feld beim Aufleuchten seinen eigenen Ton.

## Was die Spiele nicht ändern

Die Dateien des Vertrags gehören der Plattform. Ein neuer Rundentyp legt eigene Dateien an (sein Paket unter `de.friendsduel.round`, seine Bausteine unter `web/src/rounds/`, sein Cover-Motiv unter `web/src/rounds/<id>/cover/`, sein Icon `web/src/rounds/<id>/icon.svg`, seine Tests) und trägt sich nur in `ROUND_TYPE_BLOCKS` ein. Diese Dateien ändert er nicht:

| Bereich             | Dateien                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Vertrag             | `server/src/main/java/de/friendsduel/round/*.java` (`RoundType`, `RoundTypePresentation`, `Lineup`, `RoundAction`, `RoundInput`, `RoundEvent`, `Round`, `RoundTypes`, `RoundStart`, `TimeLimit`, `Viewer`, `RoundEffect`, `RoundStep`, `RoundStarter`, `SettingsValidator`) und `round/testround/**`                                                                                 |
| Ablauf              | `room/Room.java`, `room/Match.java`, `room/Pauses.java`, `connection/RoomSocketHandler.java`, `connection/RoomProjection.java`                                                                                                                                                                                                                                                       |
| Protokoll           | `protocol/ClientMessage.java`, `ActInRound.java`, `Buzz.java`, `RoundView.java`, `RoundTypeView.java`; `server/pom.xml`                                                                                                                                                                                                                                                              |
| Tests der Plattform | die Test-Rundentypen und ihre Tests unter `server/src/test/java/de/friendsduel/room/` und `round/`                                                                                                                                                                                                                                                                                   |
| Oberfläche          | die Typen in `web/src/rounds/roundTypes.ts` (alles außer der Tabelle `ROUND_TYPE_BLOCKS` und ihren Imports), `rounds/testRound.tsx`, `components/AnswerField.tsx`, `components/GameCover.tsx`, `components/GameCard.tsx`, `rounds/presentation.ts`, `components/RoundPhoneView.tsx`, `components/RoundSpectatorView.tsx`, `pages/MatchPage.tsx`, `App.tsx`, `components/settings/**` |
| Dokumentation       | die Abschnitte zum Vertrag in diesem Dokument                                                                                                                                                                                                                                                                                                                                        |

Braucht ein Spiel mehr vom Vertrag, ist das eine eigene, vorgezogene Änderung am Vertrag, nicht Teil des Spiels.
