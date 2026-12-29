## ADDED Requirements

### Requirement: Konto und Geräte-Einstellungen auf jedem Weg ins Spiel

Der Dialog „Konto“ mit Anmeldung, Look und CRT-Filter SHALL auf der Beitrittsseite, in der Spielebibliothek, bei den Details eines Spiels sowie in jeder Phase eines Raums auf dem Gerät jedes Spielers erreichbar sein, auch in einem laufenden Spiel, im Vollbild und in der Pause. Auf einem Handy SHALL er im laufenden Spiel im Menü stehen, damit das Spiel seinen Platz behält. Vor dem Beitritt SHALL der Dialog sagen, dass der Abend für das Konto zählt, wenn man angemeldet beitritt.

#### Scenario: Anmelden vor dem Beitritt

- **GIVEN** Ben hat ein Konto und öffnet auf einem neuen Gerät den Link eines schnellen Spiels
- **WHEN** er sich auf der Beitrittsseite im Dialog „Konto“ anmeldet
- **THEN** bleibt er auf der Beitrittsseite
- **AND** Spitzname und Figur sind aus seinem Konto ausgefüllt

#### Scenario: Falsches Passwort vor dem Beitritt

- **GIVEN** Ben hat auf der Beitrittsseite den Dialog „Konto“ offen
- **WHEN** er sich mit einem falschen Passwort anmeldet
- **THEN** zeigt der Dialog die Ablehnung
- **BUT** nach dem Schließen steht sie nicht am Formular für den Beitritt

#### Scenario: CRT-Filter im laufenden Spiel ausschalten

- **GIVEN** Anna spielt auf dem Handy ein schnelles Spiel mit Bots
- **WHEN** sie im Menü „Konto“ öffnet und den CRT-Filter ausschaltet
- **THEN** verschwindet der Filter auf ihrem Gerät sofort
- **AND** nach dem Schließen läuft ihr Spiel weiter

#### Scenario: Großer Bildschirm im laufenden Spiel

- **GIVEN** Anna spielt an einem PC
- **WHEN** eine Runde läuft
- **THEN** steht der Knopf für den Dialog „Konto“ an der Studiowand bereit

#### Scenario: Pause

- **GIVEN** der Raum-Admin hat den Abend angehalten
- **WHEN** Ben auf seinem Gerät „Konto“ öffnet
- **THEN** kann er sich anmelden, den Look wählen und den CRT-Filter umschalten
