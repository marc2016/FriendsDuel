class_name SurveyBoard
extends GameBoard
## The survey board (Umfragebrett): question, turning answers, strikes and pot.

const FLASH_SECONDS := 1.3
const BANNER_SECONDS := 3.0

var _solid := Node3D.new()
var _slots: Array[BoardSlot] = []
var _strikes: Array[Node3D] = []
var _view := {}
var _shown_pot := 0
var _counting: Tween
var _flash: Node3D
var _banner: Node3D
var _progress: Words
var _versus: Words
var _to_beat: Words
var _badge: Words
var _question: Words
var _result: Words
var _pot: Words
var _points: Words
var _control: Words


func _init() -> void:
	add_child(_solid)


func arrange() -> void:
	for part in _solid.get_children():
		part.free()
	_slots.clear()
	_strikes.clear()
	var w := area.x
	var h := area.y
	var top := h / 2.0
	_progress = _text(Vector2(-w * 0.34, top - h * 0.06), Vector2(w * 0.28, h * 0.07), Look.SOFT, HORIZONTAL_ALIGNMENT_LEFT)
	_versus = _text(Vector2(0, top - h * 0.05), Vector2(w * 0.3, h * 0.085), Look.WHITE)
	_to_beat = _text(Vector2(0, top - h * 0.121), Vector2(w * 0.4, h * 0.05), Look.SOFT)
	# The buttons of the page stand in the corner above.
	_badge = _text(Vector2(w * 0.285, top - h * 0.06), Vector2(w * 0.25, h * 0.07), Look.GOLD, HORIZONTAL_ALIGNMENT_RIGHT)
	_question = _text(Vector2(0, top - h * 0.215), Vector2(w * 0.94, h * 0.14), Look.WHITE, HORIZONTAL_ALIGNMENT_CENTER, 2)
	_question.most = h * 0.1
	_result = _text(Vector2(0, -top + h * 0.2), Vector2(w * 0.94, h * 0.065), Look.GOLD)
	var pot := Shapes.node(Shapes.plate(Vector3(w * 0.2, h * 0.14, 0.1), 0.12, 0.03), Look.matte(Look.GOLD), Vector3(0, -top + h * 0.085, 0.05))
	_solid.add_child(pot)
	_pot = _text(Vector2(0, -top + h * 0.085), Vector2(w * 0.18, h * 0.11), Look.INK, HORIZONTAL_ALIGNMENT_CENTER, 1, 0.12)
	_control = _text(Vector2(w * 0.3, -top + h * 0.115), Vector2(w * 0.36, h * 0.055), Look.SOFT, HORIZONTAL_ALIGNMENT_RIGHT)
	_points = _text(Vector2(w * 0.3, -top + h * 0.05), Vector2(w * 0.36, h * 0.055), Look.SOFT, HORIZONTAL_ALIGNMENT_RIGHT)
	for place in 3:
		var strike := Cross.make(h * 0.12)
		strike.position = Vector3(-w * 0.45 + place * h * 0.15, -top + h * 0.085, 0.06)
		_solid.add_child(strike)
		_strikes.append(strike)
	if _view:
		_show(true)


func show_view(view: Dictionary, _room: Dictionary) -> void:
	var before := _view
	_view = view
	_show(not before or before.get("questionNumber") != view.questionNumber)


func play(effect: Dictionary) -> void:
	if still:
		if effect.type == "potWon":
			_show_banner(effect)
		return
	match effect.type:
		"struck":
			_show_flash(int(effect.count))
		"potWon":
			_show_banner(effect)
		"buzzed":
			_pop(_versus)


func _show(fresh: bool) -> void:
	var empty: bool = _view.questionCount == 0
	if empty:
		_question.say("Der Fragenkatalog hatte keine Frage für diese Runde.")
	else:
		_question.say(_text_of(_view.question))
		_progress.say("Frage %d von %d" % [_view.questionNumber, _view.questionCount])
	var front: Dictionary = _view.front
	_versus.say("%s gegen %s" % [front.get("RED", "–"), front.get("BLUE", "–")])
	_versus.visible = front.size() == 2
	_to_beat.visible = _view.rankToBeat != null
	if _view.rankToBeat != null:
		_to_beat.say("Zu schlagen: Platz %d" % _view.rankToBeat)
	var badge := badge_of(_view)
	_badge.say(badge[0])
	_badge.modulate = Look.TEAM_SOFT.get(badge[1], Look.GOLD)
	_show_slots(fresh)
	_show_result()
	for place in 3:
		Cross.light(_strikes[place], place < int(_view.strikes))
	_points.say("Diese Runde: Rot %d · Blau %d" % [_view.roundPoints.get("RED", 0), _view.roundPoints.get("BLUE", 0)])
	_control.say(control_of(_view))
	_count_pot(int(_view.pot), fresh)


func _show_slots(fresh: bool) -> void:
	var slots: Array = _view.slots
	if slots.size() != _slots.size():
		for slot in _slots:
			slot.queue_free()
		_slots.clear()
		_build_slots(slots.size())
		fresh = true
	for place in slots.size():
		_slots[place].show_slot(slots[place], fresh or still)


# From top to bottom, then the second column, like the boards of the shows.
func _build_slots(count: int) -> void:
	if count == 0:
		return
	var rows := ceili(count / 2.0)
	var gap := area.y * 0.02
	var room := Vector2(area.x * 0.95, area.y * 0.44)
	var size := Vector2((room.x - gap * 2.0) / 2.0, minf((room.y - gap * (rows - 1)) / rows, area.y * 0.135))
	var height := rows * size.y + (rows - 1) * gap
	for place in count:
		var column := place / rows
		var row := place % rows
		var slot := BoardSlot.new()
		slot.build(size)
		slot.position = Vector3(
			(column - 0.5) * (size.x + gap * 2.0),
			-area.y * 0.02 + height / 2.0 - size.y / 2.0 - row * (size.y + gap),
			0.06
		)
		_solid.add_child(slot)
		_slots.append(slot)


