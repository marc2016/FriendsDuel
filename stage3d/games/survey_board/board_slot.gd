class_name BoardSlot
extends Node3D
## One answer of the board: a plate with its number that turns over and shows answer and points.

const DEPTH := 0.12
const TURN_SECONDS := 0.6

var revealed := false
var _hidden_side := Node3D.new()
var _open_side := Node3D.new()
var _number: Words
var _place: Words
var _answer: Words
var _points: Words
var _back: MeshInstance3D


func build(size: Vector2) -> void:
	var plate := Shapes.plate(Vector3(size.x, size.y, DEPTH), size.y * 0.2, 0.03)
	var body := Shapes.node(plate, Look.matte(Look.PANEL_QUIET))
	add_child(body)
	add_child(_hidden_side)
	# The answer stands on the back, head down, so that it is upright after the turn.
	_open_side.rotation.x = PI
	add_child(_open_side)
	var front := DEPTH / 2.0 + 0.012
	_hidden_side.add_child(_disc(size.y * 0.36, Vector3(0, 0, DEPTH / 2.0)))
	_number = Words.make(Vector2.ONE * size.y * 0.7, size.y * 0.55, Look.INK)
	_number.position.z = front + 0.02
	_hidden_side.add_child(_number)
	_back = Shapes.node(Shapes.plate(Vector3(size.x * 0.99, size.y * 0.96, 0.02), size.y * 0.18, 0.005), Look.matte(Look.PANEL), Vector3(0, 0, DEPTH / 2.0))
	_open_side.add_child(_back)
	var box := size.y * 1.35
	_open_side.add_child(
		Shapes.node(Shapes.plate(Vector3(box, size.y * 0.8, 0.04), size.y * 0.14, 0.01), Look.lit(Look.INK), Vector3(size.x / 2.0 - box / 2.0 - size.y * 0.1, 0, DEPTH / 2.0))
	)
	_points = Words.make(Vector2(box * 0.85, size.y * 0.7), size.y * 0.62, Look.GOLD)
	_points.position = Vector3(size.x / 2.0 - box / 2.0 - size.y * 0.1, 0, front + 0.02)
	_open_side.add_child(_disc(size.y * 0.3, Vector3(-size.x / 2.0 + size.y * 0.45, 0, DEPTH / 2.0)))
	_place = Words.make(Vector2.ONE * size.y * 0.5, size.y * 0.42, Look.INK)
	_place.position = Vector3(-size.x / 2.0 + size.y * 0.45, 0, front + 0.02)
	var room := size.x - box - size.y * 1.15
	_answer = Words.make(Vector2(room, size.y * 0.8), size.y * 0.5, Look.WHITE, 2)
	_answer.horizontal_alignment = HORIZONTAL_ALIGNMENT_LEFT
	_answer.position = Vector3(-size.x / 2.0 + size.y * 0.9 + room / 2.0, 0, front + 0.02)
	for words: Words in [_points, _place, _answer]:
		_open_side.add_child(words)


func show_slot(slot: Dictionary, at_once: bool) -> void:
	_number.say(str(int(slot.position)))
	_place.say(str(int(slot.position)))
	if slot.revealed:
		_answer.say(str(slot.text))
		_points.say(str(int(slot.points)))
		_back.material_override = Look.matte(Look.PANEL if slot.scored else Look.PANEL_QUIET)
		_answer.modulate = Look.WHITE if slot.scored else Look.SOFT
	if slot.revealed == revealed and not at_once:
		return
	revealed = slot.revealed
	# Only the side that is seen is drawn.
	if at_once or not is_inside_tree():
		_show_side()
		rotation.x = PI if revealed else 0.0
		return
	_hidden_side.visible = true
	_open_side.visible = true
	var turn := create_tween()
	turn.tween_property(self, "rotation:x", PI if revealed else 0.0, TURN_SECONDS).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	turn.parallel().tween_property(self, "position:z", 0.5, TURN_SECONDS / 2.0)
	turn.chain().tween_property(self, "position:z", 0.06, 0.2)
	turn.tween_callback(_show_side)


func _show_side() -> void:
	_hidden_side.visible = not revealed
	_open_side.visible = revealed


func _disc(radius: float, at: Vector3) -> MeshInstance3D:
	var disc := Shapes.node(Shapes.rod(radius, radius, 0.03), Look.matte(Look.GOLD), at)
	disc.rotation.x = PI / 2.0
	return disc
