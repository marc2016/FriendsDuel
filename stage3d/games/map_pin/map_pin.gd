class_name MapPin
extends PictureGame
## Where is it (Wo liegt das?): everybody sticks a needle into the relief of Germany.

const BETWEEN_NEEDLES := 0.12
const BEFORE_THE_GOAL := 0.5

var _map := Node3D.new()
var _relief := GermanyRelief.new()
var _needles := Node3D.new()
var _own: MapNeedle
var _own_at := {}
var _side := Node3D.new()
var _result: Words
var _lamps := {}


func _init() -> void:
	add_child(_map)
	_map.add_child(_relief)
	_map.add_child(_needles)
	add_child(_side)


func _draw(before: Dictionary) -> void:
	clear(_side)
	_lamps.clear()
	_result = null
	_map.visible = _view.question != null
	if _view.question == null:
		notice(_side, "Der Katalog hatte keinen Ort für diese Runde.")
		return
	var places := halves(minf(0.55, area.y * 0.96 * GermanyRelief.ratio() / area.x))
	if not before or before.showStates != _view.showStates:
		_place_map(places[0])
	if not before or before.reveal != _view.reveal or before.placeNumber != _view.placeNumber:
		_draw_needles(false)
	if _view.reveal == null:
		_own_at = _view.ownPin if _view.ownPin else {} if not before or before.placeNumber != _view.placeNumber else _own_at
		_show_own()
	if _view.reveal != null:
		_draw_result(places[1])
	else:
		_draw_question(places[1])


func play(effect: Dictionary) -> void:
	if still:
		return
	match effect.type:
		"locked":
			pop(_lamps.get(effect.player))
		"revealed":
			_draw_needles(true)
			var delay: float = _goal_delay()
			pop(_result, delay)
			if effect.winners and is_inside_tree():
				var goal := _map.position + _relief.place_of(_view.reveal)
				get_tree().create_timer(delay).timeout.connect(confetti.bind(goal + Vector3(0, 0, 0.3)))


func _place_map(place: Rect2) -> void:
	var edge := unit * 0.02
	var height := minf(place.size.y - edge * 2.0, (place.size.x - edge * 2.0) / GermanyRelief.ratio())
	_map.position = Vector3(place.get_center().x, place.get_center().y, 0.09)
	_relief.build(height, _view.showStates)
	var frame := _relief.size + Vector2.ONE * edge * 2.0
	_relief.add_child(Shapes.node(Shapes.plate(Vector3(frame.x, frame.y, 0.1), edge * 1.6, 0.03), Look.matte(Look.PANEL), Vector3(0, 0, -0.055)))


# Needles

func _goal_delay() -> float:
	return _view.reveal.pins.size() * BETWEEN_NEEDLES + BEFORE_THE_GOAL


func _show_own() -> void:
	if _own:
		_own.queue_free()
		_own = null
	if not _own_at:
		return
	_own = MapNeedle.new(Look.GOLD, _relief.size.x * 0.032)
	_own.position = _relief.place_of(_own_at)
	_needles.add_child(_own)


# The farthest first and then the flag, so that the ranking does not give the place away earlier.
func _draw_needles(live: bool) -> void:
	clear(_needles)
	_own = null
	if _view.reveal == null:
		return
	var pins: Array = _view.reveal.pins
	var goal := _relief.place_of(_view.reveal)
	for place in pins.size():
		var pin: Dictionary = pins[pins.size() - 1 - place]
		var needle := MapNeedle.new(Look.TEAM[pin.team], _relief.size.x * 0.032, str(rank_of(pin, pins)))
		needle.position = _relief.place_of(pin)
		# The closest stands in front of the others.
		needle.position.z += place * 0.004
		_needles.add_child(needle)
		var line := _line(needle.position, goal, Look.TEAM_SOFT[pin.team])
		if live:
			needle.fly_in(place * BETWEEN_NEEDLES, unit * 0.5)
			_stretch(line, _goal_delay())
	var flag := _flag()
	flag.position = goal
	_needles.add_child(flag)
	if live:
		pop(flag, _goal_delay())


