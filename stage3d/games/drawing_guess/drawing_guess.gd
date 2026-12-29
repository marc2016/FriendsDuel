class_name DrawingGuess
extends DrawnBoard
## Zeichnen & Raten: the sheet with the strokes as they are drawn, and the guesses beside it.

const LATEST := 8
const WOOD := Color("a86a35")

var _view := {}
var _sheet: DrawnSheet
var _easel: Node3D
var _pen := DrawingPen.new()
var _texts := Node3D.new()
var _strokes_of_view: Variant = null
var _guesses := 0


func _init() -> void:
	super()
	add_child(_pen)
	add_child(_texts)


## The sheet on the wall: where the page has it, or on the left of a television.
func sheet_place() -> Rect2:
	if field.has_area():
		return field
	var wide := minf(area.x * 0.62, area.y * 0.68 * 4.0 / 3.0)
	return Rect2(-area.x * 0.475, -area.y * 0.455, wide, wide * 0.75)


func arrange() -> void:
	clear()
	var place := sheet_place()
	_easel = Node3D.new()
	_easel.position = Vector3(place.get_center().x, place.get_center().y, 0.12)
	_solid.add_child(_easel)
	var edge := place.size.y * 0.035
	var board := Shapes.plate(Vector3(place.size.x + edge * 2.0, place.size.y + edge * 2.0, 0.12), edge * 1.2, 0.04)
	_easel.add_child(Shapes.node(board, Look.matte(WOOD), Vector3(0, 0, -0.08)))
	var clip := Shapes.plate(Vector3(place.size.x * 0.16, edge * 2.4, 0.1), edge * 0.6, 0.03)
	_easel.add_child(Shapes.node(clip, Look.matte(Look.SOFT, 0.3), Vector3(0, place.size.y / 2.0 + edge * 0.7, 0.05)))
	_new_sheet()
	_pen.scale = Vector3.ONE * place.size.y * 0.26
	if _view:
		_sheet.show_pieces(_view.strokes)
		_show_texts(false)


func _new_sheet() -> void:
	_sheet = DrawnSheet.new()
	_sheet.build(sheet_place().size)
	_easel.add_child(_sheet)


func show_view(view: Dictionary, _room: Dictionary) -> void:
	var before := _view
	_view = view
	if before and before.get("pictureNumber") != view.pictureNumber:
		_strokes_of_view = null
		_pen.leave()
		_change_sheet()
	# The page also sends the same view again, for example when a face changes. By then newer strokes
	# may lie on the sheet.
	if view.strokes != _strokes_of_view:
		_strokes_of_view = view.strokes
		_sheet.show_pieces(view.strokes)
	if view.phase != "DRAWING":
		_pen.leave()
	if view != before:
		_show_texts(before and before.phase != view.phase)


func play(effect: Dictionary) -> void:
	match effect.type:
		"stroke":
			if effect.picture == _view.get("pictureNumber") and _sheet.add_piece(effect.piece) and moves() and _easel.visible:
				_pen.follow(_easel.position + _sheet.place_of(_sheet.tip) + Vector3(0, 0, 0.03), _sheet.tool)
		"cleared":
			_strokes_of_view = []
			_pen.leave()
			_change_sheet()
		"solved":
			var place := sheet_place()
			for side in [-0.5, 0.5]:
				confetti(Vector3(place.get_center().x + place.size.x * side, place.position.y + place.size.y * 0.2, 0.5), [Look.GOLD, Look.TEAM[effect.team], Look.WHITE], 60, 1.2)


# The used sheet flies off, a new one lies below it.
func _change_sheet() -> void:
	var used := _sheet
	_new_sheet()
	if not moves():
		used.queue_free()
		return
	used.position.z = 0.05
	var leaf := used.create_tween().set_parallel()
	leaf.tween_property(used, "position", Vector3(-sheet_place().size.x * 0.5, sheet_place().size.y * 1.7, 1.2), 0.6).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_QUAD)
	leaf.tween_property(used, "rotation", Vector3(-0.9, 0.5, 0.7), 0.6)
	leaf.tween_property(used, "scale", Vector3.ONE * 0.05, 0.25).set_delay(0.4)
	leaf.chain().tween_callback(used.queue_free)


