class_name TeamDesk
extends Node3D
## One team behind its desk, with names, points and a lamp for everyone who is done. It fits itself
## into the place that the page keeps for the team.

const SEAT := 0.92
const DESK_HEIGHT := 1.0
const ROW_RISE := 0.62
const HEAD_ROOM := 2.0
const NAME_HEIGHT := 0.2
const COUNT_SECONDS := 0.8

var _team := ""
var _space := Vector2(4, 2)
var _players := []
var _figures := {}
var _names := {}
var _lamps := {}
var _notes := {}
var _beams := {}
var _seats := Node3D.new()
var _solid := Node3D.new()
var _points: Words
var _title: Words
var _shown_points := 0
var _counting: Tween
var _latest_points := 0
var _burst := FinaleConfetti.new()


func _init(team := "RED") -> void:
	_team = team
	add_child(_seats)
	add_child(_solid)
	add_child(_burst)


## `space` is the place for figures and desk in metres.
func fit(space: Vector2) -> void:
	_space = space
	if _players:
		_build()


func show_team(team: Dictionary, points: int, state: Dictionary) -> void:
	var players: Array = team.players
	if _who(players) != _who(_players) or not _title:
		_players = players.duplicate(true)
		_build()
		_shown_points = points
	_title.say(team.name)
	_latest_points = points
	_count_to(points, state.get("still", false))
	var spotlit: Array = _or_empty(state.get("spotlit"), [])
	var finished: Dictionary = _or_empty(state.get("finished"), {})
	var moods: Dictionary = _or_empty(state.get("moods"), {})
	var notes: Dictionary = _or_empty(state.get("notes"), {})
	for player: Dictionary in players:
		var nickname: String = player.nickname
		var lit := nickname in spotlit
		_names[nickname].modulate = Look.GOLD if lit else Look.WHITE
		_beams[nickname].visible = lit
		_lamps[nickname].visible = finished.has(nickname)
		_lamps[nickname].material_override = Look.lit(Look.GREEN if finished.get(nickname) else Look.RED)
		var note: Dictionary = _or_empty(notes.get(nickname), {})
		_notes[nickname].visible = note.get("says") != null
		_notes[nickname].say(str(note.get("says", "")))
		_show_mood(_figures[nickname], moods.get(nickname, "idle"))
		_figures[nickname].visible = player.connected and not note.get("out", false)


## Small confetti in the colour of the team for new points.
func cheer_for(points: int, still: bool) -> void:
	if still or not visible or points <= _latest_points:
		return
	_burst.position = Vector3(0, DESK_HEIGHT, 0)
	_burst.fountain(_team)


func _show_mood(figure: Figure, mood: String) -> void:
	if figure.mood == mood:
		return
	figure.mood = mood
	match mood:
		"happy":
			figure.play_once("cheer")
		"shocked", "sad":
			figure.play_once(mood)


func _count_to(points: int, still: bool) -> void:
	if _counting:
		_counting.kill()
	if still or not is_inside_tree() or points == _shown_points:
		_show_points(points)
		return
	_counting = create_tween()
	_counting.tween_method(_show_points, _shown_points, points, COUNT_SECONDS)


func _show_points(points: int) -> void:
	_shown_points = points
	_points.say(str(points))


