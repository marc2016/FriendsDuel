# Spec Delta

## Purpose

Der Abschnitt Playlist des Einstellungsmenüs wird zum Editor für den ganzen Abend: Spielebibliothek, Playlist, Einstellungen jedes Eintrags und Einstellungen des Abends in einer großen Ansicht, am großen Bildschirm mit Ziehen und Ablegen, auf dem Handy mit Tippen und Knöpfen.

Begriffe in dieser Spec: Der **Editor** ist die große Ansicht, die der Abschnitt Playlist öffnet. Die **Spielebibliothek** ist der Teil des Editors mit allen Spielen als Karten, **der Abend** der Teil mit der Playlist. Ein **Spiel** ist ein Rundentyp, wie ihn die Bibliothek zeigt. **Reihenfolge** („Feste Reihenfolge“ oder „Glücksrad“) und **Vorschau** („Zeigen“ oder „Überraschung“) sind die **Einstellungen des Abends**; was sie im Ablauf bewirken, regelt `match-flow`. Als Beispiel dient eine Playlist aus „Umfragebrett“, „Filmplakate“ und „Testrunde“.

## ADDED Requirements

### Requirement: Editor für den ganzen Abend
Das System SHALL dem Raum-Admin aus dem Abschnitt Playlist einen Editor öffnen, der den Bildschirm füllt. Er SHALL oben die Einstellungen des Abends zeigen, darunter Spielebibliothek und Abend, nebeneinander oder auf schmalen Bildschirmen umschaltbar. Jede Änderung SHALL sofort gelten und für alle sichtbar sein, so weit die Vorschau sie zeigt, ohne eigenen Schritt zum Speichern. Anderen Spielern und Zuschaueransichten SHALL der Editor nicht zugänglich sein.

#### Scenario: Editor öffnen
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin im Abschnitt Playlist den Editor öffnet
- **THEN** sieht er die Einstellungen des Abends, die Spielebibliothek und den Abend mit allen Einträgen der Playlist in einer Ansicht über den ganzen Bildschirm

#### Scenario: Editor auf dem Handy
- **GIVEN** der Raum-Admin nutzt ein Handy im Hochformat
- **WHEN** er den Editor öffnet
- **THEN** sieht er die Einstellungen des Abends und kann zwischen Spielebibliothek und Abend umschalten, ohne waagerecht zu scrollen

#### Scenario: Änderung gilt sofort
- **GIVEN** der Raum-Admin hat den Editor geöffnet, und die Vorschau steht auf „Zeigen“
- **WHEN** er „Filmplakate“ zur Playlist hinzufügt
- **THEN** sehen alle Teilnehmer den neuen Eintrag in der Lobby, ohne dass der Raum-Admin etwas speichert

#### Scenario: Editor schließen
- **GIVEN** der Raum-Admin hat den Editor geöffnet
- **WHEN** er ihn schließt
- **THEN** ist er wieder im Einstellungsmenü
- **AND** alle Änderungen bleiben erhalten

#### Scenario: Rolle geht bei offenem Editor über
- **GIVEN** der Raum-Admin hat den Editor geöffnet
- **WHEN** die Rolle Raum-Admin an einen anderen Spieler übergeht
- **THEN** schließt sich der Editor beim früheren Raum-Admin
- **AND** der neue Raum-Admin kann ihn öffnen

