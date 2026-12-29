class_name BluffGameBoard
extends QuestionBoard
## Bluff-Quiz: the answers stand on cards. The reveal adds who chose them, who made them up, and at
## last the true one comes forward in gold.

const STEPS := ["", "Wer hat was gewählt?", "Wer hat was erfunden?", "Die Wahrheit!"]
const TRUTH := 3


func step_of(of: Dictionary) -> Variant:
	return [of.questionNumber, of.phase, of.reveal.step if of.reveal else 0]


func play(effect: Dictionary) -> void:
	if effect.type in ["bluffed", "voted"]:
		pop(effect.player)


func build() -> void:
	if view.questionCount == 0:
		only("Der Katalog hatte keine Frage für diese Runde.")
		return
	if view.phase == "over":
		only("Punkte dieser Runde: %s" % points_of_both(view.roundPoints))
		return
	var now_happens := "Jetzt bluffen!" if view.phase == "bluffing" else "Welche ist wahr?"
	if view.reveal:
		now_happens = STEPS[clampi(int(view.reveal.step), 1, TRUTH)]
	var line := "Frage %d von %d · %s" % [view.questionNumber, view.questionCount, now_happens]
	if view.phase == "bluffing":
		caption(line)
		_bluffing()
		return
	var numbers: Array = view.ballot.map(func(answer): return int(answer.number))
	var chosen_here := controls("answer", numbers)
	if chosen_here:
		headed(above(chosen_here), line, view.question)
		_cards(chosen_here)
		var rest := below(chosen_here)
		if rest.size.y > area.y * 0.1:
			lamps(view.players, view.voted, Rect2(0, rest.position.y + area.y * 0.01, area.x, minf(rest.size.y - area.y * 0.01, area.y * 0.16)))
		return
	caption(line)
	question(view.question, part_of_area(0.04, 0.085, 0.92, 0.13), open_area.size.y * 0.085, 2)
	if view.reveal:
		var truth: bool = view.reveal.points != null
		_cards(_places_in(part_of_area(0.025, 0.23, 0.95, 0.63 if truth else 0.74)))
		if truth:
			_points(view.reveal)
	else:
		_cards(_places_in(part_of_area(0.025, 0.23, 0.95, 0.57)))
		lamps(view.players, view.voted, part_of_area(0.05, 0.825, 0.9, 0.16))


func _bluffing() -> void:
	question(view.question, part_of_area(0.05, 0.1, 0.9, 0.5), open_area.size.y * 0.16, 4)
	var says := "Erfindet eine Antwort, die echt klingt!"
	var colour := Look.SOFT
	if view.get("ownHint") != null:
		says = view.ownHint
		colour = Look.GOLD
	elif view.get("ownBluff") != null:
		says = "Dein Bluff: %s" % view.ownBluff
		colour = Look.GOLD
	write(says, part_of_area(0.05, 0.63, 0.9, 0.15), open_area.size.y * 0.065, colour, HORIZONTAL_ALIGNMENT_CENTER, 2)
	lamps(view.players, view.bluffed, part_of_area(0.05, 0.81, 0.9, 0.17))


func _places_in(place: Rect2) -> Array[Rect2]:
	var count: int = view.ballot.size()
	return grid(place, count, columns_for(count, place.size), open_area.size.y * 0.02, open_area.size.y * 0.26)


func _cards(places: Array[Rect2]) -> void:
	for i in places.size():
		_card(view.ballot[i], i, places[i])


## So many columns that a card is about four times as broad as it is high.
static func columns_for(count: int, size: Vector2) -> int:
	var best := 1
	var best_score := 0.0
	for columns in range(1, 5):
		var rows := ceili(float(count) / columns)
		var card := Vector2(size.x / columns, minf(size.y / rows, size.y * 0.42))
		var score := minf(card.y, card.x / 4.2)
		if score > best_score + 0.001:
			best = columns
			best_score = score
	return best


