# Proposal

## Why

Der Fragenkatalog mit 400 Fragen, Punkten und Synonymen liegt seit `add-question-catalog` bereit, aber noch spielt ihn kein Rundentyp. Heute gibt es in FriendsDuel nur die Testrunde, die allein der Prüfung der Plattform dient. Ohne einen echten Rundentyp lässt sich kein Spieleabend bestreiten.

Das Umfragebrett, das „Duell“, ist das Herzstück des Vorgängerspiels „Bis der Sack platzt“ und der Grund, warum es FriendsDuel gibt. Es soll als erster richtiger Rundentyp in die Playlist kommen, mit den bewährten Regeln des Vorgängers, aber eingebettet in die Plattform: Punktestand, Multiplikator, Zeitüberwachung, Pausen und Reihenfolge der Runden führt die Plattform, nicht mehr das Spiel selbst. Weil kein Moderator mitliest und der Raum-Admin selbst mitspielt, muss das Brett freie Eingaben selbst erkennen und darf die Lösungen niemandem vorab zeigen, auch nicht dem Raum-Admin.

## What Changes

- **Neuer Rundentyp „Umfragebrett“:** Er ist in der Auswahl der Rundentypen wählbar. Ein Playlist-Eintrag spielt mehrere Fragen nacheinander. Am Ende der Runde meldet er der Plattform die Punkte je Team, die Plattform rechnet den Multiplikator und schreibt sie gut.
- **Fragen aus dem Katalog:** Jede Frage kommt aus dem vorhandenen Fragenkatalog, wie dessen Spec es vorsieht: aus einer gewählten Kategorie oder dem ganzen Katalog, mit Vorrang für lange nicht gestellte Fragen. Innerhalb eines Abends kommt keine Frage doppelt. Jede gespielte Frage wird im Katalog als gestellt vermerkt.
- **Ablauf je Frage wie im Vorgänger:**
  - **Duell am Pult:** Je ein Spieler pro Team steht vorne, reihum wechselnd. Wer zuerst buzzert, nennt eine Antwort. Ist es nicht die beste, darf der Gegner kontern; die höher platzierte Antwort gewinnt das Duell. Wer das Duell gewinnt, hat die Kontrolle.
  - **Teamspiel:** Die Spieler des Kontroll-Teams antworten reihum. Ein Treffer deckt die Antwort auf und füllt den Topf mit ihren Punkten, ein Fehler oder eine abgelaufene Zeit ist ein Strike.
  - **Klauen:** Nach 3 Strikes darf das andere Team klauen. Seine Spieler schlagen Antworten vor, die nur ihr Team sieht, einer reicht ein. Ein Treffer bringt diesem Team den ganzen Topf, sonst behält das Kontroll-Team den Topf.
  - **Alle gefunden:** Deckt das Kontroll-Team alle Antworten auf, gewinnt es den Topf sofort.
  - **Auflösung:** Danach werden die restlichen Antworten für alle aufgedeckt, bevor die nächste Frage beginnt.
- **Freie Eingabe mit automatischer Erkennung:** Antworten werden frei getippt und über Text und Synonyme der Antworten erkannt. Die Erkennung ist tolerant gegenüber Groß- und Kleinschreibung, Umlauten, Satzzeichen, führenden Artikeln, Zusammen- und Getrenntschreibung und kleinen Tippfehlern, so wie im Vorgängerspiel.
- **„Doch richtig“:** Der Raum-Admin kann die zuletzt als falsch gewertete Antwort nachträglich anerkennen. Er sieht dabei nur die getippte Antwort und die noch verdeckten Plätze auf dem Brett, nie die Lösungen. Die Regel „Verdeckte Inhalte bleiben verdeckt“ gilt auch für ihn.
- **Einstellungen je Playlist-Eintrag** mit sinnvollen Standardwerten, angeboten über das Einstellungsformular des Rundentyps im Abschnitt „Spiele“ des Einstellungsmenüs:
  - Zahl der Fragen, Standard 3.
  - Kategorie oder ganzer Katalog, Standard ganzer Katalog.
  - Zahl der Antworten auf dem Brett, Standard alle.
  - Zeitlimits für Buzzern, Antwort im Duell, Zug im Teamspiel und Klauen.
  - Klauen an oder aus, Standard an.
- **Sichten für Handy und Fernseher:** Das Handy zeigt Frage, Brett, Topf, Strikes und die Eingabe für den, der gerade dran ist. Der Fernseher zeigt dasselbe Spielgeschehen groß und ohne Eingaben, ohne die Vorschläge beim Klauen.

