# spectator-display Specification

## Purpose

Die Zuschaueransicht zeigt einen Raum groß auf einem gemeinsamen Bildschirm wie einem Fernseher, damit eine Runde vor Ort gemeinsam auf das Spiel schauen kann, während jeder sein Handy als Buzzer und Eingabe nutzt.

## Requirements

### Requirement: Raum als Zuschaueransicht öffnen
Das System SHALL erlauben, einen bestehenden Raum über seinen Link oder Code als Zuschaueransicht zu öffnen, ohne Spitznamen und ohne Teamwahl. Eine Zuschaueransicht belegt keinen Spielerplatz.

#### Scenario: Fernseher zuschalten
- **GIVEN** ein Raum mit vier Spielern
- **WHEN** jemand auf der Beitrittsseite dieses Raums „Zuschauen“ wählt
- **THEN** zeigt das Gerät den Raum als Zuschaueransicht
- **AND** der Raum hat weiterhin vier Spieler

#### Scenario: Voller Raum
- **GIVEN** ein Raum mit 12 Spielern
- **WHEN** jemand ihn als Zuschaueransicht öffnet
- **THEN** wird die Zuschaueransicht angezeigt

#### Scenario: Mehrere Bildschirme
- **GIVEN** ein Gerät zeigt einen Raum als Zuschaueransicht
- **WHEN** ein zweites Gerät denselben Raum als Zuschaueransicht öffnet
- **THEN** zeigen beide denselben Stand

### Requirement: Zuschaueransicht hat keine Spielaktionen
Das System MUST von einer Zuschaueransicht keine Spielaktion und keinen Admin-Eingriff annehmen. Eine Zuschaueransicht zählt nicht bei der Bereitschaft in der Rundenpause.

#### Scenario: Keine Bedienelemente
- **GIVEN** eine Zuschaueransicht ist mit einem Raum verbunden
- **WHEN** in diesem Raum eine Runde läuft
- **THEN** bietet die Zuschaueransicht weder Buzzer noch Eingabefeld noch Admin-Funktionen an

#### Scenario: Untergeschobene Aktion
- **GIVEN** eine Zuschaueransicht ist mit einem Raum verbunden
- **WHEN** von dieser Verbindung dennoch eine Spielaktion oder ein Admin-Eingriff gesendet wird
- **THEN** wird sie abgelehnt
- **AND** das Spiel bleibt unverändert

#### Scenario: Bereitschaft
- **GIVEN** ein Abend ist in der Rundenpause und eine Zuschaueransicht ist verbunden
- **WHEN** der letzte verbundene Spieler seine Bereitschaft erklärt
- **THEN** beginnt die nächste Runde, ohne auf die Zuschaueransicht zu warten

### Requirement: Zuschaueransicht zeigt das öffentliche Spielgeschehen
Das System SHALL in der Zuschaueransicht alles zeigen, was für beide Teams gleichermaßen sichtbar ist: Punktestand, Runde und Multiplikator, Inhalt der Runde, wer an der Reihe ist und die verbleibende Zeit. Inhalte, die nur ein Team oder einzelne Spieler sehen dürfen, SHALL sie nicht zeigen. Solche teaminternen Inhalte sind etwas anderes als verdeckte Inhalte, die bis zum Aufdecken niemand sieht.

#### Scenario: Gleicher Stand wie auf den Handys
- **GIVEN** eine Zuschaueransicht und mehrere Handys sind mit einem laufenden Abend verbunden
- **WHEN** sich im Spiel etwas ändert, das alle sehen dürfen
- **THEN** zeigt die Zuschaueransicht die Änderung zur selben Zeit wie die Handys der Spieler

#### Scenario: Geheime Beratung eines Teams
- **GIVEN** eine Zuschaueransicht ist mit einem laufenden Abend verbunden
- **WHEN** ein Rundentyp Inhalte nur den Spielern eines Teams zeigt
- **THEN** erscheinen diese Inhalte nicht in der Zuschaueransicht

### Requirement: Für die Ferne lesbar
Das System SHALL die Zuschaueransicht für einen großen Bildschirm im Querformat auslegen, sodass Punktestand, Inhalt der Runde und verbleibende Zeit aus mehreren Metern Entfernung lesbar sind, ohne dass jemand scrollen muss.

#### Scenario: Fernseher im Wohnzimmer
- **GIVEN** die Zuschaueransicht läuft auf einem Bildschirm mit 1920 × 1080 Bildpunkten
- **WHEN** eine Runde läuft
- **THEN** passt das gesamte Spielgeschehen ohne Scrollen auf den Bildschirm

### Requirement: Einladung bleibt sichtbar
Das System SHALL in der Zuschaueransicht den Raum-Code dauerhaft anzeigen und in der Lobby zusätzlich groß hervorheben, wie man beitritt.

#### Scenario: Gäste treten vom Sofa aus bei
- **GIVEN** eine Zuschaueransicht ist mit einem Raum verbunden, der in der Lobby ist
- **WHEN** jemand auf den Bildschirm schaut
- **THEN** sind Raum-Code und Adresse zum Beitreten groß lesbar
- **AND** die bereits beigetretenen Spieler erscheinen nach Teams geordnet

#### Scenario: Nachzügler während des Spiels
- **GIVEN** eine Zuschaueransicht ist mit einem Raum verbunden
- **WHEN** eine Runde läuft
- **THEN** ist der Raum-Code weiterhin sichtbar

### Requirement: Zuschaueransicht erholt sich von Abbrüchen
Das System SHALL eine Zuschaueransicht nach einem Verbindungsabbruch von selbst wieder verbinden und den aktuellen Stand zeigen, ohne dass jemand den Bildschirm bedienen muss.

#### Scenario: Kurzer Netzausfall
- **GIVEN** eine Zuschaueransicht hat die Verbindung zu ihrem Raum verloren
- **WHEN** das Netz wieder verfügbar ist
- **THEN** zeigt sie ohne Eingriff wieder den aktuellen Stand des Raums
