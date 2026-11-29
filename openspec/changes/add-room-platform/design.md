# Design

## Context

Motivation und Umfang stehen in `proposal.md`. Das Repository ist leer, es gibt keinen Bestand, auf den Rücksicht zu nehmen ist.

Als Erfahrungsquelle dient das Vorgängerspiel „Bis der Sack platzt“ (Node, TypeScript, Socket.IO, React). Drei seiner Bauprinzipien haben sich bewährt und werden als Idee übernommen, nicht als Code:

- Die Spielregeln sind eine reine Funktion: Zustand und Ereignis ergeben neuen Zustand und Wirkungen. Netz, Uhr und Speicher liegen außen herum.
- Zeitlimits stehen im Zustand. Dadurch überlebt ein laufendes Spiel einen Neustart des Servers.
- Jeder Empfänger bekommt eine eigene Sicht. Verdeckte Antworten verlassen den Server nie.

Vom Nutzer festgelegt sind: Java mit Spring Boot auf dem Server, React mit shadcn in der Oberfläche, zwei Docker-Container, Neuanfang statt Umbau.

## Goals / Non-Goals

**Goals:**

- Ein Rundentyp lässt sich hinzufügen, ohne die Plattform zu ändern.
- Dieselbe Oberfläche trägt beide Spielsituationen: verteilt mit einem Handy pro Person und gemeinsam vor einem Fernseher.
- Verbindungsabbrüche am Handy (Bildschirmsperre, Funkloch) kosten keinen Platz und keinen Spielstand.
- Server und Oberfläche können über ihre Nachrichten nicht unbemerkt auseinanderlaufen.

**Non-Goals:**

- Konkrete Rundentypen (Umfragebrett, Plakatrunde), Fragenkatalog und Filmdatenbank.
- Benutzerkonten, Registrierung, dauerhafte Profile oder Statistiken.
- Öffentlicher Betrieb mit Missbrauchsschutz und Lastverteilung über mehrere Server.
- KI-Funktionen.

## Decisions

### 1. Aufbau des Repositories

```
friendsduel/
+-- server/    Java, Spring Boot
+-- web/       React, Vite, Tailwind, shadcn
+-- compose.yaml
```

Ein Repository für beide Teile, damit eine Änderung an Nachrichten Server und Oberfläche im selben Commit anfasst.

Alternative: zwei Repositories. Verworfen, weil fast jede Änderung beide Seiten betrifft.

### 2. Spielkern als reine Funktion, ein Ereignis nach dem anderen je Raum

```
Ereignis (Spieler, Admin, Zeitgeber)
        |
        v
+------------------+     Zustand alt
|  reduce(...)     | <----------------
+------------------+
   |            |
   v            v
Zustand neu   Wirkungen (Sichten senden, Effekte, speichern)
```

- Ereignisse und Zustände sind geschlossene Typen (versiegelte Schnittstellen und Records). Der Compiler erzwingt, dass jeder Fall behandelt wird.
- Je Raum wird immer nur ein Ereignis gleichzeitig verarbeitet. Räume untereinander laufen parallel.
- Zufall läuft über einen Startwert im Zustand, damit ein Spielverlauf im Test wiederholbar ist.

Alternative: veränderliche Objekte mit Sperren. Verworfen, weil Buzzer-Rennen und ablaufende Zeitlimits sonst schwer zu testen und fehleranfällig sind.

### 3. Vertrag für Rundentypen

Die Plattform besitzt Raum, Teams, Playlist, Punktestand, Zeitgeber und Verbindungen. Ein Rundentyp besitzt nur seinen eigenen Rundenzustand und beantwortet über eine feste Schnittstelle:

| Frage der Plattform | Antwort des Rundentyps |
|---|---|
| Runde beginnt mit diesen Einstellungen und Teams | Anfangszustand der Runde |
| Dieses Ereignis ist eingetroffen | Neuer Rundenzustand, gewünschte Zeitlimits, Effekte |
| Was sieht dieser Empfänger? | Sicht für Spieler oder Zuschaueransicht; verdeckte Inhalte gehen an niemanden, teaminterne nur an das Team |
| Was darf dieser Spieler gerade tun? | Erlaubte Aktionen |
| Ist die Runde zu Ende? | Punkte je Team vor Multiplikator |

