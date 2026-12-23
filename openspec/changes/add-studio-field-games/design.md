# Design

## Context

Wand, Lichtband und Fußleiste kommen aus #212 und #214. Der Fernseher zeigt diese Spiele schon seit #212 auf der hohen Wand.

## Goals / Non-Goals

**Goals:** die elf Spiele auf PC und Handy im Studio, mit so viel Platz für das Feld wie möglich.

**Non-Goals:** neue Regeln, Änderungen am Server, Zwischenstand und Siegerehrung (#216).

## Decisions

### 1. `taskPanel.camera: 'close'`
Der Rundentyp sagt nur, dass die Kamera nah steht. Wo Teams und Punkte stehen, entscheidet die Seite.

### 2. Die Rundenansicht gibt ihre Bedienung ab
Knöpfe wie „Fallen lassen“ hängen am Zustand der Rundenansicht, etwa am Schwung des Steins. Eine eigene Komponente in der Leiste müsste ihn doppelt führen. `InBar` zeichnet sie deshalb über ein Portal an die Stelle, die die Seite anbietet. Ohne diese Stelle bleiben sie in der Ansicht.

### 3. Das Feld richtet sich nach der Höhe
`--field-room` ist die Höhe, die auf der Wand frei ist. Das Feld wird höchstens so breit, dass es hineinpasst.

### 4. Das Reaktionsfeld bleibt auf der Wand
Es ist zugleich das Signal. Am PC zählt auch die Leertaste.