# On the own screen of the stealing team its proposals stand in this line.
func _show_result() -> void:
	var proposals: Array = _view.get("suggestions", [])
	if proposals:
		var texts := proposals.map(func(each): return "%s: %s" % [each.player, each.text])
		_result.modulate = Look.WHITE
		_result.say(" · ".join(texts))
		return
	var result: Variant = _view.lastResult
	_result.say(result_of(result) if result else "")
	if result:
		_result.modulate = Look.RED_SOFT if result.outcome in ["STRIKE", "TIME_UP", "MISS"] else Look.GOLD


func _count_pot(pot: int, at_once: bool) -> void:
	if _counting:
		_counting.kill()
	if still or at_once or not is_inside_tree() or pot == _shown_pot:
		_say_pot(pot)
		return
	_counting = create_tween()
	_counting.tween_method(_say_pot, _shown_pot, pot, 0.8).set_delay(0.4)


func _say_pot(pot: int) -> void:
	_shown_pot = pot
	_pot.say("Topf %d" % pot)


func _show_flash(count: int) -> void:
	if _flash:
		_flash.queue_free()
	_flash = Node3D.new()
	_flash.position.z = 0.9
	add_child(_flash)
	var size := area.y * 0.42
	for i in count:
		var cross := Cross.make(size)
		Cross.light(cross, true)
		cross.position.x = (i - (count - 1) / 2.0) * size * 1.1
		_flash.add_child(cross)
	_flash.scale = Vector3.ONE * 0.2
	var flight := create_tween()
	flight.tween_property(_flash, "scale", Vector3.ONE, 0.25).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	flight.tween_interval(FLASH_SECONDS - 0.45)
	flight.tween_property(_flash, "scale", Vector3.ONE * 0.01, 0.2)
	flight.tween_callback(_flash.queue_free)


func _show_banner(effect: Dictionary) -> void:
	if _banner:
		_banner.queue_free()
	_banner = Node3D.new()
	_banner.position.z = 0.7
	add_child(_banner)
	var size := Vector2(area.x * 0.8, area.y * 0.26)
	_banner.add_child(Shapes.node(Shapes.plate(Vector3(size.x, size.y, 0.2), 0.25, 0.06), Look.matte(Look.TEAM[effect.team])))
	var words := Words.make(size * Vector2(0.92, 0.85), size.y * 0.4, Look.WHITE, 2)
	words.position.z = 0.13
	words.say("Team %s gewinnt den Topf mit %d Punkten" % [Look.TEAM_NAMES[effect.team], effect.pot])
	_banner.add_child(words)
	var show := create_tween()
	if not still:
		_banner.scale = Vector3.ONE * 0.2
		show.tween_property(_banner, "scale", Vector3.ONE, 0.35).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	show.tween_interval(BANNER_SECONDS)
	show.tween_callback(_banner.queue_free)


func _pop(words: Words) -> void:
	words.scale = Vector3.ONE * 1.4
	create_tween().tween_property(words, "scale", Vector3.ONE, 0.35).set_ease(Tween.EASE_OUT)


func _text(at: Vector2, size: Vector2, colour: Color, alignment := HORIZONTAL_ALIGNMENT_CENTER, lines := 1, z := 0.03) -> Words:
	var words := Words.make(size, size.y, colour, lines)
	words.horizontal_alignment = alignment
	words.position = Vector3(at.x, at.y, z)
	_solid.add_child(words)
	return words


static func _text_of(value: Variant) -> String:
	return "" if value == null else str(value)


## What the round is about right now, and the team it belongs to.
static func badge_of(view: Dictionary) -> Array:
	var control: Variant = view.controlTeam
	match view.phase:
		"INTRO":
			return ["Gleich geht’s los", null]
		"BUZZING":
			return ["Buzzer frei!", null]
		"FACEOFF_ANSWER":
			return ["Duell", null]
		"VERDICT":
			if view.potWinner != null:
				return ["Topf für Team %s" % Look.TEAM_NAMES[view.potWinner], view.potWinner]
			return ["Team %s spielt" % Look.TEAM_NAMES[control], control] if control != null else ["Duell", null]
		"TEAM_TURN":
			return ["Team %s spielt" % Look.TEAM_NAMES[control], control] if control != null else ["", null]
		"STEALING":
			var thief: Variant = view.stealingTeam
			return ["Team %s klaut!" % Look.TEAM_NAMES[thief], thief] if thief != null else ["", null]
		"REVEAL":
			return ["Auflösung", null]
	return ["", null]


static func control_of(view: Dictionary) -> String:
	return "" if view.controlTeam == null else "Kontrolle: Team %s" % Look.TEAM_NAMES[view.controlTeam]


static func result_of(result: Dictionary) -> String:
	var said := "%s: " % result.player
	match result.outcome:
		"HIT":
			return said + "„%s“ – Platz %d „%s“ mit %d Punkten" % [result.input, result.position, result.text, result.points]
		"MISS":
			return said + "„%s“ – nicht auf dem Brett" % result.input
		"STRIKE":
			return said + "„%s“ – Strike" % result.input
		"TIME_UP":
			return said + "Zeit abgelaufen"
		"ALREADY_REVEALED":
			return said + "„%s“ – schon aufgedeckt (Platz %d)" % [result.input, result.position]
		"ACCEPTED":
			return said + "„%s“ – vom Raum-Admin anerkannt: Platz %d „%s“ mit %d Punkten" % [result.input, result.position, result.text, result.points]
	return ""
