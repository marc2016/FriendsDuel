class_name CardGolf
extends DrawnBoard
## Kartengolf: the hole from above with every ball, and the strokes beside it.

const BALLS := {"RED": Color("ff6b7b"), "BLUE": Color("5fb0ff")}
## Balls on one field lie beside each other, in shares of the field.
const BESIDE := [[0.0, 0.0], [0.24, -0.16], [-0.24, -0.16], [0.24, 0.2], [-0.24, 0.2]]
const RULES := [["Fairway", "genau die Zahl"], ["Rough", "ein Feld weniger"], ["Bunker", "nur die halbe Weite"], ["Grün", "auch kürzer"]]

var _view := {}
var _self := ""
var _course := Node3D.new()
var _panel := Node3D.new()
var _balls := {}
var _flag: Node3D
var _scores_shown := ""
var _time := 0.0


func _init() -> void:
	super()
	add_child(_course)
	add_child(_panel)


func arrange() -> void:
	var place := course_place()
	var size := place.size.y / GolfCourse.ROWS
	_course.scale = Vector3.ONE * size
	_course.position = Vector3(place.get_center().x, place.get_center().y, 0.02)
	_scores_shown = ""
	if _view:
		_show_panel()


## The course on the wall: where the page has it, or on the left of a television.
func course_place() -> Rect2:
	if field.has_area():
		return field
	var high := minf(area.y * 0.94, area.x * 0.5 * GolfCourse.ROWS / GolfCourse.COLUMNS)
	var wide := high * GolfCourse.COLUMNS / GolfCourse.ROWS
	var panel := minf(area.x - wide - area.x * 0.06, wide * 1.25)
	return Rect2(-(wide + panel + area.x * 0.03) / 2.0, -high / 2.0, wide, high)


func show_view(view: Dictionary, room: Dictionary) -> void:
	var fresh: bool = _view.get("holeNumber") != view.holeNumber or _view.get("rows") != view.rows
	_view = view
	_self = self_in(room)
	if fresh:
		_build_course()
	_show_balls(fresh)
	_show_panel()


func play(effect: Dictionary) -> void:
	match effect.type:
		"struck":
			if effect.intoBunker and _balls.has(effect.player):
				_later(0.7, func(): _puff(effect.player))
		"holed":
			_later(0.9, func(): confetti(_course.transform * (_cup() + Vector3(0, 0, 0.5)), [Look.GOLD, Look.WHITE, Look.GREEN], 40, 0.8))
		"scored":
			var colours := [Look.GOLD]
			for team: String in effect.winners:
				colours.append(Look.TEAM[team])
			_later(1.1, func():
				for side in [-0.35, 0.35]:
					confetti(Vector3(area.x * side, -area.y * 0.3, 0.6), colours, 70, 1.4))


func _process(delta: float) -> void:
	if _flag and not still:
		_time += delta
		_flag.get_node("Cloth").rotation.y = sin(_time * 2.6) * 0.45


func _later(seconds: float, what: Callable) -> void:
	if moves():
		var wait := create_tween()
		wait.tween_interval(seconds)
		wait.tween_callback(what)


func _build_course() -> void:
	for part in _course.get_children():
		_course.remove_child(part)
		part.queue_free()
	_balls.clear()
	_course.add_child(GolfCourse.build(_view.rows, _view.cup, _view.tee))
	_flag = GolfCourse.flag(int(_view.cup.row) == 0)
	_flag.position = _cup()
	_course.add_child(_flag)
	pop(_flag, 0.05, 0.5, 0.3)


func _cup() -> Vector3:
	return _on_ground(_view.cup, 0)


func _on_ground(at: Dictionary, beside: int) -> Vector3:
	var shift: Array = BESIDE[beside % BESIDE.size()]
	var place := GolfCourse.place(at.column + shift[0], at.row + shift[1])
	place.z = GolfCourse.height(_view.rows, at.column, at.row)
	return place


