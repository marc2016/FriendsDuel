# Rundentypen

Ein Rundentyp ist eine Spielidee für eine Runde des Abends, zum Beispiel die Testrunde „wer zuerst buzzert, bekommt die Punkte“. Die Plattform spielt jeden Rundentyp über denselben Vertrag; ein neuer Rundentyp wird spielbar, ohne dass sich am Ablauf des Abends etwas ändert.

Dieses Dokument beschreibt den Vertrag am Beispiel der Testrunde. Ihr Code liegt in `server/src/main/java/de/friendsduel/round/testround/` und `web/src/rounds/testRound.tsx`.

## Wer was besitzt

Die Plattform besitzt Raum, Teams, Playlist, Punktestand, Multiplikator, Zeitüberwachung und die Reihenfolge der Runden. Ein Rundentyp besitzt nur den Zustand seiner eigenen Runde. Er rechnet keine Punkte in den Stand ein, stellt keinen Zeitgeber und schickt selbst keine Nachrichten.

## Der Vertrag auf dem Server

Ein Rundentyp implementiert `RoundType<S, R>` aus `de.friendsduel.round`. `S` ist der Record seiner Einstellungen, `R` der Typ seines Rundenzustands.

| Methode                               | Frage der Plattform                                                                                  | Antwort der Testrunde                                                                                                          |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `id()`                                | Unter welchem Namen steht der Rundentyp in der Playlist?                                             | `testRound`                                                                                                                    |
| `name()`                              | Wie heißt er in der Auswahl?                                                                         | `Testrunde`                                                                                                                    |
| `defaultSettings()`, `settingsType()` | Welche Einstellungen hat er, und womit beginnt ein neuer Eintrag?                                    | `TestRoundSettings(points)`, anfangs 10 Punkte                                                                                 |
| `stateType()`                         | Als welcher Typ wird der gespeicherte Rundenzustand nach einem Neustart wieder gelesen?              | `TestRound`                                                                                                                    |
| `start(settings, start)`              | Die Runde beginnt mit diesen Einstellungen und Teams. Wie sieht ihr Anfangszustand aus?              | `Open`: die Punkte aus dem Eintrag, die Teams und ein Zeitlimit von 20 Sekunden                                                |
| `handle(state, event)`                | Dieses Ereignis ist eingetroffen. Wie sieht der Zustand danach aus, und welche Effekte gehören dazu? | Der erste Buzzer führt zu `Won` mit dem Effekt `Buzzed`, das abgelaufene Zeitlimit zu `TimedOut` ohne Effekt                   |
| `allows(state, player, action)`       | Darf dieser Spieler diese Aktion gerade ausführen?                                                   | Buzzern darf jeder Spieler der beiden Teams, solange die Runde `Open` ist                                                      |
| `viewFor(state, viewer)`              | Was sieht dieser Empfänger?                                                                          | `TestRoundView` mit dem Spieler, der zuerst gebuzzert hat, sonst leer                                                          |
| `timeLimit(state)`                    | Läuft gerade ein Zeitlimit, wann hat es begonnen und wann endet es?                                  | Die 20 Sekunden ab dem Start, solange die Runde `Open` ist                                                                     |
| `pointsOnceOver(state)`               | Ist die Runde zu Ende, und wie viele Punkte bekommt jedes Team?                                      | Bei `Won` die Punkte für das Team des ersten Buzzers, bei `TimedOut` keine Punkte; solange `Open`, ist die Runde nicht zu Ende |

### Einstellungen

Die Einstellungen sind ein Record. Seine Prüfungen stehen im Konstruktor und lehnen mit `RejectionException` ab; die Meldung sieht der Raum-Admin. `TestRoundSettings` lehnt weniger als 1 Punkt mit „Die Testrunde braucht mindestens 1 Punkt.“ ab. Die Plattform speichert die geprüften Einstellungen am Playlist-Eintrag und übergibt sie beim Start der Runde an `start`.

### Anfang der Runde

`RoundStart` bringt die Teams mit ihren Spielern (`teams`), den Zeitpunkt des Starts in Serverzeit (`at`) und einen Startwert für Zufall (`seed`).

