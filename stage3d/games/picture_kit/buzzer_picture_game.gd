class_name BuzzerPictureGame
extends PictureGame
## What "Filmplakate" and "Bildzoom" have in common: a framed picture that gets easier to recognise,
## and beside it the points, the wrong answers and the solution.

const FLASH_SECONDS := 1.3

var _pictures := PagePictures.new()
var _frame: FramedPicture
var _side := Node3D.new()
var _badge: Node3D
var _number: Words
var _solution: Node3D
var _newest_wrong: Node3D
var _tiles: Array[Node3D] = []
var _flash: Node3D
var _shown_points := 0
var _counting: Tween


func _init() -> void:
	add_child(_pictures)
	add_child(_side)
	_frame = FramedPicture.new(_pictures, _usual_ratio())
	add_child(_frame)


func _draw(before: Dictionary) -> void:
	var shown: bool = not _view.phase in ["unavailable", "over"]
	_frame.visible = shown
	if shown:
		if not before:
			_place_frame()
		_show_picture()
		_frame.fade(_view.solution != null and _view.solution.solvedBy == null)
	# The picture changes far more often than what stands beside it.
	if before and _beside(before) == _beside(_view):
		return
	clear(_side)
	_tiles.clear()
	_badge = null
	_solution = null
	_newest_wrong = null
	_number = null
	if _view.phase == "unavailable":
		notice(_side, _unavailable_notice())
	elif _view.phase == "over":
		notice(_side, _over_notice(), scores_of(_view.scores))
	else:
		_draw_side(_places()[1], before)
	var source := _source()
	if source:
		write(_side, Vector2(0, -area.y / 2.0 + unit * 0.03), Vector2(area.x * 0.96, unit * 0.034), source, Look.SOFT)


func play(effect: Dictionary) -> void:
	if still:
		return
	match effect.type:
		"buzzed":
			pop(_badge)
		"helpShown":
			for place in _tiles.size():
				flip(_tiles[place], place * 0.18)
		"wrongTitle", "wrongAnswer":
			pop(_newest_wrong)
			_show_flash(effect.player, effect.text)
		"solved":
			pop(_solution)
			_celebrate()
			confetti(_frame.position + Vector3(0, 0, 0.35))
		"unsolved":
			pop(_solution)
			_sink()


# What a game says about itself

func _usual_ratio() -> float:
	return 2.0 / 3.0


func _unavailable_notice() -> String:
	return ""


func _over_notice() -> String:
	return ""


func _caption() -> String:
	return ""


func _source() -> String:
	return ""


## Text, team and whether it stands back.
func _badge_of() -> Array:
	return ["", null, false]


func _show_picture() -> void:
	pass


## The parts of the solution, for `stack`.
func _solution_parts(_parent: Node3D) -> Array:
	return []


func _wrong_answers() -> Array:
	return []


func _picture_share() -> float:
	return 0.6


func _beside(view: Dictionary) -> Dictionary:
	var beside := view.duplicate()
	for key in ["imageUrl", "nextImageUrl", "zoomFrom", "stage", "stageSeconds"]:
		beside.erase(key)
	return beside


func _places() -> Array[Rect2]:
	return halves(_picture_share(), unit * 0.045 if _source() else 0.0)


func _place_frame() -> void:
	var place := _places()[0]
	var beam := unit * 0.08
	_frame.fit(place.size - Vector2.ONE * beam)
	_frame.position = Vector3(place.get_center().x, place.get_center().y, 0.03)
	_frame.rotation = Vector3.ZERO
	_frame.scale = Vector3.ONE


func _draw_side(place: Rect2, before: Dictionary) -> void:
	var line := unit * 0.075
	var top := place.end.y - line / 2.0
	write(_side, Vector2(place.position.x + place.size.x * 0.21, top), Vector2(place.size.x * 0.42, line * 0.62), _caption(), Look.SOFT, HORIZONTAL_ALIGNMENT_LEFT)
	var badge := _badge_of()
	var team: Variant = badge[1]
	var colour: Color = Look.TEAM[team] if team != null else Look.PANEL_QUIET if badge[2] else Look.GOLD
	var ink := Look.WHITE if team != null or badge[2] else Look.INK
	_badge = sign_of(_side, Vector2(place.end.x - place.size.x * 0.27, top), Vector2(place.size.x * 0.54, line), badge[0], colour, ink)
	write(_side, Vector2(place.get_center().x, place.position.y + unit * 0.025), Vector2(place.size.x, unit * 0.045), "Punkte dieser Runde: " + scores_of(_view.scores), Look.SOFT)
	var middle := Rect2(place.position + Vector2(0, unit * 0.07), place.size - Vector2(0, unit * 0.07 + line * 1.3))
	var parts := []
	if _view.solution != null:
		_solution = Node3D.new()
		_side.add_child(_solution)
		parts.append_array(_solution_parts(_solution))
	elif _view.phase == "countdown":
		parts.append([unit * 0.16, func(at, size): write(_side, at, size, "Gleich geht’s los …", Look.WHITE, HORIZONTAL_ALIGNMENT_CENTER, 2)])
	else:
		parts.append([unit * 0.26, _draw_points.bind(before)])
	parts.append_array(_option_parts())
	parts.append_array(_wrong_parts())
	stack(middle, parts, unit * 0.022)


