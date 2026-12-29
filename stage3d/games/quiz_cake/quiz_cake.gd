class_name QuizCakeBoard
extends QuestionBoard
## Quiztorte: the cakes of both teams turn beside the question, and a won slice comes flying.

const LETTERS := ["A", "B", "C", "D"]
const TILT := 0.8

var _cakes: Array[Node3D] = []


func step_of(of: Dictionary) -> Variant:
	return [of.questionNumber, of.phase]


func live(seconds: float) -> void:
	for cake in _cakes:
		if is_instance_valid(cake):
			cake.rotation.y = seconds * 0.35


func build() -> void:
	_cakes.clear()
	if view.phase == "voting":
		_vote()
		return
	var asked: bool = view.topic != null
	var head := PackedStringArray()
	if view.phase != "over":
		head.append("Frage %d von %d" % [view.questionNumber, view.questionCount])
	if asked:
		head.append("%s · %s spielt um das Stück" % [view.topics[view.topic], Look.TEAM_NAMES[view.teamAtTurn]])
	var chosen_here := controls("option", range(view.options.size()))
	if chosen_here:
		headed(above(chosen_here), " · ".join(head), view.question)
		_answers(chosen_here)
		return
	if view.phase == "over":
		_cake("RED", part_of_area(0.04, 0.12, 0.44, 0.78))
		_cake("BLUE", part_of_area(0.52, 0.12, 0.44, 0.78))
		return
	var red := control("cake-RED")
	if view.phase == "choosing" and red.has_area():
		headed(above([red]), " · ".join(head), "%s, wähle ein Thema!" % view.chooser, Look.TEAM_SOFT[view.teamAtTurn])
		_cake("RED", red.grow_individual(area.x * 0.05, 0, area.x * 0.05, 0))
		_cake("BLUE", control("cake-BLUE").grow_individual(area.x * 0.05, 0, area.x * 0.05, 0))
		_topics_to_choose()
		return
	caption(" · ".join(head))
	_cake("RED", part_of_area(0.01, 0.27, 0.2, 0.56))
	_cake("BLUE", part_of_area(0.79, 0.27, 0.2, 0.56))
	if asked:
		question(view.question, part_of_area(0.05, 0.085, 0.9, 0.2), open_area.size.y * 0.095, 3)
		_answers(grid(part_of_area(0.225, 0.3, 0.55, 0.47), view.options.size(), 2, open_area.size.y * 0.025))
	else:
		_topics_to_choose()
	if view.reveal:
		write(result_line(view), part_of_area(0.14, 0.79, 0.72, 0.13), open_area.size.y * 0.08, Look.GOLD, HORIZONTAL_ALIGNMENT_CENTER, 2)
	elif asked:
		lamps(view.players, view.finished, part_of_area(0.225, 0.785, 0.55, 0.125))
	if asked and not view.reveal:
		_legend(part_of_area(0.02, 0.925, 0.96, 0.065))


func _vote() -> void:
	var topics: Array = view.vote.topics
	var places := controls("topic", range(topics.size()))
	var finish := control("done")
	if places:
		var most := "Welche Themen wollt ihr? Wähle bis zu %d. Die sechs beliebtesten kommen in die Torte." % view.vote.most
		var top := above(places)
		write(most, top.grow_individual(-area.x * 0.03, 0, -area.x * 0.03, 0), area.y * 0.055, Look.WHITE, HORIZONTAL_ALIGNMENT_CENTER, 2)
		if finish.has_area():
			var button := holder(finish)
			plate(button, finish.size, Look.GOLD)
			label(button, "Fertig", finish.size * 0.84, finish.size.y * 0.6, Vector2.ZERO, Look.INK)
			var between := Rect2(0, below(places).position.y, area.x, finish.position.y - below(places).position.y)
			write("%d von %d sind fertig" % [view.finished.size(), view.players.size()], between, minf(area.y * 0.05, between.size.y * 0.8), Look.SOFT)
		_topics(places)
		return
	caption("Welche Themen kommen in die Torte?", Look.WHITE)
	var columns := 3 if topics.size() <= 9 else 4 if topics.size() <= 16 else 5
	_topics(grid(part_of_area(0.02, 0.1, 0.96, 0.7), topics.size(), columns, open_area.size.y * 0.02, open_area.size.y * 0.16))
	lamps(view.players, view.finished, part_of_area(0.1, 0.83, 0.8, 0.155))


