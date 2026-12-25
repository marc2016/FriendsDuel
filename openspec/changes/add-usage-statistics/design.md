# Design

## Context

Räume verschwinden aus der Datenbank, wenn sie geschlossen werden oder 24 Stunden leer sind. Festgehalten werden bisher nur beendete Abende, ohne ihre Spiele. Eine Statistik lässt sich daraus nicht nachträglich berechnen.

## Goals / Non-Goals

**Goals:** Verlässliche Zahlen, die Räume überleben, ohne Personenbezug und ohne Einfluss auf laufende Spiele.

**Non-Goals:** Auswertung je Spieler, Dauer der Spiele, Export.

## Decisions

1. **Gezählt wird beim Geschehen.** Die Raumverwaltung meldet Eröffnen, Ändern und Löschen eines Raums an Zuhörer. Die beendeten Abende hören dort schon zu, die Statistik kommt dazu.
2. **Eine Zeile je Raum und eine je gestartetem Spiel**, keine fertigen Tagessummen. So lassen sich Zeiträume frei wählen, und ein doppelt gemeldetes Ereignis zählt nicht doppelt.
3. **Kein Personenbezug.** Ein Raum bekommt eine Kennung, die aus Code und Eröffnung berechnet wird; der Code selbst wird nicht gespeichert. Ein Spiel hängt an der Kennung seines Abends.
4. **Spieler eines Raums sind die meisten Plätze ohne Bots, die gleichzeitig besetzt waren.** Wer geht und wiederkommt, zählt so nicht doppelt.
5. **Ein Spiel endet gespielt, übersprungen oder abgebrochen.** Abgebrochen ist es, wenn der Raum während des Spiels gelöscht wird. Laufende Spiele erscheinen noch nicht.
6. **Tage gelten nach deutscher Zeit**, unabhängig von der Zeitzone des Servers. Ein Raum zählt am Tag seiner Eröffnung, ein Spiel am Tag seines Starts.
7. **Das Spiel geht vor.** Lässt sich etwas nicht festhalten, steht es im Log, und der Raum läuft weiter.

## Risks / Trade-offs

- [Ein verlassenes Spiel zählt erst nach 24 Stunden als abgebrochen] → Es zählt dann am Tag seines Starts; der Hinweis im Bereich nennt die 24 Stunden.
- [Die Tabellen wachsen] → Eine kleine Zeile je Raum und Spiel, auch über Jahre unerheblich.
- [Parallele Änderungen legen eigene Migrationen an] → Nummer erst beim Zusammenführen festlegen.

## Migration Plan

Nur neue Tabellen. Räume, die beim Update schon offen sind, zählen nicht, ihre danach gestarteten Spiele schon.

## Open Questions

Keine.
