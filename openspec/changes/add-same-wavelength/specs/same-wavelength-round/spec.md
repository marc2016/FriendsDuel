# Spec Delta

## Purpose

„Gleiche Welle“ ist ein Rundentyp, in dem einer ein Ziel auf einer Skala sieht, einen Hinweis gibt und sein Team den Zeiger dorthin stellt, wo es das Ziel vermutet.

Begriffe: Eine **Skala** geht von 0 bis 100 zwischen zwei **Enden**. Wer das **Ziel** sieht, ist der **Hinweisgeber**, der Rest seines Teams **rät**, das andere Team sind die **Gegner**. Als Beispiel dienen Team Rot mit Anna und Ben und Team Blau mit Carla und Dirk; Anna gibt den Hinweis.

## ADDED Requirements

### Requirement: Einstellungen
Das System SHALL je Playlist-Eintrag die Durchgänge je Team (Standard 3, 1 bis 6), die Zeit für den Hinweis und die Zeit zum Einstellen (je Standard 45 Sekunden, 15 bis 120) und ein Paket (Standard alle) führen und andere Werte ablehnen.

#### Scenario: Zu viele Durchgänge
- **WHEN** der Raum-Admin 7 Durchgänge je Team einstellen will
- **THEN** wird das mit einer Meldung abgelehnt

### Requirement: Reihum Hinweise geben
Das System SHALL die Teams abwechseln und im Team den zum Hinweisgeber machen, der es am seltensten war.

#### Scenario: Jeder kommt dran
- **GIVEN** Team Rot hat zwei Spieler und zwei Durchgänge
- **WHEN** die Runde endet
- **THEN** haben Anna und Ben je einen Hinweis gegeben

### Requirement: Das Ziel bleibt geheim
Das System SHALL das Ziel bis zur Auflösung nur an das Gerät des Hinweisgebers schicken und die Seitentipps nur an die Gegner.

#### Scenario: Vor der Auflösung
- **WHEN** Anna ihren Hinweis gegeben hat
- **THEN** bekommen Ben, Carla, Dirk und der Fernseher den Hinweis, aber nicht das Ziel

### Requirement: Erlaubte Hinweise
Das System SHALL einen Hinweis mit Ziffern, Zahlwörtern, „Prozent“ oder einem Wort der Enden mit einer Meldung ablehnen, auch als Teil eines längeren Worts. Ohne Hinweis in der Zeit SHALL der Durchgang keine Punkte bringen.

#### Scenario: Eine Zahl im Hinweis
- **WHEN** Anna „Nummer 7“ schreibt
- **THEN** liest Anna „Zahlen sind im Hinweis nicht erlaubt.“ und kann es noch einmal versuchen

### Requirement: Zeiger einstellen
Das System SHALL jedem, der rät, einen eigenen Zeiger geben, den alle live sehen, bis er ihn einloggt oder die Zeit endet. Gewertet SHALL die Mitte aller Zeiger werden.

#### Scenario: Die Mitte zählt
- **GIVEN** zwei Zeiger stehen bei 40 und 60
- **THEN** wird 50 gewertet

### Requirement: Punkte
Das System SHALL dem Team 4 Punkte geben, wenn die Mitte höchstens 4 vom Ziel entfernt ist, 3 bis 8, 2 bis 12 und sonst keine.

#### Scenario: Knapp daneben
- **GIVEN** das Ziel liegt bei 50
- **WHEN** die Mitte der Zeiger bei 57 liegt
- **THEN** bekommt Team Rot 3 Punkte

### Requirement: Seitentipp der Gegner
Das System SHALL die Gegner tippen lassen, ob das Ziel links oder rechts vom Zeiger liegt, und ihnen einen Punkt geben, wenn die Mehrheit richtig liegt. Bei einem Volltreffer oder Gleichstand SHALL es keinen Punkt geben. Fehlen Tipps, wenn alle Zeiger stehen, SHALL noch 10 Sekunden Zeit sein.

#### Scenario: Richtige Seite
- **GIVEN** das Ziel liegt bei 70 und der Zeiger bei 40
- **WHEN** Carla und Dirk „Rechts“ tippen
- **THEN** bekommt Team Blau einen Punkt

### Requirement: Kleine Teams spielen gemeinsam
Das System SHALL, wenn ein Team zu Beginn weniger als zwei Spieler hat, alle gemeinsam raten lassen und beiden Teams dieselben Punkte geben, ohne Seitentipp. Mit weniger als zwei Spielern insgesamt SHALL die Runde ohne Punkte enden.

#### Scenario: Eins gegen eins
- **GIVEN** nur Anna und Carla spielen
- **WHEN** Carla nach Annas Hinweis einen Volltreffer landet
- **THEN** bekommen beide Teams 4 Punkte

### Requirement: Bots
Das System SHALL Bots jede Rolle spielen lassen. Als Hinweisgeber SHALL ein Bot den Beispielhinweis der Skala nehmen, der dem Ziel am nächsten liegt; ein KI-Bot fragt das Sprachmodell und fällt ohne brauchbare Antwort darauf zurück.

#### Scenario: Allein mit Bots
- **GIVEN** Anna spielt mit drei Bots
- **WHEN** ein Bot das Ziel sieht
- **THEN** gibt er in der Zeit einen erlaubten Hinweis
