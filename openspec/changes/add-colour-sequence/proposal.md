# Proposal

Issue: #108

## Why

Die bisherigen Rundentypen sind Quizrunden mit Wissen und Raten, dazu kommt mit der Turmverteidigung ein langes Taktikspiel. Es fehlt ein kurzes Minispiel für zwischendurch, das ohne Wissen und ohne Lesen auskommt und bei dem alle gleichzeitig mitspielen: Gedächtnis und Konzentration. Issue #108 schlägt dafür die Farbfolge vor: Vier große farbige Felder leuchten mit Ton in einer Folge auf, die jedes Mal um eine Farbe länger wird; alle tippen sie auf dem Handy nach, wer sich vertippt, ist raus, und das Team des letzten Spielers gewinnt. Nach #80 gehört das Spiel zur Stufe **Mittel**, es dauert ein bis zwei Minuten und erscheint nur im Pixel-Look.

Nach `docs/spielmodi.md` muss das Spiel online und am Tisch spielbar sein. Am Tisch zeigt der Fernseher die vier Felder groß und wer noch dabei ist, das Handy die vier Felder als Knöpfe; online leuchtet die Folge zusätzlich auf den Knöpfen des eigenen Geräts. Weil das Spiel mit Farben arbeitet, muss es auch für farbenblinde Spieler gehen.

## What Changes

- **Neuer Rundentyp „Farbfolge“** (Stufe Mittel), ein Minispiel in der Playlist.
- **Wachsende Folge:** Der Server lost zu Beginn der Runde eine Folge aus vier Farben aus und spielt sie Stück für Stück vor, zuerst die Startlänge (Standard 3 Farben), danach jedes Mal eine Farbe mehr, bis zur Höchstlänge (Standard 12). Alle Spieler bekommen dieselbe Folge.
- **Vorspielen, dann nachtippen:** Erst leuchtet die Folge Farbe für Farbe auf, dann tippen alle Spieler, die noch dabei sind, sie gleichzeitig nach. Die Zeit zum Nachtippen wächst mit der Länge. Schnelligkeit bringt nichts; es zählt nur, ob man die Folge richtig und in der Zeit schafft.
- **Raus bei einem Fehler:** Ein falscher Knopf oder abgelaufene Zeit bedeutet, dass der Spieler raus ist. Er schaut ab dann zu.
- **Wertung:** Das Spiel endet nach einer Folge, wenn nur noch Spieler eines Teams dabei sind, oder wenn die Höchstlänge geschafft ist. Das Team des letzten Spielers bekommt die eingestellten Punkte (Standard 20). Scheiden in derselben Folge die letzten Spieler beider Teams aus, gewinnt das Team, dessen Spieler in dieser Folge am weitesten kam; kamen beide gleich weit oder schaffen beide Teams die Höchstlänge, teilen sie die Punkte.
- **Server entscheidet:** Die Folge kennt nur der Server. Er prüft jeden Tipp sofort, nimmt Tipps nur in menschlichem Tempo an und schickt keinem Gerät die Folge, die gerade nachgetippt wird, und keinem Spieler die Tipps der anderen.
- **Für Farbenblinde:** Jedes der vier Felder hat neben seiner Farbe ein eigenes eckiges Pixel-Zeichen und eine feste Stelle, auf Fernseher und Handy gleich; ein leuchtendes Feld ist auch an Helligkeit und Rahmen zu erkennen, nicht nur an der Farbe.
- **Am Tisch:** Der Fernseher zeigt die vier Felder groß, die Länge der Folge, beim Vorspielen „Farbe 5 von 7“, und die Liste, wer noch dabei ist, wie weit er in der aktuellen Folge ist und bei welcher Länge jemand raus war. Jede Farbe hat am Fernseher ihren eigenen Ton.
- **Online:** Die Folge leuchtet auf den Knöpfen des eigenen Geräts mit; das Gerät zeigt außerdem den eigenen Fortschritt und wer noch dabei ist. Eine Einstellung je Eintrag erlaubt, die Folge nur auf dem Fernseher zu zeigen, damit am Tisch alle auf den Fernseher schauen.
- **Klänge einer Runde am Fernseher:** Die Zuschaueransicht spielt neben ihren bisherigen Show-Klängen auch Klänge, die ein Rundentyp für seine Show-Momente angibt; die Farbfolge nutzt das für ihre vier Töne.
- **Einstellungen je Playlist-Eintrag:** Startlänge, Höchstlänge, Punkte für den Sieg und ob die Folge auch auf den Handys leuchtet.

Nicht Teil dieser Änderung:

- Töne auf den Handys. Die Ansichten der Spieler bleiben stumm wie bisher; online tragen Farbe, Zeichen und Leuchten die Folge allein. Ton auf den Handys kommt, wenn die Plattform ihn allgemein erlaubt (wie für das Musikquiz #66 geplant).
- Eine eigene Folge je Spieler oder je Team, Spiel jeder gegen jeden ohne Teams.
- Punkte für Schnelligkeit oder für einzelne Spieler, abgestufte Punkte nach Platz.
- Mehr als vier Felder, Schwierigkeitsgrade mit anderem Tempo, rückwärts nachtippen.
- Ein Inhaltspaket. Das Spiel braucht keine Inhalte.
- Erkennen, ob ein Fernseher offen ist. Die Einstellung legt fest, ob die Handys mitleuchten.

## Capabilities

### New Capabilities

- `colour-sequence-round`: Der Rundentyp „Farbfolge“. Er umfasst Auswahl und Einstellungen, die Folge mit Startlänge und Höchstlänge, Vorspielen und Nachtippen mit Zeitlimit, Prüfen der Tipps, Ausscheiden, Ende und Wertung, Kennzeichen für Farbenblinde, die Sichten auf Fernseher und Handy in beiden Spielmodi, was verborgen bleibt, sowie das Verhalten bei Anhalten, Entfernen, spätem Beitritt und Neustart.

### Modified Capabilities

- `spectator-display`: neue Anforderung „Klänge der Rundentypen am Fernseher“: Die Zuschaueransicht spielt zusätzlich die Klänge, die ein Rundentyp für seine Show-Momente angibt, mit demselben Freischalten und Stummschalten; die Ansichten der Spieler bleiben stumm. „Ton am Fernseher“ bleibt unverändert.

## Impact

- **Server:** ein neuer Rundentyp nach dem Vertrag aus `docs/rundentypen.md` mit Einstellungen, Zustand, Sichten und Effekten. Er schaltet beim Vorspielen von selbst weiter, wie die Turmverteidigung im Takt.
- **Oberfläche:** Bausteine des Rundentyps für Handy, Fernseher und Einstellungen im Pixel-Look nach den Entwürfen in #108.
- **Vertrag der Oberfläche:** eine kleine Erweiterung, mit der ein Rundentyp zu seinen Show-Momenten Klänge am Fernseher angeben kann; beschrieben in `docs/rundentypen.md`.
- **Inhalte:** keine.
- **Dokumentation:** `docs/spielmodi.md` bekommt eine Zeile für die Farbfolge.
- **Abhängigkeiten:** Stufe (#80) und Cover mit Kurzbeschreibung (#10): Sind sie vor der Umsetzung da, bekommt die Farbfolge die Stufe Mittel und ein Cover; sonst werden sie mit #80 und #10 nachgetragen. Die Echtzeit-Weiterschaltung folgt dem Vorbild der Turmverteidigung (#4, PR #122).
