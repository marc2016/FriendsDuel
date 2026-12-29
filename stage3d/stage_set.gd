class_name StageSet
extends Node3D
## One scene of the show, such as the studio or the arrival. main.gd shows one at a time.


## Called once at the start and then on every change. `state` has these keys:
## scene, room (the RoomView of the page), standings, still (reduced motion), layout, wall
## ("godot" or "page"), spotlit, finished, moods, notes, turn and props (what the page adds for
## this scene).
func show_state(_state: Dictionary) -> void:
	pass


## A live moment, such as a strike. After a reload it does not come again.
func play(_moment: Dictionary) -> void:
	pass


## The camera that shows this scene.
func camera() -> Camera3D:
	return null
