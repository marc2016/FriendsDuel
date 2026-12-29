class_name MapNeedle
extends Node3D
## A needle that sticks in a map: its tip is the origin, its head leans up and towards the camera.

const LEAN := Vector3(0.0, 2.6, 2.0)

var head := Node3D.new()


func _init(colour: Color, radius: float, words := "") -> void:
	var top := LEAN * radius
	var stick := Shapes.node(Shapes.rod(radius * 0.16, radius * 0.06, top.length()), Look.matte(Look.WHITE, 0.3), top / 2.0)
	stick.quaternion = Quaternion(Vector3.UP, top.normalized())
	add_child(stick)
	add_child(head)
	head.position = top
	head.add_child(Shapes.node(Shapes.ball(radius), Look.matte(colour, 0.35)))
	if words:
		PictureGame.write(head, Vector2.ZERO, Vector2.ONE * radius * 1.7, words, Look.WHITE, HORIZONTAL_ALIGNMENT_CENTER, 1, radius * 1.05)
	else:
		head.add_child(Shapes.node(Shapes.ball(radius * 0.22), Look.lit(Look.WHITE), Vector3(-0.35, 0.4, 0.75) * radius))


## Flies in from the camera and sticks.
func fly_in(delay: float, far: float) -> void:
	var goal := position
	visible = false
	position = goal + Vector3(0, far * 0.25, far)
	var flight := create_tween()
	flight.tween_interval(delay + 0.001)
	flight.tween_callback(func() -> void: visible = true)
	flight.tween_property(self, "position", goal, 0.3).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	flight.tween_property(self, "rotation:z", 0.16, 0.06)
	flight.tween_property(self, "rotation:z", 0.0, 0.5).set_trans(Tween.TRANS_ELASTIC).set_ease(Tween.EASE_OUT)
