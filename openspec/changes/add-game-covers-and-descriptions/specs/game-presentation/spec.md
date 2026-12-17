# Spec Delta

## Purpose

Jedes Spiel (jeder Rundentyp) stellt sich mit Cover, Kurzbeschreibung und Steckbrief vor, damit Spieler und Raum-Admin auf einen Blick sehen, worum es geht. Die Capability legt die Regeln für diese drei Angaben fest, die Formen und den einheitlichen Stil der Cover, Cover und Texte der bestehenden Spiele, die Vorgabe-Texte der geplanten Spiele und die Prüfung, dass kein registrierter Rundentyp ohne sie ausgeliefert wird.

Begriffe in dieser Spec: Die **Kurzbeschreibung** sagt in ein oder zwei Sätzen, was ein Spiel ist und wie man gewinnt. Der **Steckbrief** ist die Zeile mit Besetzung und ungefährer Dauer. Die **Besetzung** ist einer von vier Werten: „Eins gegen eins“ (je Team spielt einer gegen einen des anderen Teams), „Team gegen Team“ (ein Team spielt gemeinsam, dann das andere), „Alle gleichzeitig“ (alle Spieler beider Teams handeln zugleich) und „Reihum“ (ein Spieler nach dem anderen ist dran). Die **Dauer** ist die ungefähre Spielzeit eines Playlist-Eintrags mit Standardeinstellungen in ganzen Minuten. Das **Cover** ist das Bild eines Spiels mit seinem Namen als Schriftzug. Ein **registrierter Rundentyp** ist einer, den der Server kennt, ob er gerade angeboten wird oder nicht.

Die Cover gibt es in drei **Formen**:

| Form | Seitenverhältnis | Zweck |
|---|---|---|
| Hochformat | 3 : 4 | große Darstellung wie eine Spieleschachtel, etwa in einer Spielbibliothek |
| Karte | 3 : 4 | kleine Darstellung in einer Liste, ab 64 CSS-Pixel Breite |
| Breitbild | 16 : 9 | Hauptbildschirm, etwa für die Enthüllung eines Spiels |

Kurzbeschreibung und Steckbrief der bestehenden und der geplanten Spiele im Überblick (die Szenarien der Anforderungen „Cover und Texte der bestehenden Spiele“ und „Vorgabe-Texte der geplanten Spiele“ sind maßgeblich):

