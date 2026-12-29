class_name QuestionBoard
extends GameBoard
## The base of the question games. A game says in `step_of` which step its view shows and builds the
## whole picture in `build`; that happens again on every change.
##
## Movements go by the time since the step began, not by tweens, so a change in the middle of one,
## such as a player who is done, does not disturb it. After a reload everything stands at once.
##
## Places are rectangles in metres from the upper left corner of the area, y downwards. Where the page
## has controls on the wall, the picture takes `open_area`, the room that is left beside them.

const LONG_AGO := -1.0e9
const POP_SECONDS := 0.45
const BANNER_SECONDS := 2.6

## In front of the wall: plates, and the words on them.
const PLATE := 0.08
const BANNER_AT := 0.4

var view := {}
var solid := Node3D.new()
var open_area := Rect2()
var _step: Variant
var _step_began := 0.0
var _moves_began := LONG_AGO
var _moving: Array[Callable] = []
var _popped := {}
var _banner: Node3D
var _uncovered := 0
var _detail := {}


func _init() -> void:
	add_child(solid)


## What the view shows, such as the phase and the number of the question. A new step moves in.
func step_of(_view: Dictionary) -> Variant:
	return null


func build() -> void:
	pass


## Movements that never end, such as a turning cake.
func live(_seconds: float) -> void:
	pass


func arrange() -> void:
	if view:
		rebuild()


func show_view(new_view: Dictionary, _room: Dictionary) -> void:
	if new_view == view and detail == _detail:
		return
	_detail = detail.duplicate()
	var step: Variant = step_of(new_view)
	if view.is_empty() or step != _step:
		_step_began = now()
		_moves_began = LONG_AGO if view.is_empty() else _step_began
		_popped.clear()
	_step = step
	view = new_view
	rebuild()


func place_spots() -> void:
	if view:
		rebuild()


func rebuild() -> void:
	for part in solid.get_children():
		part.free()
	_moving.clear()
	_uncovered = uncovered()
	open_area = Rect2(Vector2.ZERO, area)
	build()
	_pose()


func _process(_delta: float) -> void:
	if view.is_empty():
		return
	if uncovered() != _uncovered:
		rebuild()
	_pose()
	if not still:
		live(now())


func _pose() -> void:
	for move in _moving:
		move.call()


func now() -> float:
	return Time.get_ticks_msec() / 1000.0


## Seconds since this step came up on this device, also after a reload.
func since_step() -> float:
	return now() - _step_began


# --- Movements ---------------------------------------------------------------------------------


## Calls `pose` with 0 to 1 while the movement runs, and with 1 from then on.
func move(pose: Callable, seconds: float, delay := 0.0) -> void:
	var began := _moves_began
	_moving.append(func(): pose.call(_progress_of(began + delay, seconds)))


## Grows from nothing, a little beyond its size and back.
func pop_in(node: Node3D, delay := 0.0) -> void:
	move(func(part: float): node.scale = Vector3.ONE * maxf(0.001, _springy(part)), POP_SECONDS, delay)


## Comes down onto its place.
func drop_in(node: Node3D, height: float, delay := 0.0) -> void:
	var place := node.position
	move(func(part: float):
		node.visible = part > 0.0
		node.position = place + Vector3.UP * height * (1.0 - ease(part, 0.4)), 0.5, delay)


## Turns over from its back, head first.
func turn_in(node: Node3D, delay := 0.0) -> void:
	move(func(part: float):
		node.visible = part > 0.0
		node.rotation.x = -PI / 2.0 * (1.0 - _springy(part)), 0.55, delay)


## A short jump of the part with this name, after `pop(name)`.
func jumps(node: Node3D, name_of_part: String) -> void:
	_moving.append(func():
		var part := _progress_of(_popped.get(name_of_part, LONG_AGO), POP_SECONDS)
		node.scale = Vector3.ONE * (1.0 + 0.3 * sin(part * PI)))


func pop(name_of_part: String) -> void:
	_popped[name_of_part] = now()


func _progress_of(began: float, seconds: float) -> float:
	return 1.0 if still else clampf((now() - began) / seconds, 0.0, 1.0)