Die Plattform legt beim Start des Abends je Team eine feste Reihenfolge der Spieler fest; wer während des Abends beitritt, kommt ans Ende seines Teams, wer entfernt wird, fällt heraus. In `teams` stehen je Team nur die Spieler, die beim Start der Runde verbunden sind, in dieser Reihenfolge und reihum so gedreht, dass vorne der Spieler steht, der in dieser Runde an der Reihe ist: in der ersten Runde der erste verbundene Spieler, danach jeweils der nächste verbundene nach dem, der in der Runde davor vorne stand. Wird der Spieler, der vorne stand, entfernt, ist der nächste nach ihm an der Reihe, nach dem letzten wieder der erste. Wer beim Start getrennt ist, fehlt in dieser Runde, behält aber seine Stelle in der Reihenfolge für die späteren Runden.

Ein Rundentyp, der je Runde einen Spieler eines Teams nach vorne holt, nimmt den ersten; braucht er in der Runde weitere, geht er die Liste der Reihe nach durch. Die Liste gibt wieder, wer beim Start der Runde verbunden war, und ändert sich während der Runde nicht. Trennt sich ein Spieler mitten in der Runde, fängt das Zeitlimit der Runde das ab: Wer nicht handelt, lässt die Zeit ablaufen. Spieler, die erst während der laufenden Runde beigetreten oder zurückgekehrt sind, fehlen in `teams` und nehmen ab der nächsten Runde teil; ihre Aktionen lehnt die Plattform bis dahin ab. Wer mitten in der Runde entfernt wird, steht zwar weiter in `teams` des Rundenzustands, aber die Plattform reicht für ihn keine Aktion mehr weiter, auch nicht für einen Neuen, der unter demselben Spitznamen beitritt; der nimmt wie jeder Neue erst ab der nächsten Runde teil. Ein Rundentyp, der würfeln oder mischen will, nimmt dafür nur diesen Startwert; so ergibt dieselbe Folge von Ereignissen immer denselben Verlauf. Die Testrunde braucht keinen Zufall und lässt den Startwert liegen.

### Zustand

Der Zustand ist unveränderlich und geschlossen: eine versiegelte Schnittstelle mit Records, damit der Compiler bei jedem `switch` prüft, dass kein Fall fehlt. Die Testrunde hat drei Zustände: `Open` (es läuft, niemand hat gebuzzert), `Won` (jemand war zuerst) und `TimedOut` (die Zeit ist abgelaufen).

Zeitlimits stehen mit Beginn und Ende als `TimeLimit` im Zustand, wie die 20 Sekunden in `Open`. Die Plattform fragt sie über `timeLimit` ab. Hält der Raum-Admin den Abend an oder hält er von selbst an, merkt sich die Plattform die Dauer und verschiebt jedes Zeitlimit der Runde um sie; der Rundentyp bemerkt davon nichts. Solange angehalten ist, reicht die Plattform keine Aktion und kein `TimeUp` weiter. Überspringt der Raum-Admin die Runde, beendet die Plattform sie ohne Punkte, ohne den Rundentyp zu fragen.

### Speichern

Die Plattform speichert den Raum nach jeder Änderung, damit ein laufender Abend einen Neustart des Servers übersteht. Den Rundenzustand legt sie dabei als JSON unter der `id` des Rundentyps ab und liest ihn nach dem Neustart als `stateType()` wieder ein. Damit das gelingt, muss der Zustand mit Jackson hin und zurück dieselben Werte ergeben:

- Records mit Feldern aus einfachen Werten, Listen, Maps, `Nickname`, `Team`, `TimeLimit` und `Instant` gehen ohne Weiteres.
- Ist der Zustand eine versiegelte Schnittstelle, braucht sie `@JsonTypeInfo` und `@JsonSubTypes`, jeder Record einen Namen in `@JsonTypeName`. `TestRound` speichert ihn im Feld `state` als `open`, `won` oder `timedOut`.

Ein Raum, dessen Rundentyp nach einem Neustart nicht mehr angeboten wird, lässt sich nicht wiederherstellen; ein Rundentyp sollte seine `id` deshalb nicht ändern.

Nach dem Neustart ist ein laufender Abend angehalten. Der Rundentyp merkt davon nichts: Wie beim Anhalten durch den Raum-Admin verschiebt die Plattform das Zeitlimit um die Dauer des Anhaltens, gerechnet ab dem Zeitpunkt des Neustarts.

