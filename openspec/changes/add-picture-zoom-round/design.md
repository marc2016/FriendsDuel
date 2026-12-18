# Design

## Context

Siehe proposal.md – Why und die Specs `picture-zoom-round` und `picture-catalog` für das verlangte Verhalten. Ausgangslage:

- Rundentypen folgen dem Vertrag aus `docs/rundentypen.md`: `RoundType<S, R>` auf dem Server mit Einstellungen, unveränderlichem Zustand, `handle`, `allows`, `checkInput`, `viewFor`, `timeLimit`, `wakeUpAt` und `pointsOnceOver`, in der Oberfläche ein Eintrag in `ROUND_TYPE_BLOCKS` mit `summary`, `SettingsFields`, `PhoneView`, `SpectatorView` und optional `answerField` und `avatarCues`. Die Dateien des Vertrags ändert ein Spiel nicht.
- Die Filmplakate (`de.friendsduel.round.posterround`) lösen dieselben Probleme für Plakate: Der Ablauf mit Buzzern, 20 Sekunden Antwortzeit, Sperre und Nachspielzeit läuft über `wakeUpAt` je Stufe; der Server lädt die Originale (`PosterImages`, `BoundedCache`, Vorladen beim Start), rendert jede Stufe selbst (`PosterRenderer`) und gibt den Geräten nur Adressen `/poster-images/{token}`, deren Token Film und Stufe mit AES-GCM versiegelt (`PosterImageTokens`, `PosterImageController`). Der Titelabgleich steht in `TitleMatcher`. Jedes Spiel hat seinen Abgleich für sich; das Umfragebrett hat `AnswerMatcher`.
- Der Fragenkatalog des Umfragebretts (`de.friendsduel.catalog`, Tabellen `categories`, `questions`, `question_usage`, Startbestand per Flyway `V3`) zeigt das Muster für einen Katalog: reine Logik für Regeln und Reihenfolge (`QuestionRules`, `QuestionSelection`), eine dünne Postgres-Umsetzung in `de.friendsduel.storage`, Startbestand als einmalige Datenmigration aus einer JSON-Vorlage der Änderung.
- Die Spielmodi aus `docs/spielmodi.md`: Die Zuschaueransicht ist der Hauptbildschirm am Tisch, und jedes Handy muss die Runde online auch allein tragen. Ein Rundentyp weiß nicht, ob ein Hauptbildschirm offen ist.
- Die Inhaltspakete liegen als Entwurf in `inhaltspakete/` dieser Änderung: `gegenstaende.json`, `tiere.json`, `sehenswuerdigkeiten.json`, `logos.json`, `personen.json`, zusammen 725 Einträge mit `id`, `answer`, `accepted`, `tooGeneral`, `confusions`, `difficulty`, `image` (`source`, `article`, `file`, `author`, `licence`, `licenceUrl`, `focus`) und optional `uncertain` mit `note`, dazu am Paket `pack`, `name`, `language` und `reviewed`. `image.file`, `author`, `licence`, `licenceUrl` und `focus` sind noch leer; `image.article` nennt den deutschen Wikipedia-Artikel, dessen Hauptbild der Ausgangspunkt der Durchsicht ist.

## Goals / Non-Goals

**Goals:**

- Der Bildzoom ist ein eigener Rundentyp und braucht keine Änderung am Vertrag der Plattform.
- Abgleich, Punkte, Stufen und Ablauf sind reine Logik und ohne Datenbank, Netz und Oberfläche testbar.
- Kein Gerät kann vor der Auflösung mehr vom Bild oder der Lösung lesen, als es gleich zeigen wird.
- Jedes gezeigte Bild hat eine nachgewiesene freie Lizenz und wird mit Urheber und Lizenz genannt.
- Der Bildkatalog folgt dem Muster des Fragenkatalogs, damit sich beide gleich pflegen und sichern lassen.

**Non-Goals:**

- Keine Änderung an den Filmplakaten und kein gemeinsamer Bildmechanismus mit ihnen.
- Keine eigenen Uploads, keine Pflege-Seite, keine anderen Bildquellen als Wikimedia Commons.
- Kein dauerhaftes Ablegen der Bilddateien auf dem Server; der Server lädt sie zur Laufzeit wie die Plakate.
- Keine Erkennung, ob ein Hauptbildschirm offen ist. Beide Modi nutzen dieselben Sichten.

## Decisions

### 1. Eigener Rundentyp statt Variante der Filmplakate