static func _springy(part: float) -> float:
	var back := part - 1.0
	return 1.0 + 2.7 * back * back * back + 1.7 * back * back


# --- Places ------------------------------------------------------------------------------------


## A place given in parts of the free room.
func part_of_area(left: float, top: float, wide: float, high: float) -> Rect2:
	return Rect2(open_area.position + Vector2(left, top) * open_area.size, Vector2(wide, high) * open_area.size)


## Where the page has a control, without an area if it has none.
func control(spot_name: String) -> Rect2:
	var place := spot(spot_name)
	if not place.has_area():
		return Rect2()
	return Rect2(place.position.x + area.x / 2.0, area.y / 2.0 - place.end.y, place.size.x, place.size.y)


## The places of numbered controls such as option-0, option-1. Empty when one is missing.
func controls(beginning: String, numbers: Array) -> Array[Rect2]:
	var places: Array[Rect2] = []
	for number: int in numbers:
		var place := control("%s-%d" % [beginning, number])
		if not place.has_area():
			return []
		places.append(place)
	return places


## The room above and below some controls, over the whole width.
func above(places: Array[Rect2]) -> Rect2:
	var top := area.y
	for place in places:
		top = minf(top, place.position.y)
	return Rect2(0, 0, area.x, maxf(0.1, top))


func below(places: Array[Rect2]) -> Rect2:
	var bottom := 0.0
	for place in places:
		bottom = maxf(bottom, place.end.y)
	return Rect2(0, bottom, area.x, maxf(0.1, area.y - bottom))


## A question alone in a room above controls: the line that says what happens, and the words.
func headed(room_above: Rect2, line: String, says: Variant, colour := Look.WHITE) -> void:
	var high := room_above.size.y
	var line_height := minf(high * 0.26, area.y * 0.07)
	write(line, Rect2(room_above.position, Vector2(area.x, line_height)).grow_individual(-area.x * 0.03, 0, -area.x * 0.03, 0), line_height * 0.8, Look.SOFT)
	var rest := Rect2(area.x * 0.04, room_above.position.y + line_height, area.x * 0.92, high - line_height * 1.15)
	write("" if says == null else str(says), rest, minf(area.y * 0.1, rest.size.y * 0.7), colour, HORIZONTAL_ALIGNMENT_CENTER, 2)


func middle(place: Rect2, z := 0.0) -> Vector3:
	var centre := place.get_center()
	return Vector3(centre.x - area.x / 2.0, area.y / 2.0 - centre.y, z)


## Equal places in rows, the last row centred.
static func grid(place: Rect2, count: int, columns: int, gap: float, most_height := INF) -> Array[Rect2]:
	var places: Array[Rect2] = []
	if count == 0:
		return places
	columns = mini(columns, count)
	var rows := ceili(float(count) / columns)
	var size := Vector2(
		(place.size.x - gap * (columns - 1)) / columns,
		minf((place.size.y - gap * (rows - 1)) / rows, most_height)
	)
	var top := place.get_center().y - (rows * size.y + (rows - 1) * gap) / 2.0
	for i in count:
		var row := i / columns
		var in_row := mini(columns, count - row * columns)
		var left := place.get_center().x - (in_row * size.x + (in_row - 1) * gap) / 2.0
		places.append(Rect2(Vector2(left + (i % columns) * (size.x + gap), top + row * (size.y + gap)), size))
	return places


# --- Parts -------------------------------------------------------------------------------------


## Text in a place of the area.
func write(text: String, place: Rect2, height: float, colour := Look.WHITE, alignment := HORIZONTAL_ALIGNMENT_CENTER, lines := 1, z := 0.03) -> Words:
	var words := words_for(place.size, height, colour, alignment, lines)
	words.position = middle(place, z)
	words.say(text)
	solid.add_child(words)
	return words


static func words_for(size: Vector2, height: float, colour := Look.WHITE, alignment := HORIZONTAL_ALIGNMENT_CENTER, lines := 1) -> Words:
	var words := Words.make(size, minf(height, size.y), colour, lines)
	words.horizontal_alignment = alignment
	return words


