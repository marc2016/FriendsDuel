class_name Timeline
extends PictureGame
## The timeline (Zeitstrahl): the card in play above, below it the golden line with all others.

# Before this year a bare number could be taken for one before our era.
const FIRST_YEAR_WITHOUT_ERA := 500
const MOST_CARDS_IN_ONE_ROW := 6

var _solid := Node3D.new()
var _open: Node3D
var _cross: Node3D
var _new_card: Node3D
var _result: Node3D
var _marks := {}
var _cards: Array[Rect2] = []
var _gaps: Array[Rect2] = []
var _card_since := 0


func _init() -> void:
	add_child(_solid)


func _draw(before: Dictionary) -> void:
	clear(_solid)
	_marks.clear()
	_open = null
	_cross = null
	_new_card = null
	_result = null
	if _view.cardCount == 0:
		notice(_solid, "Der Katalog hatte keine Karten für diese Runde.")
		return
	if _view.phase == "over":
		notice(_solid, both_points(_view.roundPoints))
		return
	var place := whole()
	var foot := unit * (0.05 if _view.reveal != null else 0.15)
	var line_high := place.size.y * (0.4 if _rows() == 1 else 0.52)
	_arrange_line(Rect2(place.position + Vector2(0, foot), Vector2(place.size.x, line_high)))
	_draw_line()
	var top := _cards[0].end.y
	var bottom := _cards[-1].position.y - unit * 0.045
	_draw_foot(Rect2(place.position.x, bottom - foot, place.size.x, foot))
	var above := top + unit * 0.03
	_draw_open(Rect2(place.position.x, above, place.size.x, place.end.y - above))
	if before and before.cardNumber != _view.cardNumber:
		_card_since = Time.get_ticks_msec()
	# The page moves its gaps right after the new view, and everything is drawn once more.
	if _card_since and Time.get_ticks_msec() - _card_since < 150:
		flip(_open)


func play(effect: Dictionary) -> void:
	if still:
		return
	match effect.type:
		"misplaced":
			pop(_cross)
			_shake()
		"revealed":
			pop(_result)
			_land()
			if effect.points > 0:
				confetti(Vector3(0, area.y * 0.25, 0.4), [Look.GOLD, Look.TEAM_SOFT[effect.scorer], Look.WHITE])


# The card in play

func _draw_open(place: Rect2) -> void:
	var reveal: Variant = _view.reveal
	var head := unit * 0.075
	var text := ""
	var colour := Look.WHITE
	if _view.teamAtTurn != null:
		text = task_line(_view)
		colour = Look.TEAM_SOFT[_view.teamAtTurn]
	write(_solid, Vector2(-place.size.x * 0.41, place.end.y - head / 2.0), Vector2(place.size.x * 0.17, head * 0.55), "Karte %d von %d" % [_view.cardNumber, _view.cardCount], Look.SOFT, HORIZONTAL_ALIGNMENT_LEFT)
	write(_solid, Vector2(place.size.x * 0.09, place.end.y - head / 2.0), Vector2(place.size.x * 0.8, head * 0.85), text, colour)
	var below := unit * 0.21 if reveal != null else 0.0
	if _view.card != null:
		var high := place.size.y - head - below
		var size := Vector2(minf(place.size.x * 0.86, high * 3.6), high)
		_draw_open_card(Vector2(0, place.position.y + below + high / 2.0), size, reveal)
	if reveal != null:
		_result = Node3D.new()
		_solid.add_child(_result)
		var scorer: Variant = reveal.scorer
		stack(Rect2(place.position, Vector2(place.size.x, below)), [
			[unit * 0.07, func(at, size): write(_result, at, size, result_line(reveal), Look.TEAM_SOFT[scorer] if scorer != null else Look.WHITE)],
			[unit * 0.085, func(at, size): write(_result, at, size, reveal.fact, Look.WHITE, HORIZONTAL_ALIGNMENT_CENTER, 2)],
			[unit * 0.032, func(at, size): write(_result, at, size, "Quelle: %s" % reveal.source, Look.SOFT)],
		], unit * 0.006)


