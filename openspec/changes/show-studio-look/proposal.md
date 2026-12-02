# Proposal

## Why

FriendsDuel trägt seit `add-room-platform` einen Spielshow-Look: tiefblaue Bühne, Gold, die Anzeigeschrift Anton, Glühbirnen um den Punktestand und federnde Pops. Im Spiel wirkt das aber noch brav. Alles sind flache blaue Karten auf blauem Grund, Spiel und Ergebnis haben große leere Flächen, die Lobby sieht aus wie ein Formular, und die großen Momente eines Abends gehen fast ohne Show vorbei: Rundenstart, Buzzer, Punkte und Sieg. Auch das Logo, ein roter und ein blauer Kreis mit Blitz, ist austauschbar und bleibt nicht im Kopf. Für einen Spieleabend, bei dem alle auf den Fernseher schauen, soll sich FriendsDuel wie eine Samstagabend-Show im Fernsehstudio anfühlen.

## What Changes

- **TV-Studio-Look:** Der bestehende Show-Look wird zum Fernsehstudio ausgebaut. Dazu gehören Licht von Scheinwerfern, ein Bühnenboden, Tiefe statt flacher Karten, glänzende Knöpfe, der Punktestand als Leuchttafel und Glühbirnenrahmen um die Show-Flächen. Das gilt für alle Seiten der Spieler und für die Zuschaueransicht, auch für die Lobby.
- **Neues Logo als Wappen:** Ein Schild ist senkrecht in Rot und Blau geteilt, in der Mitte sitzt eine VS-Medaille, darunter ein goldenes Banner mit „FRIENDSDUEL“. Drei goldene Sterne stehen im Vordergrund über dem oberen Schildrand, der mittlere ist der größte. Für kleine Größen wie das Browser-Symbol gibt es eine vereinfachte Form ohne Banner. Das Wappen ersetzt das bisherige Logo überall.
- **Show-Momente:**
  - **Rundenstart:** eine Einblendung „Runde N“ mit einem Countdown 3-2-1. Er ist reine Darstellung: Die Zeitlimits laufen unverändert, und während ein Zeitlimit läuft, verdeckt er weder den Inhalt der Runde noch die Eingaben.
  - **Buzzer:** eine Schockwelle und ein kurzes Aufleuchten in der Teamfarbe.
  - **Punkte:** zählen hoch, statt umzuspringen.
  - **Sieg:** Konfetti und ein Scheinwerfer auf das Siegerteam.
  - Am Fernseher fallen die Momente am größten aus.
- **Ton am Fernseher:** Die Zuschaueransicht spielt zu den Show-Momenten Klänge ab: Buzzer, Rundenstart, Punkte und eine Fanfare beim Sieg. Der Ton ist dort von Anfang an eingeschaltet. Weil Browser Ton erst nach einer Berührung oder einem Klick erlauben, bittet die Ansicht einmal darum. Ein Schalter macht sie stumm. Die Handys der Spieler bleiben stumm. Die Klänge sind selbst erstellt oder frei lizenziert.
- **Grenzen bleiben:** Bewegung gibt es nur, wenn das Gerät Animationen nicht abgeschaltet hat. Der Textkontrast bleibt bei mindestens 4,5 zu 1, und bei 360 × 640 scrollt nichts waagerecht. Show-Momente und Klänge spielen nur, wenn das Ereignis gerade live passiert, und nie erneut nach einem Neuverbinden oder Neuladen.

Nicht Teil dieser Änderung:

- Ton auf den Handys der Spieler.
- Neue Spielregeln, Rundentypen oder Änderungen am Ablauf eines Abends. Auch der Countdown verlängert keine Runde.
- Wählbare Designs, ein Hell-Modus oder ein Look pro Raum.
- Die Seite des Hauptadmins. Sie bekommt nur das neue Logo und bleibt sonst sachlich.
- Grafiken, Namen oder Klänge aus „Bis der Sack platzt“ oder aus einer Fernsehsendung.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `spectator-display`: Die Zuschaueransicht spielt zu den Show-Momenten Ton ab. Er ist standardmäßig an, wird einmal per Berührung freigeschaltet und lässt sich stumm schalten. Die Ansichten der Spieler bleiben stumm.

## Impact

- **Oberfläche:** Erscheinungsbild aller Seiten der Spieler und der Zuschaueransicht, neues Logo samt Browser-Symbol, neue Show-Momente, im Browser erzeugte Klänge, Tests für Aussehen und Bewegung.
- **Server:** Für Buzzer und Punkte gibt es schon Effekt-Nachrichten. Für Rundenstart und Sieg gibt es noch keine. Der Server bekommt sie möglicherweise dazu, damit diese Momente nur live spielen. Das entscheidet das Design. An Spielregeln und Ablauf ändert sich nichts.
- **Dokumentation:** Das README erwähnt den Ton am Fernseher und wie man ihn freischaltet und stumm schaltet.
- **Nicht betroffen:** Spielablauf, Räume, Teams, Fragenkatalog, Betrieb und Compose.
