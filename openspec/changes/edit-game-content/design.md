# Design

## Context

Jedes Spiel hat eigene Tabellen und lädt seine Einträge zu Beginn einer Runde. Einträge, die gegen die Regeln des Spiels verstoßen, lässt es dabei aus. Einen Schalter je Eintrag haben alle Kataloge schon.

## Goals / Non-Goals

**Goals:** ein Weg für alle 16 Spiele mit Katalog; kein gespeicherter Eintrag, den das Spiel dann nicht spielt; eine feste Adresse je Eintrag.

**Non-Goals:** Löschen, eigene Pakete, Bilder hochladen, frühere Fassungen wiederherstellen.

## Decisions

1. **Die Tabellen der Spiele bleiben die einzige Quelle.** Korrekturen ändern die Zeile selbst. So bleiben Spiele, Sicherung und Migrationen unverändert.
2. **Adresse aus Rundentyp und Kennung.** Beide ändern sich nie. Selbst angelegte Einträge heißen `eigen-` und zehn zufällige Zeichen und stoßen so nie mit gelieferten zusammen.
3. **Der Server beschreibt das Formular**, die Oberfläche zeichnet es. Ein neues Spiel braucht keine eigene Seite.
4. **Es prüfen die Regeln des Spiels**, dieselben wie beim Laden. Verstöße kommen als Sätze zurück, und das Eingetippte bleibt stehen.
5. **Zwei Super-Admins überschreiben sich nicht.** Der Eintrag trägt eine Prüfsumme seines Stands; passt sie beim Speichern nicht mehr, wird abgelehnt.
6. **Große Einträge gehen in Teilen.** Bei „Stadt, Land, Fluss“ schickt die Oberfläche nur die geänderten Buchstaben, die übrigen bleiben.
7. **Nichts wird gelöscht.** Ausschalten genügt, und alte Abende behalten ihre Bezüge.

## Risks / Trade-offs

- [Eine spätere Migration überschreibt eine Korrektur] → In `docs/betrieb.md` beschrieben; eigene Einträge betrifft es nicht.
- [Ein Super-Admin, der mitspielt, kennt die Antworten] → Hingenommen; der Abschnitt verrät nicht, was in einem Raum gerade gespielt wird.
- [Ein neues Spiel wird im Editor vergessen] → `docs/entwicklung.md` nennt, was es braucht.

## Migration Plan

Keine Migration. Nach einem Zurückrollen bleiben geänderte und neue Einträge spielbar.

## Open Questions

Keine.