func _card(answer: Dictionary, order: int, place: Rect2) -> void:
	var size := place.size
	var card := holder(place)
	var shown: Variant = null
	if view.reveal:
		for each: Dictionary in view.reveal.answers:
			if each.number == answer.number:
				shown = each
	var truth: bool = shown != null and shown.kind == "truth"
	var chosen: bool = view.get("ownVote") == answer.number
	if truth or chosen:
		ring(card, size, Look.GOLD if truth else Look.WHITE)
	var out: bool = shown != null and shown.kind != null and not truth
	plate(card, size, Color("1f8f4d") if truth else Look.PANEL_QUIET if out else Look.PANEL)
	var upper := size.y * (0.46 if shown else 0.86)
	var top := size.y / 2.0 - size.y * 0.05 - upper / 2.0 if shown else 0.0
	var disc := minf(upper * 0.4, size.x * 0.06)
	var badge := Shapes.node(Shapes.rod(disc, disc, 0.04), Look.matte(Look.GOLD), Vector3(-size.x / 2.0 + disc * 1.4, top, PLATE / 2.0))
	badge.rotation.x = PI / 2.0
	card.add_child(badge)
	var number := words_for(Vector2.ONE * disc * 1.6, disc * 1.35, Look.INK)
	number.position = badge.position + Vector3(0, 0, 0.035)
	number.say(str(int(answer.number)))
	card.add_child(number)
	var note := "Deine Antwort" if answer.own else "Deine Wahl" if chosen else ""
	var for_note := size.x * 0.2 if note else 0.0
	var wide := size.x - disc * 3.0 - for_note - size.x * 0.02
	label(card, answer.text, Vector2(wide, upper), upper * (0.62 if shown or size.x > size.y * 6.0 else 0.42), Vector2(-size.x / 2.0 + disc * 2.8 + wide / 2.0, top), Look.WHITE, HORIZONTAL_ALIGNMENT_LEFT, 2)
	if note:
		label(card, note, Vector2(for_note * 0.94, upper * 0.5), upper * 0.3, Vector2(size.x / 2.0 - for_note * 0.52, top), Look.GOLD, HORIZONTAL_ALIGNMENT_RIGHT)
	if shown:
		_what_happened(card, shown, size)
	if view.reveal == null:
		turn_in(card, order * 0.07)
	elif truth:
		move(func(part: float): card.position.z = PLATE / 2.0 + 0.24 * _springy(part), 0.5, 0.3)


func _what_happened(card: Node3D, shown: Dictionary, size: Vector2) -> void:
	var step: int = view.reveal.step
	var line := size.y * 0.2
	var chosen := "Gewählt: %s" % (names_of(shown.voters) if shown.voters else "niemand")
	var first := label(card, chosen, Vector2(size.x * 0.94, line), line * 0.82, Vector2(0, -size.y * 0.1), Look.WHITE if shown.voters else Look.SOFT, HORIZONTAL_ALIGNMENT_LEFT)
	if step == 1:
		pop_in(first, 0.2)
	if shown.kind == null:
		return
	var says := "Köder aus dem Katalog"
	if shown.kind == "truth":
		says = "Die richtige Antwort"
	elif shown.kind == "bluff":
		says = "Erfunden von %s" % names_of(shown.authors if shown.authors else [])
	var colour := Look.GOLD if shown.kind == "truth" else Look.SOFT
	if shown.kind == "bluff" and shown.authors:
		colour = Look.TEAM_SOFT[shown.authors[0].team]
	var points := int(shown.points) if shown.points != null else 0
	var wide := size.x * (0.76 if points > 0 else 0.94)
	var second := label(card, says, Vector2(wide, line), line * 0.82, Vector2(-size.x * 0.47 + wide / 2.0, -size.y * 0.33), colour, HORIZONTAL_ALIGNMENT_LEFT)
	if step == 2 or shown.kind == "truth":
		pop_in(second, 0.2)
	if points > 0:
		pop_in(label(card, "+%d" % points, Vector2(size.x * 0.17, line * 1.3), line * 1.1, Vector2(size.x * 0.385, -size.y * 0.33), Look.GOLD, HORIZONTAL_ALIGNMENT_RIGHT), 0.5)


func _points(reveal: Dictionary) -> void:
	for team: String in ["RED", "BLUE"]:
		var place := part_of_area(0.3 if team == "RED" else 0.51, 0.87, 0.19, 0.07)
		var card := holder(place)
		plate(card, place.size, Look.TEAM[team])
		label(card, "%s +%d" % [Look.TEAM_NAMES[team], reveal.points.get(team, 0)], place.size * Vector2(0.9, 0.9), place.size.y * 0.66)
		pop_in(card, 0.6)
	var below := PackedStringArray()
	if reveal.hitTruth:
		below.append("Beim Bluffen die Lösung getroffen: %s" % ", ".join(reveal.hitTruth))
	below.append("Quelle: %s" % reveal.source)
	write(" · ".join(below), part_of_area(0.04, 0.947, 0.92, 0.045), open_area.size.y * 0.036, Look.SOFT)
