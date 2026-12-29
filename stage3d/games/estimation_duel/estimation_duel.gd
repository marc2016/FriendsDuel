class_name EstimationDuelBoard
extends QuestionBoard
## Schätzduell: at the reveal the estimates drop onto a line of numbers, the right number last. When
## they stand too close for that, they are listed instead.

const MARGIN := 0.1
const LOGARITHMIC_FROM := 100.0
const MOST_LANES := 3
const DROP_STEP := 0.3


func step_of(of: Dictionary) -> Variant:
	return [of.questionNumber, "reveal" if of.reveal else "suspense" if of.suspense else "asked"]


func play(effect: Dictionary) -> void:
	if effect.type == "estimated":
		pop(effect.player)


func build() -> void:
	if view.questionCount == 0:
		only("Der Katalog hatte keine Frage für diese Runde.")
		return
	var unit: String = "" if view.unit == null else view.unit
	caption("Frage %d von %d%s" % [view.questionNumber, view.questionCount, " · Einheit: %s" % unit if unit else ""])
	if view.reveal:
		question(view.question, part_of_area(0.04, 0.09, 0.92, 0.12), open_area.size.y * 0.08, 2)
		_reveal(view.reveal, unit)
	elif view.suspense:
		question(view.question, part_of_area(0.04, 0.1, 0.92, 0.2), open_area.size.y * 0.1, 2)
		suspense_cards(part_of_area(0.05, 0.34, 0.9, 0.62), func(text): return with_unit(float(text), unit))
	else:
		question(view.question, part_of_area(0.05, 0.12, 0.9, 0.58), open_area.size.y * 0.17, 4)
		if view.get("ownEstimate") != null:
			write("Deine Schätzung: %s" % with_unit(view.ownEstimate, unit), part_of_area(0.05, 0.71, 0.9, 0.08), open_area.size.y * 0.065, Look.GOLD)
		lamps(view.players, view.estimated, part_of_area(0.05, 0.81, 0.9, 0.17))


func _reveal(reveal: Dictionary, unit: String) -> void:
	var estimates: Array = reveal.estimates
	var width := card_width(estimates, unit)
	var values := estimates.map(func(estimate): return float(estimate.value))
	var placed := lanes_of(values + [float(reveal.answer)], width / area.x)
	var place := part_of_area(0.03, 0.23, 0.94, 0.61)
	if placed.is_empty():
		_list(reveal, unit, place)
	else:
		_line(reveal, unit, placed, width, place)
	var who := "Niemand hat geschätzt."
	if reveal.winners:
		who = "Punkte für %s" % " und ".join(reveal.winners.map(func(team): return "Team %s" % Look.TEAM_NAMES[team]))
	write("%s · %s" % [who, points_of_both(reveal.points)], part_of_area(0.05, 0.855, 0.9, 0.075), open_area.size.y * 0.062, Look.GOLD)
	write("Quelle: %s (%s)" % [reveal.source, reveal.asOf], part_of_area(0.05, 0.935, 0.9, 0.055), open_area.size.y * 0.04, Look.SOFT)


## Broad enough for the longest name and number.
func card_width(estimates: Array, unit: String) -> float:
	var longest := 8
	for estimate: Dictionary in estimates:
		longest = maxi(longest, maxi(estimate.nickname.length(), shown_number(estimate.value, unit).length()))
	return area.x * clampf(longest * 0.013, 0.12, 0.2)


