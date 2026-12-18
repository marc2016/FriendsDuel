## MODIFIED Requirements

### Requirement: Podeste links und rechts, Spiel in der Mitte
Das System SHALL in der Zuschaueransicht während Runde, Rundenpause und Ergebnis die Podeste beider Teams mit Figuren, Teamname und Punktestand links und rechts zeigen und den Inhalt der Runde, der Rundenpause oder des Ergebnisses dazwischen. Jeder Rundentyp SHALL seinen Inhalt in dieser Mitte zeigen, ohne die Podeste zu verdecken. Auf 1920 × 1080 SHALL alles ohne Scrollen passen, auch mit 12 Spielern. Kennzeichen unter einer Figur SHALL nie gekürzt erscheinen.

#### Scenario: Runde am Fernseher
- **GIVEN** eine Zuschaueransicht auf einem Bildschirm mit 1920 × 1080 Bildpunkten
- **WHEN** eine Runde läuft
- **THEN** steht links das Podest von Team Rot, rechts das von Team Blau, jeweils mit Figuren und Punktestand
- **AND** der Inhalt der Runde steht in der Mitte
- **AND** nichts muss gescrollt werden

#### Scenario: Jeder Rundentyp in der Mitte
- **GIVEN** eine Playlist mit Runden verschiedener Rundentypen
- **WHEN** am Fernseher nacheinander diese Runden laufen
- **THEN** erscheint der Inhalt jeder Runde in der Mitte zwischen den Podesten
- **BUT** verdeckt keine Figur und keinen Punktestand

#### Scenario: Volle Teams am Fernseher
- **GIVEN** ein Raum mit 12 Spielern, davon 8 in Team Rot
- **WHEN** die Zuschaueransicht auf 1920 × 1080 eine Runde zeigt
- **THEN** stehen alle 8 Figuren mit Spitznamen auf dem Podest von Team Rot
- **AND** nichts muss gescrollt werden

#### Scenario: Ergebnis am Fernseher
- **GIVEN** nach der letzten Runde hat Team Blau gewonnen
- **WHEN** die Zuschaueransicht das Ergebnis zeigt
- **THEN** stehen beide Podeste links und rechts
- **AND** das Podest von Team Blau ist als Sieger hervorgehoben
- **AND** in der Mitte stehen nur der Sieger und der Endstand des Abends, nichts aus der letzten Runde

#### Scenario: Raum-Admin am Tablet
- **GIVEN** eine Zuschaueransicht auf einem Bildschirm mit 1024 × 768 Bildpunkten, und Team Rot besteht aus Anna, die Raum-Admin ist, und Ben
- **WHEN** eine Runde läuft
- **THEN** steht unter Annas Figur „Raum-Admin“ ganz oder eine Krone mit dem zugänglichen Namen „Raum-Admin“
- **BUT** nicht „Raum-Adm…“
