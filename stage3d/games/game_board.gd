class_name GameBoard
extends Node3D
## The picture of one game on the wall of the studio. Its origin is the middle of the surface below
## the head of the wall; +Z leads towards the camera, 1 unit is 1 metre.

## The free surface in metres. It changes with the window, then `arrange` is called again.
var area := Vector2(9.0, 4.0)
## Reduced motion: everything changes at once, nothing flies or flashes.
var still := false


## Called with a new `area` and at the start; builds what depends on the size.
func arrange() -> void:
	pass


## `view` is the content of the round as the page has it, `room` the whole room.
func show_view(_view: Dictionary, _room: Dictionary) -> void:
	pass


## A live effect of this game, such as {"type": "struck", "count": 2}.
func play(_effect: Dictionary) -> void:
	pass