func _line(reveal: Dictionary, unit: String, placed: Array, width: float, place: Rect2) -> void:
	var estimates: Array = reveal.estimates
	var lanes := 1
	for each: Dictionary in placed:
		if each.index < estimates.size():
			lanes = maxi(lanes, each.lane + 1)
	var line_at := place.position.y + place.size.y * 0.32
	var beam := Shapes.node(Shapes.rod(0.035, 0.035, place.size.x), Look.matte(Look.SOFT), middle(Rect2(place.position.x, line_at, place.size.x, 0), 0.1))
	beam.rotation.z = PI / 2.0
	solid.add_child(beam)
	var lane_height := (place.end.y - line_at - place.size.y * 0.08) / maxi(lanes, 2)
	var card_height := minf(lane_height * 0.86, open_area.size.y * 0.17)
	var order := 0
	for each: Dictionary in placed:
		if each.index == estimates.size():
			continue
		var estimate: Dictionary = estimates[each.index]
		var top: float = line_at + place.size.y * 0.08 + each.lane * lane_height
		_pin(estimate, unit, Rect2(each.at * area.x - width / 2.0, top, width, card_height), line_at, order * DROP_STEP)
		order += 1
	var answer: Dictionary = placed.filter(func(each): return each.index == estimates.size())[0]
	_answer_flag(with_unit(reveal.answer, unit), answer.at * area.x, line_at, place, order * DROP_STEP + 0.3)
	if is_logarithmic(estimates.map(func(estimate): return float(estimate.value)) + [float(reveal.answer)]):
		write("logarithmische Achse", Rect2(place.end.x - area.x * 0.2, line_at - open_area.size.y * 0.055, area.x * 0.2, open_area.size.y * 0.04), open_area.size.y * 0.034, Look.SOFT, HORIZONTAL_ALIGNMENT_RIGHT)


func _pin(estimate: Dictionary, unit: String, place: Rect2, line_at: float, delay: float) -> void:
	var pin := holder(place, 0.12)
	var size := place.size
	if estimate.closest:
		ring(pin, size)
	plate(pin, size, Look.PANEL if estimate.closest else Look.PANEL_QUIET)
	label(pin, estimate.nickname, Vector2(size.x * 0.92, size.y * 0.42), size.y * 0.36, Vector2(0, size.y * 0.23), Look.TEAM_SOFT[estimate.team])
	label(pin, shown_number(estimate.value, unit), Vector2(size.x * 0.92, size.y * 0.5), size.y * 0.42, Vector2(0, -size.y * 0.2))
	var up := place.get_center().y - line_at
	var rod_length := maxf(0.01, up - size.y / 2.0)
	pin.add_child(Shapes.node(Shapes.rod(0.018, 0.018, rod_length), Look.matte(Look.SOFT), Vector3(0, up - rod_length / 2.0, -0.05)))
	pin.add_child(Shapes.node(Shapes.ball(0.075), Look.matte(Look.TEAM[estimate.team]), Vector3(0, up, 0)))
	drop_in(pin, open_area.size.y * 0.7, delay)


func _answer_flag(text: String, x: float, line_at: float, place: Rect2, delay: float) -> void:
	var size := Vector2(minf(area.x * 0.4, area.x * (0.06 + text.length() * 0.024)), place.size.y * 0.21)
	var left := clampf(x - size.x / 2.0, place.position.x, place.end.x - size.x)
	var flag := Rect2(left, place.position.y, size.x, size.y)
	var sign := holder(flag, 0.14)
	plate(sign, size, Look.GOLD)
	label(sign, text, size * Vector2(0.9, 0.86), size.y * 0.66, Vector2.ZERO, Look.INK)
	var down := line_at - flag.end.y
	var aside := x - flag.get_center().x
	sign.add_child(Shapes.node(Shapes.rod(0.035, 0.035, down), Look.matte(Look.GOLD), Vector3(aside, -size.y / 2.0 - down / 2.0, -0.02)))
	sign.add_child(Shapes.node(Shapes.ball(0.11), Look.lit(Look.GOLD), Vector3(aside, -size.y / 2.0 - down, 0)))
	pop_in(sign, delay)