func _line(from: Vector3, to: Vector3, colour: Color) -> Node3D:
	var line := Node3D.new()
	line.position = Vector3(to.x, to.y, to.z + 0.012)
	var way := Vector2(from.x - to.x, from.y - to.y)
	line.rotation.z = way.angle()
	var thick := _relief.size.x * 0.009
	var dash := thick * 4.0
	var count := int(way.length() / dash)
	for i in count:
		line.add_child(Shapes.node(Shapes.box(Vector3(dash * 0.6, thick, 0.012)), Look.lit(colour), Vector3((i + 0.5) * dash, 0, 0)))
	_needles.add_child(line)
	return line


func _stretch(line: Node3D, delay: float) -> void:
	line.scale = Vector3(0.001, 1, 1)
	var move := line.create_tween()
	move.tween_interval(delay)
	move.tween_property(line, "scale", Vector3.ONE, 0.5).set_ease(Tween.EASE_OUT)


func _flag() -> Node3D:
	var flag := Node3D.new()
	var high := _relief.size.x * 0.13
	var stand := Node3D.new()
	stand.rotation.x = 0.35
	flag.add_child(stand)
	stand.add_child(Shapes.node(Shapes.rod(high * 0.03, high * 0.03, high), Look.matte(Look.WHITE), Vector3(0, high / 2.0, 0)))
	stand.add_child(Shapes.node(Shapes.ball(high * 0.06), Look.matte(Look.GOLD, 0.3), Vector3(0, high, 0)))
	stand.add_child(Shapes.node(Shapes.plate(Vector3(high * 0.62, high * 0.42, high * 0.06), high * 0.05, high * 0.02), Look.matte(Look.GOLD), Vector3(high * 0.33, high * 0.74, 0)))
	flag.add_child(Shapes.node(Shapes.ball(high * 0.06), Look.lit(Look.WHITE)))
	return flag


# Beside the map

func _caption_part() -> Array:
	return [unit * 0.05, func(at, size): write(_side, at, size, "Ort %d von %d" % [_view.placeNumber, _view.placeCount], Look.SOFT)]


func _title_part(title: String) -> Array:
	return [unit * 0.2, func(at: Vector2, size: Vector2) -> void:
		board(_side, at, size, Look.PANEL, 0.1)
		write(_side, at, size * Vector2(0.92, 0.8), title, Look.WHITE, HORIZONTAL_ALIGNMENT_CENTER, 3, 0.12)]


func _draw_question(place: Rect2) -> void:
	var own := own_name()
	var hint := "Wo liegt das? Steckt eure Nadeln!"
	if own:
		var locked: bool = _view.ownPin != null and _view.ownPin.locked
		hint = "Deine Nadel steckt fest." if locked else "Zieh deine Nadel zurecht, bis sie richtig steckt." if _own_at else "Klick auf die Karte und steck deine Nadel."
	var parts := [
		_caption_part(),
		_title_part(_view.question),
		[unit * 0.11, func(at, size): write(_side, at, size, hint, Look.WHITE, HORIZONTAL_ALIGNMENT_CENTER, 2)],
	]
	var players: Array = _view.players
	var columns := 2 if players.size() > 5 else 1
	for row in ceili(float(players.size()) / columns):
		parts.append([unit * 0.07, func(at: Vector2, size: Vector2) -> void:
			for column in columns:
				var index := row * columns + column
				if index < players.size():
					var width := size.x / columns
					_draw_player(players[index], at + Vector2((column - (columns - 1) / 2.0) * width, 0), Vector2(width * 0.96, size.y))])
	stack(place, parts, unit * 0.022)