Das Issue fragt, ob der Bildzoom ein eigener Rundentyp oder eine zweite Aufdeck-Art der Filmplakate wird. Entscheidung: eigener Rundentyp „Bildzoom“ mit `id()` `pictureZoom`. Die Filmplakate hängen an TMDB (Schlüssel, Filmauswahl nach Jahrzehnt und Genre, Hilfe mit Titeln derselben Auswahl, TMDB-Hinweis), der Bildzoom an einem eigenen Katalog mit Paketen, Antwortlisten und Lizenzen. Als Variante müsste der Plakat-Rundentyp beide Quellen, beide Einstellungsformen und beide Quellenangaben tragen. Was beide gemeinsam haben, ist der Ablauf (Buzzern, Antwortzeit, Sperre, Nachspielzeit) und die Technik der versiegelten Bildadressen; beides übernimmt der Bildzoom als Muster in sein eigenes Paket, ohne die Dateien der Filmplakate zu ändern.

### 2. Rundentyp im Paket `de.friendsduel.round.picturezoom`

| Baustein | Aufgabe |
|---|---|
| `PictureZoomRoundType` | `id()` `pictureZoom`, `name()` „Bildzoom“. `offered()` nur, solange der Katalog mindestens ein Paket nennt. Holt beim `start` die Einträge aus dem Katalog, meldet sie als gezeigt und lässt ihre Originale vorladen. |
| `PictureZoomSettings` | Record `(pictures, pack, secondsToFull)` mit den Grenzen der Spec im Konstruktor und deutschen Meldungen. `pack` ist `null` für alle Pakete. |
| `PictureZoomChoices` | Alle Pakete aus `allPacks()` mit Kennung und Anzeigenamen für das Formular (`settingsChoices()`); eines ohne auswählbaren Eintrag zeigt das Formular als „(keine Bilder)“. `checkSettings` lehnt ein Paket ab, das `allPacks()` nicht nennt; ein Paket ohne auswählbaren Eintrag bleibt gültig, und die Runde füllt nach „Einträge auswählen“ auf. |
| `PictureZoom` | Zustand: die Einträge der Runde vollständig (nur auf dem Server), Nummer des laufenden Bildes, die übersprungenen Bilder, Phase, gesperrte Spieler und falsche Antworten des laufenden Bildes, die Teams aus `RoundStart`, die entfernten Spieler und die Punkte je Team bisher. |
| `ZoomPhase` | Versiegelt: `Countdown(until)`, `Zooming(stageStartedAt, stage)`, `Overtime(timeLimit)`, `Answering(player, timeLimit, stage)`, `Resolving(timeLimit, result)`, `Unavailable(timeLimit)` und `Over` (JSON-Namen in Kleinschreibung). `Answering` merkt sich die Stufe, auf der gebuzzert wurde, und die bis dahin verstrichene Zeit der Stufe, damit der Zoom danach genau dort weiterläuft. |
| `ZoomStages` | Reine Funktion: Stufe zu Zeitpunkt, Zeitpunkt der nächsten Stufe, Ausschnitt einer Stufe (Entscheidung 4), Punktwert `50 − 2 × Stufe`. |
| `PictureAnswerMatcher` | Reine Funktion: getippte Antwort gegen richtige, zu allgemeine und verwechselte Antworten, Ergebnis `RIGHT`, `TOO_GENERAL` oder `WRONG` (Entscheidung 5). |
| `PictureZoomView`, `PictureZoomEffect` | Sicht und Effekte, siehe Entscheidungen 6 und 8. |

Ablauf in `handle` (die Stufen schaltet `wakeUpAt`, die Fristen `timeLimit`):

