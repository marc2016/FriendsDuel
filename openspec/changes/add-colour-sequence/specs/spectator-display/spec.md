# Spec Delta

## ADDED Requirements

### Requirement: Klänge der Rundentypen am Fernseher
Die Zuschaueransicht SHALL zu den Show-Momenten einer Runde die Klänge abspielen, die der Rundentyp dafür angibt, etwa die Töne der vier Felder der Farbfolge. Dabei SHALL dasselbe Freischalten und Stummschalten gelten wie für die übrigen Klänge am Fernseher, ein Klang SHALL nur live spielen und nie nach Neuverbinden oder Neuladen, und die Ansichten der Spieler SHALL stumm bleiben.

#### Scenario: Klang eines Rundentyps
- **GIVEN** eine Zuschaueransicht mit freigeschaltetem, nicht stumm geschaltetem Ton, und eine Runde Farbfolge spielt gerade ihre Folge vor
- **WHEN** ein Feld aufleuchtet
- **THEN** spielt die Zuschaueransicht einmal den Ton, den die Farbfolge für dieses Feld angibt
- **BUT** die Ansichten der Spieler bleiben stumm

#### Scenario: Stumm geschaltet
- **GIVEN** eine Zuschaueransicht mit stumm geschaltetem Ton
- **WHEN** in einer Runde Farbfolge ein Feld aufleuchtet
- **THEN** spielt die Zuschaueransicht keinen Ton ab

#### Scenario: Kein Nachspielen nach Neuladen
- **GIVEN** während eine Zuschaueransicht getrennt war, leuchteten in der Farbfolge drei Felder auf
- **WHEN** sich die Zuschaueransicht wieder verbindet
- **THEN** spielt sie keinen Ton für die verpassten Felder ab

#### Scenario: Rundentyp ohne eigene Klänge
- **GIVEN** eine Zuschaueransicht mit freigeschaltetem Ton und eine Runde, deren Rundentyp keine Klänge angibt
- **WHEN** ein Show-Moment dieser Runde eintrifft
- **THEN** spielt die Zuschaueransicht nur die Klänge der Plattform, wie bisher