| Issue | Spiel | Kurzbeschreibung | Besetzung | Dauer |
|---|---|---|---|---|
| – | Testrunde | Eine kurze Runde zum Ausprobieren: Wer zuerst buzzert, holt die Punkte für sein Team. | Alle gleichzeitig | 1 |
| – | Umfragebrett | Gesucht sind die häufigsten Antworten einer Umfrage. Wer das Duell am Buzzer gewinnt, deckt mit seinem Team das Brett auf, nach drei Fehlern darf das andere Team klauen. | Team gegen Team | 10 |
| – | Filmplakate | Ein Filmplakat wird Stück für Stück aufgedeckt. Wer zuerst buzzert und den richtigen Titel nennt, holt die Punkte für sein Team. | Alle gleichzeitig | 5 |
| #4 | Tower Defense (Arbeitstitel) | Jeder verteidigt sein Spielfeld mit Türmen und Sperren und schickt Einheiten zum Nachbarn. Wer am längsten standhält, gewinnt. | Alle gleichzeitig | 10 |
| #20 | Zeichnen & Raten (Arbeitstitel) | Einer zeichnet einen geheimen Begriff live auf dem Handy, die anderen raten. Wer zuerst richtig tippt, holt Punkte, und der Zeichner punktet mit. | Reihum | 10 |
| #21 | Bluff (Arbeitstitel) | Zu einer kniffligen Quizfrage erfindet jeder eine glaubwürdige falsche Antwort. Punkte gibt es für die richtige Wahl und für jeden, der auf deinen Bluff hereinfällt. | Alle gleichzeitig | 10 |
| #22 | Musikquiz (Arbeitstitel) | Ein kurzer Ausschnitt eines Liedes läuft. Wer Titel oder Interpret zuerst erkennt, buzzert und holt Punkte, je früher, desto mehr. | Alle gleichzeitig | 5 |
| #23 | Reaktionstest (Arbeitstitel) | Alle warten auf das Signal, dann zählt jede Millisekunde. Wer zuerst drückt, gewinnt, wer zu früh drückt, ist raus. | Alle gleichzeitig | 3 |
| #24 | Schätzduell (Arbeitstitel) | Gesucht ist eine Zahl, und alle schätzen gleichzeitig und geheim. Wer am nächsten dran ist, holt die Punkte für sein Team. | Alle gleichzeitig | 5 |
| #25 | Wer bin ich? (Arbeitstitel) | Jeder hat einen geheimen Begriff, den alle außer ihm kennen, und errät ihn mit Ja-Nein-Fragen. Je weniger Fragen du brauchst, desto mehr Punkte. | Reihum | 15 |
| #26 | Undercover (Arbeitstitel) | Alle bekommen dasselbe geheime Wort, nur der Spion ein ähnliches. Reihum gibt jeder einen Hinweis, dann wird abgestimmt: Fliegt der Spion auf, punkten die anderen. | Reihum | 10 |
| #27 | Wortverbot (Arbeitstitel) | Erkläre deinem Team so viele Begriffe wie möglich, ohne die verbotenen Wörter zu sagen. Jeder erratene Begriff bringt einen Punkt, jeder Verstoß kostet einen. | Team gegen Team | 10 |
| #28 | Bild-Zoom (Arbeitstitel) | Ein Bild zeigt erst einen winzigen Ausschnitt und zoomt langsam heraus. Wer zuerst erkennt, was es zeigt, buzzert und holt Punkte, je früher, desto mehr. | Alle gleichzeitig | 5 |
| #29 | Mehrheit gewinnt (Arbeitstitel) | Zu einer offenen Frage schreibt jeder geheim eine kurze Antwort. Punkte gibt es nicht fürs Richtige, sondern dafür, so zu antworten wie die meisten. | Alle gleichzeitig | 5 |
| #30 | Stadt, Land, Fluss (Arbeitstitel) | Ein Buchstabe wird gezogen, und zu jeder Kategorie muss ein passendes Wort her, gegen die Uhr. Wer als Einziger etwas findet, holt die meisten Punkte. | Alle gleichzeitig | 5 |

## ADDED Requirements

### Requirement: Kurzbeschreibung eines Spiels
Das System SHALL zu jedem registrierten Rundentyp eine Kurzbeschreibung auf Deutsch führen, ein oder zwei Sätze mit mindestens 40 und höchstens 200 Zeichen, die sagt, was das Spiel ist und wie man gewinnt. Sie SHALL allen Teilnehmern eines Raums vorliegen, auch für nicht angebotene Rundentypen, MUST nichts Verdecktes enthalten und ändert sich nicht mit den Einstellungen eines Eintrags.

#### Scenario: Kurzbeschreibung im Raum
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** ein Spieler ohne die Rolle Raum-Admin oder eine Zuschaueransicht den Raum öffnet
- **THEN** stehen ihm zu jedem registrierten Rundentyp Name und Kurzbeschreibung zur Verfügung

#### Scenario: Nicht angebotener Rundentyp behält seine Kurzbeschreibung
- **GIVEN** kein TMDB-Schlüssel ist eingerichtet, sodass „Filmplakate“ nicht angeboten wird
- **AND** die Playlist enthält schon einen Eintrag „Filmplakate“
- **WHEN** ein Teilnehmer den Raum ansieht
- **THEN** liegt die Kurzbeschreibung von „Filmplakate“ weiter vor