| Ereignis | Phase vorher | Ergebnis |
|---|---|---|
| `WakeUp` | `Countdown` | `Zooming` mit Stufe 0 ab `at`. |
| `WakeUp` | `Zooming` | Nächste Stufe; nach Stufe 20 `Overtime` mit 10 Sekunden ab `at`. |
| `PlayerActed` mit `BUZZ` | `Zooming`, `Overtime` | `Answering` mit 20 Sekunden ab `at`, Effekt `buzzed`. |
| `PlayerActed` mit `ANSWER` | `Answering` | `PictureAnswerMatcher`. Richtig: Punkte der Stufe (in der Nachspielzeit 10) für das Team, `Resolving` mit 8 Sekunden, Effekt `solved`. Sonst: Spieler sperren, Antwort mit Kennzeichnung merken, Effekt `wrongAnswer`; sind alle teilnehmenden, nicht entfernten Spieler gesperrt, `Resolving` ohne Punkte, sonst zurück in `Zooming` oder `Overtime` mit der restlichen Zeit. |
| `TimeUp` | `Answering` | Wie eine falsche Antwort ohne Text. |
| `TimeUp` | `Overtime` | `Resolving` ohne Punkte, Effekt `unsolved`. |
| `TimeUp` | `Resolving` | Nächstes ladbares Bild mit `Countdown` von 3 Sekunden ab `at`, nach dem letzten `Over`. |
| `TimeUp` | `Unavailable` | `Over` ohne Punkte. |
| `PlayerLeft` | `Answering` des Entfernten | Wie eine abgelaufene Antwortzeit; danach gibt der Rundentyp den Zug selbst frei, sodass die Plattform kein `TimeUp` nachschickt. |
| `PlayerLeft` | sonst | Spieler als entfernt merken; sind danach alle übrigen gesperrt, `Resolving` ohne Punkte. |
| jedes | `Over` | Keine Änderung. |

`allows(BUZZ)` gilt nur in `Zooming` und `Overtime` für Spieler aus `teams`, die nicht entfernt und nicht gesperrt sind, `allows(ANSWER)` nur in `Answering` für den Antwortenden. Andere Aktionen erlaubt der Bildzoom nicht. `checkInput` lehnt Antworten über 60 Zeichen mit „Die Antwort ist zu lang.“ ab. `pointsOnceOver` liefert die Summe genau in `Over`. Eine Runde ohne Einträge beginnt gleich in `Over`.

Ob ein Bild ladbar ist, fragt der Rundentyp beim Übergang zum nächsten Bild bei `PictureImages` (Entscheidung 4) ab; das Vorladen beim Start hat bis dahin meist schon entschieden. Nicht ladbare Bilder kommen in die Liste der übersprungenen, „Bild x von y“ zählt nur die übrigen. Ist beim Start oder beim ersten Bild keines ladbar, geht die Runde in `Unavailable` mit 5 Sekunden und dem Hinweis „Gerade können keine Bilder geladen werden.“. Damit `handle` rein bleibt, kommt die Antwort von `PictureImages` über eine schmale Schnittstelle `PictureAvailability`, die Tests durch ein Testdouble ersetzen.

### 3. Countdown, Stufen und gleicher Stand auf allen Geräten

Das Herauszoomen ist in 20 Stufen geteilt, damit der Server wie bei den Plakaten genau festlegt, was gerade sichtbar ist, und Pausen, Neustarts und Punktwerte an einer ganzen Zahl hängen. Eine Stufe dauert `secondsToFull / 20`, beim Standard 1,25 Sekunden. Der Ausschnitt schrumpft je Stufe um denselben Faktor (von einem Zehntel der Bildgröße auf Stufe 0 bis zum ganzen Bild auf Stufe 20, also Faktor 10^(1/20) ≈ 1,122 je Stufe), weil ein gleichmäßiger Faktor als gleichmäßiges Herauszoomen wirkt; ein linear wachsender Ausschnitt wirkt am Anfang hektisch und am Ende zäh.

Die Sicht nennt die Stufe, den Ausschnitt der aktuellen und der nächsten Stufe als Bildadressen und die Dauer einer Stufe. Die Oberfläche zeigt während Stufe k das Bild der Stufe k+1 und animiert es so, dass es am Anfang der Stufe genau den Ausschnitt der Stufe k zeigt und am Ende den ganzen Ausschnitt der Stufe k+1 (CSS-Transformation über die Dauer der Stufe). So läuft der Zoom fließend, und das Gerät hat das Bild der nächsten Stufe schon geladen, bevor es gebraucht wird. Jede neue Sicht setzt die Animation auf die Stufe der Sicht zurück; alle Geräte zeigen so spätestens mit jeder Stufe denselben Stand. Bei abgeschalteten Animationen zeigt die Oberfläche je Stufe den Ausschnitt der Stufe ohne Bewegung. In `Answering`, im angehaltenen Spiel und in der Nachspielzeit steht die Animation.

