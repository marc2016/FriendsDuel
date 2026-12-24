# Proposal

Issue: #233

Baut auf `add-soft-figures-in-trickfilm` (#176) auf.

## Why

Im Look Trickfilm war der Einzug mit Limousine und rotem Teppich noch eine Pixel-Szene mit harten Kanten, direkt danach begrüßt der Moderator die Gäste aber schon als weiche, runde Figuren. Der Abend soll in einem Stil beginnen.

## What Changes

- **Einzug im Trickfilm:** eigene Szene am Abend im Tal: Himmel von Pfirsich bis Tiefblau, runde Hügel und Bäume, Wolken, ein rundlicher Showpalast mit dem weichen Wappen, Lichterkette und runder Tür, ein weicher roter Teppich zwischen goldenen Pfosten mit durchhängenden Kordeln.
- **Limousine** glänzend und rund, mit rollenden Rädern und Scheinwerferlicht; **Fotografen** als runde Figuren mit weichem Blitz; der **ankommende Gast** als weiche Figur wie in der Begrüßung; Namensschild, Bauchbinde und Titel in der runden Schrift.
- **Ablauf bleibt gleich:** beide Looks nehmen Positionen und Zeiten aus derselben Choreografie; Pixel rundet sie auf ganze Pixel, Trickfilm bewegt sich fließend.

## Capabilities

### Modified Capabilities

- `room-looks`: Auch das Intro mit rotem Teppich folgt dem Look.

## Impact

- Web: `looks/redCarpet/choreography.ts` (gemeinsamer Ablauf), `looks/redCarpet/SoftRedCarpetScene.tsx`; `RedCarpetIntro` wählt die Szene nach Look. Die Pixel-Szene bleibt Bild für Bild gleich.
