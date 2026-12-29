class_name DrawnBoard
extends GameBoard
## What the boards with a sheet, a course or an island share: texts, plates, banner and confetti.

const BANNER_SECONDS := 2.6

## On the own screen of a player the page keeps its texts and buttons on the wall
## (`taskPanel.pageAroundField`), and the board draws only what the page marks as the spot "field":
## the sheet, the course or the island. Without that spot the page draws everything itself, such as
## the sheet on which this player is drawing. A television has no field and shows the whole board.
var field := Rect2()

var _solid := Node3D.new()
var _banner: Node3D


func _init() -> void:
	add_child(_solid)


func _enter_tree() -> void:
	visible = not _on_own_screen()


func place_spots() -> void:
	var found := spot("field") if _on_own_screen() else Rect2()
	visible = found.has_area() or not _on_own_screen()
	if not found.is_equal_approx(field):
		field = found
		arrange()


static func _on_own_screen() -> bool:
	return Page.state.get("viewer") != null


func clear() -> void:
	for part in _solid.get_children():
		_solid.remove_child(part)
		part.queue_free()


func moves() -> bool:
	return not still and is_inside_tree()


static func self_in(room: Dictionary) -> String:
	for team: Dictionary in room.get("teams", []):
		for player: Dictionary in team.get("players", []):
			if player.get("self", false):
				return player.nickname
	return ""


## `at` is the middle of the place, `size` its width and the height of the letters.
func text(words: String, at: Vector3, size: Vector2, colour := Look.WHITE, alignment := HORIZONTAL_ALIGNMENT_CENTER, lines := 1, onto: Node3D = null) -> Words:
	var made := Words.make(Vector2(size.x, size.y * lines), size.y, colour, lines)
	made.horizontal_alignment = alignment
	made.position = at
	made.say(words)
	(onto if onto else _solid).add_child(made)
	return made


func plate(at: Vector3, size: Vector2, colour: Color, depth := 0.08, onto: Node3D = null) -> MeshInstance3D:
	var corner := minf(size.x, size.y) * 0.18
	var made := Shapes.node(Shapes.plate(Vector3(size.x, size.y, depth), corner, depth * 0.35), Look.matte(colour), at)
	(onto if onto else _solid).add_child(made)
	return made


## Words across the wall for a moment.
func show_banner(words: String, colour: Color, wait := 0.0) -> void:
	if _banner:
		_banner.queue_free()
	_banner = Node3D.new()
	_banner.position.z = 0.8
	add_child(_banner)
	var size := Vector2(area.x * 0.72, area.y * 0.17)
	plate(Vector3.ZERO, size, colour, 0.18, _banner)
	text(words, Vector3(0, 0, 0.12), Vector2(size.x * 0.92, size.y * 0.5), Look.WHITE, HORIZONTAL_ALIGNMENT_CENTER, 1, _banner)
	var shown := _banner
	var show := create_tween()
	if still:
		show.tween_interval(BANNER_SECONDS)
	else:
		shown.scale = Vector3.ONE * 0.01
		show.tween_interval(wait)
		show.tween_property(shown, "scale", Vector3.ONE, 0.35).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
		show.tween_interval(BANNER_SECONDS)
		show.tween_property(shown, "scale", Vector3.ONE * 0.01, 0.2)
	show.tween_callback(shown.queue_free)
	shown.tree_exiting.connect(func():
		if _banner == shown:
			_banner = null)


## Scraps of paper that fly up from a place and fall.
func confetti(at: Vector3, colours: Array, amount := 60, force := 1.0) -> void:
	if not moves():
		return
	var scraps := CPUParticles3D.new()
	scraps.emitting = false
	scraps.one_shot = true
	scraps.explosiveness = 0.95
	scraps.amount = amount
	scraps.lifetime = 1.8
	scraps.mesh = Shapes.box(Vector3(0.09, 0.055, 0.01))
	scraps.material_override = Solid.coloured()
	scraps.direction = Vector3(0, 1, 0.35)
	scraps.spread = 55.0
	scraps.gravity = Vector3(0, -4.5, 0)
	scraps.initial_velocity_min = 1.5 * force
	scraps.initial_velocity_max = 4.2 * force
	scraps.particle_flag_rotate_y = true
	scraps.angular_velocity_min = -300.0
	scraps.angular_velocity_max = 300.0
	scraps.angle_max = 360.0
	var ramp := Gradient.new()
	ramp.interpolation_mode = Gradient.GRADIENT_INTERPOLATE_CONSTANT
	ramp.offsets = range(colours.size()).map(func(i): return float(i) / colours.size())
	ramp.colors = PackedColorArray(colours)
	scraps.color_initial_ramp = ramp
	scraps.position = at
	add_child(scraps)
	scraps.finished.connect(scraps.queue_free)
	scraps.emitting = true


func pop(part: Node3D, from := 0.2, seconds := 0.35, wait := 0.0) -> void:
	if not moves():
		return
	var full := part.scale
	part.scale = full * from
	var grow := part.create_tween()
	grow.tween_interval(wait)
	grow.tween_property(part, "scale", full, seconds).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)


static func points_text(points: int) -> String:
	return "1 Punkt" if points == 1 else "%d Punkte" % points