#### Scenario: Einstellungen ändern die Kurzbeschreibung nicht
- **GIVEN** die Playlist enthält zwei Einträge „Umfragebrett“ mit verschiedenen Einstellungen
- **WHEN** ein Teilnehmer die Kurzbeschreibungen beider Einträge vergleicht
- **THEN** sind sie gleich
- **BUT** die Kurzbeschreibungen der Einstellungen der Einträge unterscheiden sich weiterhin

### Requirement: Steckbrief eines Spiels
Das System SHALL zu jedem registrierten Rundentyp einen Steckbrief führen: eine der vier Besetzungen und die Dauer als ganze Zahl von 1 bis 60 Minuten. Angezeigt SHALL er als eine Zeile „Besetzung · ca. N Min.“ werden. Wie die Kurzbeschreibung SHALL er allen Teilnehmern vorliegen und sich nicht mit den Einstellungen eines Eintrags ändern.

#### Scenario: Steckbrief als Zeile
- **GIVEN** ein Rundentyp mit der Besetzung „Team gegen Team“ und der Dauer 10 Minuten
- **WHEN** eine Ansicht seinen Steckbrief zeigt
- **THEN** lautet die Zeile „Team gegen Team · ca. 10 Min.“

#### Scenario: Dauer gilt für die Standardeinstellungen
- **GIVEN** die Playlist enthält einen Eintrag „Umfragebrett“, bei dem der Raum-Admin die Zahl der Fragen auf 10 erhöht hat
- **WHEN** ein Teilnehmer den Steckbrief von „Umfragebrett“ sieht
- **THEN** nennt er weiter „ca. 10 Min.“

### Requirement: Cover eines Spiels
Das System SHALL zu jedem registrierten Rundentyp ein Cover zeigen können: ein eigenes Motiv, das zum Spiel passt, und den Namen, den der Rundentyp in der Auswahl hat, als Schriftzug. Das Cover SHALL mit der Web-App kommen und MUST ohne weitere Anfrage an den Server oder einen fremden Host vollständig erscheinen. Es MUST keine fremden Bilder ohne Rechte, etwa echte Filmplakate, und nichts Verdecktes enthalten.

#### Scenario: Cover ohne Server
- **GIVEN** die Web-App ist geladen
- **WHEN** eine Ansicht das Cover eines Rundentyps zeigt
- **THEN** erscheint es vollständig, ohne dass das Gerät dafür eine weitere Anfrage an den Server oder an einen anderen Host schickt

#### Scenario: Name im Cover
- **GIVEN** ein Rundentyp heißt „Umfragebrett“
- **WHEN** sein Cover gezeigt wird
- **THEN** steht „Umfragebrett“ als Schriftzug im Cover
- **AND** Screenreader lesen den Namen als Text vor

### Requirement: Formen eines Covers
Das System SHALL jedes Cover als Hochformat, Karte und Breitbild zeigen können, jeweils im Seitenverhältnis der Form, wie viel Platz die Ansicht ihr auch gibt. Jede Form SHALL den ganzen Schriftzug ohne Abschneiden zeigen, auch bei langen Namen. Hochformat und Breitbild SHALL das Serienzeichen „FriendsDuel“ zeigen; die Karte darf es weglassen und SHALL ab 64 CSS-Pixel Breite lesbar sein.

#### Scenario: Karte in einer Liste
- **GIVEN** eine Liste zeigt das Cover von „Filmplakate“ als Karte mit 64 CSS-Pixel Breite
- **WHEN** ein Teilnehmer die Liste ansieht
- **THEN** ist der Schriftzug „Filmplakate“ vollständig zu sehen
- **AND** das Cover ist 64 CSS-Pixel breit und etwa 85 CSS-Pixel hoch

