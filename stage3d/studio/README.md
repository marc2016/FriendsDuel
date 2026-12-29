# Studio

The TV studio of the 3D-Show: LED wall, both teams at their desks, host, lights and audience. The
lobby, the announcement of a game and all games play in it. A scene uses `studio.gd` (class
`Studio`); everything else in this folder belongs to it.

## Two cameras, one rule

The page measures where the wall and the teams are and sends them as `state.layout` (fractions of
the canvas). `StudioLayout` turns them into places in metres:

| Shot      | When                               | Used for                             |
| --------- | ---------------------------------- | ------------------------------------ |
| `"wide"`  | the teams are below the wall       | question games, lobby, announcement  |
| `"close"` | the teams are beside the wall      | playing fields and pictures          |
| `"full"`  | the page sends no places for teams | full screen, only the wall is seen   |

A round type chooses its shot as in the other looks, with `camera` in its blocks of
`web/src/rounds`. The studio cameras **never turn**; they slide and shift their lens. So the wall is
always an upright rectangle and lies exactly under the one of the page, on every screen size.

## A game on the wall

- **Flat game** (texts, boards): add a `Control` to `studio.wall_viewport`. One unit is one pixel of
  the page, and the viewport has as many real pixels as the screen, so letters stay sharp. Read the
  size from `studio.wall_viewport.size_2d_override` and lay out by anchors: it differs per screen.
- **Game with real parts**: add a `Node3D` to `studio.wall_front`, the middle of the wall with z
  towards the camera, in metres. `studio.wall_size()` tells width and height. Keep the parts below
  0.5 m of depth, or they lean over the frame.
- **Not moved yet**: with `state.wall == "page"` the wall stays dark and quiet, and the page lays its
  present drawing over it.

The floor ends where the wall begins on the screen, so the whole wall is always visible, even when the
page lets it reach lower than the desks.

Remove your nodes when the game ends.

| Function                                      | Meaning                                                      |
| --------------------------------------------- | ------------------------------------------------------------ |
| `shot()`                                      | `"wide"`, `"close"` or `"full"`                              |
| `show_flat_picture(on)`                       | For a Control that is added after `show_state`               |
| `buzz(team)`                                  | The buzzer of the desk lights up                             |
| `scored(team)`                                | The team cheers and the audience claps                       |
| `state.moods`, `state.audience`                | From the page: `{nickname: "happy"}`, and `"ooh"` or a kind of applause |
| `state.free`                                  | From the page: free seats per team in the lobby              |
| `react("clap" / "ooh")`                       | Only the audience                                            |
| `seat_transform(team, index, count)`          | Feet of a player behind the desk, global                     |
| `host_transform()`                            | Feet of the host, global                                     |
| `on_screen(point)`                            | Where a global point is on the canvas, as fractions          |

## Signs above the heads

The page sends them as `state.notes`. Signs that Fredoka and Nunito lack, such as ✓ and ▶, are drawn in
`tools/signs_font.py`; add a new one there.

## Measures

1 unit is 1 metre, the floor is y = 0, the wall stands at z = 0 and the camera looks towards -Z. The
set reaches from x = -12 to x = 12.

## Few draw calls

The studio needs about 35 draw calls with 5 players and 60 with 18, figures included. To keep that:

- Collect the shapes of one material in one `StudioMesh`; colours are written per vertex.
- Use a `MultiMeshInstance3D` for everything that repeats (audience, bulbs, shadows).
- No lamp with shadows; soft spots stand in for them.
- The papers on the desks are only drawn anew when a name, a lamp or the points change.