func _show_texts(new_phase: bool) -> void:
	for part in _texts.get_children():
		_texts.remove_child(part)
		part.queue_free()
	_easel.visible = _view.phase != "OVER" and _view.pictureCount > 0
	_texts.visible = not field.has_area()
	if field.has_area():
		return
	var h := area.y
	if _view.pictureCount == 0:
		text("Für Zeichnen & Raten fehlen Begriffe im Katalog.", Vector3(0, 0, 0.03), Vector2(area.x * 0.85, h * 0.08), Look.WHITE, HORIZONTAL_ALIGNMENT_CENTER, 2, _texts)
		return
	var revealed: bool = _view.phase == "REVEALING"
	var caption := "Bild %d von %d · %s" % [mini(_view.pictureNumber, _view.pictureCount), _view.pictureCount, round_points_text(_view)]
	text(caption, Vector3(0, h * 0.455, 0.03), Vector2(area.x * 0.9, h * 0.042), Look.SOFT, HORIZONTAL_ALIGNMENT_CENTER, 1, _texts)
	var head := Node3D.new()
	head.position = Vector3(0, 0.0 if _view.phase == "OVER" else h * 0.36, 0.05)
	_texts.add_child(head)
	plate(Vector3.ZERO, Vector2(area.x * 0.95, h * 0.12), Look.GOLD if revealed else Look.PANEL, 0.12, head)
	text(headline_of(_view), Vector3(0, 0, 0.09), Vector2(area.x * 0.88, h * (0.09 if revealed else 0.07)), Look.INK if revealed else Look.WHITE, HORIZONTAL_ALIGNMENT_CENTER, 1, head)
	if revealed and new_phase:
		pop(head)
	if _view.phase == "OVER":
		return
	var place := sheet_place()
	var left := place.end.x + area.x * 0.035
	var wide := area.x * 0.485 - left
	var top := place.end.y
	if revealed:
		_show_result(Vector2(left + wide / 2.0, place.get_center().y), wide, new_phase)
	else:
		text(what_now(_view), Vector3(left + wide / 2.0, top - h * 0.03, 0.03), Vector2(wide, h * 0.05), Look.WHITE, HORIZONTAL_ALIGNMENT_LEFT, 1, _texts)
		_show_guesses(left, wide, top - h * 0.075)


func _show_result(at: Vector2, wide: float, fresh: bool) -> void:
	var h := area.y
	var result: Variant = _view.result
	var team: Variant = result.team if result else null
	var sign_of_result := Node3D.new()
	sign_of_result.position = Vector3(at.x, at.y, 0.05)
	_texts.add_child(sign_of_result)
	plate(Vector3.ZERO, Vector2(wide, h * 0.34), Look.TEAM[team] if team != null else Look.PANEL_QUIET, 0.12, sign_of_result)
	text(result_text(_view), Vector3(0, h * 0.06 if team != null else 0.0, 0.09), Vector2(wide * 0.9, h * 0.06), Look.WHITE, HORIZONTAL_ALIGNMENT_CENTER, 2, sign_of_result)
	if team != null:
		text("+%d für Team %s" % [result.points, Look.TEAM_NAMES[team]], Vector3(0, -h * 0.09, 0.09), Vector2(wide * 0.9, h * 0.055), Look.GOLD, HORIZONTAL_ALIGNMENT_CENTER, 1, sign_of_result)
	if fresh:
		pop(sign_of_result, 0.2, 0.35, 0.25)


func _show_guesses(left: float, wide: float, top: float) -> void:
	var h := area.y
	var guesses: Array = _view.guesses
	if guesses.is_empty():
		text("Noch keine Tipps.", Vector3(left + wide / 2.0, top - h * 0.03, 0.03), Vector2(wide, h * 0.042), Look.SOFT, HORIZONTAL_ALIGNMENT_LEFT, 1, _texts)
	var latest := guesses.slice(-LATEST)
	var row := minf(h * 0.076, (top - sheet_place().position.y) / LATEST)
	for i in latest.size():
		var guess: Dictionary = latest[i]
		var line := Node3D.new()
		line.position = Vector3(left + wide / 2.0, top - row * (i + 0.5), 0.04)
		_texts.add_child(line)
		plate(Vector3.ZERO, Vector2(wide, row * 0.88), Look.PANEL_QUIET, 0.07, line)
		var letters := row * 0.52
		text(guess.player, Vector3(-wide * 0.29, 0, 0.06), Vector2(wide * 0.36, letters), Look.TEAM_SOFT[guess.team], HORIZONTAL_ALIGNMENT_LEFT, 1, line)
		var said: String = "ist nah dran" if guess.near else str(guess.text)
		text(said, Vector3(wide * 0.19, 0, 0.06), Vector2(wide * 0.56, letters), Look.GOLD if guess.near else Look.WHITE, HORIZONTAL_ALIGNMENT_LEFT, 1, line)
		if i == latest.size() - 1 and guesses.size() > _guesses:
			pop(line)
	_guesses = guesses.size()


static func headline_of(view: Dictionary) -> String:
	match view.phase:
		"PREPARING":
			return "%s zeichnet gleich" % view.drawer
		"DRAWING":
			return "%s zeichnet" % view.drawer
		"REVEALING":
			return str(view.term)
	return round_points_text(view)


static func what_now(view: Dictionary) -> String:
	if view.phase != "DRAWING":
		return "Gleich geht es los"
	return "Jetzt raten alle!" if view.stealing else "Stehlen ab %d s Restzeit" % view.stealAtRemainingSeconds


static func result_text(view: Dictionary) -> String:
	var result: Variant = view.result
	if not result or result.guesser == null or result.team == null:
		return "Niemand hat es erraten"
	return "%s hat es erraten" % result.guesser


static func round_points_text(view: Dictionary) -> String:
	return "Diese Runde: Rot %d · Blau %d" % [view.redPoints, view.bluePoints]