# The lamp lights up once the needle sticks.
func _draw_player(player: Dictionary, at: Vector2, size: Vector2) -> void:
	var done: bool = player.nickname in _view.locked
	board(_side, at, size, Look.TEAM[player.team].darkened(0.1 if done else 0.55), 0.06)
	write(_side, at + Vector2(-size.y * 0.35, 0), Vector2(size.x - size.y * 1.5, size.y * 0.66), player.nickname, Look.WHITE if done else Look.SOFT, HORIZONTAL_ALIGNMENT_LEFT, 1, 0.08)
	var lamp := Shapes.node(Shapes.ball(size.y * 0.24), Look.lit(Look.GREEN) if done else Look.matte(Look.INK), Vector3(at.x + size.x / 2.0 - size.y * 0.5, at.y, 0.07))
	_side.add_child(lamp)
	_lamps[player.nickname] = lamp


func _draw_result(place: Rect2) -> void:
	var reveal: Dictionary = _view.reveal
	var parts := [
		_caption_part(),
		_title_part(reveal.answer),
		[unit * 0.05, func(at, size): write(_side, at, size, reveal.region, Look.SOFT)],
	]
	if _view.question != reveal.answer:
		parts.append([unit * 0.09, func(at, size): write(_side, at, size, "„%s“" % _view.question, Look.WHITE, HORIZONTAL_ALIGNMENT_CENTER, 2)])
	for pin: Dictionary in reveal.pins:
		parts.append([unit * 0.07, func(at: Vector2, size: Vector2) -> void:
			if pin.closest:
				board(_side, at, size + Vector2.ONE * size.y * 0.16, Look.GOLD, 0.05)
			board(_side, at, size, Look.TEAM[pin.team].darkened(0.15), 0.07)
			var text := size.y * 0.66
			write(_side, at + Vector2(-size.x * 0.13, 0), Vector2(size.x * 0.66, text), "%d. %s" % [rank_of(pin, reveal.pins), pin.nickname], Look.WHITE, HORIZONTAL_ALIGNMENT_LEFT, 1, 0.09)
			write(_side, at + Vector2(size.x * 0.33, 0), Vector2(size.x * 0.28, text), "%d km" % pin.kilometres, Look.GOLD if pin.bullseye else Look.WHITE, HORIZONTAL_ALIGNMENT_RIGHT, 1, 0.09)])
	parts.append([unit * 0.13, func(at, size): _result = write(_side, at, size, result_text(reveal, own_name()), Look.GOLD, HORIZONTAL_ALIGNMENT_CENTER, 3)])
	var bonus := bonus_text(reveal)
	if bonus:
		parts.append([unit * 0.055, func(at, size): write(_side, at, size, bonus)])
	parts.append([unit * 0.034, func(at, size): write(_side, at, size, "Quelle: %s" % reveal.source, Look.SOFT)])
	stack(place, parts, unit * 0.02)


## Players who were equally far off share a rank.
static func rank_of(pin: Dictionary, pins: Array) -> int:
	return 1 + pins.filter(func(other): return other.kilometres < pin.kilometres).size()


static func result_text(reveal: Dictionary, own: String) -> String:
	var names: Array = reveal.pins.filter(func(pin): return pin.closest).map(func(pin): return pin.nickname)
	if not names:
		return "Niemand hat eine Nadel gesteckt."
	var gained: Array = reveal.winners.map(func(team): return "%s für %s" % [points_text(int(reveal.points.get(team, 0))), Look.TEAM_NAMES[team]])
	var who := "Du bist"
	if names != [own]:
		who = "%s ist" % names[0] if names.size() == 1 else "%s und %s sind" % [", ".join(names.slice(0, -1)), names[-1]]
	return "%s am nächsten dran: %s" % [who, ", ".join(gained)]


## A team without the closest needle can still have earned the bonus.
static func bonus_text(reveal: Dictionary) -> String:
	for team in TEAMS:
		if not team in reveal.winners and int(reveal.points.get(team, 0)) > 0:
			return "Volltreffer auch für %s: +%d" % [Look.TEAM_NAMES[team], reveal.points[team]]
	return ""