Der Countdown von 3 Sekunden vor jedem Bild zeigt allen den Ausschnitt der Stufe 0 und lädt dabei schon den der Stufe 1. Er ist die Antwort auf „das Bild muss vorher fertig geladen sein“: Buzzern ist erst danach erlaubt, und wer langsam lädt, verliert höchstens den Countdown, nicht die erste Stufe. Der Server wartet nicht auf Rückmeldungen der Geräte, weil ein langsames Gerät sonst alle aufhalten könnte und der Vertrag keine solche Meldung kennt.

### 4. Bilder laden, zuschneiden und versiegelt ausliefern

| Baustein | Aufgabe |
|---|---|
| `PictureImage` | Record: Commons-Dateiname, Bildmitte, Stufe (0 bis 20; Stufe 20 ist das ganze Bild, auch in der Auflösung). |
| `CommonsClient` | Lädt eine Commons-Datei direkt von `upload.wikimedia.org` als Vorschaubild mit 1280 Bildpunkten Breite (SVG als PNG-Vorschaubild); ist die Datei schmaler, das Original. Der Pfad folgt aus dem MD5 des Dateinamens wie bei Commons. Eigener `User-Agent` nach der Richtlinie der Wikimedia Foundation, Zeitlimit. Basisadresse per Einstellung `friendsduel.commons.upload-url`, damit Tests einen eigenen Server nehmen. |
| `PictureImages` | Nach dem Muster von `PosterImages`: Originale und Ausschnitte in `BoundedCache`, Vorladen beim Start der Runde im Hintergrund, `jpegOf(image)` rendert den Ausschnitt. Beantwortet auch `PictureAvailability`. |
| `ZoomRenderer` | Schneidet den Ausschnitt einer Stufe um die Bildmitte zu, schiebt ihn am Rand ins Bild hinein (kein Leerraum) und skaliert ihn auf höchstens 960 Bildpunkte Breite als JPEG. Ein Ausschnitt enthält nie mehr Bildpunkte, als die Stufe zeigt. |
| `PictureImageTokens`, `PictureImageController` | Wie bei den Plakaten: Token mit AES-GCM über `PictureImage`, Schlüssel je Serverstart, Adresse `/picture-images/{token}`, `Cache-Control: private`. Unbekannte Token antworten 404, ein nicht ladbares Original 503. |

Die Sicht bekommt Token nur für die aktuelle und die nächste Stufe, das Ganze erst in `Resolving`. Weil die Token versiegelt sind, lässt sich aus einer Adresse weder der Dateiname lesen noch eine spätere Stufe bauen. Die Plakat-Klassen bleiben unverändert; `BoundedCache` wird mitbenutzt, wenn er öffentlich gemacht werden kann, ohne sein Verhalten zu ändern, sonst bekommt der Bildzoom eine eigene Kopie.

### 5. Abgleich der Antwort

`PictureAnswerMatcher` normalisiert wie `TitleMatcher`: Kleinschreibung, Umlaute umschreiben, Akzente und Satzzeichen weg, führender Artikel weg, Zusammenschreibung. Danach in dieser Reihenfolge:

1. Gleicht die Normalform einer zu allgemeinen Antwort, ist das Ergebnis `TOO_GENERAL`.
2. Gleicht sie einer Verwechslung, ist es `WRONG`.
3. Liegt sie innerhalb der Tippfehlergrenze (Levenshtein; bis 5 Zeichen 0, bis 9 Zeichen 1, ab 10 Zeichen 2, gemessen an der richtigen Antwort) einer richtigen Antwort, ist es `RIGHT`.
4. Sonst `WRONG`.

Die genaue Prüfung der falschen Antworten vor der toleranten der richtigen sorgt dafür, dass eine bekannte Verwechslung nie über die Tippfehlertoleranz durchrutscht. Den Haupttitel vor einem Untertitel kennt der Bildzoom nicht; gekürzte Formen stehen ausdrücklich in `accepted`. Der Abgleich ist eine eigene Klasse im Paket des Bildzooms, weil jedes Spiel seinen Abgleich für sich hat und die Filmplakate so unverändert bleiben.

### 6. Sichten und Verdecktes

`viewFor` baut eine `PictureZoomView` je Empfänger; sie ist für alle gleich, weil der Bildzoom nichts nur für ein Team hat:

