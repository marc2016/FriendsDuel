# Spec Delta

## Purpose

Bots sind Mitspieler, die der Server spielt. Diese Spec legt fest, wie der Raum-Admin sie dazuholt, wie sie aussehen, in welchen Spielen und wie stark sie spielen und dass sie in keiner Statistik zählen. Beispiel: Anna ist Raum-Admin in Team Rot und spielt allein gegen Bots.

## ADDED Requirements

### Requirement: Bots dazuholen und entfernen
Das System SHALL dem Raum-Admin in der Lobby erlauben, einen Bot mit einer Stärke (Leicht, Mittel, Schwer) und einem Team (Rot, Blau oder automatisch) dazuzuholen. Automatisch SHALL der Bot ins Team mit weniger Spielern kommen, bei Gleichstand nach Rot. Ein Bot SHALL einen Spielerplatz belegen; eine weitere Grenze für Bots SHALL es nicht geben. Bots SHALL sich wie jeder Spieler entfernen und verschieben lassen, aber nicht Raum-Admin werden.

#### Scenario: Bot ins kleinere Team
- **GIVEN** Anna ist allein in Team Rot
- **WHEN** sie einen schweren Bot ohne Team dazuholt
- **THEN** steht in Team Blau der Bot „Byte“ mit der Stärke Schwer, verbunden und als Roboter

#### Scenario: Nur der Raum-Admin
- **GIVEN** Ben ist Spieler, aber nicht Raum-Admin
- **WHEN** er einen Bot dazuholen will
- **THEN** wird das mit „Das darf nur der Raum-Admin.“ abgelehnt

#### Scenario: Voller Raum
- **GIVEN** alle Spielerplätze sind belegt
- **WHEN** der Raum-Admin einen Bot dazuholen will
- **THEN** wird das mit „Der Raum ist voll.“ abgelehnt

### Requirement: Bots spielen nach Regeln
Das System SHALL Bots in Umfragebrett, Filmplakate, Schätzduell und Mehrheit gewinnt mitspielen lassen: Ein Bot handelt nach einer kleinen, zufälligen Verzögerung mit denselben Aktionen und Prüfungen wie ein Spieler. Je höher die Stärke, desto öfter SHALL er richtig liegen, desto näher schätzen und desto schneller buzzern. Im angehaltenen Spiel SHALL kein Bot handeln.

#### Scenario: Schätzduell gegen einen Bot
- **GIVEN** Anna spielt gegen einen Bot ein Schätzduell mit einer Frage
- **WHEN** Anna schätzt und die Zeit läuft
- **THEN** schätzt auch der Bot vor Ablauf der Zeit, und die Auflösung zeigt beide Schätzungen

#### Scenario: Umfragebrett bis zum Ende
- **GIVEN** Anna spielt gegen einen Bot ein Umfragebrett und tut nichts
- **WHEN** die Zeit läuft
- **THEN** buzzert der Bot, und der Abend erreicht ohne Hänger das Ergebnis

### Requirement: Bots setzen in anderen Spielen aus
Das System SHALL Bots aus Runden von Spielen ohne Bot-Unterstützung heraushalten. Die Lobby SHALL zeigen, in welchen Spielen Bots mitspielen, und Einträge der Playlist ohne Bot-Unterstützung mit „Bots setzen aus“ markieren.

#### Scenario: Testrunde mit einem Bot
- **GIVEN** Anna in Team Rot und ein Bot in Team Blau, die Playlist hat eine Testrunde
- **WHEN** der Abend startet und Anna buzzert
- **THEN** endet die Runde mit den Punkten für Rot, ohne auf den Bot zu warten

### Requirement: Bots zählen in keiner Statistik
Das System SHALL Bots Punkte für ihr Team geben, sie aber in keinem gezählten Abend, keinem Profil und keiner Bestenliste führen. Bots SHALL nicht zählen, ob alle bereit sind, und nicht, ob ein Raum verlassen ist.

#### Scenario: Gezählter Abend
- **GIVEN** Anna hat einen Abend gegen einen Bot bis zum Ergebnis gespielt
- **WHEN** der Abend gezählt wird
- **THEN** stehen in ihm nur Anna, nicht der Bot