#### Scenario: Hochformat in einer Spielbibliothek
- **GIVEN** eine Ansicht zeigt das Cover von „Testrunde“ im Hochformat mit 300 CSS-Pixel Breite
- **WHEN** die Ansicht erscheint
- **THEN** ist das Cover 400 CSS-Pixel hoch
- **AND** zeigt Motiv, Schriftzug „Testrunde“ und das Serienzeichen „FriendsDuel“

#### Scenario: Breitbild auf dem Hauptbildschirm
- **GIVEN** eine Ansicht auf einem Bildschirm mit 1920 × 1080 zeigt das Cover von „Umfragebrett“ im Breitbild
- **WHEN** die Ansicht erscheint
- **THEN** hat das Cover das Seitenverhältnis 16 : 9
- **AND** zeigt Motiv, Schriftzug „Umfragebrett“ und das Serienzeichen „FriendsDuel“

#### Scenario: Langer Name
- **GIVEN** ein Rundentyp mit dem Namen „Stadt, Land, Fluss“
- **WHEN** sein Cover in jeder der drei Formen gezeigt wird
- **THEN** ist der Schriftzug in jeder Form vollständig und ohne Abschneiden zu sehen

### Requirement: Einheitlicher Stil aller Cover
Das System SHALL alle Cover im selben Stil zeigen, damit die Spiele wie eine Serie wirken: gleicher Rahmen, gleiche Schrift und Stellung des Schriftzugs, gleiches Serienzeichen „FriendsDuel“ und in jeder Form dasselbe Seitenverhältnis. Was sich je Spiel unterscheidet, SHALL allein das Motiv mit seinen Farben sein. Ein Cover SHALL in jedem Look des Raums gleich aussehen.

#### Scenario: Zwei Cover nebeneinander
- **GIVEN** eine Liste zeigt die Cover von „Testrunde“ und „Filmplakate“ als Karten nebeneinander
- **WHEN** ein Teilnehmer sie vergleicht
- **THEN** haben beide denselben Rahmen, dieselbe Schrift an derselben Stelle und dieselbe Größe
- **BUT** die Motive unterscheiden sich

#### Scenario: Wechsel des Looks
- **GIVEN** eine Ansicht zeigt das Cover von „Umfragebrett“, und der Raum hat den Look „Pixel“
- **WHEN** der Raum-Admin den Look „Primetime“ wählt
- **THEN** sieht das Cover genauso aus wie vorher

### Requirement: Cover und Texte der bestehenden Spiele
Das System SHALL Testrunde, Umfragebrett und Filmplakate je mit eigenem Cover, Kurzbeschreibung und Steckbrief ausliefern, wie die Szenarien es festlegen. Die Testrunde SHALL ihr Cover auch haben, solange sie ausgeschaltet ist, damit es erscheint, sobald der Hauptadmin sie einschaltet.

#### Scenario: Testrunde
- **GIVEN** der Rundentyp „Testrunde“ ist registriert
- **WHEN** eine Ansicht ihn mit Cover, Kurzbeschreibung und Steckbrief zeigt
- **THEN** lautet die Kurzbeschreibung „Eine kurze Runde zum Ausprobieren: Wer zuerst buzzert, holt die Punkte für sein Team.“
- **AND** der Steckbrief lautet „Alle gleichzeitig · ca. 1 Min.“
- **AND** das Cover zeigt ein Motiv mit einem großen Buzzer mit einem Schraubenschlüssel und den Schriftzug „Testrunde“

#### Scenario: Umfragebrett
- **GIVEN** der Rundentyp „Umfragebrett“ ist registriert
- **WHEN** eine Ansicht ihn mit Cover, Kurzbeschreibung und Steckbrief zeigt
- **THEN** lautet die Kurzbeschreibung „Gesucht sind die häufigsten Antworten einer Umfrage. Wer das Duell am Buzzer gewinnt, deckt mit seinem Team das Brett auf, nach drei Fehlern darf das andere Team klauen.“
- **AND** der Steckbrief lautet „Team gegen Team · ca. 10 Min.“
- **AND** das Cover zeigt ein Motiv mit einer Antworttafel mit verdeckten Feldern und drei Kreuzen und den Schriftzug „Umfragebrett“