| Feld | Inhalt |
|---|---|
| `phase` | `countdown`, `zooming`, `answering`, `overtime`, `resolving`, `unavailable`, `over` |
| `pictureNumber`, `pictureCount` | „Bild 2 von 5“ ohne übersprungene |
| `stage`, `stageSeconds` | aktuelle Stufe und Dauer einer Stufe |
| `imageUrl`, `nextImageUrl` | versiegelte Adressen der aktuellen und der nächsten Stufe; in `resolving` das ganze Bild, `nextImageUrl` leer |
| `pointsNow` | aktueller Punktwert |
| `answering`, `answeringTeam` | wer antwortet |
| `lockedOut`, `wrongAnswers` | gesperrte Spieler und falsche Antworten mit Spitzname, Text und `tooGeneral` |
| `solution` | erst in `resolving`: Lösung, wer richtig lag, Urheber, Lizenz, Verweis auf Lizenztext, Commons-Dateiseite |
| `scores` | Punkte beider Teams in dieser Runde |

Vor `resolving` enthält keine Sicht und kein Effekt Lösung, Antwortlisten, Dateiname oder Urheber; die Stufe und die versiegelten Adressen sind alles, was ein Gerät vom Bild weiß. Die Commons-Dateiseite baut der Server aus dem Dateinamen erst für `solution`.

### 7. Herkunft der Bilder und Lizenzen

Das Issue fragt, woher die Bilder kommen und ob wir sie zeigen dürfen. Entscheidungen:

| Frage | Entscheidung | Grund |
|---|---|---|
| Quelle | Wikimedia Commons, ausgewählt über das Hauptbild des deutschen Wikipedia-Artikels zum Motiv, wo es passt | Die deutsche Wikipedia nutzt nur frei lizenzierte Bilder; Commons nennt zu jeder Datei Urheber und Lizenz maschinenlesbar. TMDB bietet nur Film- und Personenbilder und ist an einen Schlüssel gebunden. |
| Erlaubte Lizenzen | gemeinfrei (PD), CC0, CC BY, CC BY-SA, jede Version | Sie erlauben Zeigen und Bearbeiten, also auch Zuschneiden und Vergrößern. NC scheidet aus, weil wir die Nutzung eines selbst gehosteten Servers nicht auf nicht kommerziell begrenzen können; ND scheidet aus, weil der Zoom eine Bearbeitung ist. GFDL allein scheidet aus, weil sie den vollen Lizenztext beim Werk verlangt. |
| Namensnennung | Urheber, Lizenzname mit Verweis, Commons-Dateiseite und „Ausschnitt“ in der Auflösung jedes Bildes; „Bilder: Wikimedia Commons“ im Fuß während der Runde; Hinweis bei den Einstellungen | Das erfüllt die Angaben, die CC BY und CC BY-SA verlangen (Urheber, Quelle, Lizenz, Hinweis auf Änderung), in der Form, die das Medium hergibt. Urheber und Dateiname schon während des Zooms zu zeigen würde die Lösung verraten. |
| Share-Alike | Die Ausschnitte stehen unter derselben Lizenz wie das Original; der Hinweis „Ausschnitt“ und die Lizenz in der Auflösung sagen das. | CC BY-SA verlangt das für Bearbeitungen. |
| Personen | Nur Personen des öffentlichen Lebens und der Zeitgeschichte, mit einem Bild in ihrer öffentlichen Rolle, keine Privatpersonen | Das Recht am eigenen Bild (§ 23 KUG) erlaubt Bildnisse aus dem Bereich der Zeitgeschichte. Die Durchsicht streicht Bilder aus dem privaten Bereich. |
| Logos | Nur Logos, deren Bilddatei auf Commons frei lizenziert oder gemeinfrei ist, meist als einfache Schrift- oder Formlogos unterhalb der Schöpfungshöhe; bildreiche Logos ohne freie Lizenz fallen weg | Das Urheberrecht am Logo muss das Zeigen erlauben. Das Markenrecht verbietet nicht, eine Marke in einem Quiz zu zeigen, um sie zu benennen; der Bildzoom nutzt sie nicht für eigene Waren. Das Paket „Logos & Zeichen“ markiert bildreiche Logos als unsicher. |
| Laden | Zur Laufzeit von Commons wie die Plakate von TMDB, kein Ablegen im Repository oder in der Datenbank | Keine Bilddateien im Repository, kein Speicherbedarf; der Katalog bleibt eine kleine Tabelle. |
| Eigene Uploads | Nicht in dieser Änderung | Uploads brauchen Speicher, eine Pflege-Seite und eine Regel, wer was hochladen darf; das ist ein eigenes Issue. |

