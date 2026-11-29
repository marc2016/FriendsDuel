# Spec Delta

## Purpose

Die Zuschaueransicht zeigt einen Raum groß auf einem gemeinsamen Bildschirm wie einem Fernseher, damit eine Runde vor Ort gemeinsam auf das Spiel schauen kann, während jeder sein Handy als Buzzer und Eingabe nutzt.

## ADDED Requirements

### Requirement: Raum als Zuschaueransicht öffnen
Das System SHALL erlauben, einen bestehenden Raum über seinen Link oder Code als Zuschaueransicht zu öffnen, ohne Spitznamen und ohne Teamwahl. Eine Zuschaueransicht belegt keinen Spielerplatz.

#### Scenario: Fernseher zuschalten
- **WHEN** jemand auf der Beitrittsseite eines Raums „Zuschauen“ wählt
- **THEN** zeigt das Gerät den Raum als Zuschaueransicht, und die Zahl der Spieler im Raum ändert sich nicht

#### Scenario: Voller Raum
- **WHEN** ein Raum bereits die Obergrenze an Spielern erreicht hat und jemand ihn als Zuschaueransicht öffnet
- **THEN** wird die Zuschaueransicht trotzdem angezeigt

#### Scenario: Mehrere Bildschirme
- **WHEN** zwei Geräte denselben Raum als Zuschaueransicht öffnen
- **THEN** zeigen beide denselben Stand

### Requirement: Zuschaueransicht hat keine Spielaktionen
Das System MUST von einer Zuschaueransicht keine Spielaktion und keinen Admin-Eingriff annehmen. Eine Zuschaueransicht zählt nicht bei der Bereitschaft zwischen den Runden.

#### Scenario: Keine Bedienelemente
- **WHEN** eine Zuschaueransicht eine laufende Runde zeigt
- **THEN** bietet sie weder Buzzer noch Eingabefeld noch Admin-Funktionen an

#### Scenario: Bereitschaft
- **WHEN** in der Pause zwischen zwei Runden alle verbundenen Spieler bereit sind und eine Zuschaueransicht verbunden ist
- **THEN** beginnt die nächste Runde, ohne auf die Zuschaueransicht zu warten

### Requirement: Zuschaueransicht zeigt das öffentliche Spielgeschehen
Das System SHALL in der Zuschaueransicht alles zeigen, was für beide Teams gleichermaßen sichtbar ist: Punktestand, Runde und Multiplikator, Inhalt der Runde, wer an der Reihe ist und die verbleibende Zeit. Inhalte, die nur ein Team oder einzelne Spieler sehen dürfen, SHALL sie nicht zeigen.

#### Scenario: Gleicher Stand wie auf den Handys
- **WHEN** sich im Spiel etwas ändert, das alle sehen dürfen
- **THEN** zeigt die Zuschaueransicht die Änderung zur selben Zeit wie die Handys der Spieler

#### Scenario: Geheime Beratung eines Teams
- **WHEN** ein Rundentyp Inhalte nur den Spielern eines Teams zeigt
- **THEN** erscheinen diese Inhalte nicht in der Zuschaueransicht

### Requirement: Für die Ferne lesbar
Das System SHALL die Zuschaueransicht für einen großen Bildschirm im Querformat auslegen, sodass Punktestand, Inhalt der Runde und verbleibende Zeit aus mehreren Metern Entfernung lesbar sind, ohne dass jemand scrollen muss.

#### Scenario: Fernseher im Wohnzimmer
- **WHEN** die Zuschaueransicht auf einem Bildschirm mit 1920 × 1080 Bildpunkten läuft
- **THEN** passt das gesamte Spielgeschehen ohne Scrollen auf den Bildschirm

### Requirement: Einladung bleibt sichtbar
Das System SHALL in der Zuschaueransicht den Raum-Code dauerhaft anzeigen und in der Lobby zusätzlich groß hervorheben, wie man beitritt.

#### Scenario: Gäste treten vom Sofa aus bei
- **WHEN** die Zuschaueransicht die Lobby zeigt
- **THEN** sind Raum-Code und Adresse zum Beitreten groß lesbar, und die bereits beigetretenen Spieler erscheinen nach Teams geordnet

#### Scenario: Nachzügler während des Spiels
- **WHEN** die Zuschaueransicht eine laufende Runde zeigt
- **THEN** ist der Raum-Code weiterhin sichtbar

### Requirement: Zuschaueransicht erholt sich von Abbrüchen
Das System SHALL eine Zuschaueransicht nach einem Verbindungsabbruch von selbst wieder verbinden und den aktuellen Stand zeigen, ohne dass jemand den Bildschirm bedienen muss.

#### Scenario: Kurzer Netzausfall
- **WHEN** die Zuschaueransicht die Verbindung verliert und das Netz wieder verfügbar ist
- **THEN** zeigt sie ohne Eingriff wieder den aktuellen Stand des Raums
