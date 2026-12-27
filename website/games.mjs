// Every game on the website: the id of its round type in web/src/rounds, its name as in the app and
// one line about it. build.mjs stops if a game of the app is missing here.
export const GAMES = [
  [
    "surveyBoard",
    "Umfragebrett",
    "Findet die häufigsten Antworten einer Umfrage. Drei Strikes, und die anderen dürfen klauen.",
  ],
  [
    "majorityGame",
    "Mehrheit gewinnt",
    "Kein Richtig oder Falsch: Punkte gibt es, wenn du so antwortest wie die meisten.",
  ],
  [
    "estimationDuel",
    "Schätzduell",
    "Alle tippen geheim eine Zahl. Wer am nächsten dran ist, holt die Punkte.",
  ],
  [
    "undercover",
    "Undercover",
    "Einer hat ein anderes Wort und weiß es nicht einmal. Wer ist der Spion?",
  ],
  [
    "whoAmI",
    "Wer bin ich?",
    "Alle kennen deinen Begriff, nur du nicht. Frag dich mit Ja und Nein heran.",
  ],
  [
    "drawingGuess",
    "Zeichnen & Raten",
    "Einer zeichnet auf dem Handy, jeder Strich erscheint sofort bei allen.",
  ],
  [
    "pictureWhispers",
    "Stille Post",
    "Ein Satz geht reihum, mal gezeichnet, mal beschrieben. Am Ende lacht ihr über jede Kette.",
  ],
  [
    "wordRound",
    "Stadt, Land, Fluss",
    "Der Klassiker ohne Zettel. Über angezweifelte Wörter stimmt ihr ab.",
  ],
  [
    "taboo",
    "Tabu",
    "Erklären, ohne die verbotenen Wörter zu sagen. Das andere Team hört genau zu.",
  ],
  [
    "bluffGame",
    "Bluff-Quiz",
    "Erfinde eine Antwort, die so echt klingt, dass die anderen darauf hereinfallen.",
  ],
  [
    "quizCake",
    "Quiztorte",
    "Star Trek, Technik oder Musik? Wählt eure Themen und sammelt für jedes ein Tortenstück.",
  ],
  [
    "pictureZoom",
    "Bildzoom",
    "Ein winziger Ausschnitt zoomt langsam heraus. Wer erkennt das Bild zuerst?",
  ],
  [
    "reactionRound",
    "Reaktionsrunde",
    "Warten, warten … JETZT! Der schnellste Daumen holt die Punkte.",
  ],
  [
    "tapRace",
    "Tipp-Rennen",
    "Tippen, so schnell es geht: 120 Tipps bis ins Ziel, allein oder als Staffel.",
  ],
  [
    "hotPotato",
    "Heiße Kartoffel",
    "Kühl tippen, weiterwerfen, und bloß nicht halten, wenn sie platzt.",
  ],
  [
    "stackingTower",
    "Stapelturm",
    "Stein für Stein im richtigen Moment fallen lassen. Der höhere Turm gewinnt.",
  ],
  [
    "colourSequence",
    "Farbfolge",
    "Merken und nachtippen. Mit jedem Durchgang kommt eine Farbe dazu.",
  ],
  [
    "blindStopwatch",
    "Blind-Stoppuhr",
    "Genau 10 Sekunden treffen, obwohl die Uhr nach 3 Sekunden verschwindet.",
  ],
  [
    "pixelSnakes",
    "Pixel-Schlangen",
    "Alle in einer großen Arena, das Handy wird zum Joystick.",
  ],
  [
    "hideAndSeek",
    "Versteckspiel",
    "Als Fass verkleidet im Dunkeln stehen und hoffen, dass die Taschenlampe weiterzieht.",
  ],
  [
    "timeline",
    "Zeitstrahl",
    "Was war zuerst da? Ordnet Ereignisse ein, und klaut den anderen ihre Karten.",
  ],
  [
    "alienAlarm",
    "Alien-Alarm",
    "Mit Lasern die Station halten, während von allen Seiten Aliens kommen.",
  ],
  [
    "sockHunt",
    "Sockenjagd",
    "Geflügelte Socken mit Wäscheklammern einfangen, am besten gleich als Paar.",
  ],
  [
    "islandDuel",
    "Insel-Duell",
    "Zwei Teams besiedeln eine Insel. Würfeln, Rohstoffe sammeln, Wege, Dörfer und Burgen bauen.",
  ],
  [
    "snowballFight",
    "Schneeballschlacht",
    "Zwei Teams, drei Schneebälle und echte Wurfbahnen. Große Bälle wirken stärker, zerfallen aber leichter.",
  ],
  [
    "cardGolf",
    "Kartengolf",
    "Fünf Karten, ein Fairway und zu viel Sand. Haushaltet gut, neue Karten gibt es erst, wenn alle weg sind.",
  ],
  [
    "sameWavelength",
    "Gleiche Welle",
    "Wie peinlich sind Socken in Sandalen? Ein Hinweis, ein Zeiger und viel Streit.",
  ],
  [
    "countryOutlines",
    "Ländersache",
    "Nur ein Umriss, und die Zeit läuft. Wer erkennt das Land, bevor die Hinweise es verraten?",
  ],
  [
    "confettiBomb",
    "Konfetti-Bombe",
    "Einer sieht die Bombe, die anderen haben die Anleitung. Redet, bevor es Konfetti regnet.",
  ],
  [
    "pixelRace",
    "Pixel-Rennen",
    "Das Handy ist das Lenkrad. Ein Rennen mit Öl, Bananenschalen und Turbo.",
  ],
  [
    "museumNight",
    "Nacht im Museum",
    "Im Dunkeln an Kameras vorbeischleichen und Bilder hinaustragen.",
  ],
  [
    "mapPin",
    "Wo liegt das?",
    "Eine Deutschlandkarte ohne Namen und eine Nadel. Wer steckt sie am nächsten dran?",
  ],
  [
    "towerDefense",
    "Turmverteidigung",
    "Baut ein Labyrinth aus Kanonen und schickt den anderen eure Monster.",
  ],
  [
    "posterRound",
    "Filmplakate",
    "Ein Plakat erscheint Quadrat für Quadrat. Welcher Film ist es?",
  ],
  [
    "musicQuiz",
    "Musikquiz",
    "Zwei Sekunden Musik, dann fünf, dann zehn. Wer erkennt das Lied?",
    "Schaltet der Betreiber ein",
  ],
].map(([id, name, line, note]) => ({ id, name, line, note }));