Weil Dateiname, Urheber und Lizenz bei der Erzeugung der Pakete nicht nachgeschlagen werden konnten, sind sie in den Paketen leer. Die Durchsicht (Entscheidung 9) trägt sie aus Commons ein; `CommonsClient` liest Lizenzen zur Laufzeit nicht nach, weil der Katalog die geprüfte Angabe festhält.

### 8. Effekte, Figuren und Oberfläche in `web/src/rounds/pictureZoom/`

| Effekt | Inhalt | Wer |
|---|---|---|
| `buzzed` | Spitzname, Team | alle |
| `wrongAnswer` | Spitzname, Text, `tooGeneral` | alle |
| `solved` | Spitzname, Team, Punkte | alle |
| `unsolved` | – | alle |

`avatarCues` erschreckt bei `wrongAnswer` die Figur des Spielers und macht bei `unsolved` die Figuren beider Teams traurig, wie bei den Filmplakaten.

| Baustein | Inhalt |
|---|---|
| `summary` | „5 Bilder · alle Pakete · 25 s“ |
| `SettingsFields` | Zahlenfelder für Bilder und Sekunden, Auswahl des Pakets aus `choices`, Hinweis auf Wikimedia Commons und die freien Lizenzen |
| `answerField` | Platzhalter „Was ist das?“, `maxLength` 60 |
| `ZoomImage` | Gemeinsamer Baustein für Handy und Fernseher: zeigt das Bild der Sicht mit der Animation aus Entscheidung 3, lädt `nextImageUrl` vor, beachtet abgeschaltete Animationen |
| `PhoneView` | „Bild x von y“, Countdown, `ZoomImage`, Punktwert, wer antwortet, falsche Antworten mit „falsch“ oder „zu allgemein“; in der Auflösung Lösung, Urheber, Lizenz und Commons-Verweis; „Bilder: Wikimedia Commons“ am unteren Rand. Buzzer und Antwortfeld stellt die Plattform. |
| `SpectatorView` | Dasselbe groß, das Bild so groß, wie der Bereich erlaubt, Quellenangabe am unteren Rand; nur Container-Einheiten und Look-Variablen nach „Die Fernseher-Ansicht“ |

Am Tisch und online laufen dieselben Bausteine. Das Handy zeigt immer das ganze Bild, weil es online allein tragen muss; am Tisch sieht man dasselbe groß auf dem Hauptbildschirm.

### 9. Bildkatalog im Paket `de.friendsduel.picture`

| Baustein | Aufgabe |
|---|---|
| `PicturePack`, `PictureEntry` | Records: Paket mit Kennung, Anzeigenamen und Zahl auswählbarer Einträge; Eintrag mit allen Feldern aus „Begriffe“ der Spec. |
| `PictureRules` | Prüft einen Eintrag nach „Gültiger Eintrag“ und nennt die Verstöße. Die erlaubten Lizenzen erkennt es am Lizenznamen, wie Commons ihn kurz nennt („Public domain“, „CC0“, „CC BY 4.0“, „CC BY-SA 3.0“ …); NC und ND scheitern an ihren Bausteinen. |
| `PictureCatalog` | Schnittstelle: `packs()`, `allPacks()`, `pick(Optional<String> pack, int count, Set<String> excluded)`, `markShown(String id)`. |
| `PostgresPictureCatalog` | Umsetzung in `de.friendsduel.storage` nach dem Muster von `PostgresQuestionCatalog`. |

