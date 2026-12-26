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

### Requirement: Handys überlassen dem Fernseher die Frage
Das System SHALL jedem Gerät im Raum sagen, ob eine Zuschaueransicht verbunden ist. Solange eine verbunden ist, SHALL ein Handy in Spielen mit Frage oder Bild nur Eingabe, Knöpfe und das zeigen, was nur dieser Spieler sehen darf. Der Spieler MUST Frage oder Bild auf sein Handy holen können. Große Bildschirme der Spieler zeigen immer alles.

#### Scenario: Fernseher kommt dazu
- **GIVEN** ein Handy zeigt eine Frage von „Mehrheit gewinnt“ und das Eingabefeld
- **WHEN** ein Gerät den Raum als Zuschaueransicht öffnet
- **THEN** zeigt das Handy das Eingabefeld ohne die Frage

#### Scenario: Letzter Fernseher geht weg
- **GIVEN** ein Handy zeigt wegen einer Zuschaueransicht die Frage nicht
- **WHEN** die letzte Zuschaueransicht des Raums die Verbindung verliert
- **THEN** zeigt das Handy die Frage wieder

#### Scenario: Frage aufs Handy holen
- **GIVEN** ein Handy zeigt wegen einer Zuschaueransicht die Frage nicht
- **WHEN** der Spieler „Auch hier zeigen“ antippt
- **THEN** zeigt sein Handy die Frage, die anderen Handys nicht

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
Das System SHALL die Zuschaueransicht für einen großen Bildschirm im Querformat auslegen, sodass Punktestand, Inhalt der Runde und verbleibende Zeit aus mehreren Metern Entfernung lesbar sind, ohne dass jemand scrollen muss. Ab 768 Pixeln Breite SHALL kein Text der Runde und ihres Fußes kleiner als 16 Pixel sein, und „Am Zug“ SHALL Spitznamen vollständig zeigen, in jedem Look.

#### Scenario: Fernseher im Wohnzimmer
- **GIVEN** die Zuschaueransicht läuft auf einem Bildschirm mit 1920 × 1080 Bildpunkten
- **WHEN** eine Runde läuft
- **THEN** passt das gesamte Spielgeschehen ohne Scrollen auf den Bildschirm

#### Scenario: Tablet quer auf dem Tisch
- **GIVEN** die Zuschaueransicht läuft auf einem Bildschirm mit 1024 × 768 Bildpunkten
- **WHEN** eine Runde Umfragebrett mit „Frage 1 von 3“ läuft
- **THEN** sind „Topf“, „Strikes“, „Punkte dieser Runde“ und „Frage 1 von 3“ mindestens 16 Pixel groß
- **AND** das gesamte Spielgeschehen passt ohne Scrollen auf den Bildschirm

#### Scenario: Laptop
- **GIVEN** die Zuschaueransicht läuft auf einem Bildschirm mit 1280 × 800 Bildpunkten
- **WHEN** eine Runde Umfragebrett oder Filmplakate läuft
- **THEN** ist kein Text der Runde und ihres Fußes kleiner als 16 Pixel
- **AND** das gesamte Spielgeschehen passt ohne Scrollen auf den Bildschirm

#### Scenario: Tablet hochkant
- **GIVEN** die Zuschaueransicht läuft auf einem Bildschirm mit 768 × 1024 Bildpunkten
- **WHEN** eine Runde Umfragebrett oder Filmplakate läuft
- **THEN** ist kein Text der Runde und ihres Fußes kleiner als 16 Pixel

#### Scenario: Am Zug ungekürzt
- **GIVEN** die Zuschaueransicht läuft auf einem Bildschirm mit 1024 × 768 Bildpunkten
- **WHEN** Anna am Zug ist
- **THEN** zeigt der Fuß „Am Zug: Anna“ vollständig
- **BUT** nicht „Am Zug: An…“

#### Scenario: Lange Spitznamen am Zug
- **GIVEN** die Zuschaueransicht läuft auf einem Bildschirm mit 1024 × 768 Bildpunkten
- **WHEN** zwei Spieler mit Spitznamen aus je 20 Zeichen gleichzeitig am Zug sind
- **THEN** zeigt der Fuß beide Spitznamen vollständig, wenn nötig auf mehreren Zeilen

#### Scenario: Jeder Look
- **GIVEN** ein Raum hat den Look Pixel, Primetime oder Comic-Pop
- **WHEN** die Zuschaueransicht auf 768 × 1024, 1024 × 768 oder 1280 × 800 Bildpunkten eine Runde zeigt
- **THEN** ist kein Text der Runde und ihres Fußes kleiner als 16 Pixel
- **AND** keine Beschriftung der Runde ist mit „…“ gekürzt