func _draw_open_card(at: Vector2, size: Vector2, reveal: Variant) -> void:
	_open = Node3D.new()
	_open.position = Vector3(at.x, at.y, 0.08)
	_solid.add_child(_open)
	board(_open, Vector2.ZERO, size, Look.GOLD, 0.1, -0.02)
	board(_open, Vector2.ZERO, size - Vector2.ONE * size.y * 0.06, Look.PANEL, 0.1)
	var side := size.y * 0.68
	var picture := TimelineCard.picture(_view.card.icon, side)
	picture.position = Vector3(-size.x / 2.0 + side * 0.68, 0, 0.11)
	_open.add_child(picture)
	var room := size.x - side * 1.5
	var middle := size.x / 2.0 - room / 2.0 - size.y * 0.08
	write(_open, Vector2(middle, size.y * 0.23), Vector2(room, size.y * 0.42), _view.card.title, Look.GOLD, HORIZONTAL_ALIGNMENT_CENTER, 2, 0.12)
	write(_open, Vector2(middle, -size.y * 0.08), Vector2(room, size.y * 0.15), _view.card.event, Look.WHITE, HORIZONTAL_ALIGNMENT_CENTER, 1, 0.12)
	if reveal != null:
		write(_open, Vector2(middle, -size.y * 0.31), Vector2(room, size.y * 0.29), year_text(_view.line[reveal.position]), Look.GOLD, HORIZONTAL_ALIGNMENT_CENTER, 1, 0.12)
	else:
		write(_open, Vector2(middle, -size.y * 0.29), Vector2(room, size.y * 0.17), "Jahr: ????", Look.SOFT, HORIZONTAL_ALIGNMENT_CENTER, 1, 0.12)


# The line

func _rows() -> int:
	var count: int = _view.line.size()
	if upright():
		return ceili(count / 4.0)
	return 2 if count > MOST_CARDS_IN_ONE_ROW else 1


# Where the cards and the gaps between them go. On the own screen the page has buttons in the gaps,
# so that everything lies there; elsewhere the cards share the place.
func _arrange_line(place: Rect2) -> void:
	_cards.clear()
	_gaps.clear()
	var count: int = _view.line.size()
	if spot("gap-0").has_area():
		for index in count:
			_cards.append(spot("card-%d" % index))
		for index in count + 1:
			_gaps.append(spot("gap-%d" % index))
		return
	var rows := _rows()
	var each := ceili(float(count) / rows)
	var high := place.size.y / rows
	var gap := unit * 0.075
	# Few cards stay slim instead of filling the wall.
	var wide := minf((place.size.x - gap * (each + 1)) / each, high * 1.1)
	var card_high := high * 0.87
	for row in rows:
		var in_row := mini(each, count - row * each)
		var bottom := place.end.y - high * row - card_high
		var left := -(in_row * (wide + gap) + gap) / 2.0
		if row == 0:
			_gaps.append(Rect2(left, bottom, gap, card_high))
		for index in in_row:
			var x := left + gap + index * (wide + gap)
			_cards.append(Rect2(x, bottom, wide, card_high))
			_gaps.append(Rect2(x + wide, bottom, gap, card_high))


func _draw_line() -> void:
	var line: Array = _view.line
	var rail := unit * 0.045
	var last_rail := INF
	for index in line.size():
		var card: Dictionary = line[index]
		var place := _cards[index]
		var is_new: bool = _view.reveal != null and int(_view.reveal.position) == index
		var drawn := TimelineCard.new()
		drawn.position = Vector3(place.get_center().x, place.get_center().y, 0.02)
		_solid.add_child(drawn)
		drawn.build(place.size, card.title, year_text(card), card.icon, is_new)
		if is_new:
			_new_card = drawn
		var below := place.position.y - rail * 0.4
		if absf(below - last_rail) > 0.01:
			last_rail = below
			_draw_rail(Vector2(0, below), area.x - unit * 0.04, rail)
		_solid.add_child(Shapes.node(Shapes.ball(rail * 0.35), Look.lit(Look.GOLD if is_new else Look.WHITE), Vector3(place.get_center().x, below, 0.09)))
	for index in _gaps.size():
		_draw_gap(index)


func _draw_rail(at: Vector2, length: float, thick: float) -> void:
	var rail := Shapes.node(Shapes.rod(thick * 0.17, thick * 0.17, length), Look.matte(Look.GOLD, 0.35), Vector3(at.x, at.y, 0.05))
	rail.rotation.z = PI / 2.0
	_solid.add_child(rail)


# A gap somebody is for shines, with the number of tips on a coin.
func _draw_gap(index: int) -> void:
	var at := _gaps[index].get_center()
	var size := _gaps[index].size
	size.x = minf(size.x, unit * 0.09)
	if _view.wrongGap != null and int(_view.wrongGap) == index:
		_cross = Cross.make(size.x * 1.5)
		Cross.light(_cross, true)
		_cross.position = Vector3(at.x, at.y, 0.25)
		_solid.add_child(_cross)
		return
	var tips := tippers_of(_view, index).size()
	if tips == 0:
		return
	var mark := Node3D.new()
	mark.position = Vector3(at.x, at.y, 0.1)
	_solid.add_child(mark)
	_marks[index] = mark
	mark.add_child(Shapes.node(Shapes.plate(Vector3(size.x * 0.2, size.y, 0.04), size.x * 0.1, 0.01), Look.lit(Look.GOLD)))
	board(mark, Vector2(0, size.y * 0.3), Vector2.ONE * size.x * 1.15, Look.GOLD, 0.08, 0.05)
	write(mark, Vector2(0, size.y * 0.3), Vector2.ONE * size.x * 0.95, str(tips), Look.INK, HORIZONTAL_ALIGNMENT_CENTER, 1, 0.15)


