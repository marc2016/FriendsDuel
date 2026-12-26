# Proposal

Issue: #129

## Why

Der Abend soll sich wie eine Fernsehshow anfühlen. Wenn heute ein Team Punkte bekommt, ändert sich die Zahl und ein kurzer Klang spielt, aber niemand im Studio reagiert. Marc hat am 18.12.2026 gewünscht, dass zwischendurch ein Publikum zu sehen ist, das klatscht, wenn jemand einen Punkt macht.

## What Changes

- **Publikum im Studio:** Auf dem Hauptbildschirm sitzt vorne im Bild eine Reihe Publikum als Pixel-Silhouetten vor der Bühne.
- **Applaus bei Punkten:** Bekommt ein Team Punkte, reißt das Publikum die Hände hoch und klatscht, über der Bühne leuchtet ein „Applaus“-Schild, und am Fernseher ist Klatschen zu hören.
- **Klänge ohne Durcheinander:** Der Applaus ersetzt am Fernseher den heutigen Punkte-Klang; der Jubel beim Sieg beginnt nach der Fanfare.
- **Applaus je Frage:** Schon die Punkte einer Frage lösen Applaus aus, nicht erst die Punkte am Ende der Runde.
- **„Oooh“ bei Fehlern:** Bei einer falschen Antwort oder einer Frage, die niemand löst, greift sich das Publikum an den Kopf, und am Fernseher ist ein kurzes „Oooh“ zu hören.
- **Stärker bei großen Momenten:** Am Ende einer Runde und beim Sieg jubelt das Publikum länger.
- **Ruhig dazwischen:** Ohne Punkte sitzt das Publikum still, und die Punktestände bleiben vor dem Publikum lesbar.

Online und am Tisch (`docs/spielmodi.md`): Das Publikum zeigt die Zuschaueransicht auf dem Hauptbildschirm. Das Applaus-Schild sehen alle Spieler auch auf dem eigenen Handy oder Rechner, am Tisch wie online; die Ansichten der Spieler bleiben stumm wie heute.

Nicht Teil dieser Änderung:

- Andere Reaktionen als Applaus, Jubel und „Oooh“.
- Ein Publikum, das zu einem Team hält.
- Ton auf den Handys.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `spectator-display`: Neue Anforderungen „Publikum im Studio“, „Applaus bei Punkten“ und „Oooh bei Fehlern“.

## Impact

- **Oberfläche:** Publikumsreihe in der Zuschaueransicht, Applaus-Schild, Applaus- und Jubelklang zu den bestehenden Show-Momenten.
- **Server und Protokoll:** keine Änderung; die Punkte-Ereignisse gibt es schon.
- **Tests:** Oberflächentests für Applaus bei Punkten und Ruhe ohne Punkte, Prüfung, dass Applaus nach Neuladen nicht erneut spielt.
