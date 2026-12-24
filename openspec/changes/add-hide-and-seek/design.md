# Design

## Entscheidungen

1. **Rundentyp statt eigener Verbindung.** Der Prototyp hatte eine eigene Verbindung `/ws/world`. Leichte Schritte (`RoundStep.light`) lösen dasselbe Problem im bestehenden Vertrag: Sie schicken nur Effekte und speichern höchstens alle 2 Sekunden. So gelten Räume, Pausen, Neustart und Wiederverbinden wie bei jedem Spiel. Die eigene Verbindung und die Seite `/welt-prototyp` entfallen.
2. **Takt.** Der Server zählt über `wakeUpAt` 20 Takte je Sekunde ab Beginn der Phase, ohne Abstände aufzusummieren. Fristen wie „3 Sekunden Licht aus“ sind Takte und überstehen so Pausen von selbst.
3. **Bewegung.** Das Gerät schickt jeden Schritt als `SUGGEST` mit `walk <Hälfte> <Nummer> <x> <y>` und läuft sofort los. Der Server rechnet nach (`Walker`, dieselben Wege prüfen beide Seiten) und nennt mit jedem Ort den letzten gezählten Schritt. Die Hälfte steht dabei, weil ein Schritt noch unterwegs sein kann, wenn getauscht wird. Zu schnelle Schritte werden gezählt, bewegen aber nicht (`StepAllowance`).
4. **Geheimhaltung an einer Stelle.** Nur `Sight` entscheidet, wer was erfährt. Verstecke gehen als `ForTeam` an das eigene Team, alles andere als `ForEveryone`. Ein Kostüm wird im Licht als derselbe Datensatz verschickt wie ein echter Gegenstand, mit ganzen Pixeln und nach Orten sortiert.
5. **Bewegliche Gegenstände halten niemanden auf.** Sonst müsste das Gerät der Sucher sie auch im Dunkeln kennen, und ein Kostüm, durch das man laufen kann, wäre sofort verraten.
6. **Das Licht rechnen beide Seiten.** `Torch` schließt den weichen Rand ein, den `darkness.ts` zeichnet, damit nichts zu spät erscheint.
7. **Bewegungen an React vorbei.** 20 Nachrichten je Sekunde würden sonst jedes Mal die ganze Seite neu rechnen. `Watch` hält den Stand, Phaser zeichnet ihn.
8. **Mehrere Fenster** sind Kameras derselben Szene, nicht mehrere Spiele.

## Risiken

- **Zeiten, Tempo und Größe der Welt** sind geschätzt und brauchen ein Testspiel. Sie stehen in `HideAndSeekRules`.
- **Bildrate auf echten Handys** ist nicht gemessen; die Testumgebung hat keine Grafikkarte.
- **Wer das Netz mitliest,** erfährt eine Figur, die im Licht hinter einem Haus steht, bevor sie zu sehen ist.