Der Multiplikator gehört zum Playlist-Eintrag und wird von der Plattform angewendet, nicht vom Rundentyp.

In der Oberfläche spiegelt sich der Vertrag: Je Rundentyp gibt es einen Baustein für die Handy-Ansicht und einen für die Zuschaueransicht. Kopfzeile, Punktestand, Zeitbalken und Rahmen stellt die Plattform.

Damit die Plattform ohne echten Rundentyp prüfbar ist, enthält diese Änderung eine minimale Testrunde („wer zuerst buzzert, bekommt die Punkte“). Sie beweist den Vertrag von Ende zu Ende und ist nur auswählbar, wenn der Betreiber sie in der Server-Konfiguration einschaltet. Solange kein echter Rundentyp existiert, ist die Auswahl im normalen Betrieb deshalb leer und kein Abend startbar; das ändert sich mit `add-survey-board-round`.

### 4. Verbindung: WebSocket mit JSON, der Server entscheidet alles

- Die Oberfläche schickt nur Absichten (beitreten, buzzern, antworten, bereit). Der Server prüft jede und antwortet mit einer vollständigen Sicht.
- Nach jeder Zustandsänderung bekommt jeder Empfänger seine ganze Sicht neu, keine Teilstücke. Das macht das Wiederverbinden trivial: Die nächste Sicht ist immer vollständig.
- Kurzlebige Effekte für Animationen (Buzzer, Aufdecken) gehen als getrennte Nachrichten. Die Sicht bleibt auch ohne sie richtig.
- Zeitlimits werden als Endzeitpunkt in Serverzeit übertragen, zusammen mit der aktuellen Serverzeit, damit jede Uhr richtig herunterzählt.

Alternative: STOMP über WebSocket, wie Spring es anbietet. Verworfen, weil die Sichten je Empfänger verschieden sind und ein eigenes schlankes Nachrichtenformat das direkter abbildet.

### 5. Eine Quelle für Nachrichtentypen

Alle Nachrichten zwischen Server und Oberfläche werden als Java-Records beschrieben. Beim Bauen werden daraus TypeScript-Typen für die Oberfläche erzeugt. Eine vergessene Anpassung fällt als Übersetzungsfehler in `web/` auf.

Alternative: Typen auf beiden Seiten von Hand pflegen. Verworfen, weil die Sammlung mit jedem Rundentyp wächst und die Seiten sonst auseinanderlaufen.

### 6. Rollen und Wiedererkennung ohne Konten

```
HAUPTADMIN   meldet sich mit einem Geheimnis aus der Server-Konfiguration an
RAUM-ADMIN   wer den Raum eroeffnet hat; spielt selbst mit
SPIELER      Spitzname + Team, Platz haengt an einem geheimen Sitzungsschluessel
ZUSCHAUER    Bildschirm ohne Eingabe und ohne Platz im Team
```

- Beim Beitreten bekommt der Browser einen geheimen Sitzungsschlüssel und merkt ihn sich. Mit ihm kehrt man nach einem Abbruch auf denselben Platz zurück. Der Schlüssel ist nie Teil einer Sicht.
- Die Rolle Raum-Admin hängt am Platz dessen, der den Raum eröffnet hat.
- Räume haben einen kurzen, gut tippbaren Code. Der Link enthält diesen Code.

Alternative: Konten mit Anmeldung. Verworfen, weil ein Spieleabend ohne Hürde starten soll.

### 7. Daten: eingebettete Datenbank als Datei

Gespeichert werden je Raum der letzte Zustand (für Neustarts) und die Playlist. Die Datenbank liegt als Datei auf einem Volume im Server-Container. So bleibt es bei zwei Containern.

Alternative: PostgreSQL als dritter Container. Verworfen für die erste Version, weil Datenmenge und Last klein sind. Die Datenzugriffe liegen hinter einer Schnittstelle, ein späterer Wechsel bleibt möglich.

### 8. Betrieb: zwei Container

```
Browser --> [ web: liefert React aus, reicht /api und /ws weiter ] --> [ server: Spring Boot ] --> Volume
```