## An empty holder in the middle of a place, for a part that moves as a whole.
func holder(place: Rect2, z := PLATE / 2.0) -> Node3D:
	var node := Node3D.new()
	node.position = middle(place, z)
	solid.add_child(node)
	return node


## A plate with round corners around the origin of `parent`; its front is at PLATE / 2.
static func plate(parent: Node3D, size: Vector2, colour: Color, at := Vector3.ZERO) -> MeshInstance3D:
	var corner := minf(minf(size.x, size.y) * 0.22, 0.12)
	var part := Shapes.node(Shapes.plate(Vector3(size.x, size.y, PLATE), corner, 0.02), Look.matte(colour), at)
	parent.add_child(part)
	return part


## A golden frame behind a plate.
static func ring(parent: Node3D, size: Vector2, colour := Look.GOLD) -> MeshInstance3D:
	return plate(parent, size + Vector2.ONE * 0.07, colour, Vector3(0, 0, -0.03))


## Words on a plate; `at` is their middle on it.
static func label(parent: Node3D, text: String, size: Vector2, height: float, at := Vector2.ZERO, colour := Look.WHITE, alignment := HORIZONTAL_ALIGNMENT_CENTER, lines := 1) -> Words:
	var words := words_for(size, height, colour, alignment, lines)
	words.position = Vector3(at.x, at.y, PLATE / 2.0 + 0.012)
	words.say(text)
	parent.add_child(words)
	return words


## A tick in relief; the fonts have none.
static func tick(parent: Node3D, size: float, at: Vector2, colour := Look.GREEN) -> Node3D:
	var node := Node3D.new()
	node.position = Vector3(at.x, at.y, PLATE / 2.0 + size * 0.1)
	for beam: Array in [[size * 0.5, -PI / 4.0, Vector2(-0.28, -0.12)], [size * 0.95, PI / 3.4, Vector2(0.14, 0.05)]]:
		var part := Shapes.node(Shapes.box(Vector3(beam[0], size * 0.2, size * 0.2)), Look.matte(colour))
		part.rotation.z = beam[1]
		part.position = Vector3(beam[2].x, beam[2].y, 0) * size
		node.add_child(part)
	parent.add_child(node)
	return node


## The line above the question.
func caption(text: String, colour := Look.SOFT) -> Words:
	return write(text, part_of_area(0.03, 0.015, 0.94, 0.065), open_area.size.y * 0.055, colour)


## Why there is nothing to play.
func only(text: String) -> void:
	write(text, part_of_area(0.08, 0.2, 0.84, 0.6), open_area.size.y * 0.12, Look.WHITE, HORIZONTAL_ALIGNMENT_CENTER, 3)


## The question fills the wall as long as there is nothing else, and then moves up.
func question(text: Variant, place: Rect2, height: float, lines := 3) -> Words:
	return write("" if text == null else str(text), place, height, Look.WHITE, HORIZONTAL_ALIGNMENT_CENTER, lines)


## A lamp for each player, lit once done, with the number below. `players` are of the view.
func lamps(players: Array, done: Array, place: Rect2) -> void:
	var height := place.size.y
	var step := minf(height * 0.75, place.size.x * 0.9 / maxi(1, players.size()))
	var radius := step * 0.3
	for i in players.size():
		var player: Dictionary = players[i]
		var lit := done.has(player.nickname)
		var lamp := Node3D.new()
		lamp.position = middle(place, radius * 0.6) + Vector3((i - (players.size() - 1) / 2.0) * step, height * 0.22, 0)
		solid.add_child(lamp)
		var foot := Shapes.node(Shapes.rod(radius * 1.25, radius * 1.25, 0.04), Look.matte(Look.TEAM[player.team]), Vector3(0, 0, -radius * 0.5))
		foot.rotation.x = PI / 2.0
		lamp.add_child(foot)
		lamp.add_child(Shapes.node(Shapes.ball(radius), Look.lit(Look.GOLD) if lit else Look.matte(DARK_LAMP)))
		jumps(lamp, player.nickname)
	var words := Rect2(place.position + Vector2(0, height * 0.55), Vector2(place.size.x, height * 0.45))
	write("%d von %d sind fertig" % [done.size(), players.size()], words, height * 0.36, Look.SOFT)


