# Proposal

Issue: #201

## Why

Nach einer Proberunde fand Marc (21.12.2026), dass der Abend viel zu schnell abläuft: Nach jeder Frage und nach der Begrüßung geht es sofort weiter, ohne dass jemand bestätigt. Er möchte einstellen können, ob die Show von selbst weitergeht. Standard: Der Raum-Admin macht von Hand weiter.

## What Changes

- **Einstellung „Automatisch weiter“** im Raum-Menü unter „Raum“, jederzeit änderbar, nur für den Raum-Admin. Standard bei neuen Räumen: aus (der Admin macht weiter). Betreiber können den Standard ändern.
- **Halt nach jeder Frage:** Ist die Einstellung aus, bleibt die Show nach der Auflösung jeder Frage stehen, auch nach der letzten Frage einer Runde. Der Fernseher zeigt den Punktestand und „Gleich geht's weiter“, das Handy des Admins einen Knopf „Weiter“, die anderen Handys, dass der Admin gleich weitermacht.
- **Halt nach der Begrüßung:** Ist die Einstellung aus, geht der Abend nach der Begrüßung durch den Moderator erst weiter, wenn der Admin „Weiter“ drückt.
- **Automatisch weiter:** Ist die Einstellung an, läuft die Show wie bisher von selbst weiter.

Nicht Teil dieser Änderung:

- Lesezeit, Spannung und eigener Zwischenstand von 5 Sekunden aus #130 (`slow-down-show-pace`); sie folgen dort.
- Halt in Spielen ohne einzelne Fragen (Minispiele, Turmverteidigung, Reaktion).

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `match-flow`: Neue Anforderung „Der Raum-Admin macht nach jeder Frage weiter“.
- `room-settings`: Neue Anforderung „Einstellung Automatisch weiter“.

## Impact

- **Server:** neue Raum-Einstellung, neue Pausenart für den Halt, jede Spielart mit Fragen sagt, wann ihre Auflösung endet; Standard über `FRIENDSDUEL_SHOW_ADVANCE`.
- **Protokoll:** Raumzustand nennt die Einstellung und ob die Show auf den Admin wartet; neue Nachricht zum Setzen.
- **Oberfläche:** Schalter im Raum-Menü, „Weiter“ für den Admin, Hinweise auf Fernseher und Handys.
- **Tests:** Server-Tests für Halt, Weiter und Einstellung; Browser-Test für den Halt.