Die Reihenfolge „nie gezeigt zuerst, zufällig, dann am längsten nicht gezeigt, Auffüllen aus den übrigen Paketen“ ist dieselbe wie beim Fragenkatalog. `QuestionSelection` aus `de.friendsduel.catalog` wird dafür generisch über Kennung, Gruppe und Nutzung, ohne Verhalten zu ändern; das Schätzduell (#24) plant dieselbe Änderung. Wer zuerst umsetzt, macht sie, der andere nutzt sie.

Schema (Flyway, Version beim Umsetzen die nächste freie):

| Tabelle | Spalten |
|---|---|
| `picture_packs` | `id varchar(32)` Primärschlüssel, `name varchar(64) not null`, `position integer not null unique` |
| `pictures` | `id varchar(16)` Primärschlüssel, `pack varchar(32) not null` Fremdschlüssel, `enabled boolean not null default true`, `content jsonb not null` mit Lösung, Antworten, Schwierigkeit und Bildangaben |
| `picture_usage` | `picture_id varchar(16)` Primärschlüssel und Fremdschlüssel mit `on delete cascade`, `last_shown_at timestamptz not null`, `times_shown integer not null` |

`image.article`, `uncertain`, `note` und `reviewed` dienen nur der Durchsicht und kommen nicht in die Datenbank.

### 10. Inhaltspakete: Durchsicht und Startbestand

1. Die fünf Pakete liegen mit `reviewed: false` in `inhaltspakete/`. `inhaltspakete/zur-durchsicht.md` listet je Paket Lösung, weitere richtige Antworten, zu allgemeine Antworten, Verwechslungen, Schwierigkeit und Wikipedia-Artikel; unsichere Einträge stehen oben.
2. Die Durchsicht wählt je Eintrag die Commons-Datei, meist das Hauptbild des genannten Artikels, prüft, dass das Motiv das Bild füllt und kein Text die Lösung vorab verrät, und trägt Dateiname, Urheber, Lizenz und Verweis auf den Lizenztext so ein, wie Commons sie nennt. Ein kleines Hilfsskript darf die Angaben über die Commons-API vorschlagen; entschieden wird bei der Durchsicht. Einträge ohne passende Datei mit erlaubter Lizenz werden gestrichen.
3. Die Durchsicht prüft die Antworten: Varianten, Oberbegriffe, Verwechslungen und dass keine richtige Antwort zu einem anderen Eintrag desselben Pakets passt. Sie gleicht die Schwierigkeit ab und setzt `image.focus`, wo das Motiv nicht in der Bildmitte liegt. Kennungen werden nicht neu vergeben. Ein fertig geprüftes Paket bekommt `reviewed: true`.
4. Die Datenmigration des Startbestands wird einmalig aus den Paketen mit `reviewed: true` erzeugt, nur mit Einträgen, die `PictureRules` bestehen, als `INSERT`-Zeilen mit Dollar-Quoting wie `V3`. Danach ist die SQL-Datei maßgeblich; der Kopf sagt, dass sie nach der Auslieferung nicht mehr geändert wird.

Die Reihenfolge der Pakete ist „Alltagsgegenstände“, „Tiere“, „Sehenswürdigkeiten“, „Logos & Zeichen“, „Berühmte Persönlichkeiten“.

### 11. Tests

| Ebene | Gegenstand | Infrastruktur |
|---|---|---|
| Unit | `ZoomStages` (Stufen, Ausschnitte, Rand, Punkte), `PictureAnswerMatcher` mit allen Szenarien des Abgleichs, `PictureRules` mit allen Lizenzfällen | keine |
| Unit | `ZoomRenderer`: Größe und Inhalt der Ausschnitte, kein Bildinhalt außerhalb des Ausschnitts | erzeugte Testbilder |
| Unit | `PictureZoomRoundType`: Ablauf über `handle` mit festen Zeitpunkten, `allows`, `wakeUpAt`, `viewFor` (nichts Verdecktes vor der Auflösung, nur zwei Bildadressen), Effekte, Speichern und Lesen des Zustands mit Jackson | Katalog und `PictureAvailability` als Testdouble |
| Unit | `PictureImageTokens`, `PictureImageController`: fremde und veränderte Token ergeben 404 | keine |
| Datenbank | `PostgresPictureCatalog`: Startbestand, Pakete, Schalten, ungültige Zeilen, Auswahl, Vermerk über Neustart | `TestDatabase.migratedDataSource()`, `ArtificialTime` |
| Raum | Eine Runde im Raum mit Anhalten, Entfernen, spätem Beitritt, nicht ladbarem Bild und Neustart | bestehende Raum-Tests als Vorbild, Commons als lokaler Testserver |
| Oberfläche | `ZoomImage` (Animation, abgeschaltete Animation, Vorladen), `PhoneView`, `SpectatorView`, `SettingsFields` | Vitest mit Testing Library |
| Browser | Eine Runde mit zwei Handys und einer Zuschaueransicht: Countdown, Zoom, Buzzern, falsche und richtige Antwort, Auflösung mit Urheber und Lizenz; die empfangenen Daten enthalten vor der Auflösung keine Lösung | Playwright mit einem Commons-Ersatz wie `web/e2e/fake-tmdb/` |

## Umsetzung: Abweichungen vom Entwurf

- Der Zustand kennt die Phasen `countdown`, `showing`, `answering` und `resolving`; `zooming` und `overtime` der Sicht ergeben sich aus der Stufe (ab Stufe 20 Nachspielzeit). Der Countdown endet über `timeLimit`, die Stufen über `wakeUpAt`.
- Die Sicht nennt zusätzlich `zoomFrom`: wo der Ausschnitt der aktuellen Stufe im Bild der nächsten liegt, damit die Oberfläche fließend von einem zum anderen zoomen kann, ohne mehr vom Bild zu kennen.
- `image.focus` hat die Form `{"x": 0.4, "y": 0.6}`; im Katalog stehen daraus `focusX` und `focusY`.
- Startbestand: Flyway `V24__picture_catalog.sql` und `V25__picture_catalog_seed.sql` (beim Merge über die höchste Nummer auf `main` setzen), erzeugt mit `scripts/bildzoom-startbestand.py`; die Commons-Angaben hat `scripts/bildzoom-commons.py` eingetragen.

## Risks / Trade-offs

- [Ein Gerät lädt langsam und sieht den Zoom später] → Countdown mit Stufe 0 und Vorladen der nächsten Stufe; jede Sicht setzt die Animation auf den Stand des Servers. Ein Gerät, das zu spät lädt, sieht eine Stufe kurz verspätet, aber nie eine andere als die anderen.
- [Ein Gerät kennt den Ausschnitt der nächsten Stufe 1,25 Sekunden früher] → Bewusst in Kauf genommen, damit der Zoom fließend läuft. Der Vorsprung ist eine Stufe und nicht größer als der Zoom in derselben Stufe ohnehin zeigt.
- [Wikimedia Commons ist nicht erreichbar oder drosselt] → Vorladen beim Start, Cache der Originale, ein nicht ladbares Bild wird übersprungen, ohne Bild endet die Runde mit Hinweis. Ein eigener `User-Agent` nach der Richtlinie der Wikimedia Foundation hält uns aus der Drosselung für anonyme Abfragen.
- [Eine Datei wird auf Commons gelöscht, umbenannt oder die Lizenz geändert] → Das Bild ist dann nicht ladbar und wird übersprungen; der Eintrag lässt sich in der Datenbank abschalten. Die Lizenz zum Zeitpunkt der Durchsicht ist im Katalog festgehalten; CC-Lizenzen sind unwiderruflich.
- [Ein Logo oder Personenbild ist rechtlich heikler als gedacht] → Die Pakete markieren bildreiche Logos als unsicher, die Durchsicht streicht im Zweifel, und jeder Eintrag lässt sich abschalten. Das Paket „Logos & Zeichen“ kann als Ganzes abgeschaltet werden, ohne die Runde zu verlieren.
- [Das Hauptbild eines Artikels ist als Zoom-Motiv ungeeignet] → Die Durchsicht wählt dann eine andere Commons-Datei oder streicht den Eintrag; `image.focus` legt die Bildmitte fest.
- [Eine richtige Antwort eines Eintrags passt auch zu einem anderen Motiv] → Das schadet nicht, weil jedes Bild nur gegen seine eigenen Antworten geprüft wird; innerhalb eines Pakets prüft die Durchsicht Überschneidungen, damit die Antworten eindeutig bleiben.
- [Schätzduell (#24) und Mehrheit gewinnt (#29) legen parallel Flyway-Migrationen an] → Die Versionen werden beim Umsetzen vergeben; wer später landet, nimmt die nächste freie Nummer.
- [Die Seed-Migration darf nach der Auslieferung nicht mehr geändert werden] → Korrekturen gehen über eine neue Migration, wie beim Fragenkatalog.

## Migration Plan

1. Mit der neuen Version legt Flyway beim nächsten Start die drei Tabellen an und spielt die geprüften Einträge ein, ohne Zutun des Gastgebers.
2. Der Server braucht für Runden „Bildzoom“ ausgehenden Zugriff auf Wikimedia Commons; das README nennt das im Betriebsteil neben TMDB. Ohne Zugriff funktioniert alles andere wie bisher.
3. Die Sicherung per `pg_dump` umfasst Bildkatalog und Nutzung; das README nennt das neben dem Fragenkatalog.
4. Rückweg: die Vorversion starten. Flyway übergeht unbekannte angewandte Migrationen, die Tabellen bleiben unbeachtet stehen, und ein Raum mit einem Eintrag „Bildzoom“ in der Playlist lässt sich in der Vorversion nicht wiederherstellen, weil der Rundentyp dort fehlt. Wer zurückgeht, entfernt solche Einträge vorher.