- Der Web-Container ist der einzige Zugang von außen. Der Server ist nur im internen Netz erreichbar.
- Die Oberfläche lässt sich aktualisieren, ohne laufende Spiele zu unterbrechen.

### 9. Ansichten und Erscheinungsbild

```
HANDY (hochkant)                 FERNSEHER (quer)
+------------------+             +--------------------------------+
| Rot 120  Blau 85 |             | Rot 120      RUNDE 3     Blau 85|
+------------------+             +--------------------------------+
| Inhalt der Runde |             |                                |
| (kompakt)        |             |     Inhalt der Runde, gross    |
+------------------+             |                                |
| Wer ist dran,    |             +--------------------------------+
| Zeitbalken       |             | Wer ist dran   |  Zeit  | Topf |
+------------------+             +--------------------------------+
| [ BUZZER ]       |              keine Eingabe; Raum-Code zum
| [ Eingabe ]      |              Beitreten bleibt sichtbar
+------------------+
```

- Das Handy ist für sich allein vollständig. Eingaben liegen immer unten und sind mit dem Daumen erreichbar.
- Die Zuschaueransicht ist dieselbe Spielsicht in groß, ohne Aktionen.
- Stil: Spielshow im Geist des Vorgängerspiels „Bis der Sack platzt“ (vom Nutzer nachträglich so festgelegt, ersetzt die frühere zurückhaltende Richtung):
  - Schrift und Farben: kräftige Anzeigeschrift (Anton, wie im Vorgängerspiel) für Titel, Punkte und Raum-Code; tiefblaue Bühne statt fast Schwarz; Gold als Akzentfarbe mit Leuchten; kräftige Teamfarben Rot und Blau.
  - Bühnenlicht: Lauflichter bzw. ein Glühbirnen-Rahmen wie an einer Showbühne um die Show-Flächen (Raum-Code, Punktestand, Ergebnis).
  - Logo: ein eigenes FriendsDuel-Logo im Show-Stil auf Start- und Lobbyseite, leicht schwebend. Kein Sack, keine Figur und kein Name aus dem Vorgängerspiel oder aus einer Fernsehsendung.
  - Bewegung: federnde Pop-Animationen bei den Show-Momenten (Buzzer, Aufdecken, Wechsel des Punktestands) und zusätzlich beim Erscheinen eines Spielers und beim Start einer Runde; dazu ruhige Dauerbewegung von Logo und Lauflichtern.
- Grenzen der Bewegung: Jede Bewegung steht unter `motion-safe`; bei abgeschalteten Animationen zeigt jede Seite denselben Stand ohne Bewegung. Show-Momente kommen weiterhin nur aus Effekt-Nachrichten und spielen nach Neuverbinden oder Neuladen nicht erneut ab. Lesbarkeit geht vor: Textkontrast mindestens 4,5 zu 1, kein waagerechtes Scrollen bei 360 × 640.
- shadcn liefert die Bedienelemente für Lobby, Playlist und Admin. Die Show-Momente sind eigene Bausteine.
- Der Punktetopf einer Runde heißt vorläufig „Topf“.

## Risks / Trade-offs

- [Erzeugte Typen und Java-Records laufen auseinander, wenn die Erzeugung nicht Teil des Builds ist] → Die Erzeugung läuft bei jedem Build der Oberfläche und in der automatischen Prüfung.
- [Handys trennen die Verbindung bei Bildschirmsperre] → Sitzungsschlüssel, automatisches Wiederverbinden und vollständige Sicht nach jeder Verbindung. Ein Platz bleibt erhalten, solange der Raum lebt.
- [Der Vertrag für Rundentypen passt nicht auf den ersten echten Rundentyp] → Der Vertrag wird am Umfragebrett geprüft, dem aufwendigsten Typ, bevor weitere Typen entstehen. Änderungen am Vertrag sind bis dahin ausdrücklich erlaubt.
- [Alle Räume leben im Speicher eines einzigen Servers] → Für private Nutzung ausreichend. Zustände werden gespeichert und nach einem Neustart wiederhergestellt. Verlassene Räume werden nach einer Frist aufgeräumt.
- [Java-Server braucht mehr Speicher und startet langsamer als das Vorgängerspiel] → Auf einem eigenen Server unkritisch; durch die zwei Container trifft ein Neustart der Oberfläche den Server nicht.
- [Der Raum-Admin spielt mit und könnte über Admin-Funktionen verdeckte Inhalte sehen] → Entschieden: Er bekommt sie nicht, siehe „Geklärte Fragen“. Korrekturen, die Wissen über verdeckte Inhalte brauchen, gibt es in der Plattform nicht.
- [Ein Raum bleibt angehalten, weil der Raum-Admin fehlt] → Die Rolle geht nach 2 Minuten an einen verbundenen Spieler, ersatzweise an den ersten, der sich wieder verbindet.
- [Die Sperre nach Fehlanmeldungen trifft alle, wenn der Server nur die Adresse des vorgeschalteten Proxys sieht] → Der Server wertet die weitergereichte Adresse des anfragenden Geräts aus; das ist nur für den eigenen Web-Container als vertrauenswürdige Quelle eingeschaltet.