### Ereignisse und Aktionen

`handle` bekommt ein `RoundEvent`:

- `PlayerActed(player, action)`: Ein Spieler hat eine Aktion ausgeführt. Die Plattform reicht nur Aktionen weiter, die `allows` für diesen Spieler gerade erlaubt; alle anderen lehnt sie mit „Das ist gerade nicht erlaubt.“ ab, ohne dass sich etwas ändert.
- `TimeUp()`: Das Zeitlimit aus `timeLimit` ist abgelaufen. Was dann geschieht, bestimmt der Rundentyp; in der Testrunde endet die Runde ohne Punkte. Dasselbe Ereignis schickt die Plattform, wenn der Raum-Admin einen Spieler entfernt, der gerade an der Reihe ist: `allows` erlaubt ihm eine Aktion, und entweder darf ein anderer Spieler der Runde gerade nichts tun, oder nach ihm darf niemand mehr etwas tun. Dürfen alle anderen Spieler der Runde ebenfalls handeln, wie beim Buzzern in der Testrunde, läuft die Runde ohne ihn weiter. Ist das Spiel beim Entfernen angehalten, schickt die Plattform `TimeUp` erst, wenn der Raum-Admin fortsetzt.

Die Aktionen sind die Werte von `RoundAction`. Heute gibt es `BUZZ`; das Handy schickt dafür die Nachricht `buzz`.

### Effekte

`handle` antwortet mit einem `RoundStep`: dem neuen Zustand und einer Liste von Effekten. Ein Effekt ist ein kurzer Show-Moment für eine Animation, etwa „jemand hat gebuzzert“. Für einen Schritt ohne Show-Moment gibt es `RoundStep.withoutEffects(state)`.

Jeder Effekt ist ein `RoundEffect` und nennt, wer ihn erfährt:

- `ForEveryone(content)`: alle Teilnehmer, auch Zuschaueransichten.
- `ForTeam(team, content)`: nur die Spieler dieses Teams, keine Zuschaueransicht.

Für den Inhalt eines Effekts gelten dieselben Regeln wie für Sichten: Was verdeckt ist, gehört in keinen Effekt, bevor der Rundentyp es aufdeckt, und was nur ein Team sehen darf, gehört in einen `ForTeam`-Effekt. Die Effekte eines Rundentyps sind geschlossen wie sein Zustand: eine versiegelte Schnittstelle mit Records, jeder Record mit einem Namen in `@JsonTypeName`, über den die Oberfläche ihn erkennt. Die Testrunde hat einen Effekt, `TestRoundEffect.Buzzed` (Name `buzzed`) mit dem Spitznamen des ersten Buzzers, für alle.

Die Plattform schickt jeden Effekt als eigene Nachricht `roundEffect` mit der `id` des Rundentyps, und zwar im selben Zug wie die Sicht, zu der er gehört, und nach ihr. Eigene Effekte erzeugt die Plattform dort, wo ihr der Moment gehört: Ändert sich der Punktestand eines Teams, folgt nach den Effekten der Runde die Nachricht `scoreChanged` mit Team und neuem Stand.

Die Sicht muss ohne jeden Effekt richtig sein. Ein Gerät, das sich neu verbindet oder neu lädt, bekommt nur die Sicht und keine vergangenen Effekte; es zeigt denselben Stand, nur ohne Animation. Deshalb steht auch in `TestRoundView`, wer zuerst gebuzzert hat.

### Sichten und verdeckte Inhalte

`viewFor` beantwortet für jeden Empfänger einzeln, was er sieht. Die Plattform schickt nur diese Sicht, nie den Zustand selbst. Daraus folgen zwei Regeln für jeden Rundentyp:

- Was verdeckt ist, steht in keiner Sicht, bis der Rundentyp es aufdeckt. Das gilt auch für den Raum-Admin, weil er mitspielt.
- Was nur ein Team sehen darf, steht nur in den Sichten von Empfängern dieses Teams. `Viewer` ist dafür geschlossen: `Viewer.Player` nennt Spitzname und Team eines Spielers, `Viewer.Spectator` steht für eine Zuschaueransicht. Eine Zuschaueransicht gehört zu keinem Team und bekommt nur, was beide Teams sehen dürfen.

