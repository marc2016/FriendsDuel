// Every game on the website: the id of its round type in web/src/rounds, its name as in the app and
// one line about it. build.mjs stops if a game of the app is missing here.
export const GAMES = [
  ['surveyBoard', 'Umfragebrett', 'Findet die häufigsten Antworten einer Umfrage. Drei Strikes, und die anderen dürfen klauen.'],
  ['majorityGame', 'Mehrheit gewinnt', 'Kein Richtig oder Falsch: Punkte gibt es, wenn du so antwortest wie die meisten.'],
  ['estimationDuel', 'Schätzduell', 'Alle tippen geheim eine Zahl. Wer am nächsten dran ist, holt die Punkte.'],
  ['undercover', 'Undercover', 'Einer hat ein anderes Wort und weiß es nicht einmal. Wer ist der Spion?'],
  ['whoAmI', 'Wer bin ich?', 'Alle kennen deinen Begriff, nur du nicht. Frag dich mit Ja und Nein heran.'],
  ['drawingGuess', 'Zeichnen & Raten', 'Einer zeichnet auf dem Handy, jeder Strich erscheint sofort bei allen.'],
  ['wordRound', 'Stadt, Land, Fluss', 'Der Klassiker ohne Zettel. Über angezweifelte Wörter stimmt ihr ab.'],
  ['taboo', 'Tabu', 'Erklären, ohne die verbotenen Wörter zu sagen. Das andere Team hört genau zu.'],
  ['bluffGame', 'Bluff-Quiz', 'Erfinde eine Antwort, die so echt klingt, dass die anderen darauf hereinfallen.'],
  ['pictureZoom', 'Bildzoom', 'Ein winziger Ausschnitt zoomt langsam heraus. Wer erkennt das Bild zuerst?'],
  ['reactionRound', 'Reaktionsrunde', 'Warten, warten … JETZT! Der schnellste Daumen holt die Punkte.'],
  ['tapRace', 'Tipp-Rennen', 'Tippen, so schnell es geht: 120 Tipps bis ins Ziel, allein oder als Staffel.'],
  ['hotPotato', 'Heiße Kartoffel', 'Kühl tippen, weiterwerfen, und bloß nicht halten, wenn sie platzt.'],
  ['stackingTower', 'Stapelturm', 'Stein für Stein im richtigen Moment fallen lassen. Der höhere Turm gewinnt.'],
  ['colourSequence', 'Farbfolge', 'Merken und nachtippen. Mit jedem Durchgang kommt eine Farbe dazu.'],
  ['blindStopwatch', 'Blind-Stoppuhr', 'Genau 10 Sekunden treffen, obwohl die Uhr nach 3 Sekunden verschwindet.'],
  ['pixelSnakes', 'Pixel-Schlangen', 'Alle auf einem Feld, das Handy wird zum Steuerkreuz.'],
  ['towerDefense', 'Turmverteidigung', 'Baut ein Labyrinth aus Kanonen und schickt den anderen eure Monster.'],
  ['posterRound', 'Filmplakate', 'Ein verpixeltes Plakat wird langsam scharf. Welcher Film ist es?', 'Mit kostenlosem TMDB-Schlüssel'],
  ['musicQuiz', 'Musikquiz', 'Zwei Sekunden Musik, dann fünf, dann zehn. Wer erkennt das Lied?', 'Schaltet der Betreiber ein'],
].map(([id, name, line, note]) => ({ id, name, line, note }))