#### Scenario: Filmplakate
- **GIVEN** der Rundentyp „Filmplakate“ ist registriert
- **WHEN** eine Ansicht ihn mit Cover, Kurzbeschreibung und Steckbrief zeigt
- **THEN** lautet die Kurzbeschreibung „Ein Filmplakat wird Stück für Stück aufgedeckt. Wer zuerst buzzert und den richtigen Titel nennt, holt die Punkte für sein Team.“
- **AND** der Steckbrief lautet „Alle gleichzeitig · ca. 5 Min.“
- **AND** das Cover zeigt ein Motiv mit einem gezeichneten, halb verpixelten Plakat in einem Kinorahmen mit Popcorn und den Schriftzug „Filmplakate“

#### Scenario: Filmplakate ohne echtes Plakat
- **GIVEN** der Rundentyp „Filmplakate“ ist registriert
- **WHEN** sein Cover gezeigt wird
- **THEN** enthält es kein Plakat eines echten Films und kein Bild aus TMDB

#### Scenario: Testrunde wird eingeschaltet
- **GIVEN** die Testrunde ist ausgeschaltet, und der Raum-Admin hat den Abschnitt Playlist geöffnet
- **WHEN** der Hauptadmin die Testrunde einschaltet
- **THEN** erscheint sie in der Auswahl mit ihrem Cover, ihrer Kurzbeschreibung und ihrem Steckbrief, ohne dass jemand die Seite neu lädt

### Requirement: Vorgabe-Texte der geplanten Spiele
Das System SHALL für die geplanten Spiele aus #4 und #20 bis #30 die Kurzbeschreibungen und Steckbriefe aus den Szenarien verwenden, sobald das jeweilige Spiel als Rundentyp ausgeliefert wird, sofern die Spec dieses Spiels nichts anderes festlegt. Die Namen sind Arbeitstitel; legt die Spec eines Spiels einen anderen Namen fest, gilt dieser. Jeder dieser Texte erfüllt die Regeln der Anforderung „Kurzbeschreibung eines Spiels“.

#### Scenario: Tower Defense (#4)
- **GIVEN** das Spiel aus #4 wird als Rundentyp ausgeliefert, und seine Spec legt keine eigenen Texte fest
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** zeigt sie zu „Tower Defense“ die Kurzbeschreibung „Jeder verteidigt sein Spielfeld mit Türmen und Sperren und schickt Einheiten zum Nachbarn. Wer am längsten standhält, gewinnt.“
- **AND** den Steckbrief „Alle gleichzeitig · ca. 10 Min.“

#### Scenario: Zeichnen & Raten (#20)
- **GIVEN** das Spiel aus #20 wird als Rundentyp ausgeliefert, und seine Spec legt keine eigenen Texte fest
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** zeigt sie zu „Zeichnen & Raten“ die Kurzbeschreibung „Einer zeichnet einen geheimen Begriff live auf dem Handy, die anderen raten. Wer zuerst richtig tippt, holt Punkte, und der Zeichner punktet mit.“
- **AND** den Steckbrief „Reihum · ca. 10 Min.“

#### Scenario: Bluff (#21)
- **GIVEN** das Spiel aus #21 wird als Rundentyp ausgeliefert, und seine Spec legt keine eigenen Texte fest
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** zeigt sie zu „Bluff“ die Kurzbeschreibung „Zu einer kniffligen Quizfrage erfindet jeder eine glaubwürdige falsche Antwort. Punkte gibt es für die richtige Wahl und für jeden, der auf deinen Bluff hereinfällt.“
- **AND** den Steckbrief „Alle gleichzeitig · ca. 10 Min.“