Die Testrunde hat nichts zu verbergen: Wer zuerst gebuzzert hat, sehen alle in `TestRoundView`.

### Ende der Runde und Punkte

Sobald `pointsOnceOver` Punkte liefert, ist die Runde zu Ende. Die Punkte gelten je Team und vor dem Multiplikator; ein Team, das fehlt, bekommt 0. Die Plattform nimmt sie mal den Multiplikator des Playlist-Eintrags in den Punktestand auf und legt die Rundenpause vor der nächsten Runde der Playlist ein oder zeigt nach der letzten das Ergebnis. Ereignisse, die eine beendete Runde noch erreichen, ändern den Punktestand nicht mehr. Die Testrunde liefert bei `Won` nur das Team des ersten Buzzers und bei `TimedOut` eine leere Zuordnung.

### Einhängen

Ein Rundentyp ist eine Spring-Komponente. Die Plattform sammelt alle Komponenten, die `RoundType` implementieren, im Verzeichnis `RoundTypes`; daraus entsteht die Auswahl in der Lobby. Die Testrunde ist zusätzlich an die Einstellung `friendsduel.test-round.enabled` gebunden (`@ConditionalOnBooleanProperty`) und fehlt in der Auswahl, solange der Betreiber sie nicht einschaltet.

## Der Vertrag in der Oberfläche

Aus Records, deren Name auf `Settings` oder `View` endet und die unter `de.friendsduel.round` liegen, sowie aus Schnittstellen, deren Name auf `Effect` endet und die im Paket eines Rundentyps liegen, entstehen beim Bau TypeScript-Typen in `web/src/generated/messages.ts`, für die Testrunde `TestRoundSettings`, `TestRoundView` und `TestRoundEffectUnion` mit `Buzzed`.

Je Rundentyp gibt es in `web/src/rounds/roundTypes.ts` einen Eintrag in `ROUND_TYPE_BLOCKS` unter seiner `id`, mit diesen Bausteinen (`RoundTypeBlocks`):

| Baustein         | Aufgabe                                                                                            | Testrunde                                       |
| ---------------- | -------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| `summary`        | Kurzbeschreibung der Einstellungen in der Playlist                                                 | „30 Punkte“                                     |
| `SettingsFields` | Eingabefelder für die Einstellungen beim Hinzufügen zur Playlist                                   | ein Zahlenfeld „Punkte“                         |
| `PhoneView`      | Inhalt der Runde auf dem Handy, aus dem `content` der Sicht                                        | „Wer buzzert zuerst?“, danach „Anna war zuerst“ |
| `SpectatorView`  | Inhalt der Runde groß auf der Zuschaueransicht, aus dem `content` der Sicht für `Viewer.Spectator` | dieselben Sätze in Anzeigeschrift               |

Den Rahmen um den Inhalt stellt die Plattform: Punktestand beider Teams, Runde und Multiplikator, wer am Zug ist, Restzeit mit Zeitbalken und unten den Bereich für die Eingabe. Auf der Zuschaueransicht stellt sie denselben Rahmen groß und quer, mit dem Raum-Code und ohne Eingabe. Den Buzzer zeigt sie, wenn `allows` dem Spieler `BUZZ` erlaubt. Restzeit und Zeitbalken rechnet sie aus Beginn und Ende des Zeitlimits und der Serverzeit, die mit jeder Sicht kommen, sodass eine falsch gehende Geräteuhr nichts ausmacht.

Bewegung gibt es nur in den Show-Momenten, und nur, wenn das Gerät Animationen nicht abgeschaltet hat. Ausgelöst werden sie allein von Effekten, nie vom Erscheinen einer Sicht; die Oberfläche merkt sich die Effekte, die seit der letzten Sicht eingetroffen sind, und vergisst sie mit der nächsten Sicht. Ein Baustein findet den jüngsten passenden Effekt über `useLatestShowMoment`. Die Testrunde lässt „Anna war zuerst“ aufspringen, sobald ihr Effekt `buzzed` eintrifft; den Wechsel des Punktestands lässt die Plattform beim Effekt `scoreChanged` aufspringen.
