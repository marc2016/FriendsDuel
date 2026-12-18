# Proposal

Issue: #27

## Why

Alle bisherigen Rundentypen von FriendsDuel sind Wissens-, Schnelligkeits- oder Schätzspiele, bei denen jeder für sich tippt oder buzzert. Es fehlt eine Runde, in der ein Team wirklich zusammenspielt und in der Reden und Zuhören das Spiel sind: das Erklären ohne verbotene Wörter, bekannt als Tabu. Ein Spieler erklärt seinem Team einen Begriff, ohne den Begriff selbst und fünf verbotene Wörter zu nennen, das Team rät, und das andere Team passt auf, dass niemand mogelt (Issue #27).

Das Spiel lebt am Tisch vom gesprochenen Wort, soll aber nach `docs/spielmodi.md` auch online spielbar sein, wo nicht jede Runde einen Anruf nebenher hat. Und es braucht sehr viele Karten mit gut gewählten verbotenen Wörtern, damit sich an vielen Abenden nichts wiederholt. Diese Inhalte erzeugen wir selbst, in mehreren Paketen nach Thema und Schwierigkeit, und sie werden vor dem Einsatz geprüft.

## What Changes

- **Neuer Rundentyp „Tabu“:** Ein Playlist-Eintrag spielt mehrere Züge, standardmäßig 2 je Team. Die Teams wechseln sich ab, und in jedem Zug erklärt ein anderer Spieler des Teams, reihum. Ein Zug dauert standardmäßig 60 Sekunden; in dieser Zeit erklärt der Erklärer so viele Begriffe wie möglich.
- **Punkte wie im Brettspiel:** Jeder erratene Begriff bringt dem Team die eingestellten Punkte, „Weiter“ überspringt ohne Abzug, und ein Regelverstoß kostet das Team dieselben Punkte. Am Ende der Runde fällt kein Team unter 0 Punkte.
- **Wächter mit Buzzer:** Die Spieler des anderen Teams sehen Begriff und verbotene Wörter und drücken bei einem Verstoß den Buzzer. Der Verstoß zählt sofort, und die nächste Karte kommt.
- **Zwei Arten zu erklären, je Playlist-Eintrag einstellbar:**
  - **Gesprochen** (Standard): Der Erklärer redet, das Team ruft die Lösung, der Erklärer drückt „Richtig“ oder „Weiter“. So spielt man am Tisch und online mit einem Sprach- oder Videoanruf neben dem Spiel.
  - **Getippt**: Der Erklärer tippt Hinweise, das Team tippt Tipps. Der Server lässt keinen Hinweis durch, der den Begriff oder ein verbotenes Wort enthält, auch nicht als Wortform oder Teil eines zusammengesetzten Worts, und erkennt richtige Tipps samt gleichwertigen Varianten selbst. So spielt man online ohne Anruf.
- **Online und am Tisch:** Am Tisch zeigt der Hauptbildschirm das Team am Zug, den Erklärer, die Restzeit, die Punkte des Zugs und die schon erledigten Karten, aber nie die laufende Karte. Das Handy des Erklärers zeigt Karte und Knöpfe, die Handys der Wächter Karte und Buzzer, die Handys des ratenden Teams nur, wer erklärt und was schon erraten ist. Online zeigt jedes Gerät dasselbe für seinen Spieler, ohne Hauptbildschirm. Beide Modi sind dasselbe Spiel (`docs/spielmodi.md`).
- **Verdeckt bleibt verdeckt:** Die laufende Karte erreicht nur den Erklärer und die Wächter, nie das ratende Team und nie die Zuschaueransicht. Spätere Karten erreichen niemanden. Eine erledigte Karte sehen alle.
- **Einstellungen je Playlist-Eintrag:** Züge je Team, Sekunden je Zug, Punkte je Begriff, Art des Erklärens und Paket, mit spielbaren Standardwerten.
- **Katalog der Tabu-Karten:** Ein eigener Katalog mit Karten aus Begriff, richtigen Varianten, fünf verbotenen Wörtern mit ihren Wortformen und Schwierigkeit, gegliedert in Pakete nach Thema und Schwierigkeit. Er wählt nie gezogene Karten zuerst und merkt sich, welche gezogen wurden, wie der Fragenkatalog des Umfragebretts.
- **Inhaltspakete:** Vier selbst erzeugte Pakete mit zusammen 1301 Karten liegen dieser Änderung als Entwurf bei: „Alltag & Zuhause“ (341), „Freizeit, Sport & Reisen“ (333), „Natur, Tiere & Wissen“ (348) und „Für Profis: Abstraktes & Redewendungen“ (279, nur mittel und schwer). Sie werden auf Inhalt, Dubletten, Varianten, Wortformen und Schwierigkeit geprüft, bevor sie in den Startbestand kommen.

Nicht Teil dieser Änderung:

- Ein eigenständiges Spiel außerhalb eines FriendsDuel-Abends. Tabu ist ein Rundentyp der Playlist.
- Ein Sprach- oder Videoanruf im Spiel. Für die gesprochene Form online nutzen die Spieler einen Anruf ihrer Wahl nebenher.
- Spracherkennung oder eine automatische Prüfung des gesprochenen Worts. Gesprochen wachen nur die Wächter.
- Das Zurücknehmen eines Buzzers oder ein Einspruch gegen einen Verstoß. Der Buzzer gilt, wie beim Brettspiel.
- Eine Grenze oder ein Abzug für „Weiter“, eine Sanduhr statt Restzeit und Varianten wie Zeichnen oder Pantomime.
- Eine Pflege-Seite für Tabu-Karten in der App. Wie beim Fragenkatalog werden Karten bis dahin direkt in der Datenbank geändert.
- Inhalte in anderen Sprachen als Deutsch.

## Capabilities

### New Capabilities

- `taboo-round`: Der Rundentyp „Tabu“. Er umfasst Einstellungen, die Folge der Züge mit wechselnden Teams und Erklärern, den Ablauf eines Zugs mit „Richtig“, „Weiter“ und Buzzer der Wächter, die getippte Form mit Prüfung von Hinweisen und Tipps, die Punkte, Sichten auf Hauptbildschirm und Handy in beiden Spielmodi, das Verbergen der Karten sowie das Verhalten bei Anhalten, Entfernen, spätem Beitritt und Neustart.
- `taboo-catalog`: Der Katalog der Tabu-Karten mit Paketen, Startbestand aus den geprüften Inhaltspaketen, Gültigkeit einer Karte, Ein- und Ausschalten, Auswahl in der Reihenfolge „nie gezogen zuerst“ und Vermerk gezogener Karten.

### Modified Capabilities

Keine. Die Plattform-Regeln aus `match-flow` gelten unverändert, und Fragenkatalog und Umfragebrett bleiben, wie sie sind.

## Impact

- **Server:** ein neuer Rundentyp mit Einstellungen, Zustand, Sichten und Effekten nach dem Vertrag aus `docs/rundentypen.md`, eine Prüfung von Hinweisen und Tipps gegen die Wörter einer Karte und ein neuer Katalog mit eigenen Tabellen und Startbestand.
- **Oberfläche:** Bausteine des Rundentyps für Handy, Fernseher und Einstellungen, darunter die Karte mit verbotenen Wörtern, die Knöpfe des Erklärers und das Feld für getippte Hinweise. Buzzer und Antwortfeld stellt die Plattform.
- **Vertrag:** keine Änderung. Der Vertrag kennt schon Sichten je Spieler und Team, Buzzer, Antwortfeld, Vorschläge mit Auswahl oder Text und Weckzeitpunkte.
- **Inhalte:** vier Inhaltspakete als Entwurf in dieser Änderung (`inhaltspakete/`), mit einer Liste zur Durchsicht. Erst die geprüften Pakete gehen in den Startbestand.
- **Dokumentation:** README (Tabu-Karten liegen in der Datenbank und werden mit gesichert).
- **Abhängigkeiten:** keine vorgezogene Änderung. `docs/spielmodi.md` aus Issue #6 beschreibt die beiden Spielmodi. Parallel zu Schätzduell (#24) und „Mehrheit gewinnt“ (#29), die ebenfalls je einen eigenen Katalog anlegen und die Auswahlregel des Fragenkatalogs mitnutzen wollen.
