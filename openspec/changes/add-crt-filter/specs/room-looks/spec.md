## ADDED Requirements

### Requirement: CRT-Filter im Look Pixel

Im Look Pixel SHALL das System das ganze Bild wie auf einem Röhrenfernseher zeigen: mit Bildzeilen, feinen Farbstreifen, leichtem Leuchten in der Mitte und dunkleren, abgerundeten Rändern, auch über Spielen und Dialogen. Der Filter SHALL stillstehen und keine Eingabe abfangen. Jeder Text SHALL auch unter dem Filter mindestens 4,5 zu 1 Kontrast zu seinem Hintergrund haben.

#### Scenario: Filter ist von Anfang an da

- **GIVEN** ein Gerät hat den CRT-Filter nie umgeschaltet
- **WHEN** es eine Seite im Look Pixel zeigt
- **THEN** liegt der CRT-Filter über dem ganzen Bild
- **AND** alle Knöpfe und Felder lassen sich wie ohne Filter bedienen

#### Scenario: Kein Filter in Trickfilm

- **GIVEN** der CRT-Filter ist auf einem Gerät ohne eigenen Look an
- **WHEN** der Raum-Admin den Look Trickfilm wählt
- **THEN** zeigt das Gerät keinen Filter und bietet keinen Schalter dafür an

### Requirement: CRT-Filter je Gerät abstellen

Jedes Gerät SHALL den CRT-Filter für sich aus- und einschalten können: auf der Startseite, im Dialog „Konto“, der Raum-Admin auch bei der Wahl des Looks, und die Zuschaueransicht mit einem eigenen Knopf. Das Gerät SHALL sich die Wahl merken.

#### Scenario: Nur das eigene Gerät

- **GIVEN** Anna, Ben und ein Fernseher sind in einem Raum im Look Pixel
- **WHEN** Ben den CRT-Filter im Dialog „Konto“ ausschaltet
- **THEN** verschwindet der Filter sofort auf Bens Gerät
- **BUT** bei Anna und auf dem Fernseher bleibt er

#### Scenario: Wahl nach dem Neuladen

- **GIVEN** ein Gerät hat den CRT-Filter ausgeschaltet
- **WHEN** die Seite neu geladen wird
- **THEN** bleibt der Filter aus

#### Scenario: Gerät ohne Speicher

- **GIVEN** der Browser erlaubt der Seite keinen Speicher
- **WHEN** der CRT-Filter ausgeschaltet wird
- **THEN** bleibt er bis zum Neuladen aus
