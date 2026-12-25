## ADDED Requirements

### Requirement: Spielbereich im Vollbild

Während jedes Spiels SHALL jedes Gerät, auch die Zuschaueransicht, einen Knopf anbieten, der den Spielbereich auf den ganzen Schirm bringt, ohne Teams, Studio und Raum-Code. Bietet der Browser einen Vollbildmodus an, SHALL das Gerät ihn dabei benutzen; sonst SHALL der Spielbereich das Fenster füllen. Zeit, Eingaben und Steuerung des Spiels SHALL sichtbar bleiben. Die Wahl SHALL nur für das eigene Gerät und bis zum Ende des Abends gelten.

#### Scenario: Vollbild am eigenen Gerät

- **GIVEN** Anna am PC und Ben am Handy spielen eine Runde
- **WHEN** Anna „Vollbild“ drückt
- **THEN** füllt der Spielbereich Annas ganzen Schirm
- **AND** Anna kann weiter antworten
- **BUT** bei Ben ändert sich nichts

#### Scenario: Zurück zur normalen Ansicht

- **GIVEN** Annas Spielbereich ist im Vollbild
- **WHEN** Anna „Vollbild beenden“ oder Esc drückt
- **THEN** zeigt ihr Gerät wieder Studio, Teams und Punkte

#### Scenario: Nächstes Spiel

- **GIVEN** der Fernseher zeigt den Spielbereich im Vollbild
- **WHEN** nach der Ansage das nächste Spiel beginnt
- **THEN** ist dessen Spielbereich wieder im Vollbild

#### Scenario: Browser ohne Vollbildmodus

- **GIVEN** Bens iPhone bietet Webseiten keinen Vollbildmodus an
- **WHEN** Ben „Vollbild“ drückt
- **THEN** füllt der Spielbereich das Fenster des Browsers