func _draw_foot(place: Rect2) -> void:
	var parts := []
	if _view.reveal == null:
		parts.append([unit * 0.05, func(at, size): write(_solid, at, size, " · ".join(tip_lines(_view)))])
		parts.append([unit * 0.042, func(at, size): write(_solid, at, size, stake_line(_view), Look.SOFT)])
	parts.append([unit * 0.042, func(at, size): write(_solid, at, size, "Punkte dieser Runde: " + both_points(_view.roundPoints), Look.SOFT)])
	stack(place, parts, unit * 0.004)


# Movements

# The revealed card flies from above into its gap.
func _land() -> void:
	if not _new_card or not is_inside_tree():
		return
	var goal := _new_card.position
	_new_card.position = Vector3(0, area.y * 0.25, 0.7)
	_new_card.rotation.y = -TAU
	var flight := _new_card.create_tween().set_parallel()
	flight.tween_property(_new_card, "position", goal, 0.8).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN_OUT)
	flight.tween_property(_new_card, "rotation:y", 0.0, 0.8).set_ease(Tween.EASE_OUT)


func _shake() -> void:
	if not _open or not is_inside_tree():
		return
	var shake := _open.create_tween()
	for angle in [-0.05, 0.05, -0.03, 0.0]:
		shake.tween_property(_open, "rotation:z", angle, 0.08)


# What the wall says

static func year_text(card: Dictionary) -> String:
	var year := int(card.year)
	var era := " v. Chr." if year < 0 else " n. Chr." if year < FIRST_YEAR_WITHOUT_ERA else ""
	return "%s%d%s" % ["um " if card.about else "", absi(year), era]


static func gap_in_words(line: Array, gap: int) -> String:
	if gap == 0:
		return "vor " + year_text(line[0])
	var before := year_text(line[gap - 1])
	return "nach " + before if gap == line.size() else "zwischen %s und %s" % [before, year_text(line[gap])]


static func names_in_words(names: Array) -> String:
	return "".join(names) if names.size() < 2 else "%s und %s" % [", ".join(names.slice(0, -1)), names[-1]]


static func tippers_of(view: Dictionary, gap: int) -> Array:
	return view.tips.filter(func(tip): return int(tip.gap) == gap).map(func(tip): return tip.nickname)


static func tip_lines(view: Dictionary) -> Array:
	var lines := []
	for gap in view.line.size() + 1:
		var names := tippers_of(view, gap)
		if names:
			lines.append("%s: %s" % [names_in_words(names), gap_in_words(view.line, gap)])
	var decided: Array = view.tips.map(func(tip): return tip.nickname)
	var others: Array = view.players.filter(func(player): return player.team == view.teamAtTurn and not player.nickname in decided).map(func(player): return player.nickname)
	if others:
		lines.append("%s %s noch" % [names_in_words(others), "überlegt" if others.size() == 1 else "überlegen"])
	return lines


static func task_line(view: Dictionary) -> String:
	var team: String = Look.TEAM_NAMES[view.teamAtTurn]
	if view.phase == "stealing":
		return "%s darf klauen: Wo gehört die Karte wirklich hin?" % team
	return "%s ist dran: Wo gehört die Karte hin?" % team


static func stake_line(view: Dictionary) -> String:
	if view.teamAtTurn == null:
		return ""
	var worth := "%d Punkte%s" % [view.points, " (doppelt)" if view.countsTwice else ""]
	if view.phase == "stealing":
		return "Klauen bringt %s." % worth
	return "Richtig bringt %s, sonst darf %s klauen." % [worth, Look.TEAM_NAMES["BLUE" if view.teamAtTurn == "RED" else "RED"]]


static func result_line(reveal: Dictionary) -> String:
	if reveal.scorer == null:
		return "Niemand hat die richtige Lücke gefunden."
	var team: String = Look.TEAM_NAMES[reveal.scorer]
	return ("%s liegt richtig: +%d Punkte" if reveal.scorer == reveal.placer else "%s klaut die Karte: +%d Punkte") % [team, reveal.points]


static func both_points(points: Dictionary) -> String:
	return "Rot %d : %d Blau" % [points.get("RED", 0), points.get("BLUE", 0)]