const DARK_LAMP := Color("2b2a55")


# --- Suspense: the answers of all players, one after the other ----------------------------------


## How many answers are open by now, as the page counts them.
func uncovered() -> int:
	var suspense: Variant = view.get("suspense")
	if suspense == null:
		return 0
	var opened := 1 + int(since_step() * 1000.0 / maxf(1.0, suspense.millisPerAnswer))
	return mini(opened, suspense.answers.size())


## `shown` writes an answer as the game wants it.
func suspense_cards(place: Rect2, shown := func(text): return text) -> void:
	var suspense: Dictionary = view.suspense
	var answers: Array = suspense.answers
	var columns := 1 if answers.size() <= 3 else 2 if answers.size() <= 8 else 3
	var places := grid(place, answers.size(), columns, open_area.size.y * 0.025, open_area.size.y * 0.15)
	for i in answers.size():
		var answer: Dictionary = answers[i]
		var size := places[i].size
		var open := i < _uncovered
		var card := holder(places[i])
		plate(card, size, Look.PANEL if open else Look.PANEL_QUIET)
		plate(card, Vector2(size.y * 0.16, size.y * 0.7), Look.TEAM[answer.team], Vector3(-size.x / 2.0 + size.y * 0.22, 0, 0.02))
		var room_for_words := size.x - size.y * 0.7
		var left := -size.x / 2.0 + size.y * 0.42
		label(card, answer.nickname, Vector2(room_for_words * 0.44, size.y * 0.8), size.y * 0.42, Vector2(left + room_for_words * 0.22, 0), Look.TEAM_SOFT[answer.team], HORIZONTAL_ALIGNMENT_LEFT)
		label(card, shown.call(answer.text) if open else "?", Vector2(room_for_words * 0.52, size.y * 0.86), size.y * 0.5, Vector2(left + room_for_words * 0.74, 0), Look.WHITE, HORIZONTAL_ALIGNMENT_RIGHT, 2)
		if i == _uncovered - 1 and i > 0:
			var opened: float = _step_began + i * suspense.millisPerAnswer / 1000.0
			_moving.append(func(): card.rotation.x = -PI / 2.0 * (1.0 - _springy(_progress_of(opened, 0.5))))


# --- Over the whole wall -------------------------------------------------------------------------


## A sign that comes to the front for a moment.
func banner(text: String, colour := Look.GOLD, ink := Look.INK) -> void:
	if _banner:
		_banner.queue_free()
	_banner = Node3D.new()
	_banner.position.z = BANNER_AT
	add_child(_banner)
	var size := Vector2(area.x * 0.76, open_area.size.y * 0.24)
	plate(_banner, size, colour)
	label(_banner, text, size * Vector2(0.92, 0.84), size.y * 0.38, Vector2.ZERO, ink, HORIZONTAL_ALIGNMENT_CENTER, 2)
	var show := create_tween()
	if not still:
		_banner.scale = Vector3.ONE * 0.2
		show.tween_property(_banner, "scale", Vector3.ONE, 0.35).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	show.tween_interval(BANNER_SECONDS)
	show.tween_callback(_banner.queue_free)


# --- Words of the games ------------------------------------------------------------------------


static func points_of_both(points: Dictionary) -> String:
	return "Rot %d · Blau %d" % [points.get("RED", 0), points.get("BLUE", 0)]


static func names_of(players: Array) -> String:
	return ", ".join(players.map(func(player): return player if player is String else player.nickname))


## 12345 as 12.345.
static func grouped(value: float) -> String:
	var digits := str(absi(roundi(value)))
	var parts := PackedStringArray()
	while digits.length() > 3:
		parts.insert(0, digits.right(3))
		digits = digits.left(-3)
	parts.insert(0, digits)
	return ("-" if value < 0 else "") + ".".join(parts)
