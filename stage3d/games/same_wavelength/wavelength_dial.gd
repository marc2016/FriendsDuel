class_name WavelengthDial
extends Node3D
## The dial of "Gleiche Welle": a half disc from cold to warm, the target on it, the pointers of the
## players as balls and the needle in the middle. The scale runs from 0 (left) to 100 (right).
## Its origin is the hub.

# How far from the target each zone reaches, as in Dial.java; each position owns half a step more.
const ZONES := [["ff7a5a", 12.5], ["ffa12e", 8.5], ["ffd23f", 4.5]]
const FAN := ["2a5aa8", "35549f", "464a92", "5a3f84", "733672", "8b2f63", "a02a50", "b62938"]
const OPENING_SECONDS := 0.7
const STEPS_PER_UNIT := 0.6
const DEPTH := 0.12
## The height of the bar below the hub, and how far the rim reaches, as parts of the radius.
const BAR := 0.13
const RIM := 1.045

var still := false
var _radius := 1.0
var _target: Variant = null
var _open := 1.0
var _zones := MeshInstance3D.new()
var _needle := Node3D.new()
var _dots := Node3D.new()
var _needle_at: Variant = null
var _needle_shown := 50.0
var _dots_at := {}


func build(radius: float) -> void:
	_radius = radius
	var fan := SurfaceTool.new()
	fan.begin(Mesh.PRIMITIVE_TRIANGLES)
	_sector(fan, 0, 100, radius, radius * RIM, DEPTH + 0.05, Color("c9bff0"))
	for part in FAN.size():
		_sector(fan, part * 12.5, (part + 1) * 12.5, 0.0, radius, DEPTH, Color(FAN[part]))
	for mark in 7:
		var at := (mark + 1) * 12.5
		_sector(fan, at - 0.25, at + 0.25, radius * 0.91, radius * 0.97, DEPTH + 0.02, Color.WHITE)
	add_child(Shapes.node(fan.commit(), _paint()))
	_zones.material_override = _paint()
	add_child(_zones)
	add_child(_dots)
	var pin := Shapes.plate(Vector3(radius * 0.045, radius * 0.86, 0.05), radius * 0.02, 0.015)
	_needle.add_child(Shapes.node(pin, Look.lit(Color("ff3b4f")), Vector3(0, radius * 0.43, 0)))
	_needle.position.z = DEPTH + 0.13
	add_child(_needle)
	var hub := Shapes.node(Shapes.rod(radius * 0.1, radius * 0.12, 0.12), Look.matte(Color("ff3b4f")), Vector3(0, 0, DEPTH + 0.13))
	hub.rotation.x = PI / 2.0
	add_child(hub)
	add_child(Shapes.node(Shapes.plate(Vector3(radius * 2.2, radius * BAR, 0.4), radius * 0.05, 0.02), Look.matte(Look.PANEL), Vector3(0, -radius * BAR / 2.0, 0.2)))


## `dots` maps a player to [position, colour]. The needle and the dots glide to a new place.
func point(needle: Variant, dots: Dictionary, at_once: bool) -> void:
	if needle != null and (at_once or still or _needle_at == null):
		_needle_shown = needle
	_needle_at = needle
	_needle.visible = needle != null
	for ball in _dots.get_children():
		if not dots.has(ball.get_meta("player")):
			_dots_at.erase(ball.get_meta("player"))
			ball.free()
	for player: String in dots:
		var ball := _ball_of(player)
		if not ball:
			ball = Shapes.node(Shapes.ball(_radius * 0.045), null)
			ball.set_meta("player", player)
			ball.set_meta("shown", float(dots[player][0]))
			_dots.add_child(ball)
		elif at_once or still:
			ball.set_meta("shown", float(dots[player][0]))
		ball.material_override = Look.matte(dots[player][1], 0.3)
		_dots_at[player] = float(dots[player][0])
	_place()


func show_target(target: Variant) -> void:
	_target = target
	_draw_zones()


## The flap over the target opens to both sides.
func open_target() -> void:
	if still or not is_inside_tree():
		return
	var opening := create_tween()
	opening.tween_method(_open_to, 0.0, 1.0, OPENING_SECONDS)


static func angle_of(at: float) -> float:
	return PI * (1.0 - at / 100.0)


func _process(delta: float) -> void:
	var speed := 1.0 - exp(-delta * 12.0)
	if _needle_at != null:
		_needle_shown = lerpf(_needle_shown, _needle_at, speed)
	for ball in _dots.get_children():
		ball.set_meta("shown", lerpf(ball.get_meta("shown"), _dots_at[ball.get_meta("player")], speed))
	_place()


func _place() -> void:
	_needle.rotation.z = angle_of(_needle_shown) - PI / 2.0
	for ball in _dots.get_children():
		var away := Vector2.from_angle(angle_of(ball.get_meta("shown"))) * _radius * 0.8
		ball.position = Vector3(away.x, away.y, DEPTH + 0.08)


func _ball_of(player: String) -> MeshInstance3D:
	for ball in _dots.get_children():
		if ball.get_meta("player") == player:
			return ball
	return null


func _open_to(open: float) -> void:
	_open = open
	_draw_zones()


func _draw_zones() -> void:
	_zones.visible = _target != null and _open > 0.02
	if not _zones.visible:
		return
	var tool := SurfaceTool.new()
	tool.begin(Mesh.PRIMITIVE_TRIANGLES)
	for i in ZONES.size():
		var reach: float = minf(ZONES[i][1], _open * 13.0)
		_sector(tool, maxf(0.0, _target - reach), minf(100.0, _target + reach), 0.0, _radius * 0.995, DEPTH + 0.01 * (i + 1), Color(ZONES[i][0]))
	_zones.mesh = tool.commit()


static func _paint() -> StandardMaterial3D:
	var paint := StandardMaterial3D.new()
	paint.vertex_color_use_as_albedo = true
	paint.vertex_color_is_srgb = true
	paint.roughness = 0.7
	return paint


# A slice of a ring from `inner` to `outer`, with its front at `front` and its outer edge.
static func _sector(tool: SurfaceTool, from: float, to: float, inner: float, outer: float, front: float, colour: Color) -> void:
	tool.set_color(colour)
	var steps := maxi(1, ceili((to - from) * STEPS_PER_UNIT))
	for step in steps:
		var a := Vector2.from_angle(angle_of(lerpf(from, to, float(step) / steps)))
		var b := Vector2.from_angle(angle_of(lerpf(from, to, float(step + 1) / steps)))
		# The scale runs with the clock, so a comes before b seen from the camera.
		_face(tool, [_at(a * inner, front), _at(a * outer, front), _at(b * outer, front), _at(b * inner, front)], [Vector3.BACK, Vector3.BACK, Vector3.BACK, Vector3.BACK])
		var out_a := _at(a, 0.0)
		var out_b := _at(b, 0.0)
		_face(tool, [_at(a * outer, front), _at(a * outer, 0), _at(b * outer, 0), _at(b * outer, front)], [out_a, out_a, out_b, out_b])


static func _face(tool: SurfaceTool, corners: Array, normals: Array) -> void:
	for i in [0, 1, 2, 0, 2, 3]:
		tool.set_normal(normals[i])
		tool.add_vertex(corners[i])


static func _at(point_at: Vector2, z: float) -> Vector3:
	return Vector3(point_at.x, point_at.y, z)
