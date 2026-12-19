# Proposal

Issue: #176

Baut auf `add-animated-film-look` (#174) auf.

## Why

Im Look Trickfilm ist alles weich und rund, nur Figuren, Bots, Moderator und Wappen waren noch Pixel-Art.

## What Changes

- **Figuren, Bots und Moderator** werden im Trickfilm aus denselben Teilen und Farben gezeichnet wie in Pixel, aber jeder Körperteil verschmilzt zu einer runden, beleuchteten Form mit Glanz oben links und weichem Schatten; die dunkle Kontur fällt weg. Augen, Mund, Sommersprossen, Brillen und Muster bleiben scharf als runde Punkte, der Bodenschatten wird eine weiche Ellipse.
- **Wappen:** eine eigene, glatte Zeichnung mit Schild, Medaille, Band und drei Sternen in den Farben des Looks; die Buchstaben sind runde Linien, kein Text. Es schwebt sanft statt in Schritten.
- **Begrüßung durch den Moderator** zeigt die Bühne des Raum-Looks statt immer der Pixel-Bühne.

## Capabilities

### Modified Capabilities

- `room-looks`: Figuren und Wappen folgen dem Look.

## Impact

- Web: `avatar/SoftFigure.tsx`, `components/crest/SoftCrest.tsx`; `AvatarFigure`, `GreetingScene` und `Logo` wählen nach Look.
- Das Intro mit rotem Teppich bleibt eine Pixel-Szene.