func _topics(places: Array[Rect2]) -> void:
	var topics: Array = view.vote.topics
	for i in topics.size():
		var topic: Dictionary = topics[i]
		var size := places[i].size
		var card := holder(places[i])
		if (view.vote.own as Array).has(float(i)):
			ring(card, size)
		plate(card, size, Look.PANEL if topic.wishes > 0 else Look.PANEL_QUIET)
		var wished: bool = topic.wishes > 0
		var room_for_name := size.x * (0.72 if wished else 0.92)
		label(card, topic.name, Vector2(room_for_name, size.y * 0.84), size.y * 0.42, Vector2(-size.x * 0.46 + room_for_name / 2.0, 0), Look.WHITE, HORIZONTAL_ALIGNMENT_LEFT, 2)
		if wished:
			_wishes(card, int(topic.wishes), size)
		turn_in(card, i * 0.04)


func _wishes(card: Node3D, wishes: int, size: Vector2) -> void:
	var radius := minf(size.y * 0.34, size.x * 0.1)
	var disc := Shapes.node(Shapes.rod(radius, radius, 0.05), Look.matte(Look.GOLD), Vector3(size.x * 0.4, 0, PLATE / 2.0))
	disc.rotation.x = PI / 2.0
	card.add_child(disc)
	var count := words_for(Vector2.ONE * radius * 1.7, radius * 1.3, Look.INK)
	count.position = Vector3(size.x * 0.4, 0, PLATE / 2.0 + 0.04)
	count.say(str(wishes))
	card.add_child(count)


func _cake(team: String, place: Rect2) -> void:
	var radius := minf(place.size.x * 0.42, place.size.y * 0.4)
	# Pressed flat towards the wall, so that it neither sinks into the wall nor sticks out far.
	var flat := holder(Rect2(place.position, Vector2(place.size.x, place.size.y * 0.8)), 0.05 + radius * 0.36)
	flat.scale.z = 0.4
	var tilted := Node3D.new()
	tilted.rotation.x = TILT
	flat.add_child(tilted)
	var cake := QuizCakePlate.new()
	var at_turn: bool = view.phase == "answering" and team == view.teamAtTurn
	cake.build(radius, view.topics.size(), view.cakes.get(team, []), int(view.topic) if at_turn else -1)
	tilted.add_child(cake)
	if not still:
		cake.rotation.y = now() * 0.35
	_cakes.append(cake)
	if view.reveal and view.reveal.pieceFor == team:
		var slice: Node3D = cake.slices.get(int(view.topic))
		if slice:
			drop_in(slice, open_area.size.y * 0.5, 0.7)
	var words := Rect2(place.position.x, place.position.y + place.size.y * 0.72, place.size.x, place.size.y * 0.28)
	write("Team %s" % Look.TEAM_NAMES[team], Rect2(words.position, Vector2(words.size.x, words.size.y * 0.5)), open_area.size.y * 0.065, Look.TEAM_SOFT[team])
	var points := "%d Punkte" % view.roundPoints.get(team, 0)
	if view.reveal:
		points += " (+%d)" % view.reveal.points.get(team, 0)
	write(points, Rect2(words.position + Vector2(0, words.size.y * 0.5), words.size * Vector2(1, 0.45)), open_area.size.y * 0.052)


func _topics_to_choose() -> void:
	var says := "%s wählt ein Thema für Team %s" % [view.chooser, Look.TEAM_NAMES[view.teamAtTurn]]
	var owned: Array = view.cakes.get(view.teamAtTurn, [])
	var missing := range(view.topics.size()).filter(func(piece): return not owned.has(float(piece)))
	var chosen_here := controls("piece", missing)
	if chosen_here:
		for i in missing.size():
			_topic(missing[i], chosen_here[i], false, i)
		return
	write(says, part_of_area(0.1, 0.1, 0.8, 0.15), open_area.size.y * 0.095, Look.TEAM_SOFT[view.teamAtTurn], HORIZONTAL_ALIGNMENT_CENTER, 2)
	var places := grid(part_of_area(0.225, 0.29, 0.55, 0.62), view.topics.size(), 2, open_area.size.y * 0.025, open_area.size.y * 0.17)
	for piece in view.topics.size():
		_topic(piece, places[piece], owned.has(float(piece)), piece)


func _topic(piece: int, place: Rect2, has: bool, order: int) -> void:
	var size := place.size
	var card := holder(place)
	plate(card, size, Look.NIGHT if has else Look.PANEL)
	_cube(card, piece, size.y * 0.42, Vector2(-size.x / 2.0 + size.y * 0.45, 0))
	label(card, view.topics[piece], Vector2(size.x - size.y * (1.6 if has else 1.0), size.y * 0.84), size.y * 0.4, Vector2(size.y * (0.08 if has else 0.36), 0), Look.SOFT if has else Look.WHITE, HORIZONTAL_ALIGNMENT_LEFT, 2)
	if has:
		tick(card, size.y * 0.42, Vector2(size.x / 2.0 - size.y * 0.42, 0))
	turn_in(card, order * 0.08)