### Requirement: Spielebibliothek
Das System SHALL in der Spielebibliothek jedes Spiel als Karte mit Name zeigen, dazu Cover und Kurzbeschreibung, sofern der Rundentyp sie mitbringt (#10), sonst einen Platzhalter. Angebotene Spiele SHALL der Raum-Admin aufnehmen können; nicht angebotene SHALL die Bibliothek als nicht verfügbar mit dem Grund ihres Rundentyps zeigen und nicht aufnehmen lassen. Schaltet der Hauptadmin ein Spiel ein oder aus, SHALL sich die Bibliothek sofort anpassen, auch bei offenem Editor.

#### Scenario: Karten der Bibliothek
- **GIVEN** „Umfragebrett“ bringt Cover und Kurzbeschreibung mit
- **WHEN** der Raum-Admin die Spielebibliothek ansieht
- **THEN** sieht er „Umfragebrett“ als Karte mit Cover, Name und Kurzbeschreibung

#### Scenario: Spiel ohne Cover
- **GIVEN** ein angebotenes Spiel bringt kein Cover und keine Kurzbeschreibung mit
- **WHEN** der Raum-Admin die Spielebibliothek ansieht
- **THEN** sieht er dieses Spiel als Karte mit Name und Platzhalter
- **AND** er kann es aufnehmen

#### Scenario: Nicht angebotenes Spiel
- **GIVEN** kein TMDB-Schlüssel ist eingerichtet
- **WHEN** der Raum-Admin die Spielebibliothek ansieht
- **THEN** sieht er „Filmplakate“ als nicht verfügbar mit dem Grund „Braucht einen TMDB-Schlüssel im Admin-Bereich.“
- **BUT** er kann „Filmplakate“ weder ziehen noch per Tipp aufnehmen

#### Scenario: Spiel wird bei offenem Editor eingeschaltet
- **GIVEN** der Raum-Admin hat den Editor geöffnet, und die Testrunde ist ausgeschaltet
- **WHEN** der Hauptadmin die Testrunde einschaltet
- **THEN** kann der Raum-Admin die Testrunde aufnehmen, ohne die Seite neu zu laden

#### Scenario: Spiel wird bei offenem Editor ausgeschaltet
- **GIVEN** der Raum-Admin hat den Editor geöffnet, und die Playlist enthält eine Testrunde
- **WHEN** der Hauptadmin die Testrunde ausschaltet
- **THEN** zeigt die Bibliothek die Testrunde als nicht verfügbar
- **BUT** die Testrunde bleibt im Abend stehen und lässt sich weiter einstellen, verschieben und entfernen

### Requirement: Ziehen und Ablegen
Das System SHALL am großen Bildschirm mit Maus oder Trackpad erlauben, ein angebotenes Spiel aus der Bibliothek an eine beliebige Stelle des Abends zu ziehen und dort als neuen Eintrag mit Standardeinstellungen und Multiplikator 1 einzufügen, und Einträge innerhalb des Abends an eine andere Stelle zu ziehen. Während des Ziehens SHALL der Editor zeigen, wo der Eintrag landen würde. Dasselbe Spiel SHALL beliebig oft im Abend stehen können.

#### Scenario: Spiel an eine Stelle ziehen
- **GIVEN** der Abend enthält „Umfragebrett“ und „Testrunde“
- **WHEN** der Raum-Admin „Filmplakate“ aus der Bibliothek zwischen die beiden zieht und loslässt
- **THEN** lautet der Abend „Umfragebrett“, „Filmplakate“, „Testrunde“
- **AND** „Filmplakate“ hat die Standardeinstellungen und den Multiplikator 1

#### Scenario: Dasselbe Spiel zweimal
- **GIVEN** der Abend enthält „Umfragebrett“
- **WHEN** der Raum-Admin „Umfragebrett“ noch einmal ans Ende zieht
- **THEN** enthält der Abend zwei getrennt einstellbare Einträge „Umfragebrett“

#### Scenario: Eintrag umsortieren
- **GIVEN** der Abend lautet „Umfragebrett“, „Filmplakate“, „Testrunde“, und „Testrunde“ hat Multiplikator 3
- **WHEN** der Raum-Admin „Testrunde“ an die erste Stelle zieht
- **THEN** lautet der Abend „Testrunde“, „Umfragebrett“, „Filmplakate“
- **AND** „Testrunde“ hat weiter Multiplikator 3 und ihre Einstellungen

#### Scenario: Loslassen außerhalb des Abends
- **GIVEN** der Raum-Admin zieht ein Spiel aus der Bibliothek
- **WHEN** er es außerhalb des Abends loslässt
- **THEN** bleibt der Abend unverändert

#### Scenario: Leerer Abend
- **GIVEN** die Playlist ist leer
- **WHEN** der Raum-Admin den Editor öffnet
- **THEN** zeigt der Abend eine Fläche mit dem Hinweis, Spiele aus der Bibliothek hierher zu ziehen oder anzutippen
- **AND** ein dort abgelegtes Spiel wird der erste Eintrag

### Requirement: Bedienung ohne Ziehen
Das System SHALL alles, was Ziehen und Ablegen erlaubt, auch ohne Ziehen anbieten, auf dem Handy wie am großen Bildschirm: Ein Tipp auf „Hinzufügen“ an einem angebotenen Spiel SHALL es am Ende des Abends anfügen, jeder Eintrag SHALL Knöpfe zum Verschieben um eine Stelle nach oben und nach unten und zum Entfernen haben. Knöpfe, die an der Stelle nichts bewirken würden, SHALL der Editor nicht anbieten. Alle Bedienelemente SHALL mit der Tastatur erreichbar sein.

#### Scenario: Spiel per Tipp hinzufügen
- **GIVEN** der Raum-Admin hat den Editor auf dem Handy geöffnet, und der Abend enthält „Umfragebrett“
- **WHEN** er bei „Filmplakate“ auf „Hinzufügen“ tippt
- **THEN** lautet der Abend „Umfragebrett“, „Filmplakate“

#### Scenario: Eintrag mit Knöpfen verschieben
- **GIVEN** der Abend lautet „Umfragebrett“, „Filmplakate“, „Testrunde“
- **WHEN** der Raum-Admin bei „Testrunde“ auf „Nach oben“ tippt
- **THEN** lautet der Abend „Umfragebrett“, „Testrunde“, „Filmplakate“

#### Scenario: Erster und letzter Eintrag
- **GIVEN** der Abend hat drei Einträge
- **WHEN** der Raum-Admin den ersten und den letzten Eintrag ansieht
- **THEN** hat der erste keinen Knopf „Nach oben“ und der letzte keinen Knopf „Nach unten“

#### Scenario: Eintrag entfernen
- **GIVEN** der Abend lautet „Umfragebrett“, „Filmplakate“
- **WHEN** der Raum-Admin „Filmplakate“ entfernt
- **THEN** lautet der Abend „Umfragebrett“

### Requirement: Eintrag im Editor einstellen
Das System SHALL dem Raum-Admin erlauben, jeden Eintrag im Editor zu öffnen und dort im Formular seines Rundentyps, ausgefüllt mit den Einstellungen dieses Eintrags, und am Multiplikator von 1 bis 5 zu ändern. Jeder Eintrag SHALL im Abend Name, Kurzbeschreibung und Multiplikator zeigen. Einträge desselben Rundentyps SHALL getrennt einstellbar sein. Das Formular SHALL der Rundentyp mitbringen, sodass ein neuer Rundentyp ohne Änderung am Editor einstellbar ist.

#### Scenario: Einstellungen eines Eintrags ändern
- **GIVEN** der Abend enthält „Umfragebrett“ mit Standardeinstellungen
- **WHEN** der Raum-Admin diesen Eintrag öffnet, eine erlaubte Einstellung ändert und übernimmt
- **THEN** gilt die neue Einstellung für diesen Eintrag
- **AND** der Abend zeigt die geänderte Kurzbeschreibung

#### Scenario: Multiplikator ändern
- **GIVEN** der Abend enthält „Filmplakate“ mit Multiplikator 1
- **WHEN** der Raum-Admin diesen Eintrag öffnet und den Multiplikator 2 wählt
- **THEN** zeigt der Abend „Filmplakate“ mit Multiplikator 2

#### Scenario: Zwei Einträge desselben Rundentyps
- **GIVEN** der Abend enthält zweimal „Umfragebrett“
- **WHEN** der Raum-Admin nur die Einstellungen des zweiten ändert
- **THEN** behält der erste seine bisherigen Einstellungen

#### Scenario: Ungültige Einstellung
- **GIVEN** der Abend enthält einen Eintrag
- **WHEN** der Raum-Admin eine Einstellung übernimmt, die der Rundentyp nicht erlaubt
- **THEN** sieht er im Editor eine verständliche Meldung, was nicht passt
- **AND** der Eintrag behält seine bisherigen Einstellungen

### Requirement: Einstellungen des Abends
Das System SHALL dem Raum-Admin im Editor erlauben, die Reihenfolge („Feste Reihenfolge“ oder „Glücksrad“) und die Vorschau („Zeigen“ oder „Überraschung“) zu wählen, mit „Feste Reihenfolge“ und „Zeigen“ als Vorgabe, auch für vorher gespeicherte Räume. Beide SHALL sich nur in der Lobby ändern lassen, allen in der Lobby angezeigt werden und für den nächsten Abend und über einen Neustart erhalten bleiben. Andere Werte SHALL der Server ablehnen.

#### Scenario: Glücksrad und Überraschung wählen
- **GIVEN** ein Raum ist in der Lobby mit „Feste Reihenfolge“ und „Zeigen“
- **WHEN** der Raum-Admin „Glücksrad“ und „Überraschung“ wählt
- **THEN** sehen alle Teilnehmer in der Lobby, dass der Abend mit Glücksrad und als Überraschung gespielt wird

#### Scenario: Neuer Raum
- **GIVEN** ein Spieler hat gerade einen Raum eröffnet
- **WHEN** der Raum-Admin den Editor öffnet
- **THEN** stehen die Einstellungen des Abends auf „Feste Reihenfolge“ und „Zeigen“

#### Scenario: Ungültiger Wert
- **GIVEN** ein Raum ist in der Lobby mit „Feste Reihenfolge“
- **WHEN** eine Reihenfolge übermittelt wird, die es nicht gibt
- **THEN** wird die Änderung abgelehnt
- **AND** die Reihenfolge bleibt „Feste Reihenfolge“

#### Scenario: Änderung durch Nicht-Admin
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** ein Spieler ohne die Rolle Raum-Admin die Reihenfolge oder die Vorschau ändern will
- **THEN** wird die Änderung abgelehnt

#### Scenario: Änderung während des Abends
- **GIVEN** ein Abend läuft mit „Feste Reihenfolge“
- **WHEN** der Raum-Admin „Glücksrad“ wählen will
- **THEN** wird die Änderung abgelehnt
- **AND** der Abend läuft in fester Reihenfolge weiter

#### Scenario: Neustart des Servers
- **GIVEN** ein Raum in der Lobby steht auf „Glücksrad“ und „Überraschung“
- **WHEN** der Server neu startet
- **THEN** steht der Raum weiter auf „Glücksrad“ und „Überraschung“

## MODIFIED Requirements

### Requirement: Einstellungsmenü nur für den Raum-Admin
Das System SHALL dem Raum-Admin ein Einstellungsmenü anbieten, das er in der Lobby, in einer Runde, in der Rundenpause und beim Ergebnis öffnen kann. Anderen Spielern und Zuschaueransichten SHALL es weder angeboten noch zugänglich sein. Geht die Rolle Raum-Admin über, SHALL der neue Inhaber das Menü erhalten und der frühere es verlieren.

#### Scenario: Raum-Admin öffnet das Menü in der Lobby
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin das Einstellungsmenü öffnet
- **THEN** sieht er die Abschnitte Raum, Playlist, Spieler und Punkte
- **BUT** keinen eigenen Abschnitt Spiele

#### Scenario: Menü während des Abends
- **GIVEN** in einem Raum läuft eine Runde
- **WHEN** der Raum-Admin das Einstellungsmenü öffnet
- **THEN** sieht er dieselben vier Abschnitte
- **AND** die Runde läuft für alle anderen unverändert weiter

#### Scenario: Gewöhnlicher Spieler
- **GIVEN** ein Spieler ohne die Rolle Raum-Admin sitzt in einem Raum
- **WHEN** er Lobby, Runde, Rundenpause oder Ergebnis ansieht
- **THEN** wird ihm kein Einstellungsmenü angeboten

#### Scenario: Zuschaueransicht
- **GIVEN** eine Zuschaueransicht ist mit einem Raum verbunden
- **WHEN** sie den Raum in irgendeiner Phase zeigt
- **THEN** bietet sie kein Einstellungsmenü an

#### Scenario: Rolle geht über
- **GIVEN** der Raum-Admin hat das Einstellungsmenü geöffnet
- **WHEN** die Rolle Raum-Admin an einen anderen Spieler übergeht
- **THEN** schließt sich das Menü beim früheren Raum-Admin und wird ihm nicht mehr angeboten
- **AND** dem neuen Raum-Admin wird das Menü angeboten

### Requirement: Abschnitt Playlist
Das System SHALL im Abschnitt Playlist Reihenfolge, Vorschau und die Einträge mit Name, Kurzbeschreibung und Multiplikator zeigen und den Editor öffnen lassen. Die Lobby SHALL die Playlist allen ohne Bedienelemente zeigen: bei „Zeigen“ alle Einträge mit Name, Cover, sofern vorhanden, und Multiplikator, bei „Überraschung“ nur verdeckte Karten mit Multiplikator. Dem Raum-Admin SHALL die Lobby die Einträge immer offen zeigen.

#### Scenario: Abschnitt Playlist in Kurzform
- **GIVEN** ein Raum ist in der Lobby mit „Glücksrad“, „Zeigen“ und drei Einträgen
- **WHEN** der Raum-Admin den Abschnitt Playlist ansieht
- **THEN** sieht er „Glücksrad“, „Zeigen“ und die drei Einträge mit Name, Kurzbeschreibung und Multiplikator
- **AND** er kann den Editor öffnen

#### Scenario: Runde über das Menü hinzufügen
- **GIVEN** ein Raum ist in der Lobby mit der Vorschau „Zeigen“, und der Raum-Admin hat den Editor geöffnet
- **WHEN** er ein Spiel zum Abend hinzufügt
- **THEN** erscheint die Runde im Abend mit den Standardeinstellungen ihres Rundentyps
- **AND** alle Teilnehmer sehen sie in der Playlist der Lobby

#### Scenario: Lobby zeigt die Playlist ohne Bedienelemente
- **GIVEN** ein Raum ist in der Lobby mit der Vorschau „Zeigen“, und die Playlist hat Einträge
- **WHEN** ein Teilnehmer, auch der Raum-Admin, die Lobby ansieht
- **THEN** sieht er die Playlist mit Name, Cover, sofern vorhanden, und Multiplikator jedes Eintrags
- **BUT** die Lobby bietet dort keine Bedienelemente zum Ändern der Playlist an

#### Scenario: Lobby bei Überraschung
- **GIVEN** ein Raum ist in der Lobby mit der Vorschau „Überraschung“ und einer Playlist aus „Umfragebrett“ mit Multiplikator 1 und „Filmplakate“ mit Multiplikator 2
- **WHEN** ein Spieler ohne die Rolle Raum-Admin oder eine Zuschaueransicht die Lobby ansieht
- **THEN** sieht er zwei verdeckte Karten, die zweite mit Multiplikator 2
- **BUT** weder „Umfragebrett“ noch „Filmplakate“

#### Scenario: Raum-Admin bei Überraschung
- **GIVEN** ein Raum ist in der Lobby mit der Vorschau „Überraschung“
- **WHEN** der Raum-Admin die Lobby ansieht
- **THEN** sieht er alle Einträge offen mit dem Hinweis, dass die anderen nur verdeckte Karten sehen

### Requirement: Während des Abends nur Spieler, Punkte und Pause
Das System SHALL nach dem Start eines Abends bis zur Rückkehr in die Lobby nur noch das Verwalten der Spieler, die Korrektur der Punkte, das Anhalten und Fortsetzen sowie das Schließen des Raums zulassen. Playlist, Einstellungen der Runden, Einstellungen des Abends und Zahl der Spielerplätze SHALL das Menü und der Editor dann nur anzeigen, mit dem Hinweis, dass sie während des Abends fest sind.

#### Scenario: Playlist und Spiele sind fest
- **GIVEN** ein Abend ist in der Rundenpause
- **WHEN** der Raum-Admin den Abschnitt Playlist ansieht und den Editor öffnet
- **THEN** sieht er alle Runden mit ihren Einstellungen und Multiplikatoren sowie Reihenfolge und Vorschau
- **AND** den Hinweis, dass sie während des Abends fest sind
- **BUT** es werden keine Bedienelemente zum Ändern angeboten, weder Ziehen noch Knöpfe

#### Scenario: Spielerplätze sind fest
- **GIVEN** in einem Raum läuft ein Abend
- **WHEN** der Raum-Admin den Abschnitt Raum ansieht
- **THEN** sieht er die Zahl der Spielerplätze ohne Möglichkeit, sie zu ändern
- **BUT** das Schließen des Raums bleibt möglich

#### Scenario: Zurück in der Lobby wieder änderbar
- **GIVEN** ein Raum zeigt das Ergebnis eines Abends
- **WHEN** der Raum-Admin einen neuen Abend vorbereitet und den Editor öffnet
- **THEN** kann er Playlist, Einstellungen der Runden, Einstellungen des Abends und Zahl der Spielerplätze wieder ändern

## REMOVED Requirements

### Requirement: Abschnitt Spiele
**Reason**: Die Einstellungsformulare der Einträge stehen jetzt im Editor direkt am jeweiligen Eintrag (Anforderung „Eintrag im Editor einstellen“). Ein zweiter Ort für dieselben Einstellungen entfällt.

**Migration**: Der Raum-Admin öffnet im Abschnitt Playlist den Editor und dort den Eintrag. Die Einstellungen bestehender Einträge bleiben unverändert erhalten.