func _draw_points(at: Vector2, size: Vector2, before: Dictionary) -> void:
	var points := int(_view.pointsNow)
	_number = counter(_side, at, Vector2(minf(size.x * 0.8, size.y * 1.7), size.y), "Punkte", points)
	if _counting:
		_counting.kill()
	var from := _shown_points
	_shown_points = points
	if still or not before or before.solution != null or from <= points or not is_inside_tree():
		return
	var number := _number
	number.say(str(from))
	_counting = number.create_tween()
	_counting.tween_method(func(value: int) -> void: number.say(str(value)), from, points, 0.6)


func _option_parts() -> Array:
	var options: Array = _view.options if _view.get("options") else []
	var columns := 2 if options.size() > 4 or upright() else 1
	var parts := []
	for row in ceili(float(options.size()) / columns):
		parts.append([unit * 0.085, func(at: Vector2, size: Vector2) -> void:
			for column in columns:
				var place := row * columns + column
				if place < options.size():
					var width := size.x / columns
					_tiles.append(_tile(at + Vector2((column - (columns - 1) / 2.0) * width, 0), Vector2(width * 0.98, size.y), place, options[place]))])
	return parts


func _tile(at: Vector2, size: Vector2, place: int, words: String) -> Node3D:
	var tile := Node3D.new()
	tile.position = Vector3(at.x, at.y, 0)
	_side.add_child(tile)
	board(tile, Vector2.ZERO, size, Look.PANEL)
	var disc := size.y * 0.72
	var left := -size.x / 2.0 + size.y * 0.55
	board(tile, Vector2(left, 0), Vector2.ONE * disc, Look.GOLD, 0.03, 0.07)
	write(tile, Vector2(left, 0), Vector2.ONE * disc * 0.8, "ABCDEF"[place], Look.INK, HORIZONTAL_ALIGNMENT_CENTER, 1, 0.11)
	var room := size.x - size.y * 1.25
	# Short titles are not set much larger than those that need two lines.
	var height := size.y * (0.86 if words.length() > 24 else 0.56)
	write(tile, Vector2(size.x / 2.0 - size.y * 0.15 - room / 2.0, 0), Vector2(room, height), words, Look.WHITE, HORIZONTAL_ALIGNMENT_LEFT, 2, 0.1)
	return tile


func _wrong_parts() -> Array:
	var parts := []
	var wrong := _wrong_answers()
	# Only the newest have room beside the picture; the page keeps them all.
	for words: String in wrong.slice(-3):
		parts.append([unit * 0.062, func(at: Vector2, size: Vector2) -> void:
			_newest_wrong = sign_of(_side, at, size, words, Color("6b1f3f"), Look.RED_SOFT)])
	if _view.lockedOut:
		parts.append([unit * 0.048, func(at: Vector2, size: Vector2) -> void:
			write(_side, at, size, "Gesperrt: " + ", ".join(_view.lockedOut), Look.SOFT)])
	return parts


## Who was right and what it brought.
func _winner_line(nobody: String) -> Array:
	var solution: Dictionary = _view.solution
	if solution.solvedBy == null or solution.team == null:
		return [nobody, Look.SOFT]
	return [
		"%s lag richtig: %s für %s" % [solution.solvedBy, points_text(int(solution.points)), Look.TEAM_NAMES[solution.team]],
		Look.TEAM_SOFT[solution.team],
	]


# Effects

func _celebrate() -> void:
	_frame.scale = Vector3.ONE * 0.9
	create_tween().tween_property(_frame, "scale", Vector3.ONE, 0.6).set_trans(Tween.TRANS_ELASTIC).set_ease(Tween.EASE_OUT)


# The picture slips on its nail, swings and hangs straight again.
func _sink() -> void:
	var swing := create_tween()
	for angle in [-0.07, 0.045, -0.02, 0.0]:
		swing.tween_property(_frame, "rotation:z", angle, 0.28).set_trans(Tween.TRANS_SINE)


func _show_flash(player: String, words: String) -> void:
	if _flash:
		_flash.queue_free()
	_flash = Node3D.new()
	_flash.position.z = 0.45
	add_child(_flash)
	var cross := Cross.make(unit * 0.36)
	Cross.light(cross, true)
	cross.position.y = unit * 0.12
	_flash.add_child(cross)
	sign_of(_flash, Vector2(0, -unit * 0.2), Vector2(area.x * 0.8, unit * 0.15), "%s: „%s“" % [player, words], Look.RED)
	pop(_flash)
	var flash := _flash
	var end := flash.create_tween()
	end.tween_interval(FLASH_SECONDS)
	end.tween_property(flash, "scale", Vector3.ONE * 0.01, 0.2)
	end.tween_callback(flash.queue_free)
