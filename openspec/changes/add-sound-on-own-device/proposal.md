# Proposal

Issue: #386

## Why

Wer online ohne Fernseher mitspielt, erlebt die Show fast stumm: Buzzer, Rundenstart, Punkte, Fanfare, Moderator und Talkshow-Musik gibt es nur in der Zuschaueransicht. Handys bleiben mit Absicht stumm, damit an einem Tisch nicht mehrere Geräte durcheinander klingen. Online sitzt aber jeder allein vor seinem Gerät.

## What Changes

- **Show-Klänge auf dem eigenen Gerät:** Jeder Spieler kann sie für sein Handy oder seinen PC einschalten. Er hört dann, was auch der Fernseher spielt, samt Stimme des Moderators, Talkshow-Musik und Publikum.
- **Zunächst aus:** Ohne diese Wahl bleibt alles wie bisher. Das Gerät merkt sich die Wahl.
- **Schalter:** Auf großen Bildschirmen steht er als Lautsprecher in der Leiste unten, auf dem Handy und im Vollbild im Menü.
- **Rücksicht auf das Mikrofon:** Während ein Spieler seine Antwort spricht, schweigt sein Gerät.

Nicht Teil dieser Änderung:

- Hintergrundmusik während der Spiele und ein Lautstärkeregler.
- Das Signal der Reaktionsrunde und das leise „Plopp“ der Sockenjagd: Beide gehören zum Bild des Fernsehers. Bei der Reaktionsrunde wäre der Ton je Gerät verschieden verzögert.
- Die Schalter der Titelmusik und des Musikquiz; sie gelten weiter für sich.

Spielmodi: Am Tisch lassen alle den Ton auf dem eigenen Gerät aus, der Fernseher klingt. Online schaltet ihn jeder für sich ein.

## Capabilities

### New Capabilities

- `own-device-sound`: Show-Klänge auf dem Gerät eines Spielers, ihr Schalter und wann sie schweigen.

### Modified Capabilities

- `spectator-display`: Die Ansichten der Spieler bleiben nur noch stumm, solange der Spieler die Show-Klänge nicht einschaltet.

Die noch nicht archivierten Änderungen `add-host-voice` und `add-colour-sequence` nennen die Geräte der Spieler ebenfalls stumm. Dafür gilt künftig `own-device-sound`; beim Archivieren ist der Satz dort anzupassen.

## Impact

- **Oberfläche:** Klänge der Zuschaueransicht, die Leiste unten und das Menü auf dem Handy.
- **Datenmenge:** Die Aufnahmen lädt ein Gerät erst, wenn der Spieler die Show-Klänge einschaltet.
- **Server und Protokoll:** keine Änderung.
