# The 3D show

The look "3D-Show": Godot 4.8 (GDScript, Compatibility renderer, no threads, no sound) draws scenes
of the TV studio in a canvas behind the page. React keeps the connection, buttons, text fields,
menus, sound and the texts for screen readers. The Java server only knows the name of the look.

What Godot does not draw yet stays as in Trickfilm: the page asks Godot at the start which scenes
and games it has. So scenes and games can move one at a time. Without WebGL 2, without the export, on
phones and after an error the device shows Trickfilm altogether.

## Trying it out

```bash
cd web
npm run stage3d    # exports to web/public/stage3d; fetches Godot the first time (about 76 MB)
npm run dev
```

Run `npm run stage3d` again after every change here, then reload the page. Choose the look "3D-Show" under
"Look" in the room settings. `?bildrate` in the address shows frames per second and draw calls.

Without the page, with Godot 4.8 installed:

```bash
godot --path stage3d -- demo/survey_board.json               # plays messages as the page sends them
godot --path stage3d -- demo/survey_board.json picture.png   # saves the last picture and ends
```

`npm run stage3d:test` in `web/` runs the tests, without Godot installed.

On a machine without a screen, put `xvfb-run -s "-screen 0 1920x1080x24"` in front and add
`--rendering-driver opengl3 --audio-driver Dummy`. For pictures also add `--fixed-fps 60`.

## How it is put together

| Place                | What                                                                             |
| -------------------- | -------------------------------------------------------------------------------- |
| `main.gd`            | Shows the scene the page asks for; `SCENES` lists what Godot draws               |
| `stage_set.gd`       | `StageSet`, the base of every scene, with the keys of the state                  |
| `bridge/page.gd`     | Autoload `Page`: `server_now()`, `tell(type, data)`, `give_up(reason)`           |
| `studio/`            | The studio during a round                                                        |
| `sofa_corner/`       | The sofas for greeting, break and interviews; the page plans the times (`web/src/looks/studioBreak/sofaPlan.ts`) and gets the places of guests and host back for its texts |
| `arrival/`           | The guests' arrival by limousine; every frame follows from the time since the intro began |
| `games/`             | `GameBoard`, the base of a game on the wall; `Games.BOARDS` lists them           |
| `games/picture_kit/` | For games with pictures and maps: `PictureGame` (layout and signs), framed pictures from the server, outlines |
| `kit/`               | `Look` (colours, materials), `Shapes` (solids made in code), `Words` (fitting text), `MeshKit` (rounded models from outlines, joined to few surfaces) |
| `finale/`            | Standings with rising platforms, and the finale with golden stage, trophy and confetti |
| `quality/`           | Measures the frame rate and lowers the quality, see below                       |
| `figures/`           | The players and the host                                                         |
| `web/src/looks/stage3d/` | The side of the page: engine, state, layout, style sheet                     |

The page sends JSON: `state` (everything, on each change), `moment` (a live effect, once), `sleep`
and `wake`. The type `StageState` in `web/src/looks/stage3d/stageState.ts` describes the state.

The page measures where its wall and its teams are and sends that as `layout`, in parts of the
canvas. The camera of the studio looks straight ahead, and the studio puts wall and desks exactly there, so a
drawing of the page lies on the wall without a gap on every screen.

## Quality levels

`QualityKeeper` counts the pictures per second of every scene, from two seconds after it appeared. Below 26
it goes down a level, for good:

| Level  | Pixels | Smoothing | Beams and other extras | Confetti |
| ------ | ------ | --------- | ---------------------- | -------- |
| high   | 100 %  | 4×        | yes                    | all      |
| middle | 80 %   | 2×        | yes                    | 60 %     |
| low    | 60 %   | none      | no                     | 25 %     |

If the low level stays below 18 pictures for about nine seconds, the device shows Trickfilm. The page
remembers the level of the device (`friendsduel.stage3d-quality`), so the next evening starts with it.
A scene puts what the low level can do without into the group `QualityKeeper.EXTRAS`, lamps with
shadows into `SHADOW_LAMPS`, and multiplies numbers of small pieces by
`QualityKeeper.share_of_pieces`.

## Adding a game

1. `games/<round_type>/<round_type>.gd` with a class that extends `GameBoard`: build in `arrange()`
   for the size `area`, show the content of the round in `show_view(view, room)`, and effects in
   `play(effect)`. After a reload only `show_view` is called. With `still`, nothing moves.
2. Add it to `Games.BOARDS`, and a list of messages to `demo/`.
3. Keep the game's own view in React: screen readers read it, Trickfilm shows it. Controls inside
   the wall are unseen in 3D, but they still take clicks and keys. Either they belong into the bar at
   the bottom (`InBar`, `taskPanel.Choices`), or Godot draws them exactly there:
   - `data-stage-spot="pad-RED"` on the element; `spot("pad-RED")` is its rectangle on the board in
     metres. `place_spots()` is called when one has come, gone or moved.
   - What only this device knows, such as a chosen place: `useStage3dDetail({ place })` in the view,
     `detail.get("place")` on the board. Each change calls `show_view` again.
   - A game with many controls around a playing field sets `pageAroundField: true` in its
     `taskPanel`, marks the field with `data-stage-spot="field"` and extends `DrawnBoard`. On own
     screens the page then keeps its texts and buttons, and the board draws only its `field`.
   - `GameBoard` itself draws the frame around the control that the keyboard is on.

Games on a playing field, in which everything moves at once, share more: see
[games/field/README.md](games/field/README.md).

`games/skill/` has what the reaction and skill games share, and it fits others too: `SkillBoard` builds
a board anew only when its scene changes (`scene_key`) and places parts as fractions of the wall,
`Swarm` draws many equal solids in one draw call, `Confetti` flies or rains. The signs of the confetti
bomb in `games/confetti_bomb/signs.json` are the ones of `BombGlyphSign.tsx`; a web test compares them.

For a game made of a question, cards and names, `games/question_kit/` has a base, `QuestionBoard`:
it builds the whole picture anew on each change, and movements go by the time since the step began.
It also has the lamps of the players who are done, the answers that open one by one, and the places
of the page's controls as rectangles.

Where the page keeps something of its own visible on the wall, such as the text fields of the word
round, that element gets `data-stage3d-seen`, and `useStage3dDetail({ onPage: true })` tells the
board to leave the place empty.

A game of words and cards can extend `WordBoard` (`games/word_games/`) instead: it draws the view anew
in `build()` on places in metres from the upper left corner, and `group("name", place)` makes a part
that `play` can move with `pop`, `fly_in` or `turn_up`. Tabu, Undercover, "Wer bin ich?" and "Gleiche
Welle" do so.

## Adding a scene

1. A class that extends `StageSet`, in a folder of its own, listed in `SCENES` of `main.gd`. The
   names are in `SceneName` in `stageState.ts`.
2. On the page: `useStage3dScene('sofas')` says whether Godot draws it here. If so, render
   `<Stage3dBackdrop scene="sofas" room={room} props={…} />` in place of the present drawing; `props` reach
   Godot as `state.props`. Hide what Godot draws in `stage3d.css` under `[data-stage3d='sofas']`.
3. A scene that lies over a page, such as the break, calls `useCoverStage3d()`, so that the page below
   leaves the one canvas to it.
4. `onStage3d('type', handler)` receives what the scene tells with `Page.tell("type", data)`.

Godot allows each `class_name` once in the whole project, so name helpers after their folder.
Files from others: see [ASSETS.md](ASSETS.md).