#### Scenario: Musikquiz (#22)
- **GIVEN** das Spiel aus #22 wird als Rundentyp ausgeliefert, und seine Spec legt keine eigenen Texte fest
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** zeigt sie zu „Musikquiz“ die Kurzbeschreibung „Ein kurzer Ausschnitt eines Liedes läuft. Wer Titel oder Interpret zuerst erkennt, buzzert und holt Punkte, je früher, desto mehr.“
- **AND** den Steckbrief „Alle gleichzeitig · ca. 5 Min.“

#### Scenario: Reaktionstest (#23)
- **GIVEN** das Spiel aus #23 wird als Rundentyp ausgeliefert, und seine Spec legt keine eigenen Texte fest
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** zeigt sie zu „Reaktionstest“ die Kurzbeschreibung „Alle warten auf das Signal, dann zählt jede Millisekunde. Wer zuerst drückt, gewinnt, wer zu früh drückt, ist raus.“
- **AND** den Steckbrief „Alle gleichzeitig · ca. 3 Min.“

#### Scenario: Schätzduell (#24)
- **GIVEN** das Spiel aus #24 wird als Rundentyp ausgeliefert, und seine Spec legt keine eigenen Texte fest
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** zeigt sie zu „Schätzduell“ die Kurzbeschreibung „Gesucht ist eine Zahl, und alle schätzen gleichzeitig und geheim. Wer am nächsten dran ist, holt die Punkte für sein Team.“
- **AND** den Steckbrief „Alle gleichzeitig · ca. 5 Min.“

#### Scenario: Wer bin ich? (#25)
- **GIVEN** das Spiel aus #25 wird als Rundentyp ausgeliefert, und seine Spec legt keine eigenen Texte fest
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** zeigt sie zu „Wer bin ich?“ die Kurzbeschreibung „Jeder hat einen geheimen Begriff, den alle außer ihm kennen, und errät ihn mit Ja-Nein-Fragen. Je weniger Fragen du brauchst, desto mehr Punkte.“
- **AND** den Steckbrief „Reihum · ca. 15 Min.“

#### Scenario: Undercover (#26)
- **GIVEN** das Spiel aus #26 wird als Rundentyp ausgeliefert, und seine Spec legt keine eigenen Texte fest
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** zeigt sie zu „Undercover“ die Kurzbeschreibung „Alle bekommen dasselbe geheime Wort, nur der Spion ein ähnliches. Reihum gibt jeder einen Hinweis, dann wird abgestimmt: Fliegt der Spion auf, punkten die anderen.“
- **AND** den Steckbrief „Reihum · ca. 10 Min.“

#### Scenario: Wortverbot (#27)
- **GIVEN** das Spiel aus #27 wird als Rundentyp ausgeliefert, und seine Spec legt keine eigenen Texte fest
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** zeigt sie zu „Wortverbot“ die Kurzbeschreibung „Erkläre deinem Team so viele Begriffe wie möglich, ohne die verbotenen Wörter zu sagen. Jeder erratene Begriff bringt einen Punkt, jeder Verstoß kostet einen.“
- **AND** den Steckbrief „Team gegen Team · ca. 10 Min.“

#### Scenario: Bild-Zoom (#28)
- **GIVEN** das Spiel aus #28 wird als Rundentyp ausgeliefert, und seine Spec legt keine eigenen Texte fest
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** zeigt sie zu „Bild-Zoom“ die Kurzbeschreibung „Ein Bild zeigt erst einen winzigen Ausschnitt und zoomt langsam heraus. Wer zuerst erkennt, was es zeigt, buzzert und holt Punkte, je früher, desto mehr.“
- **AND** den Steckbrief „Alle gleichzeitig · ca. 5 Min.“

#### Scenario: Mehrheit gewinnt (#29)
- **GIVEN** das Spiel aus #29 wird als Rundentyp ausgeliefert, und seine Spec legt keine eigenen Texte fest
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** zeigt sie zu „Mehrheit gewinnt“ die Kurzbeschreibung „Zu einer offenen Frage schreibt jeder geheim eine kurze Antwort. Punkte gibt es nicht fürs Richtige, sondern dafür, so zu antworten wie die meisten.“
- **AND** den Steckbrief „Alle gleichzeitig · ca. 5 Min.“