#### Scenario: Fernseher bleibt groß
- **GIVEN** die Zuschaueransicht läuft auf einem Bildschirm mit 1920 × 1080 Bildpunkten
- **WHEN** eine Runde Umfragebrett läuft
- **THEN** sind „Topf“, „Strikes“ und „Punkte dieser Runde“ mindestens so groß wie vor dieser Änderung

### Requirement: Einladung bleibt sichtbar
Das System SHALL in der Zuschaueransicht den Raum-Code dauerhaft anzeigen und in der Lobby zusätzlich groß hervorheben, wie man beitritt.

#### Scenario: Gäste treten vom Sofa aus bei
- **GIVEN** eine Zuschaueransicht ist mit einem Raum verbunden, der in der Lobby ist
- **WHEN** jemand auf den Bildschirm schaut
- **THEN** sind Raum-Code und Adresse zum Beitreten groß lesbar
- **AND** die bereits beigetretenen Spieler stehen als Figuren mit Spitznamen auf den Podesten ihrer Teams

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

### Requirement: Ton am Fernseher
Das System SHALL in der Zuschaueransicht zu den Show-Momenten Klänge abspielen: beim Buzzer, beim Start einer Runde, wenn ein Team Punkte bekommt, und eine Fanfare beim Sieg. Ein Klang SHALL nur spielen, wenn sein Ereignis gerade live passiert, und nie erneut nach einem Neuverbinden oder Neuladen. Nur die Zuschaueransicht SHALL Ton abspielen; die Ansichten der Spieler SHALL stumm bleiben.

#### Scenario: Buzzer am Fernseher hörbar
- **GIVEN** eine Zuschaueransicht mit freigeschaltetem, nicht stumm geschaltetem Ton
- **WHEN** ein Spieler buzzert
- **THEN** spielt die Zuschaueransicht den Buzzer-Klang einmal ab

#### Scenario: Rundenstart am Fernseher hörbar
- **GIVEN** eine Zuschaueransicht mit freigeschaltetem, nicht stumm geschaltetem Ton
- **WHEN** eine neue Runde beginnt
- **THEN** spielt die Zuschaueransicht den Klang für den Rundenstart einmal ab

#### Scenario: Punkte am Fernseher hörbar
- **GIVEN** eine Zuschaueransicht mit freigeschaltetem, nicht stumm geschaltetem Ton
- **WHEN** ein Team Punkte bekommt
- **THEN** spielt die Zuschaueransicht den Klang für Punkte einmal ab

#### Scenario: Fanfare beim Sieg
- **GIVEN** eine Zuschaueransicht mit freigeschaltetem, nicht stumm geschaltetem Ton
- **WHEN** nach der letzten Runde das Ergebnis erscheint
- **THEN** spielt die Zuschaueransicht die Fanfare einmal ab

#### Scenario: Kein Nachspielen nach Neuverbinden
- **GIVEN** in einer Runde hat ein Spieler gebuzzert, während die Zuschaueransicht getrennt war
- **WHEN** sich die Zuschaueransicht wieder verbindet und den aktuellen Stand zeigt
- **THEN** spielt sie keinen Klang für den verpassten Buzzer ab

#### Scenario: Keine Fanfare nach Neuladen beim Ergebnis
- **GIVEN** die Zuschaueransicht zeigt das Ergebnis, und die Fanfare ist schon gespielt
- **WHEN** die Seite neu geladen wird oder sich die Zuschaueransicht neu verbindet
- **THEN** zeigt sie wieder das Ergebnis
- **BUT** spielt die Fanfare nicht erneut ab

#### Scenario: Mehrere Bildschirme
- **GIVEN** in einem Raum sind zwei Zuschaueransichten mit freigeschaltetem, nicht stumm geschaltetem Ton geöffnet
- **WHEN** ein Spieler buzzert
- **THEN** spielt jede der beiden Zuschaueransichten den Buzzer-Klang ab

#### Scenario: Handys bleiben stumm
- **GIVEN** ein Raum mit Spielern und einer Zuschaueransicht
- **WHEN** ein Spieler buzzert und sein Team Punkte bekommt
- **THEN** spielt keine Ansicht eines Spielers einen Klang ab
- **BUT** die Zuschaueransicht spielt die Klänge ab

### Requirement: Ton freischalten
Das System SHALL den Ton in der Zuschaueransicht von Anfang an eingeschaltet führen. Solange der Browser Ton erst nach einer Berührung oder einem Klick erlaubt, SHALL die Zuschaueransicht nach jedem Öffnen oder Neuladen einmal sichtbar darum bitten. Das Spielgeschehen SHALL dabei ohne diese Berührung vollständig angezeigt und aktualisiert werden. Ereignisse vor dem Freischalten SHALL danach nicht nachträglich erklingen.

