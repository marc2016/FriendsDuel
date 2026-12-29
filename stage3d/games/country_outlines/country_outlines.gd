class_name CountryOutlines
extends PictureGame
## Guess the country (Ländersache): its shape rises from the map, hints follow one after another.

const WORDS := {
	"COUNTRY": ["Land", "Welches Land ist das?", "Hauptstadt"],
	"GERMAN_STATE": ["Bundesland", "Welches Bundesland ist das?", "Landeshauptstadt"],
	"US_STATE": ["US-Staat", "Welcher US-Staat ist das?", "Hauptstadt"],
	"ISLAND": ["Insel", "Welche Insel ist das?", "Größter Ort"],
	"AUSTRIAN_STATE": ["Bundesland", "Welches Bundesland in Österreich ist das?", "Landeshauptstadt"],
	"SWISS_CANTON": ["Kanton", "Welcher Kanton ist das?", "Hauptort"],
	"ITALIAN_REGION": ["Region", "Welche Region in Italien ist das?", "Hauptstadt"],
}
const FLAG := Vector2i(24, 18)
const TILT := -0.14

var _table := Node3D.new()
var _back := Node3D.new()
var _map := CountryMap3d.new()
var _side := Node3D.new()
var _headline: Words
var _step: Node3D
var _solution: Node3D


func _init() -> void:
	add_child(_table)
	_table.add_child(_back)
	_table.add_child(_map)
	add_child(_side)


func _draw(before: Dictionary) -> void:
	clear(_side)
	_headline = null
	_step = null
	_solution = null
	var over: bool = _view.phase == "OVER"
	_table.visible = not over
	if over:
		var nothing: bool = _view.count == 0
		notice(_side, "Gerade gibt es keine Umrisse zum Raten." if nothing else "Alle Umrisse geraten", scores_of(_view.roundPoints))
		return
	var places := halves(0.6)
	if not before:
		_place_table(places[0])
	_map.show_map(_view)
	if before and before.number != _view.number:
		_rise()
	_draw_side(places[1])


func play(effect: Dictionary) -> void:
	if still:
		return
	match effect.type:
		"hintShown":
			pop(_step)
		"solved":
			pop(_headline)
			_shake(0.03)
		"revealed":
			pop(_solution)
			if effect.solved:
				_turn()
				confetti(_table.position + Vector3(0, 0, 0.4))
			else:
				_shake(0.05)


func _place_table(place: Rect2) -> void:
	_map.fit(place.size * 0.87)
	_table.position = Vector3(place.get_center().x, place.get_center().y, 0.1 + _map.size.y / 2.0 * sin(-TILT))
	_table.rotation.x = TILT
	clear(_back)
	var edge := _map.size.y * 0.045
	var frame := _map.size + Vector2.ONE * edge * 2.0
	_back.add_child(Shapes.node(Shapes.plate(Vector3(frame.x, frame.y, 0.12), edge * 1.4, 0.04), Look.matte(Look.PANEL), Vector3(0, 0, -0.052)))


func _draw_side(place: Rect2) -> void:
	var words: Array = WORDS[_view.kind if _view.kind else "COUNTRY"]
	var revealed: bool = _view.phase == "REVEALED"
	var parts := [[unit * 0.05, func(at, size): write(_side, at, size, "%s %d von %d" % [words[0], _view.number, _view.count], Look.SOFT)]]
	if _view.solution != null:
		_solution = Node3D.new()
		_side.add_child(_solution)
		parts.append_array(_solution_parts(_solution, words[2]))
	if revealed or _view.solvers:
		var solvers := solvers_text(_view)
		parts.append([unit * (0.16 if solvers.length() < 60 else 0.24), func(at, size): _headline = write(_side, at, size, solvers, Look.WHITE, HORIZONTAL_ALIGNMENT_CENTER, 4)])
	elif _view.solution == null:
		parts.append([unit * 0.18, func(at, size): _headline = write(_side, at, size, words[1], Look.WHITE, HORIZONTAL_ALIGNMENT_CENTER, 3)])
	if _view.solution == null:
		parts.append_array(_step_parts(words[2]))
	var note := "" if revealed or not own_name() else own_line(_view, own_name())
	if note:
		parts.append([unit * 0.13, func(at, size): write(_side, at, size, note, Look.GOLD, HORIZONTAL_ALIGNMENT_CENTER, 3)])
	parts.append([unit * 0.045, func(at, size): write(_side, at, size, "Punkte dieser Runde: " + scores_of(_view.roundPoints), Look.SOFT)])
	stack(place, parts, unit * 0.028)


