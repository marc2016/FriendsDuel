# Playing fields

The base of the games in which everybody moves at once: Pixel-Schlangen, Pixel-Rennen, Alien-Alarm,
Schneeballschlacht, Versteckspiel, Nacht im Museum and Sockenjagd.

The Watch class of each game in the web app is the only place that knows the clock, goes ahead of the
server and evens out the steps. For every picture on the screen the page sends what is to be seen,
and Godot draws just that. Nothing of the rules is in GDScript.

| Page (`web/src`)              | Godot                                                         |
| ----------------------------- | ------------------------------------------------------------- |
| `looks/stage3d/fields.ts`     | `FieldBoard`: message `field` with scenery, windows, picture  |
| `rounds/<game>/…/<name>3d.ts` | `games/<name>/`: what the game looks like                     |
| `looks/stage3d/writing.ts`    | `FieldWriting`: headline, points and results around the field |

- **Same place as in the flat picture.** The camera looks down at an angle (`tilt()`), and `FieldSpace`
  stretches the ground so that a place of the rules is seen exactly where Phaser has it. So the page
  finds out alone what the mouse points at. Use `space.at(x, y, up)` for every place.
- **Windows.** `FieldWindow` is a picture of the field on the wall; several can show the same field.
  The part `map` shows only what `on_the_map` put there, by day, and is drawn only when it changes.
- **Few draw calls.** What stands still goes into one `FieldMesh`, what moves in numbers into a
  `FieldSwarm`. A colour from `FieldMesh.glow()` shines by itself.
- **Night.** `FieldLight` draws lights and their shadows from the rays that the page sends.
- **Words.** `FieldSigns` for names on the field. Around it the views mark their elements with
  `data-stage-text`, `data-stage-panel` or `data-stage-figure="nickname"`; they stay for screen readers.
- **Reduced motion.** With `still` nothing shakes, bobs or sways; only the game itself moves.

A new field game: an adapter `<name>3d.ts` with the same function as its Phaser module, chosen with
`useFieldIn3d('<roundType>')`, a class that extends `FieldBoard` with a line in `Games.BOARDS`, and a
demo in `stage3d/demo/`, which `tests/field_test.gd` plays.
