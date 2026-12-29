# Figures

The 3D figures of the 3D-Show: every player's saved avatar, the robot of the bots and the host.
A scene only needs `figure.gd` (class `Figure`); everything else in this folder belongs to it.

## Use

```gdscript
var guest := Figure.of_avatar(avatar, "RED")  # avatar: the Avatar of a message, as parsed from JSON
add_child(guest)
guest.play("walk")          # loops until the next play()
guest.play_once("cheer")    # plays once, then goes on with what it did before and the face it had
guest.mood = "sad"          # only the face; the next play() sets the face again

var host := Figure.host()
```

| Function or property                 | Meaning                                                                    |
| ------------------------------------ | -------------------------------------------------------------------------- |
| `Figure.of_avatar(avatar, team)`     | `team` is `"RED"`, `"BLUE"` or `""` (gold scarf). Bots (`build: "ROBOT"`) become the robot. Unknown parts are left out. |
| `Figure.host()`                      | The host                                                                   |
| `figure.dress(avatar, team)`         | Changes clothes and scarf of a figure that is already there                |
| `figure.play(movement, blend := 0.25)` | Loops a movement, fading over in `blend` seconds                         |
| `figure.play_once(movement)`         | One pass, then back to the movement and face before; sends `finished(movement)`     |
| `figure.pace`                        | How many times faster than `WALK_SPEED` `walk` is, 1 by default; from 2 on the figure runs |
| `figure.mood`                        | Face: `"idle"`, `"happy"`, `"shocked"`, `"sad"`                             |
| `figure.hold(node)`                  | Puts a node (the trophy) between the hands; goes with `lift`. `hold(null)` frees it and returns it |

With reduced motion (`Figure.still`, set by `main.gd`) every figure keeps one pose of its movement.

Movements: `stand`, `walk`, `sit`, `wave`, `cheer`, `shocked`, `sad`, `lift` (both hands hold
something above the head). After `sit`, the movements `wave`, `cheer`, `shocked`, `sad` and `lift`
are played sitting; `stand` and `walk` get the figure up again.

## Measures

- 1 unit is 1 metre. The origin is on the floor between the feet and the figure looks towards **+Z**.
- About 1.6 m tall without hair, 1.9 m with the tallest hat, at most 0.95 m wide with hanging arms.
- `walk` stays on the spot. Move the node by `Figure.WALK_SPEED * figure.pace` metres per second so
  that the feet do not slide.
- `sit` is made for a seat **0.45 m** high (`Figure.SEAT_HEIGHT`). The origin is on the floor
  directly below the front edge of the seat, the figure sits behind it (towards -Z) and needs
  0.45 m of depth. For another seat height, move the node up or down by the difference.
- One figure is one skinned mesh with at most three materials, plus the face.

## Change the figures

- The models and movements are Python scripts for Blender in `blender/`: `parts.py` (all parts),
  `movements.py`, `skeleton.py`, `shapes.py`. `blender/build.py` writes `figures.glb`; its first
  lines say how to run it. The same scripts always give the same file. Commit both.
- Every surface names a colour role. `palette.json` has the colours; a role ending in `_shade` is
  the darker tone of its colour. A new part or colour of `web/src/avatar/parts.ts` is needed here
  too, `web/src/avatar/figures3d.test.ts` reminds of it.
- `figures_test.gd` checks parts, movements and measures without a screen; it runs with the other
  tests, see `../README.md`.
