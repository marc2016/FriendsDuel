class_name FieldFigures
extends Node3D
## The figures of the players on a field, by their nickname. `begin`, `show_figure` for each one
## that is there, then `done`: who was not shown any more leaves.

## A figure is so tall in metres, without its hat.
const TALL := 1.6
## They lean back a little, so that the camera above sees more of them than their hats.
const LEAN := 0.22
# A figure that moves more than this many pixels in a second walks.
const WALKING := 6.0

var _board: FieldBoard
var _high: float
var _figures := {}
var _shown := {}


## `high` is how many pixels of the field a figure takes from top to bottom.
func _init(board: FieldBoard, high: float) -> void:
	_board = board
	_high = high


func begin() -> void:
	_shown.clear()


## Shows a figure with its feet at a place, looking along an angle of the field. `movement` is one
## of Figure; without one it walks when it moves. Null for somebody who is not in the room.
func show_figure(nickname: String, x: float, y: float, angle: float, movement := "") -> Figure:
	if not _figures.has(nickname):
		var player := _board.avatar_of(nickname)
		if player.is_empty():
			return null
		var made := Figure.of_avatar(player.avatar, player.team)
		add_child(made)
		_figures[nickname] = {"figure": made, "x": x, "y": y, "playing": "", "moved_at": -1000.0, "at": _board.time}
	var known: Dictionary = _figures[nickname]
	var figure: Figure = known.figure
	_shown[nickname] = true
	figure.visible = true
	var millis := maxf(1.0, _board.time - known.at)
	if Vector2(x - known.x, y - known.y).length() / millis * 1000.0 > WALKING:
		known.moved_at = _board.time
	known.x = x
	known.y = y
	known.at = _board.time
	var wanted := movement
	if not wanted:
		wanted = "walk" if _board.time - known.moved_at < 120.0 else "stand"
	if known.playing != wanted:
		known.playing = wanted
		figure.play(wanted)
	var space := _board.space
	var size := _high / TALL * lerpf(1.0, space.rise, 0.6)
	var turn := Basis(Vector3.RIGHT, -LEAN if space.tilt > 0.0 else 0.0) * space.heading(angle) * Basis(Vector3.UP, PI / 2.0)
	figure.transform = Transform3D(turn.scaled(Vector3.ONE * size), space.at(x, y, 0.5))
	return figure


func done() -> void:
	for nickname: String in _figures.keys():
		if not _shown.has(nickname):
			_figures[nickname].figure.queue_free()
			_figures.erase(nickname)