func _list(reveal: Dictionary, unit: String, place: Rect2) -> void:
	var height := place.size.y * 0.24
	var sign := holder(Rect2(place.position.x + place.size.x * 0.25, place.position.y, place.size.x * 0.5, height), 0.12)
	var sign_size := Vector2(place.size.x * 0.5, height)
	plate(sign, sign_size, Look.GOLD)
	label(sign, with_unit(reveal.answer, unit), sign_size * Vector2(0.92, 0.86), height * 0.68, Vector2.ZERO, Look.INK)
	var estimates: Array = reveal.estimates
	pop_in(sign, estimates.size() * 0.15 + 0.3)
	var columns := 2 if estimates.size() <= 6 else 3
	var rest := Rect2(place.position + Vector2(0, height * 1.15), place.size - Vector2(0, height * 1.15))
	var places := grid(rest, estimates.size(), columns, open_area.size.y * 0.02, open_area.size.y * 0.12)
	for i in estimates.size():
		var estimate: Dictionary = estimates[i]
		var size := places[i].size
		var card := holder(places[i])
		if estimate.closest:
			ring(card, size)
		plate(card, size, Look.PANEL if estimate.closest else Look.PANEL_QUIET)
		var inner := size.x * 0.94
		label(card, estimate.nickname, Vector2(inner * 0.4, size.y * 0.8), size.y * 0.42, Vector2(-inner * 0.3, 0), Look.TEAM_SOFT[estimate.team], HORIZONTAL_ALIGNMENT_LEFT)
		label(card, shown_number(estimate.value, unit), Vector2(inner * 0.27, size.y * 0.8), size.y * 0.46, Vector2(inner * 0.05, 0), Look.WHITE, HORIZONTAL_ALIGNMENT_RIGHT)
		label(card, off_by(estimate, unit), Vector2(inner * 0.28, size.y * 0.7), size.y * 0.3, Vector2(inner * 0.36, 0), Look.GOLD if estimate.closest else Look.SOFT, HORIZONTAL_ALIGNMENT_RIGHT)
		turn_in(card, i * 0.15)


static func is_logarithmic(values: Array) -> bool:
	var positive := values.filter(func(value): return value > 0)
	return not positive.is_empty() and positive.max() / positive.min() > LOGARITHMIC_FROM


## Where each value stands on the line, as a part of the area, and in which lane below it. The last
## value is the right number and takes no lane. Empty when the marks need too many lanes.
static func lanes_of(values: Array, width: float) -> Array:
	var logarithmic := is_logarithmic(values)
	var scaled := values.map(func(value): return log(value + 1.0) if logarithmic else value)
	var low: float = scaled.min()
	var high: float = scaled.max()
	var placed := []
	for i in values.size():
		var at := 0.5 if high == low else lerpf(MARGIN + 0.03, 1.0 - MARGIN - 0.03, (scaled[i] - low) / (high - low))
		placed.append({"index": i, "at": at, "lane": 0})
	placed.sort_custom(func(one, other): return one.at < other.at or one.at == other.at and one.index < other.index)
	var last_in_lane := []
	for each: Dictionary in placed:
		if each.index == values.size() - 1:
			continue
		var lane := 0
		while lane < last_in_lane.size() and each.at - last_in_lane[lane] < width + 0.012:
			lane += 1
		if lane == MOST_LANES:
			return []
		if lane == last_in_lane.size():
			last_in_lane.append(0.0)
		last_in_lane[lane] = each.at
		each.lane = lane
	return placed


static func shown_number(value: float, unit: String) -> String:
	return str(roundi(value)) if unit == "Jahr" else grouped(value)


static func with_unit(value: float, unit: String) -> String:
	return shown_number(value, unit) + ("" if unit in ["", "Jahr"] else " " + unit)


static func off_by(estimate: Dictionary, unit: String) -> String:
	if estimate.distance == 0:
		return "Volltreffer"
	if estimate.percent == null:
		return "%s daneben" % shown_number(estimate.distance, unit)
	return "%s %% daneben" % grouped(estimate.percent)