#### Scenario: Stadt, Land, Fluss (#30)
- **GIVEN** das Spiel aus #30 wird als Rundentyp ausgeliefert, und seine Spec legt keine eigenen Texte fest
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** zeigt sie zu „Stadt, Land, Fluss“ die Kurzbeschreibung „Ein Buchstabe wird gezogen, und zu jeder Kategorie muss ein passendes Wort her, gegen die Uhr. Wer als Einziger etwas findet, holt die meisten Punkte.“
- **AND** den Steckbrief „Alle gleichzeitig · ca. 5 Min.“

#### Scenario: Eigene Spec weicht ab
- **GIVEN** die Spec des Spiels aus #27 legt einen anderen Namen als „Wortverbot“ und eine eigene Kurzbeschreibung fest
- **WHEN** das Spiel als Rundentyp ausgeliefert ist
- **THEN** zeigt die Auswahl den Namen und die Kurzbeschreibung aus dieser Spec
- **BUT** nicht den Arbeitstitel „Wortverbot“

### Requirement: Kein Spiel ohne Cover und Texte
Das System SHALL bei jedem Bau prüfen, dass jeder registrierte Rundentyp eine Kurzbeschreibung nach den Regeln, einen gültigen Steckbrief und ein Cover mitbringt, auch Rundentypen, die ausgeschaltet sind oder nicht angeboten werden. Fehlt eins davon oder verletzt eine Angabe die Regeln, MUST der Bau fehlschlagen und Rundentyp und Grund nennen.

#### Scenario: Neues Spiel ohne Cover
- **GIVEN** ein neuer Rundentyp mit Kurzbeschreibung und Steckbrief, aber ohne Cover
- **WHEN** der Build läuft
- **THEN** schlägt er fehl und nennt den Rundentyp und dass das Cover fehlt

#### Scenario: Neues Spiel ohne Kurzbeschreibung
- **GIVEN** ein neuer Rundentyp mit Cover, dessen Kurzbeschreibung leer ist
- **WHEN** der Build läuft
- **THEN** schlägt er fehl und nennt den Rundentyp und dass die Kurzbeschreibung fehlt

#### Scenario: Kurzbeschreibung zu kurz oder zu lang
- **GIVEN** ein Rundentyp, dessen Kurzbeschreibung 39 oder 201 Zeichen hat
- **WHEN** der Build läuft
- **THEN** schlägt er fehl und nennt den Rundentyp und die erlaubte Länge

#### Scenario: Grenzen der Kurzbeschreibung
- **GIVEN** ein Rundentyp, dessen Kurzbeschreibung 40 oder 200 Zeichen hat und dessen Steckbrief und Cover gültig sind
- **WHEN** der Build läuft
- **THEN** besteht die Prüfung für diesen Rundentyp

#### Scenario: Dauer außerhalb der Grenzen
- **GIVEN** ein Rundentyp mit der Dauer 0 oder 61 Minuten im Steckbrief
- **WHEN** der Build läuft
- **THEN** schlägt er fehl und nennt den Rundentyp und die erlaubte Dauer

#### Scenario: Ausgeschaltete Testrunde wird mitgeprüft
- **GIVEN** die Testrunde ist im Betrieb ausgeschaltet, und ihr Cover fehlt
- **WHEN** der Build läuft
- **THEN** schlägt er fehl und nennt die Testrunde

#### Scenario: Alle Spiele vollständig
- **GIVEN** Testrunde, Umfragebrett und Filmplakate bringen Kurzbeschreibung, Steckbrief und Cover nach den Regeln mit
- **WHEN** der Build läuft
- **THEN** besteht die Prüfung
