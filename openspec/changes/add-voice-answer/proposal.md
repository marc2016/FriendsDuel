# Proposal

Issue: #8

## Why

Nach dem Buzzern tippt der Spieler seine Antwort heute auf dem Handy. Das bremst den schnellsten Moment des Spiels und passt nicht zu einer Spielshow, in der man die Antwort ruft. Wer spricht, ist schneller fertig, und am Tisch hören alle mit.

## What Changes

- **Antwort sprechen:** Im Antwortfeld steht ein Mikrofon. Wer es antippt, sagt die Antwort. Die Aufnahme endet nach einer kurzen Stille oder mit „Fertig“, und das Verstandene zählt sofort wie eine getippte Antwort.
- **Gleich nach dem Buzzer:** Wer schon einmal gesprochen hat, bei dem hört das Handy direkt nach dem Buzzern zu. Wer lieber tippt, bricht ab, und das Mikrofon bleibt danach zu.
- **Tippen bleibt immer möglich:** auch wenn das Mikrofon nicht freigegeben ist oder nichts zu verstehen war.
- **Erkennung über den Server:** mit einem KI-Schlüssel, den der Raum oder die Seite schon hat, oder mit einem eigenen Server des Betreibers. Ohne beides bleibt alles wie bisher.
- **Offen gesagt, wohin die Aufnahme geht:** Vor der ersten Aufnahme steht am Antwortfeld, wer sie bekommt. FriendsDuel speichert sie nicht.
- **Online und am Tisch:** gleich in beiden Spielarten, weil jeder in sein eigenes Gerät spricht. Der Hauptbildschirm nimmt nichts auf und zeigt die Antwort wie eine getippte.

Nicht Teil dieser Änderung:

- Eine Rückfrage, ob richtig verstanden wurde.
- Großzügigere Regeln dafür, was als richtig zählt.
- Spiele mit eigenem Eingabefeld, etwa Tabu, Wer bin ich? oder Undercover.
- Die Erkennung auf dem Gerät selbst und ein mitgelieferter Erkennungsserver.
- Längere Antwortzeit für gesprochene Antworten.

## Capabilities

### New Capabilities

- `spoken-answers`: Antworten sprechen statt tippen, vom Mikrofon am Antwortfeld bis zur gewerteten Antwort, und wer die Aufnahmen bekommt.

### Modified Capabilities

Keine.

## Impact

- Spieler von Umfragebrett, Filmplakate, Musikquiz und Bildzoom.
- Raum-Admins und Betreiber mit KI-Schlüssel: Jede gesprochene Antwort kostet eine Anfrage bei ihrem Anbieter.
- Betreiber: Das Mikrofon gibt es nur über HTTPS.
