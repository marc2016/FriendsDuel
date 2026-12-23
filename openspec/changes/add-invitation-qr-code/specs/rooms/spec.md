## ADDED Requirements

### Requirement: QR-Code zum Einladungslink
Das System SHALL allen Spielern in der Lobby neben Raum-Code und Einladungslink einen QR-Code zeigen, der genau den Einladungslink enthält. Der QR-Code SHALL in jedem Look und auf Handy und PC mit der Kamera lesbar sein.

#### Scenario: Freund scannt das Handy
- **GIVEN** Anna ist mit ihrem Handy in der Lobby eines Raums
- **WHEN** Ben den QR-Code auf Annas Handy scannt und die Adresse öffnet
- **THEN** sieht er die Beitrittsseite genau dieses Raums, ohne den Code eintippen zu müssen

#### Scenario: QR-Code in jedem Look
- **GIVEN** ein Raum in der Lobby mit dem Look Pixel oder Trickfilm
- **WHEN** jemand den QR-Code scannt
- **THEN** liest die Kamera den Einladungslink, der daneben steht