## Geklärte Fragen

Vom Nutzer bestätigt:

1. **Rechte des Hauptadmins:** Alle Räume sehen und schließen, später Inhalte pflegen. In laufende Spiele greift er nicht ein.
2. **Raum-Admin verliert die Verbindung oder geht:** Die Rolle bleibt eine Frist lang an seinem Platz und geht danach an den verbundenen Spieler, der am längsten im Raum ist.
3. **Verdeckte Antworten:** Der Raum-Admin sieht sie nicht, solange er mitspielt.
4. **Team ohne verbundenen Spieler:** Das Spiel hält von selbst an. Der Raum-Admin setzt fort und darf das auch, wenn das Team weiter fehlt.
5. **Schreibweise:** Spitznamen und Raum-Codes gelten unabhängig von Groß- und Kleinschreibung; bei Spitznamen zählen Leerzeichen am Rand nicht.
6. **Entfernter Spieler, der an der Reihe war:** zählt wie ein abgelaufenes Zeitlimit.
7. **Beitritt bei angehaltenem Spiel:** ist erlaubt.

Beim Schreiben der Specs festgelegt, vom Nutzer noch nicht einzeln bestätigt:

- Die Frist für den Übergang der Raum-Admin-Rolle beträgt 2 Minuten. Ist dann niemand sonst verbunden, bekommt sie der erste Spieler, der sich wieder verbindet oder beitritt.
- Ein Raum fasst höchstens 12 Spieler. Spitznamen sind 2 bis 20 Zeichen lang.
- Ein Raum wird gelöscht, wenn 24 Stunden lang kein Spieler verbunden war. Eine Zuschaueransicht allein hält ihn nicht am Leben.
- Bei Punktgleichheit am Ende weist die Plattform ein Unentschieden aus. Eine Entscheidungsrunde kann später ein Rundentyp beisteuern.
- Die Testrunde ist Teil dieser Änderung und nur per Server-Konfiguration auswählbar.
- Wer während eines laufenden Abends beitritt, spielt ab der nächsten Runde mit. Wer in der Rundenpause verschoben wird, steht am Ende der Reihenfolge des neuen Teams.
- Wer einen Raum eröffnet, wählt dabei sein Team.
- Während eines laufenden Abends gibt es kein Verlassen; wer das Spiel schließt, gilt als getrennt.
- Nach einem Neustart des Servers ist ein laufender Abend angehalten, die Zeitlimits behalten ihre Restzeit.
- Der Multiplikator eines Playlist-Eintrags reicht von 1 bis 5 und ist anfangs 1. Der Punktestand lässt sich auf 0 bis 99 999 setzen.
- Der Admin-Bereich sperrt eine Herkunft nach 5 Fehlanmeldungen für 5 Minuten. Das ist ein Grundschutz und kein Schritt zum öffentlichen Betrieb.

Begriffe: „Rundenpause“ ist das Warten auf Bereitschaft zwischen zwei Runden. „Angehalten“ ist ein Spiel, dessen Zeitlimits stillstehen. „Teilnehmer“ sind Spieler und Zuschaueransichten zusammen.

## Open Questions

- **Bauwerkzeug und Datenbankprodukt:** Vorgesehen sind Maven und H2 im Dateimodus. Beides ist rein technisch und lässt sich bei der Umsetzung ohne Folgen für die Specs ändern.
