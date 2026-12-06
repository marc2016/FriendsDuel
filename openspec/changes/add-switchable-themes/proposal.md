# Proposal

## Why

Der Nutzer findet, dass die Oberfläche billig aussieht. Flächen ohne Licht und Tiefe, einfache Rahmen, eine einzige Plakatschrift und viel leerer Platz lassen FriendsDuel weniger wie eine Fernsehshow wirken, als es soll. Aus fünf Entwürfen hat er zwei Richtungen gewählt und möchte zwischen ihnen umschalten können: „Primetime“ (Entwurf A) und „Comic-Pop“ (Entwurf E). Die Entwürfe liegen im Design-Canvas „FriendsDuel Premium-Look“ (https://claude.ai/artifact/PX4EFvafNHxVFZXtbsRqiv, Zeichenflächen `Main.dc.html` und `Phone.dc.html` für A, `Pop.dc.html` für E). Sie gelten als Vorlage für Farben, Schriften, Rahmen, Licht und Bühne.

## What Changes

- **Zwei Looks:**
  - **Primetime** ist der Standard: tiefblaue Bühne mit weichen Lichtkegeln und einem Boden mit Fluchtlinien, Rahmen und Zahlen in Goldmetall, Podeste mit Glasfront und leuchtenden Ziffern, eine schmale Show-Schrift mit klarer Hierarchie.
  - **Comic-Pop:** gelber Grund mit Rasterpunkten und Strahlenkranz, dicke schwarze Konturen mit versetztem Schatten, leicht schräge Sticker und eine runde, kräftige Comic-Schrift.
- **Look je Raum:** Der Raum-Admin wählt den Look im Raum-Menü, im Abschnitt „Raum“. Ein neuer Raum startet mit Primetime. Der Raum merkt sich die Wahl, auch über einen Neustart des Servers hinweg.
- **Alle folgen sofort:** Wechselt der Raum-Admin den Look, wechseln Fernseher und alle Handys im Raum sofort mit, ohne neu zu laden. Das gilt in jeder Phase, auch mitten in einer Runde. Wer später beitritt, wiederkommt oder zuschaut, sieht gleich den Look des Raums.
- **Überall derselbe Look:** Der Look gilt für alle Bildschirme eines Raums:
  - Beitrittsseite, Lobby und Raum-Menü;
  - die Spielansichten von Umfragebrett und Filmplakaten;
  - Ergebnis und Pause zwischen den Runden;
  - die Fernseher-Bühne mit Podesten, Show-Momenten und Figuren.
  - Figuren behalten Form und gewählte Teile; Kontur, Licht und Schatten passen sich dem Look an.
- **Ohne Raum:** Startseite und Hauptadmin-Bereich zeigen immer Primetime. Die Beitrittsseite zeigt schon den Look des Raums, dem man beitritt.
- **Erweiterbar:** Ein weiterer Look, etwa Retro oder Luxus aus den Entwürfen, soll später dazukommen können, ohne die Ansichten der Rundentypen umzubauen. Gebaut werden jetzt nur Primetime und Comic-Pop.
- **Grenzen bleiben:** In beiden Looks gelten Kontrast mindestens 4,5 zu 1, bei 360 × 640 kein waagerechtes Scrollen und keine Bewegung, wenn das Gerät Animationen abgeschaltet hat. Show-Momente, Töne und Abläufe bleiben in beiden Looks gleich.

Nicht Teil dieser Änderung:

- Einen eigenen Look je Gerät wählen oder den Look des Raums auf einem Gerät überschreiben.
- Mehr als zwei Looks, und Looks, die Nutzer selbst bauen oder hochladen.
- Eigene Töne, Musik oder andere Abläufe je Look.
- Neue Teile für die Figuren oder einen anderen Figurenstil je Look.

## Capabilities

### New Capabilities

- `room-looks`: welche Looks es gibt, wie der Raum-Admin den Look eines Raums wählt, dass alle Geräte im Raum ihm sofort folgen, welchen Look Bildschirme ohne Raum zeigen, und welche Grenzen jeder Look einhalten muss.

### Modified Capabilities

(keine; die Wahl im Abschnitt „Raum“ des Raum-Menüs, die Fernseher-Bühne und die Ansichten von Umfragebrett und Filmplakaten gehören zu den noch nicht archivierten Änderungen `add-room-settings`, `add-studio-avatars`, `add-survey-board-round` und `add-poster-round`. Ihre Anforderungen ändern sich nicht, `room-looks` legt nur fest, wie sie aussehen.)

## Impact

- **Oberfläche:** das Aussehen aller Seiten, des Raum-Menüs, der Fernseher-Bühne, der Figuren und der Ansichten von Umfragebrett und Filmplakaten. Dazu kommen Schriften für beide Looks.
- **Raum auf dem Server:** Der Look ist Teil des gespeicherten Raums und der Sicht auf den Raum, die alle Geräte bekommen. Nur der Raum-Admin darf ihn ändern. Gespeicherte Räume ohne Look gelten als Primetime.
- **Tests:** Unit- und Browser-Tests für Wahl, Wechsel und beide Looks; die bestehenden Prüfungen für Kontrast, Überdeckung und Größen laufen für beide Looks.
- **Doku:** README (Raum-Menü) und `docs/rundentypen.md`, damit Rundentypen in beiden Looks richtig aussehen.