#### Scenario: Erstes Öffnen am Fernseher
- **GIVEN** ein Gerät hat die Zuschaueransicht noch nie stumm geschaltet
- **WHEN** jemand die Zuschaueransicht eines Raums öffnet
- **THEN** zeigt sie das aktuelle Spielgeschehen
- **AND** bittet sichtbar um eine Berührung oder einen Klick, um den Ton einzuschalten

#### Scenario: Freischalten per Klick
- **GIVEN** eine Zuschaueransicht bittet um das Freischalten des Tons
- **WHEN** jemand einmal auf die Ansicht klickt oder tippt
- **THEN** verschwindet die Bitte
- **AND** die folgenden Show-Momente sind zu hören

#### Scenario: Ohne Freischalten
- **GIVEN** eine Zuschaueransicht bittet um das Freischalten des Tons
- **AND** niemand berührt oder klickt die Ansicht
- **WHEN** ein Spieler buzzert und die Runde weiterläuft
- **THEN** zeigt die Zuschaueransicht den Buzzer und den neuen Stand
- **BUT** spielt keinen Klang ab

#### Scenario: Kein Nachspielen nach dem Freischalten
- **GIVEN** eine Zuschaueransicht bittet um das Freischalten des Tons
- **AND** ein Spieler hat inzwischen gebuzzert
- **WHEN** jemand danach auf die Ansicht klickt oder tippt
- **THEN** spielt sie keinen Klang für den früheren Buzzer ab

### Requirement: Ton stumm schalten
Die Zuschaueransicht SHALL einen Schalter zum Stumm- und Wiedereinschalten des Tons anbieten. Dieser Zustand SHALL auf dem Gerät auch über ein Neuladen erhalten bleiben. Freischalten und Stummschalten sind Einstellungen der Anzeige und keine Spielaktionen; sie SHALL das Spielgeschehen nicht verändern.

#### Scenario: Stumm geschaltet
- **GIVEN** in einer Zuschaueransicht ist der Ton stumm geschaltet
- **WHEN** ein Spieler buzzert
- **THEN** spielt sie keinen Klang ab
- **AND** zeigt den Buzzer wie sonst auch

#### Scenario: Stumm übersteht Neuladen
- **GIVEN** auf einem Gerät wurde die Zuschaueransicht stumm geschaltet
- **WHEN** die Seite auf diesem Gerät neu geladen wird
- **THEN** ist der Ton weiterhin stumm geschaltet
- **AND** die Zuschaueransicht bittet nicht um das Freischalten des Tons

#### Scenario: Schalter ist keine Spielaktion
- **GIVEN** ein laufender Abend mit einer Zuschaueransicht
- **WHEN** jemand in der Zuschaueransicht den Ton stumm oder wieder einschaltet
- **THEN** bleiben Punktestand, Runde und Zeit für alle Teilnehmer unverändert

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

### Requirement: Wer dran ist, steht im Scheinwerfer
Das System SHALL in der Zuschaueransicht die Figuren der Spieler, die gerade an der Reihe sind, mit einem Scheinwerfer hervorheben. Sind alle an der Reihe oder ist das Spiel angehalten, SHALL keine einzelne Figur im Scheinwerfer stehen.

#### Scenario: Ein Spieler ist dran
- **GIVEN** eine laufende Runde, in der nur Marc aus Team Rot an der Reihe ist
- **WHEN** jemand auf den Fernseher schaut
- **THEN** steht die Figur von Marc im Scheinwerfer
- **AND** keine andere Figur

#### Scenario: Zwei Spieler am Pult
- **GIVEN** eine Runde, in der je ein Spieler aus beiden Teams an der Reihe ist
- **WHEN** jemand auf den Fernseher schaut
- **THEN** stehen beide Figuren im Scheinwerfer

#### Scenario: Wechsel an der Reihe
- **GIVEN** Marc steht im Scheinwerfer
- **WHEN** Lea an die Reihe kommt und Marc nicht mehr
- **THEN** steht die Figur von Lea im Scheinwerfer
- **BUT** die von Marc nicht mehr

#### Scenario: Alle sind dran
- **GIVEN** eine Runde, in der alle Spieler an der Reihe sind
- **WHEN** jemand auf den Fernseher schaut
- **THEN** steht keine einzelne Figur im Scheinwerfer

#### Scenario: Spiel angehalten
- **GIVEN** in einer laufenden Runde ist Marc an der Reihe
- **WHEN** das Spiel angehalten wird
- **THEN** steht keine Figur im Scheinwerfer, bis es weitergeht