func _step_parts(place_word: String) -> Array:
	var names := ["Umriss", "Nachbarn und Meer", place_word, "1. Buchstabe"]
	var parts := []
	for step in names.size():
		parts.append([unit * 0.085, func(at: Vector2, size: Vector2) -> void:
			var node := Node3D.new()
			node.position = Vector3(at.x, at.y, 0)
			_side.add_child(node)
			var now := step == int(_view.hints)
			var ink := Look.INK if now else Look.SOFT.darkened(0.35) if step < int(_view.hints) else Look.WHITE
			board(node, Vector2.ZERO, size, Look.GOLD if now else Look.PANEL_QUIET, 0.14 if now else 0.06)
			var z := 0.16 if now else 0.08
			write(node, Vector2(-size.x * 0.16, 0), Vector2(size.x * 0.58, size.y * 0.7), names[step], ink, HORIZONTAL_ALIGNMENT_LEFT, 1, z)
			write(node, Vector2(size.x * 0.31, 0), Vector2(size.x * 0.3, size.y * 0.62), points_text(4 - step), ink, HORIZONTAL_ALIGNMENT_RIGHT, 1, z)
			if now:
				_step = node])
	return parts


func _solution_parts(parent: Node3D, place_word: String) -> Array:
	var solution: Dictionary = _view.solution
	var parts := []
	if solution.flag != null:
		parts.append([unit * 0.2, func(at: Vector2, size: Vector2) -> void: _draw_flag(parent, at, size.y, solution.flag)])
	parts.append([unit * 0.17, func(at, size): write(parent, at, size, solution.name, Look.GOLD, HORIZONTAL_ALIGNMENT_CENTER, 2)])
	parts.append([unit * 0.06, func(at, size): write(parent, at, size, "%s: %s" % [place_word, solution.place])])
	# What only the solver sees before the end stays short.
	if _view.phase == "REVEALED":
		parts.append([unit * 0.15, func(at, size): write(parent, at, size, solution.fact, Look.SOFT, HORIZONTAL_ALIGNMENT_CENTER, 4)])
		if solution.wrong:
			var wrong: Array = solution.wrong.map(func(each): return "%s (%s)" % [each.text, each.player])
			parts.append([unit * 0.08, func(at, size): write(parent, at, size, "Auch getippt: " + ", ".join(wrong), Look.RED_SOFT, HORIZONTAL_ALIGNMENT_CENTER, 2)])
	return parts


func _draw_flag(parent: Node3D, at: Vector2, height: float, flag: Dictionary) -> void:
	var image := Image.create_empty(FLAG.x, FLAG.y, false, Image.FORMAT_RGBA8)
	for i in mini(str(flag.pixels).length(), FLAG.x * FLAG.y):
		var pixel: String = flag.pixels[i]
		if pixel != ".":
			image.set_pixel(i % FLAG.x, i / FLAG.x, Color(str(flag.colours["0123456789abcdefghijklmnopqrstuvwxyz".find(pixel.to_lower())])))
	var size := Vector2(height * FLAG.x / FLAG.y, height)
	var sheet := CellShapes.sheet(ImageTexture.create_from_image(image), size, true)
	(sheet.material_override as StandardMaterial3D).texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST
	sheet.position = Vector3(at.x, at.y, 0.1)
	parent.add_child(sheet)


func _rise() -> void:
	if still or not is_inside_tree():
		return
	var block := _map.block()
	block.scale = Vector3(1, 1, 0.01)
	create_tween().tween_property(block, "scale:z", 1.0, 0.7).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)


# The whole map turns over once and is green on the way.
func _turn() -> void:
	_table.rotation.x = TILT - TAU
	create_tween().tween_property(_table, "rotation:x", TILT, 0.9).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)


func _shake(angle: float) -> void:
	var swing := create_tween()
	for side in [-angle, angle * 0.7, -angle * 0.3, 0.0]:
		swing.tween_property(_table, "rotation:z", side, 0.12).set_trans(Tween.TRANS_SINE)


static func solvers_text(view: Dictionary) -> String:
	if not view.solvers:
		return "Niemand hat es erkannt."
	return " · ".join(view.solvers.map(func(each): return "%s: +%d für %s" % [each.player, each.points, Look.TEAM_NAMES[each.team]]))


## What the player at this device should know while the outline is guessed.
static func own_line(view: Dictionary, own: String) -> String:
	if view.solution != null:
		var solved: bool = view.solvers.any(func(each): return each.player == own)
		return "Richtig! Verrate den anderen nichts." if solved else "Dein Team hat es. Verrate den anderen nichts."
	var wrong: Array = view.ownWrong
	if own in view.tried:
		var next := "Neuer Versuch beim nächsten Hinweis." if view.hints < 3 else "Das war der letzte Versuch."
		return "„%s“ ist es nicht. %s" % [wrong[-1], next] if wrong else next
	if wrong:
		return "Nicht richtig war: " + ", ".join(wrong.map(func(text): return "„%s“" % text))
	return "Ein Versuch je Hinweis."
