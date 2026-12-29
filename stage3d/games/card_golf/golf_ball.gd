class_name GolfBall
extends Node3D
## One ball with its shadow and its name, in fields of the course. A stroke is seen flying.

const FLIGHT_SECONDS := 0.75
const RADIUS := 0.27

var strokes := 0
var holed := false
var _ball: MeshInstance3D
var _shadow: MeshInstance3D
var _name: Node3D
var _flight: Tween


func build(colour: Color) -> void:
	_shadow = Shapes.node(Shapes.rod(RADIUS, RADIUS, 0.01), Look.lit(Color(0, 0, 0, 0.35)), Vector3(0.05, -0.08, 0.02))
	_shadow.rotation.x = PI / 2.0
	add_child(_shadow)
	_ball = Shapes.node(Shapes.ball(RADIUS), Look.matte(colour, 0.25), Vector3(0, 0, RADIUS))
	add_child(_ball)


func show_name(words: String, below: bool, aside: float) -> void:
	if _name:
		_name.queue_free()
		_name = null
	if words.is_empty():
		return
	_name = Node3D.new()
	_name.position = Vector3(aside, -0.56 if below else 0.56, RADIUS * 2.0 + 0.1)
	add_child(_name)
	var label := Words.make(Vector2(2.6, 0.5), 0.46)
	label.say(words)
	var width := label.font.get_string_size(label.text, HORIZONTAL_ALIGNMENT_LEFT, -1, label.font_size).x * label.pixel_size + 0.24
	label.position.z = 0.05
	_name.add_child(Shapes.node(Shapes.plate(Vector3(width, 0.52, 0.06), 0.14, 0.02), Look.matte(Look.INK)))
	_name.add_child(label)


## `into_cup` lets the ball fall into the hole at its end.
func go(to: Vector3, into_cup: bool, flies: bool) -> void:
	if _flight:
		_flight.kill()
	holed = into_cup
	if not flies:
		position = to
		visible = not into_cup
		return
	var from := position
	var arc := clampf(from.distance_to(to) * 0.45, 0.5, 1.7)
	visible = true
	_flight = create_tween()
	_flight.tween_method(_fly.bind(from, to, arc), 0.0, 1.0, FLIGHT_SECONDS).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	if into_cup:
		_flight.tween_property(self, "scale", Vector3.ONE * 0.05, 0.25).set_ease(Tween.EASE_IN)
		_flight.tween_callback(hide)
	else:
		_flight.tween_method(_fly.bind(to, to, arc * 0.18), 0.0, 1.0, 0.2)


func _fly(part: float, from: Vector3, to: Vector3, arc: float) -> void:
	position = from.lerp(to, part)
	var high := sin(part * PI) * arc
	_ball.position.z = RADIUS + high
	_ball.rotation.x = -part * TAU * 2.0
	_shadow.position = Vector3(0.05 + high * 0.25, -0.08 - high * 0.35, 0.02)
	_shadow.scale = Vector3.ONE * (1.0 - minf(high * 0.25, 0.5))
	if _name:
		_name.position.z = RADIUS * 2.0 + 0.1 + high