static func _cube(parent: Node3D, piece: int, size: float, at: Vector2) -> void:
	parent.add_child(Shapes.node(Shapes.plate(Vector3(size, size, 0.08), size * 0.25, 0.02), Look.matte(QuizCakePlate.PIECE_COLOURS[piece]), Vector3(at.x, at.y, PLATE / 2.0)))


func _answers(places: Array[Rect2]) -> void:
	var options: Array = view.options
	for number in options.size():
		var size := places[number].size
		var card := holder(places[number])
		var right: bool = view.reveal != null and int(view.reveal.right) == number
		var takers: Array = view.picks.filter(func(pick): return pick.option == number)
		var own: bool = view.get("me") != null and takers.any(func(pick): return pick.nickname == view.me)
		if right or own:
			ring(card, size, Look.GOLD if right else Look.WHITE)
		plate(card, size, Color("1f8f4d") if right else Look.PANEL_QUIET if view.reveal else Look.PANEL)
		# On the own screen the cards are low, and the names have no line of their own.
		var low := size.x > size.y * 6.0
		var disc := size.y * (0.34 if low else 0.17)
		var up := 0.0 if low else size.y * 0.14
		var badge := Shapes.node(Shapes.rod(disc, disc, 0.04), Look.matte(Look.GOLD), Vector3(-size.x / 2.0 + disc * 1.5, up, PLATE / 2.0))
		badge.rotation.x = PI / 2.0
		card.add_child(badge)
		var letter := words_for(Vector2.ONE * disc * 1.6, disc * 1.4, Look.INK)
		letter.position = badge.position + Vector3(0, 0, 0.035)
		letter.say(LETTERS[number])
		card.add_child(letter)
		var wide := size.x - disc * 3.6
		label(card, options[number], Vector2(wide, size.y * (0.9 if low else 0.58)), size.y * (0.56 if low else 0.27), Vector2(disc * 1.4, up), Look.WHITE, HORIZONTAL_ALIGNMENT_LEFT, 2 if low else 3)
		if takers and not low:
			_takers(card, takers, size)
		if view.reveal == null:
			turn_in(card, 0.15 + number * 0.12)
		elif right:
			move(func(part: float): card.position.z = PLATE / 2.0 + 0.22 * _springy(part), 0.5, 0.2)


func _takers(card: Node3D, takers: Array, size: Vector2) -> void:
	var names := takers.size()
	var step := minf(size.x * 0.94 / names, size.x * 0.32)
	for i in names:
		var x := (i - (names - 1) / 2.0) * step
		card.add_child(Shapes.node(Shapes.plate(Vector3(step * 0.94, size.y * 0.24, 0.05), size.y * 0.1, 0.01), Look.matte(Look.TEAM[takers[i].team]), Vector3(x, -size.y * 0.32, PLATE / 2.0)))
		var words := words_for(Vector2(step * 0.84, size.y * 0.2), size.y * 0.16)
		words.position = Vector3(x, -size.y * 0.32, PLATE / 2.0 + 0.04)
		words.say(takers[i].nickname)
		card.add_child(words)


func _legend(place: Rect2) -> void:
	var topics: Array = view.topics
	var places := grid(place, topics.size(), topics.size(), area.x * 0.01)
	for piece in topics.size():
		var size := places[piece].size
		var part := holder(places[piece])
		_cube(part, piece, size.y * 0.55, Vector2(-size.x / 2.0 + size.y * 0.35, 0))
		label(part, topics[piece], Vector2(size.x - size.y * 0.85, size.y), size.y * 0.62, Vector2(size.y * 0.4, 0), Look.GOLD if view.topic == piece else Look.SOFT, HORIZONTAL_ALIGNMENT_LEFT)


## Who gets the slice, or why nobody does.
static func result_line(of: Dictionary) -> String:
	var reveal: Dictionary = of.reveal
	var piece := "das Stück „%s“" % of.topics[of.topic]
	if reveal.pieceFor != null:
		var team: String = Look.TEAM_NAMES[reveal.pieceFor]
		if reveal.justFull.has(reveal.pieceFor):
			return "Die Torte von Team %s ist voll!" % team
		return ("%s holt %s!" if reveal.pieceFor == of.teamAtTurn else "%s schnappt sich %s!") % [team, piece]
	for team: String in ["RED", "BLUE"]:
		if reveal.teamOptions.get(team) == reveal.right:
			return "%s liegt richtig und hat das Stück schon." % Look.TEAM_NAMES[team]
	return "Kein Team lag richtig."