func _show_balls(fresh: bool) -> void:
	var players: Array = _view.players
	var names := players.map(func(player): return player.nickname)
	for gone in _balls.keys().filter(func(each): return each not in names):
		_balls[gone].queue_free()
		_balls.erase(gone)
	var lying := players.filter(func(player): return player.state != "HOLED")
	for player: Dictionary in players:
		var known: bool = _balls.has(player.nickname)
		if not known:
			var made := GolfBall.new()
			made.build(Look.GOLD if player.nickname == _self else BALLS[player.team])
			_course.add_child(made)
			_balls[player.nickname] = made
		var ball: GolfBall = _balls[player.nickname]
		var into_cup: bool = player.state == "HOLED"
		var together := lying.filter(func(other): return other.ball == player.ball)
		var place := maxi(0, together.find(player))
		var struck: bool = known and not fresh and int(player.strokes) != ball.strokes
		var to := _cup() if into_cup else _on_ground(player.ball, place)
		if struck or not known or ball.holed != into_cup:
			ball.go(to, into_cup, struck and moves())
		elif not into_cup and not ball.position.is_equal_approx(to) and not (ball._flight and ball._flight.is_running()):
			ball.position = to
		ball.strokes = int(player.strokes)
		var column := int(player.ball.column)
		var aside := 0.55 if column == 0 else (-0.55 if column == GolfCourse.COLUMNS - 1 else 0.0)
		ball.show_name("" if into_cup else name_of(player, together, _self), int(player.ball.row) == 0, aside)


## A field has room for one name only.
static func name_of(player: Dictionary, together: Array, own: String) -> String:
	var first: Dictionary = together[0]
	for each: Dictionary in together:
		if each.nickname == own:
			first = each
	if player != first:
		return ""
	var said: String = "Du" if first.nickname == own else first.nickname
	return said if together.size() == 1 else "%s +%d" % [said, together.size() - 1]


func _puff(player: String) -> void:
	if _balls.has(player):
		confetti(_course.transform * (_balls[player].position + Vector3(0, 0, 0.2)), [Color("f0d58a"), Color("cfae5c")], 24, 0.5)


func _show_panel() -> void:
	_panel.visible = not field.has_area()
	if field.has_area():
		return
	var shown := JSON.stringify([_view.holeNumber, _view.result, _view.players.map(func(p): return [p.nickname, p.strokes, p.cardsLeft, p.state])])
	if shown == _scores_shown:
		return
	_scores_shown = shown
	for part in _panel.get_children():
		_panel.remove_child(part)
		part.queue_free()
	var course := course_place()
	var left := course.end.x + area.x * 0.035
	var wide := minf(area.x / 2.0 - left - area.x * 0.01, course.size.x * 1.25)
	var middle := left + wide / 2.0
	var h := area.y
	var top := course.end.y
	text("Loch %d von %d" % [_view.holeNumber, _view.holeCount], Vector3(middle, top - h * 0.03, 0.03), Vector2(wide, h * 0.05), Look.SOFT, HORIZONTAL_ALIGNMENT_CENTER, 1, _panel)
	plate(Vector3(middle, top - h * 0.12, 0.05), Vector2(wide, h * 0.1), Look.PANEL, 0.1, _panel)
	text("Par %d" % _view.par, Vector3(middle, top - h * 0.12, 0.13), Vector2(wide * 0.9, h * 0.075), Look.GOLD, HORIZONTAL_ALIGNMENT_CENTER, 1, _panel)
	var players: Array = _view.players.duplicate()
	var result: Variant = _view.result
	if result:
		players.sort_custom(func(one, other): return one.strokes < other.strokes)
	var foot := h * 0.24
	var from := top - h * 0.195
	var row := minf((from - course.position.y - foot) / maxi(players.size(), 1), h * 0.085)
	for i in players.size():
		_score_row(players[i], Vector3(middle, from - row * (i + 0.5), 0.04), Vector2(wide, row * 0.86), result != null)
	var y := from - row * players.size() - h * 0.035
	if result:
		text(result_text(result), Vector3(middle, y - h * 0.03, 0.03), Vector2(wide, h * 0.052), Look.GOLD, HORIZONTAL_ALIGNMENT_CENTER, 1, _panel)
		text(averages_text(result), Vector3(middle, y - h * 0.1, 0.03), Vector2(wide, h * 0.04), Look.WHITE, HORIZONTAL_ALIGNMENT_CENTER, 1, _panel)
		return
	for i in RULES.size():
		var line := y - h * 0.047 * i
		text(RULES[i][0], Vector3(left + wide * 0.16, line, 0.03), Vector2(wide * 0.32, h * 0.038), Look.WHITE, HORIZONTAL_ALIGNMENT_LEFT, 1, _panel)
		text(RULES[i][1], Vector3(left + wide * 0.67, line, 0.03), Vector2(wide * 0.64, h * 0.038), Look.SOFT, HORIZONTAL_ALIGNMENT_LEFT, 1, _panel)


