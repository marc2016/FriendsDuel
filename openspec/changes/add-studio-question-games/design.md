# Design

## Context

Die Bühne aus Wand, Pulten und Fußleiste kommt aus #212, die Lobby aus #213. Entwürfe: `docs/screenshots/studio-ui/`.

## Goals / Non-Goals

**Goals:** alle Fragespiele und die Ansage auf derselben Bühne, am Fernseher, PC und Handy.

**Non-Goals:** Spiele mit Spielfeld oder Bild (#215), Zwischenstand und Siegerehrung (#216), Änderungen am Server.

## Decisions

### 1. Ein Rundentyp beschreibt, was er braucht
`taskPanel` nennt Fortschritt, Lampen und Bedienelemente. Die Seite entscheidet, wo sie stehen: am PC in der Leiste, auf dem Handy in der Rundenansicht. So bleibt jedes Spiel frei von Seitenlayout.

### 2. Die Kamera hängt vom Inhalt ab
`camera` darf eine Funktion sein. Karten und Tabellen mit einer Zeile je Spieler werden auf der flachen Wand ab einer Grenze unlesbar, dann gilt die hohe Wand.

### 3. Stadt, Land, Fluss schreibt auf der Wand
Fünf oder mehr Felder passen nicht in die Leiste. Dort steht nur „Stopp“ oder „Fertig“.

### 4. Die Ansage löst die Talkshow-Ecke ab
Die Lampen brauchen Pulte. Die Sofas sind weiter zu sehen, während die Spieler begrüßt werden und solange Glücksrad oder Überraschung das nächste Spiel offen lassen.
