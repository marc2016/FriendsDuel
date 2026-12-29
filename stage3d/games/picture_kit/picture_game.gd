class_name PictureGame
extends GameBoard
## The base of the picture and map games: draws its parts anew with every view that changes them,
## in a size that follows the wall, and has the pieces and movements that these games share.

const TEAMS := ["RED", "BLUE"]
const CONFETTI := [Look.GOLD, Look.RED_SOFT, Look.BLUE_SOFT, Look.GREEN, Look.WHITE]

## A length that fits every wall: a part of its height, or of its width when that is short.
var unit := 4.0

var _view := {}
var _room := {}
var _drawn_detail := {}


func arrange() -> void:
	unit = minf(area.x / 1.5, area.y)
	if _view:
		_draw({})


func show_view(view: Dictionary, room: Dictionary) -> void:
	var before := _view
	_view = view
	_room = room
	# The state comes for every mood of a figure, too, and must not cut off what moves.
	if before == view and _drawn_detail == detail:
		return
	_drawn_detail = detail
	_draw(before)


## The controls of the page have moved, and what lies below them moves along.
func place_spots() -> void:
	if _view:
		_draw({})


## A place of the page, for something that is drawn `z` in front of the board: seen from the camera
## it covers the same part of the screen.
func raised(place: Rect2, z: float) -> Rect2:
	var camera := get_viewport().get_camera_3d() if is_inside_tree() else null
	if not camera:
		return place
	var eye := to_local(camera.global_position)
	var nearer := (eye.z - z) / eye.z
	var middle := Vector2(eye.x, eye.y)
	return Rect2(middle + (place.position - middle) * nearer, place.size * nearer)


## Draws the view. `_before` is the last one, or empty when everything has to be built.
func _draw(_before: Dictionary) -> void:
	pass


## The player at this device, or "" on a television.
func own_name() -> String:
	for team: Dictionary in _room.get("teams", []):
		for player: Dictionary in team.get("players", []):
			if player.get("self", false):
				return player.nickname
	return ""


func upright() -> bool:
	return area.x < area.y * 1.05


func whole(margin := 0.02) -> Rect2:
	return Rect2(-area / 2.0, area).grow(-unit * margin)


## The place of the picture and of what stands beside it, or below it on an upright screen. `share` is
## the part of the width for the picture, `foot` the height that stays free at the bottom.
func halves(share: float, foot := 0.0) -> Array[Rect2]:
	var place := whole(0.03)
	place.position.y += foot
	place.size.y -= foot
	if upright():
		var high := place.size.y * 0.58
		return [
			Rect2(place.position.x, place.end.y - high, place.size.x, high),
			Rect2(place.position, Vector2(place.size.x, place.size.y * 0.4)),
		]
	var picture := Rect2(place.position, Vector2(area.x * share, place.size.y))
	var left := picture.end.x + unit * 0.05
	return [picture, Rect2(left, place.position.y, place.end.x - left, place.size.y)]


static func clear(parent: Node) -> void:
	for part in parent.get_children():
		parent.remove_child(part)
		part.queue_free()


# Pieces

static func write(
	parent: Node3D, at: Vector2, size: Vector2, words: String, colour := Look.WHITE,
	alignment := HORIZONTAL_ALIGNMENT_CENTER, lines := 1, z := 0.03
) -> Words:
	# Fewer lines than allowed may give larger letters.
	var label: Words
	for count in range(1, lines + 1):
		var next := Words.make(size, size.y / (count * Words.LINE_HEIGHT), colour, count)
		next.horizontal_alignment = alignment
		next.say(words)
		if not label or next.pixel_size > label.pixel_size:
			if label:
				label.free()
			label = next
		else:
			next.free()
	if lines > 1:
		label.text = _broken_at_hyphens(label)
	label.position = Vector3(at.x, at.y, z)
	parent.add_child(label)
	return label


# In the browser Godot has no rules of languages: it would break "Guggenheim-Museum" at any letter.
static func _broken_at_hyphens(label: Words) -> String:
	var wide := func(part: String) -> bool:
		return label.font.get_string_size(part, HORIZONTAL_ALIGNMENT_LEFT, -1, label.font_size).x > label.width
	var words := label.text.split(" ")
	for i in words.size():
		var hyphen := words[i].rfind("-")
		if not wide.call(words[i]):
			continue
		while hyphen > 0 and wide.call(words[i].left(hyphen + 1)):
			hyphen = words[i].rfind("-", hyphen - 1)
		if hyphen > 0 and hyphen < words[i].length() - 1:
			words[i] = words[i].insert(hyphen + 1, "\n")
	return " ".join(words)


## A plate that lies on the wall, or on what is `z` in front of it.
static func board(parent: Node3D, at: Vector2, size: Vector2, colour: Color, depth := 0.08, z := 0.0) -> MeshInstance3D:
	var mesh := Shapes.plate(Vector3(size.x, size.y, depth), size.y * 0.24, minf(depth * 0.4, 0.03))
	var plate := Shapes.node(mesh, Look.matte(colour), Vector3(at.x, at.y, z + depth / 2.0))
	parent.add_child(plate)
	return plate