func _score_row(player: Dictionary, at: Vector3, size: Vector2, done: bool) -> void:
	plate(at, size, Look.PANEL_QUIET, 0.06, _panel)
	var left := at.x - size.x / 2.0
	plate(Vector3(left + size.y * 0.12, at.y, at.z + 0.02), Vector2(size.y * 0.24, size.y), Look.TEAM[player.team], 0.07, _panel)
	var letters := size.y * 0.66
	var cards: bool = player.state == "PLAYING" and not done
	var right := at.x + size.x / 2.0 - size.y * 0.3
	if cards:
		var hand := Solid.new()
		for i in 5:
			var card := Vector3(right - size.y * 0.36 * (4 - i) - size.y * 0.1, at.y, at.z + 0.05)
			hand.put(Shapes.box(Vector3(size.y * 0.27, size.y * 0.46, 0.03)), card, Look.WHITE if i < int(player.cardsLeft) else Look.INK)
		_panel.add_child(hand.node())
	var strokes := right - size.y * (2.1 if cards else 0.2)
	text(str(int(player.strokes)), Vector3(strokes, at.y, at.z + 0.06), Vector2(size.y, letters), Look.WHITE, HORIZONTAL_ALIGNMENT_CENTER, 1, _panel)
	var score := score_name(player, int(_view.par))
	var room := strokes - size.y * 0.6 - left - size.y * 0.4
	var for_name := room * (0.5 if score else 1.0)
	text(player.nickname, Vector3(left + size.y * 0.4 + for_name / 2.0, at.y, at.z + 0.05), Vector2(for_name, letters), Look.WHITE, HORIZONTAL_ALIGNMENT_LEFT, 1, _panel)
	if score:
		text(score, Vector3(left + size.y * 0.4 + room * 0.76, at.y, at.z + 0.05), Vector2(room * 0.46, letters * 0.9), Look.GOLD, HORIZONTAL_ALIGNMENT_RIGHT, 1, _panel)


## The names golfers have for a hole, by the strokes above or below par.
static func score_name(player: Dictionary, par: int) -> String:
	if player.state != "HOLED":
		return "aufgehoben" if player.state == "PICKED_UP" else ""
	if int(player.strokes) == 1:
		return "Ass"
	return {-2: "Eagle", -1: "Birdie", 0: "Par", 1: "Bogey", 2: "Doppelbogey"}.get(int(player.strokes) - par, "")


static func result_text(result: Dictionary) -> String:
	var winners: Array = result.winners
	if winners.is_empty():
		return "Niemand hat dieses Loch gespielt."
	var gained := points_text(int(result.points.get(winners[0], 0)))
	if winners.size() == 1:
		return "%s gewinnt das Loch: %s" % [Look.TEAM_NAMES[winners[0]], gained]
	return "Gleichstand: %s für beide" % gained


static func averages_text(result: Dictionary) -> String:
	var said := []
	for team: String in ["RED", "BLUE"]:
		if result.averages.get(team) != null:
			var average := str(snappedf(result.averages[team], 0.1)).trim_suffix(".0").replace(".", ",")
			said.append("%s %s" % [Look.TEAM_NAMES[team], average])
	return " · ".join(said) + " Schläge im Schnitt"
