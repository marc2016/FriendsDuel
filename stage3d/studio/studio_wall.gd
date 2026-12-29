class_name StudioWall
extends Node3D
## The LED wall: a screen in a frame of bulbs, with round and game in its head.

## How far the picture stands in front of the middle of the wall.
const SURFACE := 0.02
const BULB_DISTANCE := 0.28

var size := Vector2.ZERO
var _solid := Node3D.new()
var _round: Words
var _title: Words


func _init() -> void:
	add_child(_solid)


func build(new_size: Vector2) -> void:
	size = new_size
	for part in _solid.get_children():
		part.free()
	var frame := Vector3(size.x, size.y, 0.3)
	_solid.add_child(Shapes.node(Shapes.plate(frame, 0.22, 0.06), Look.matte(Look.PANEL), Vector3(0, 0, -0.2)))
	var inner := size - Vector2.ONE * Studio.FRAME * 2.0
	_solid.add_child(
		Shapes.node(Shapes.plate(Vector3(inner.x, inner.y, 0.06), 0.14, 0.01), Look.lit(Look.SCREEN), Vector3(0, 0, -0.05))
	)
	_solid.add_child(_bulbs())
	var head := inner.y * Studio.HEAD_SHARE
	var line := inner.y / 2.0 - head / 2.0
	_round = Words.make(Vector2(inner.x * 0.27, head), head * 0.42, Look.SOFT)
	_round.horizontal_alignment = HORIZONTAL_ALIGNMENT_LEFT
	_round.position = Vector3(-inner.x * 0.35, line, SURFACE)
	_title = Words.make(Vector2(inner.x * 0.42, head), head * 0.66, Look.GOLD)
	_title.position = Vector3(0, line, SURFACE)
	_solid.add_child(_round)
	_solid.add_child(_title)


## Without a round the page draws the head itself.
func show_head(room: Dictionary, round_now: Variant) -> void:
	_round.visible = round_now != null
	_title.visible = round_now != null
	if round_now == null:
		return
	_round.say("Runde %d von %d" % [round_now.number, round_now.count])
	for type: Dictionary in room.get("roundTypes", []):
		if type.id == round_now.roundType:
			_title.say(type.name)


func _bulbs() -> MultiMeshInstance3D:
	var reach := size / 2.0 - Vector2.ONE * Studio.FRAME / 2.0
	var places: Array[Vector3] = []
	var across := maxi(2, roundi(reach.x * 2.0 / BULB_DISTANCE))
	for i in across + 1:
		var x := lerpf(-reach.x, reach.x, float(i) / across)
		places.append(Vector3(x, reach.y, 0.0))
		places.append(Vector3(x, -reach.y, 0.0))
	var up := maxi(2, roundi(reach.y * 2.0 / BULB_DISTANCE))
	for i in range(1, up):
		var y := lerpf(-reach.y, reach.y, float(i) / up)
		places.append(Vector3(-reach.x, y, 0.0))
		places.append(Vector3(reach.x, y, 0.0))
	var many := MultiMesh.new()
	many.transform_format = MultiMesh.TRANSFORM_3D
	many.mesh = Shapes.ball(0.04)
	many.instance_count = places.size()
	for i in places.size():
		many.set_instance_transform(i, Transform3D(Basis(), places[i] + Vector3(0, 0, -0.03)))
	var bulbs := MultiMeshInstance3D.new()
	bulbs.multimesh = many
	bulbs.material_override = Look.lit(Look.GOLD)
	return bulbs
