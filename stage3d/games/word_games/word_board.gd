class_name WordBoard
extends GameBoard
## The base of the word and role games: lays plates and words out on the wall and moves them.
##
## A board draws itself anew in `build()` whenever its view changes. Places are rectangles in metres
## from the upper left corner of the surface, y downwards, as on a page. What an effect moves gets a
## name with `group`; `play` comes after the view it belongs to, so the group is already there.

const PAPER := Color("fff6e0")
const PAPER_INK := Color("2a2358")
const BANNER_SECONDS := 2.6

var view := {}
var room := {}
## The nickname of the player at this screen; empty on a television.
var me := ""

var _solid := Node3D.new()
var _groups := {}
var _banner: Node3D
var _shown := []


func _init() -> void:
	add_child(_solid)


func arrange() -> void:
	if view:
		_build_anew()


func show_view(new_view: Dictionary, new_room: Dictionary) -> void:
	var own := own_name_in(new_room)
	var shown := [new_view, own, _allowed_in(new_room)]
	# The page sends the state on every change of the room, most of which leave the game as it is.
	if shown == _shown:
		detail_changed()
		return
	_shown = shown.duplicate(true)
	var before := view
	view = new_view
	room = new_room
	me = own
	if before != view:
		changed(before)
	_build_anew()


## Draws the view. Everything drawn before is gone already.
func build() -> void:
	pass


## Called when at most `detail` differs, which nobody sends but the own hand.
func detail_changed() -> void:
	pass


## Called before `build` with the view that was shown until now, empty at the start.
func changed(_before: Dictionary) -> void:
	pass


func on_television() -> bool:
	return me.is_empty()


func may(action: String) -> bool:
	return action in _allowed_in(room)


## A part of its own around `place`, so that an effect can move it.
func group(id: String, place: Rect2, z := 0.05) -> Node3D:
	var part := Node3D.new()
	part.position = _spot(place, z)
	_solid.add_child(part)
	_groups[id] = part
	return part


func part_named(id: String) -> Node3D:
	return _groups.get(id)


## A plate with round corners. Inside a group its place is still that on the surface.
func plate(place: Rect2, colour: Color, parent: Node3D = null, z := 0.0, depth := 0.08) -> MeshInstance3D:
	var size := Vector3(snappedf(place.size.x, 0.01), snappedf(place.size.y, 0.01), depth)
	var solid := Shapes.node(Shapes.plate(size, place.size.y * 0.18, 0.025), Look.matte(colour))
	_put(solid, place, parent, z)
	return solid


## Words that fit their place; `height` is the largest height of a letter.
func write(text: String, place: Rect2, height: float, colour := Look.WHITE, parent: Node3D = null, align := HORIZONTAL_ALIGNMENT_CENTER, lines := 1, z := 0.06) -> Words:
	var words := Words.make(place.size, height, colour, lines)
	words.horizontal_alignment = align
	_put(words, place, parent, z)
	words.say(text)
	return words


func put(part: Node3D, place: Rect2, parent: Node3D = null, z := 0.06) -> void:
	_put(part, place, parent, z)


## The part jumps up for a moment.
func pop(id: String) -> void:
	var part := part_named(id)
	if still or not part or not is_inside_tree():
		return
	part.scale = Vector3.ONE * 0.6
	var jump := part.create_tween()
	jump.tween_property(part, "scale", Vector3.ONE, 0.4).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)


## The part flies to its place from the middle of `from`.
func fly_in(id: String, from: Rect2) -> void:
	var part := part_named(id)
	if still or not part or not is_inside_tree():
		return
	var goal := part.position
	part.position = _spot(from, 0.45)
	part.rotation.z = 0.35
	var flight := part.create_tween().set_parallel()
	flight.tween_property(part, "position", goal, 0.55).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	flight.tween_property(part, "rotation:z", 0.0, 0.55).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)


## The part turns its face to the camera, after `delay` seconds.
func turn_up(id: String, delay := 0.0) -> void:
	var part := part_named(id)
	if still or not part or not is_inside_tree():
		return
	part.rotation.y = -PI / 2.0
	var turn := part.create_tween()
	turn.tween_property(part, "rotation:y", 0.0, 0.5).set_delay(delay).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)


## A line across the whole game that goes away by itself. It says nothing that the view lacks.
func announce(text: String, colour: Color, seconds := BANNER_SECONDS) -> void:
	if _banner:
		_banner.queue_free()
	_banner = Node3D.new()
	_banner.position.z = 0.42
	add_child(_banner)
	var size := Vector2(area.x * 0.8, area.y * 0.28)
	_banner.add_child(Shapes.node(Shapes.plate(Vector3(size.x, size.y, 0.12), 0.25, 0.05), Look.matte(colour)))
	var words := Words.make(size * Vector2(0.92, 0.84), size.y * 0.5, Look.WHITE, 2)
	words.position.z = 0.09
	words.say(text)
	_banner.add_child(words)
	if not is_inside_tree():
		return
	var show := _banner.create_tween()
	if not still:
		_banner.scale = Vector3.ONE * 0.2
		show.tween_property(_banner, "scale", Vector3.ONE, 0.3).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	show.tween_interval(seconds)
	show.tween_callback(_banner.queue_free)


## Rectangles for `count` equal parts in rows of `columns`, with a gap between them.
static func grid(place: Rect2, count: int, columns: int, gap: float, most_height := INF) -> Array[Rect2]:
	var places: Array[Rect2] = []
	if count == 0:
		return places
	var rows := ceili(count / float(columns))
	var size := Vector2(
		(place.size.x - gap * (columns - 1)) / columns,
		minf(most_height, (place.size.y - gap * (rows - 1)) / rows)
	)
	for i in count:
		# A last row that is not full stands in the middle.
		var in_row := mini(columns, count - i / columns * columns)
		var indent := (columns - in_row) * (size.x + gap) / 2.0
		places.append(Rect2(place.position + Vector2(indent + (i % columns) * (size.x + gap), i / columns * (size.y + gap)), size))
	return places


# Moves rows that do not need the whole height to the middle of their place.
static func _in_the_middle(place: Rect2, places: Array[Rect2]) -> Array[Rect2]:
	var spare := place.end.y - places[-1].end.y if places else 0.0
	for i in places.size():
		places[i].position.y += spare / 2.0
	return places


static func own_name_in(any_room: Dictionary) -> String:
	for team: Dictionary in any_room.get("teams", []):
		for player: Dictionary in team.get("players", []):
			if player.get("self", false):
				return player.nickname
	return ""


static func points_of(points: Dictionary, team: String) -> int:
	return int(points.get(team, 0))


static func both_teams(points: Dictionary) -> String:
	return "Rot %d · Blau %d" % [points_of(points, "RED"), points_of(points, "BLUE")]


static func _allowed_in(any_room: Dictionary) -> Array:
	var match_now: Variant = any_room.get("match")
	var round_now: Variant = match_now.get("round") if match_now else null
	return round_now.get("allowedActions", []) if round_now else []


func _build_anew() -> void:
	for part in _solid.get_children():
		part.free()
	_groups.clear()
	build()


func _put(part: Node3D, place: Rect2, parent: Node3D, z: float) -> void:
	part.position = _spot(place, z)
	if parent:
		part.position -= Vector3(parent.position.x, parent.position.y, 0.0)
	(parent if parent else _solid).add_child(part)


func _spot(place: Rect2, z: float) -> Vector3:
	var middle := place.get_center()
	return Vector3(middle.x - area.x / 2.0, area.y / 2.0 - middle.y, z)