Nicht Teil dieser Änderung:

- **Sudden Death:** Der Rundentyp kennt kein Stechen. Ein Gleichstand am Ende des Abends ist später Sache der Plattform.
- **Multiplikator und Punktestand:** Beides führt weiterhin allein die Plattform. Der Rundentyp kennt keine eigenen Multiplikatoren je Frage.
- **Moderationssprüche:** Die Sprüche des Vorgängers kommen nicht mit, ebenso wenig der Hinweis „knapp“ oder „klarer Vorsprung“.
- **Lösungsansicht für einen Admin:** Es gibt keinen Weg, die Antworten vor dem Aufdecken einzusehen, auch nicht für den Raum-Admin oder den Hauptadmin.
- **Erkennung per KI:** Abgeglichen wird nur gegen Text und Synonyme aus dem Katalog.
- **Pflege des Katalogs:** Fragen anlegen, ändern oder abschalten kommt mit einer eigenen Änderung.
- **Das Einstellungsmenü selbst und der Vertrag für Rundentypen:** Beides kommt mit `add-room-settings`, auch die Erweiterungen für getippte Eingaben, Aktionen nur für den Raum-Admin, Zeitpunkte der Runde und Auswahlwerte im Formular. Diese Änderung liefert nur das Einstellungsformular und die Bausteine des Rundentyps und ändert den Vertrag nicht.
- **Der Rundentyp Filmplakate:** Er kommt mit `add-poster-round`. Diese Änderung setzt ihn nicht voraus und umgekehrt.

## Capabilities

### New Capabilities

- `survey-board-round`: Der Rundentyp Umfragebrett. Dazu gehören seine Einstellungen, die Auswahl der Fragen aus dem Katalog, der Ablauf je Frage mit Duell, Teamspiel, Klauen und Auflösung, die Erkennung frei getippter Antworten, der Topf und die Punkte der Runde, „Doch richtig“ durch den Raum-Admin sowie das, was Spieler, Teams und Zuschaueransicht davon sehen.

### Modified Capabilities

Keine. Der Rundentyp nutzt die vorhandenen Anforderungen von `match-flow` („Vertrag für Rundentypen“, „Verdeckte Inhalte bleiben verdeckt“, „Zeitlimits laufen von selbst“, „Anhalten und Fortsetzen“, „Multiplikator je Eintrag“) und `question-catalog` („Fragen auswählen“, „Gestellte Fragen vermerken“), ohne sie zu ändern. Dazu nutzt er die Anforderungen, die `add-room-settings` in `match-flow` hinzufügt: „Eingaben in einer Runde“, „Aktionen nur für den Raum-Admin“, „Zeit der Runde für Fristen und Weiterschalten“, „Entfernte Spieler in der Runde“ und „Auswahlwerte für Einstellungsformulare“.

## Impact

- **Server:** neuer Rundentyp im Bereich der Rundentypen. Er nutzt den Vertrag, den `add-room-settings` vorher erweitert: freie Texteingaben, Eingriffe des Raum-Admins, den Zeitpunkt eines Ereignisses und Auswahlwerte für das Formular. Am Vertrag und am Protokoll ändert sich nichts. Der Rundentyp nutzt die vorhandene Schnittstelle des Fragenkatalogs.
- **Web:** Einstellungsformular, Handy- und Fernsehersicht für das Umfragebrett. Antworten laufen über das Antwortfeld der Plattform, Vorschläge und „Doch richtig“ über den Sendeweg, den `add-room-settings` den Bausteinen eines Rundentyps gibt.
- **Parallel zu `add-poster-round`:** Beide bauen auf demselben Vertrag aus `add-room-settings` auf und ändern dessen Dateien nicht. Gemeinsam berührt bleiben nur die Liste der Rundentyp-Bausteine im Web, das README und Hilfen der Browser-Tests; dort wird nur angehängt (design.md, Risiken).
- **Tests:** Server-Tests für Ablauf, Erkennung, Verdecktes und Einstellungen, Web-Tests für die Sichten und ein Ende-zu-Ende-Test für einen Abend mit dem Umfragebrett.
- **Dokumentation:** Das README nennt das Umfragebrett. `docs/rundentypen.md` bleibt unverändert; die genutzten Erweiterungen beschreibt `add-room-settings`.
- **Nicht betroffen:** Datenbankschema, Fragenkatalog, Räume, Teams und Hauptadmin.
