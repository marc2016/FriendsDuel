## ADDED Requirements

### Requirement: Räume und Spieler je Tag
Das System SHALL dem angemeldeten Hauptadmin in einem Bereich „Statistik“ für die letzten 7, 30 oder 90 Tage einschließlich heute zeigen, wie viele Räume an jedem Tag eröffnet wurden und wie viele Spieler in ihnen saßen, dazu die Summen. Bots MUST NOT als Spieler zählen. Ein Raum zählt am Tag seiner Eröffnung nach deutscher Zeit. Die Zahlen SHALL bleiben, wenn der Raum gelöscht ist.

#### Scenario: Raum mit Bot
- **GIVEN** heute hat Anna einen Raum eröffnet, Ben ist beigetreten, und ein Bot sitzt darin
- **WHEN** der Hauptadmin die Statistik öffnet
- **THEN** stehen für heute 1 Raum und 2 Spieler da

#### Scenario: Raum ist schon geschlossen
- **GIVEN** ein heute eröffneter Raum wurde geschlossen
- **WHEN** der Hauptadmin die Statistik öffnet
- **THEN** zählt der Raum weiter mit

#### Scenario: Spieler geht und kommt wieder
- **GIVEN** in einem Raum saßen höchstens 2 Spieler gleichzeitig, und einer hat ihn verlassen und ist wieder beigetreten
- **WHEN** der Hauptadmin die Statistik öffnet
- **THEN** zählt der Raum mit 2 Spielern

#### Scenario: Noch nichts gezählt
- **GIVEN** seit Beginn der Zählung wurde kein Raum eröffnet
- **WHEN** der Hauptadmin die Statistik öffnet
- **THEN** liest er, dass noch nichts gezählt wurde

### Requirement: Gespielte Spiele
Das System SHALL dem angemeldeten Hauptadmin für denselben Zeitraum je Spiel zeigen, wie oft es zu Ende gespielt, vom Raum-Admin übersprungen und abgebrochen wurde, das häufigste zuerst. Abgebrochen ist ein Spiel, wenn sein Raum währenddessen geschlossen oder als verlassen gelöscht wird. Ein laufendes Spiel MUST NOT mitzählen. Angebotene Spiele, die in dem Zeitraum niemand gespielt hat, SHALL er gesondert sehen.

#### Scenario: Drei verschiedene Enden
- **GIVEN** ein Spiel wurde einmal zu Ende gespielt, einmal übersprungen, und einmal wurde der Raum währenddessen geschlossen
- **WHEN** der Hauptadmin die Statistik öffnet
- **THEN** steht bei diesem Spiel je eine 1 bei zu Ende gespielt, übersprungen und abgebrochen

#### Scenario: Nicht gespieltes Spiel
- **GIVEN** „Schätzduell“ wird angeboten, und niemand hat es in dem Zeitraum gespielt
- **WHEN** der Hauptadmin die Statistik öffnet
- **THEN** steht „Schätzduell“ bei den nicht gespielten Spielen

### Requirement: Statistik ohne Personenbezug und nur für den Hauptadmin
Das System MUST für die Statistik weder Spitznamen noch Konten oder Raum-Codes speichern. Wer nicht als Hauptadmin oder Super-Admin angemeldet ist, MUST sie nicht abrufen können. Kann etwas nicht gezählt werden, SHALL das Spiel ungestört weitergehen.

#### Scenario: Abruf ohne Anmeldung
- **GIVEN** jemand ist nicht als Hauptadmin angemeldet
- **WHEN** er die Statistik abrufen will
- **THEN** wird das abgelehnt
- **AND** er erhält keine Zahlen

#### Scenario: Zählen schlägt fehl
- **GIVEN** die Zählung lässt sich gerade nicht speichern
- **WHEN** jemand einen Raum eröffnet
- **THEN** ist der Raum offen und spielbar