func _build() -> void:
	for part in _seats.get_children() + _solid.get_children():
		part.free()
	for parts: Dictionary in [_figures, _names, _lamps, _notes, _beams]:
		parts.clear()
	var rows := _best_rows()
	var columns := ceili(maxf(_players.size(), 1) / float(rows))
	var width := maxf(columns, 2) * SEAT + 0.3
	scale = Vector3.ONE * _scale_with(rows)
	_solid.add_child(
		Shapes.node(Shapes.plate(Vector3(width, DESK_HEIGHT, 0.7), 0.14, 0.05), Look.matte(Look.TEAM[_team]), Vector3(0, DESK_HEIGHT / 2.0, 0))
	)
	_solid.add_child(
		Shapes.node(Shapes.plate(Vector3(width + 0.14, 0.09, 0.84), 0.04, 0.03), Look.matte(Look.WHITE, 0.3), Vector3(0, DESK_HEIGHT, 0))
	)
	var front := 0.36
	_solid.add_child(
		Shapes.node(Shapes.plate(Vector3(width - 0.16, 0.56, 0.04), 0.1, 0.015), Look.lit(Look.INK), Vector3(0, 0.35, front))
	)
	_title = Words.make(Vector2(width * 0.4, 0.4), 0.3, Look.TEAM_SOFT[_team])
	_title.position = Vector3(-width * 0.24, 0.35, front + 0.04)
	_points = Words.make(Vector2(width * 0.42, 0.55), 0.56, Look.GOLD)
	_points.position = Vector3(width * 0.22, 0.35, front + 0.04)
	_solid.add_child(_title)
	_solid.add_child(_points)
	for place in _players.size():
		_seat(_players[place], place, columns)


func _seat(player: Dictionary, place: int, columns: int) -> void:
	var row := place / columns
	var in_row := mini(columns, _players.size() - row * columns)
	var x := (place % columns - (in_row - 1) / 2.0) * SEAT
	var seat := Node3D.new()
	seat.position = Vector3(x, row * ROW_RISE, -0.6 - row * 0.75)
	_seats.add_child(seat)
	var nickname: String = player.nickname
	var figure := Figure.of_avatar(player.avatar, _team)
	figure.play("stand")
	seat.add_child(figure)
	var beam := Shapes.node(Shapes.rod(0.12, 0.6, 3.2), Look.beam(Color(1.0, 0.86, 0.45, 0.16)), Vector3(0, 1.6, 0))
	seat.add_child(beam)
	if row > 0:
		seat.add_child(Shapes.node(Shapes.box(Vector3(SEAT, ROW_RISE * row, 0.7)), Look.matte(Look.INK), Vector3(0, -ROW_RISE * row / 2.0, 0)))
	# Whoever stands in front has the name on the desk, the others above their heads.
	var label := Words.make(Vector2(SEAT - 0.08, NAME_HEIGHT * 1.3), NAME_HEIGHT, Look.WHITE, 2)
	label.outline_size = 14
	label.outline_modulate = Look.INK
	if row == 0:
		label.position = Vector3(x, 0.79, 0.4)
		_solid.add_child(label)
	else:
		label.position = Vector3(0, HEAD_ROOM - 0.1, 0.3)
		seat.add_child(label)
	label.say(nickname)
	var lamp := Shapes.node(Shapes.ball(0.07), Look.lit(Look.GREEN), Vector3(x, DESK_HEIGHT + 0.09, 0.2) if row == 0 else Vector3(0.38, HEAD_ROOM - 0.1, 0.3))
	(_solid if row == 0 else seat).add_child(lamp)
	var note := Words.make(Vector2(SEAT * 1.3, 0.5), 0.22, Look.INK, 2)
	note.outline_size = 40
	note.outline_modulate = Look.WHITE
	note.position = Vector3(0, HEAD_ROOM + 0.05, 0.4)
	seat.add_child(note)
	_figures[nickname] = figure
	_names[nickname] = label
	_lamps[nickname] = lamp
	_notes[nickname] = note
	_beams[nickname] = beam


# As many rows as make the figures largest: one below a broad wall, more beside a tall one.
func _best_rows() -> int:
	var best := 1
	for rows in range(1, clampi(_players.size(), 1, 4) + 1):
		if _scale_with(rows) > _scale_with(best) * 1.05:
			best = rows
	return best


func _scale_with(rows: int) -> float:
	var columns := ceili(maxf(_players.size(), 1) / float(rows))
	var needed := Vector2(maxf(columns, 2) * SEAT + 0.5, HEAD_ROOM + (rows - 1) * ROW_RISE)
	return minf(1.4, minf(_space.x / needed.x, _space.y / needed.y))


static func _who(players: Array) -> Array:
	return players.map(func(player): return [player.nickname, player.avatar])


static func _or_empty(value: Variant, empty: Variant) -> Variant:
	return empty if value == null else value