## Words on a plate as wide as they need; the node turns and grows around its middle.
static func sign_of(
	parent: Node3D, at: Vector2, size: Vector2, words: String, colour: Color, ink := Look.WHITE, lines := 1
) -> Node3D:
	var node := Node3D.new()
	node.position = Vector3(at.x, at.y, 0.0)
	parent.add_child(node)
	var label := write(node, Vector2.ZERO, size * Vector2(0.9, 0.72), words, ink, HORIZONTAL_ALIGNMENT_CENTER, lines, 0.1)
	var wide := size.x
	if lines == 1:
		var line := label.font.get_string_size(label.text, HORIZONTAL_ALIGNMENT_LEFT, -1, Words.GLYPH_PIXELS)
		wide = minf(size.x, line.x * label.pixel_size + size.y * 0.8)
	board(node, Vector2.ZERO, Vector2(wide, size.y), colour)
	return node


## The golden sign with a number, such as the points that can be won. Returns the words of the number.
static func counter(parent: Node3D, at: Vector2, size: Vector2, title: String, number: int) -> Words:
	var node := Node3D.new()
	node.position = Vector3(at.x, at.y, 0.0)
	parent.add_child(node)
	board(node, Vector2.ZERO, size, Look.GOLD, 0.14)
	board(node, Vector2.ZERO, size - Vector2.ONE * size.y * 0.1, Look.INK, 0.03, 0.13)
	write(node, Vector2(0, size.y * 0.3), Vector2(size.x * 0.85, size.y * 0.2), title, Look.SOFT, HORIZONTAL_ALIGNMENT_CENTER, 1, 0.18)
	return write(node, Vector2(0, -size.y * 0.1), Vector2(size.x * 0.85, size.y * 0.62), str(number), Look.GOLD, HORIZONTAL_ALIGNMENT_CENTER, 1, 0.18)


## Sets parts below each other in the middle of a place. Each is [height, func(at, size)]; when they
## are too high together, all shrink alike.
static func stack(place: Rect2, parts: Array, gap: float) -> void:
	var total := gap * (parts.size() - 1)
	for part: Array in parts:
		total += part[0]
	var shrink := minf(1.0, place.size.y / maxf(total, 0.001))
	var y := place.get_center().y + total * shrink / 2.0
	for part: Array in parts:
		var height: float = part[0] * shrink
		part[1].call(Vector2(place.get_center().x, y - height / 2.0), Vector2(place.size.x, height))
		y -= height + gap * shrink


## Only words, for a round without content or after its last picture.
func notice(parent: Node3D, title: String, below := "") -> void:
	write(parent, Vector2(0, unit * 0.08), Vector2(area.x * 0.9, unit * 0.28), title, Look.GOLD, HORIZONTAL_ALIGNMENT_CENTER, 2)
	if below:
		write(parent, Vector2(0, -unit * 0.16), Vector2(area.x * 0.9, unit * 0.1), below)


static func scores_of(points: Dictionary) -> String:
	return " · ".join(TEAMS.map(func(team): return "%s %d" % [Look.TEAM_NAMES[team], points.get(team, 0)]))


static func points_text(points: int) -> String:
	return "1 Punkt" if points == 1 else "%d Punkte" % points


# Movements; with reduced motion everything is in its place at once.

func pop(node: Node3D, delay := 0.0) -> void:
	if still or not node or not node.is_inside_tree():
		return
	node.scale = Vector3.ONE * 0.01
	var move := node.create_tween()
	move.tween_interval(delay + 0.001)
	move.tween_property(node, "scale", Vector3.ONE, 0.45).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)


## Turns a part to the front like a tile of the show.
func flip(node: Node3D, delay := 0.0) -> void:
	if still or not node or not node.is_inside_tree():
		return
	node.rotation.x = -PI / 2.0
	var move := node.create_tween()
	move.tween_interval(delay + 0.001)
	move.tween_property(node, "rotation:x", 0.0, 0.5).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)


## Paper snippets that burst out of a place and fall.
func confetti(at: Vector3, colours: Array = CONFETTI) -> void:
	if still or not is_inside_tree():
		return
	var snippets := CPUParticles3D.new()
	var paper := BoxMesh.new()
	paper.size = Vector3(0.09, 0.055, 0.01) * unit / 4.0
	var material := StandardMaterial3D.new()
	material.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	material.vertex_color_use_as_albedo = true
	paper.material = material
	var ramp := Gradient.new()
	ramp.interpolation_mode = Gradient.GRADIENT_INTERPOLATE_CONSTANT
	ramp.offsets = PackedFloat32Array(range(colours.size()).map(func(i): return float(i) / colours.size()))
	ramp.colors = PackedColorArray(colours)
	snippets.mesh = paper
	snippets.color_initial_ramp = ramp
	snippets.position = at
	snippets.amount = 90
	snippets.lifetime = 1.8
	snippets.one_shot = true
	snippets.explosiveness = 0.95
	snippets.direction = Vector3(0, 1, 0.25)
	snippets.spread = 70.0
	snippets.initial_velocity_min = unit * 0.4
	snippets.initial_velocity_max = unit * 1.1
	snippets.gravity = Vector3(0, -unit * 1.3, 0)
	snippets.particle_flag_rotate_y = true
	snippets.angle_max = 360.0
	snippets.angular_velocity_min = -400.0
	snippets.angular_velocity_max = 400.0
	snippets.finished.connect(snippets.queue_free)
	add_child(snippets)
	snippets.emitting = true
