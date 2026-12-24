# Spec Delta

## Purpose

Die Spielebibliothek zeigt Besuchern ohne Raum alle Spiele und bringt sie von dort direkt in ein Spiel, mit Freunden oder allein.

## ADDED Requirements

### Requirement: Übersicht der Spiele
Das System SHALL von der Startseite aus eine Spielebibliothek anbieten, die jedes gerade angebotene Spiel genau einmal zeigt, mit Cover, Name, Besetzung, Dauer und der Angabe, ob es mit Bots, allein oder nur mit Freunden geht. Nicht angebotene Spiele SHALL sie nicht zeigen.

#### Scenario: Bibliothek öffnen
- **GIVEN** ein Besucher ist auf der Startseite
- **WHEN** er „Spielebibliothek“ wählt
- **THEN** sieht er eine Karte für jedes angebotene Spiel
- **BUT** keine für Filmplakate, wenn kein TMDB-Schlüssel eingerichtet ist

### Requirement: Spieldetails
Das System SHALL zu jedem Spiel der Bibliothek eine Seite mit eigener Adresse zeigen, mit Beschreibung, Ablauf und Beispiel. Spitzname und Figur SHALL dort schon ausgefüllt und änderbar sein: aus dem Konto, sonst vom Gerät, sonst zufällig.

#### Scenario: Spiel ansehen
- **WHEN** ein Besucher in der Bibliothek auf „Schätzduell“ klickt
- **THEN** sieht er Beschreibung, Ablauf und Beispiel des Schätzduells
- **AND** einen ausgefüllten Spitznamen und eine Figur

#### Scenario: Unbekanntes Spiel
- **WHEN** ein Besucher die Adresse eines Spiels öffnet, das nicht angeboten wird
- **THEN** sieht er „Dieses Spiel gibt es gerade nicht.“ und den Weg zu allen Spielen

### Requirement: Schnelles Spiel eröffnen
Das System SHALL mit „Schnelles Spiel eröffnen“ einen Raum eröffnen, in dem der Besucher Raum-Admin ist und dessen Playlist genau dieses Spiel mit seinen Standardeinstellungen enthält.

#### Scenario: Freunde einladen
- **GIVEN** Anna sieht die Details des Schätzduells
- **WHEN** sie „Schnelles Spiel eröffnen“ wählt
- **THEN** ist sie in der Lobby eines neuen Raums mit dem Schätzduell in der Playlist
- **AND** wer ihren Einladungslink öffnet, kann diesem Raum beitreten

#### Scenario: Spiel inzwischen abgeschaltet
- **GIVEN** Anna sieht die Details eines Spiels, das der Hauptadmin danach abschaltet
- **WHEN** sie es eröffnen will
- **THEN** sieht sie „Dieses Spiel ist gerade nicht verfügbar.“
- **AND** es entsteht kein Raum

### Requirement: Allein mit Bots starten
Das System SHALL bei Spielen, die Bots können, „Mit Bots starten“ mit einer Anzahl von 1 bis 11 Bots anbieten und die erste Runde sofort beginnen, ohne Lobby, Intro und Ankündigung. Die Bots SHALL es so verteilen, dass die Teams höchstens um einen Spieler verschieden groß sind.

#### Scenario: Mit drei Bots
- **GIVEN** Anna sieht die Details des Schätzduells
- **WHEN** sie 3 Bots einstellt und „Mit Bots starten“ wählt
- **THEN** sieht sie die erste Frage
- **AND** in jedem Team sind zwei Spieler

#### Scenario: Zu viele Bots
- **WHEN** ein Gerät ein Spiel mit 12 Bots starten will
- **THEN** wird es abgelehnt, und es entsteht kein Raum

#### Scenario: Nächstes Spiel ausprobieren
- **GIVEN** Anna hat ein Spiel aus der Bibliothek gestartet
- **WHEN** sie den Raum verlässt
- **THEN** ist sie wieder bei den Details dieses Spiels

### Requirement: Spiele, die Bots nicht können
Das System SHALL ein Spiel, bei dem Bots aussetzen, zum Ausprobieren allein anbieten, wenn ein einzelner Spieler darin etwas tun kann, und dabei sagen, dass Bots es noch nicht können. Braucht das Spiel andere Menschen, SHALL es das sagen und keinen Start allein anbieten.

#### Scenario: Allein ausprobieren
- **GIVEN** Bots können das Tipp-Rennen nicht
- **WHEN** Anna in dessen Details „Allein ausprobieren“ wählt
- **THEN** beginnt das Tipp-Rennen, und sie läuft allein

#### Scenario: Nur mit Freunden
- **GIVEN** Tabu braucht Mitspieler, die raten
- **WHEN** Anna die Details von Tabu ansieht
- **THEN** steht dort, dass das Spiel Mitspieler braucht
- **AND** nur „Schnelles Spiel eröffnen“ ist möglich
