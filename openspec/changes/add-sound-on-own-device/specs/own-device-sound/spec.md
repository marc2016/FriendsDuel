# Spec Delta

## Purpose

Spieler hören die Klänge der Show auf Wunsch auf dem eigenen Gerät, damit auch Online-Runden ohne Fernseher klingen.

## ADDED Requirements

### Requirement: Show-Klänge auf dem eigenen Gerät
Das System SHALL jedem Spieler anbieten, die Show-Klänge auf seinem Gerät einzuschalten. Eingeschaltet SHALL das Gerät spielen, was die Zuschaueransicht zu Show-Momenten spielt: Buzzer, Rundenstart, Applaus, „Oooh“, Kamerafahrt, Fanfare und die Klänge der Rundentypen, dazu die Stimme des Moderators und die Talkshow-Musik. Ein Klang SHALL nur live spielen, nie nachträglich nach Einschalten, Neuverbinden oder Neuladen.

#### Scenario: Buzzer auf dem eigenen Gerät
- **GIVEN** Anna spielt mit und hat die Show-Klänge auf ihrem Gerät eingeschaltet
- **WHEN** ein Spieler buzzert
- **THEN** spielt Annas Gerät den Buzzer-Klang einmal ab

#### Scenario: Moderator und Musik
- **GIVEN** Anna hat die Show-Klänge auf ihrem Gerät eingeschaltet
- **WHEN** nach einer Runde die Ansage des nächsten Spiels erscheint
- **THEN** sagt der Moderator es auf Annas Gerät hörbar an
- **AND** die Talkshow-Musik läuft leise, bis die nächste Runde beginnt

#### Scenario: Nur auf diesem Gerät
- **GIVEN** Anna und Ben spielen im selben Raum, und nur Anna hat die Show-Klänge eingeschaltet
- **WHEN** ein Spieler buzzert
- **THEN** spielt Annas Gerät den Buzzer-Klang ab
- **BUT** Bens Gerät bleibt stumm

#### Scenario: Kein Nachspielen nach dem Einschalten
- **GIVEN** ein Spieler hat gebuzzert, während die Show-Klänge auf Annas Gerät aus waren
- **WHEN** Anna sie einschaltet
- **THEN** spielt ihr Gerät keinen Klang für den früheren Buzzer ab

### Requirement: Schalter für die Show-Klänge
Die Show-Klänge SHALL auf dem Gerät eines Spielers zunächst ausgeschaltet sein. Der Spieler SHALL sie vom Betreten des Raums bis zum Ergebnis ein- und ausschalten können, auf großen Bildschirmen in der Leiste unten, auf dem Handy und im Vollbild im Menü. Das Gerät SHALL sich die Wahl über ein Neuladen hinaus merken. Kann ein Browser keinen Ton abspielen, SHALL der Schalter fehlen.

#### Scenario: Zunächst aus
- **GIVEN** ein Gerät, auf dem die Show-Klänge noch nie eingeschaltet wurden
- **WHEN** Anna damit spielt und jemand buzzert
- **THEN** bleibt ihr Gerät stumm
- **AND** sie findet einen Schalter, der die Show-Klänge einschaltet

#### Scenario: Wahl übersteht Neuladen
- **GIVEN** Anna hat die Show-Klänge eingeschaltet
- **WHEN** sie die Seite neu lädt und danach einmal tippt oder klickt
- **THEN** sind die folgenden Show-Momente wieder zu hören

#### Scenario: Ausschalten
- **GIVEN** auf Annas Gerät laufen Talkshow-Musik und Stimme des Moderators
- **WHEN** sie die Show-Klänge ausschaltet
- **THEN** verstummt beides sofort

#### Scenario: Getrennt vom Fernseher
- **GIVEN** auf einem Gerät ist der Ton der Zuschaueransicht stumm geschaltet
- **WHEN** jemand auf diesem Gerät mitspielt und die Show-Klänge einschaltet
- **THEN** sind sie zu hören
- **AND** die Zuschaueransicht bleibt auf diesem Gerät stumm

### Requirement: Schweigen im Hintergrund und am Mikrofon
Das Gerät eines Spielers SHALL keine Show-Klänge spielen, solange die Seite im Hintergrund liegt oder der Spieler seine Antwort spricht.

#### Scenario: Seite im Hintergrund
- **GIVEN** auf Annas Handy läuft die Talkshow-Musik
- **WHEN** sie zu einer anderen App wechselt
- **THEN** verstummt die Musik
- **AND** sie ist wieder zu hören, wenn Anna zurückkehrt und die Pause noch läuft

#### Scenario: Gesprochene Antwort
- **GIVEN** Anna hat die Show-Klänge eingeschaltet und spricht gerade ihre Antwort ins Mikrofon
- **WHEN** ein Show-Moment mit Klang eintritt
- **THEN** bleibt ihr Gerät stumm

### Requirement: Fairness der Reaktionsrunde
Das System SHALL das Signal der Reaktionsrunde auf den Geräten der Spieler nie mit einem Ton begleiten.

#### Scenario: Signal ohne Ton
- **GIVEN** Anna hat die Show-Klänge eingeschaltet, und eine Reaktionsrunde läuft
- **WHEN** das Signal erscheint
- **THEN** zeigt ihr Gerät es ohne Ton
