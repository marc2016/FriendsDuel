class_name MajorityGameBoard
extends QuestionBoard
## Mehrheit gewinnt: at the reveal the players of each answer stack up to a tower, and the largest
## one wears a crown.

const BLOCK_SHAPE := 2.7


func step_of(of: Dictionary) -> Variant:
	return [of.questionNumber, "reveal" if of.reveal else "suspense" if of.suspense else "asked"]


func play(effect: Dictionary) -> void:
	match effect.type:
		"answered":
			pop(effect.player)
		"merged":
			banner("„%s“ gehört zu „%s“" % [effect.absorbed, effect.into])


func build() -> void:
	if view.questionCount == 0:
		only("Der Katalog hatte keine Frage für diese Runde.")
		return
	if view.reveal and _groups_to_tap():
		return
	caption("Frage %d von %d" % [view.questionNumber, view.questionCount])
	if view.reveal:
		question(view.question, part_of_area(0.04, 0.09, 0.92, 0.12), open_area.size.y * 0.08, 2)
		_towers(view.reveal)
		write("Punkte dieser Frage: %s" % points_of_both(view.reveal.points), part_of_area(0.05, 0.915, 0.9, 0.075), open_area.size.y * 0.062, Look.GOLD)
	elif view.suspense:
		question(view.question, part_of_area(0.04, 0.1, 0.92, 0.2), open_area.size.y * 0.1, 2)
		suspense_cards(part_of_area(0.05, 0.34, 0.9, 0.62))
	else:
		question(view.question, part_of_area(0.05, 0.12, 0.9, 0.58), open_area.size.y * 0.17, 4)
		if view.get("ownAnswer") != null:
			write("Deine Antwort: %s" % view.ownAnswer, part_of_area(0.05, 0.71, 0.9, 0.08), open_area.size.y * 0.065, Look.GOLD)
		lamps(view.players, view.answered, part_of_area(0.05, 0.81, 0.9, 0.17))


# The room admin can put groups together, so on that screen they stand where the page has them.
func _groups_to_tap() -> bool:
	var groups: Array = view.reveal.groups
	var places := controls("group", groups.map(func(group): return int(group.number)))
	if places.is_empty():
		return false
	var hint := ""
	if view.reveal.selectedGroup != null:
		hint = " · Tippe die Gruppe an, die dazugehört."
	headed(above(places), "Frage %d von %d%s" % [view.questionNumber, view.questionCount, hint], view.question)
	for i in groups.size():
		var group: Dictionary = groups[i]
		var size := places[i].size
		var card := holder(places[i])
		if group.number == view.reveal.selectedGroup or group.majority:
			ring(card, size, Look.GOLD if group.majority else Look.WHITE)
		plate(card, size, Look.PANEL if group.majority or group.number == view.reveal.selectedGroup else Look.PANEL_QUIET)
		var name_height := minf(size.y * 0.32, area.y * 0.09)
		var crown_size := name_height * 0.6
		label(card, group.name, Vector2(size.x * (0.7 if group.majority else 0.94), name_height), name_height * 0.75, Vector2(0, (size.y - name_height) / 2.0))
		if group.majority:
			var crown := _crown(crown_size)
			crown.position = Vector3(size.x * 0.42, (size.y - name_height) / 2.0, PLATE)
			card.add_child(crown)
		var stones := Rect2(-size.x * 0.48, -size.y * 0.47, size.x * 0.96, size.y * 0.94 - name_height)
		var count: int = group.members.size()
		var spread := grid(stones, count, mini(count, 3 if size.x < area.x * 0.4 else 6), 0.03, area.y * 0.09)
		for member in count:
			_stone(card, group.members[member], spread[member])
	var rest := below(places)
	write("Punkte dieser Frage: %s" % points_of_both(view.reveal.points), Rect2(0, rest.position.y, area.x, minf(rest.size.y, area.y * 0.1)), area.y * 0.055, Look.GOLD)
	return true


func _stone(card: Node3D, member: Dictionary, place: Rect2) -> void:
	var at := place.get_center()
	# y of the card goes up, and its upper part has the name.
	card.add_child(Shapes.node(Shapes.plate(Vector3(place.size.x, place.size.y, 0.1), 0.06, 0.02), Look.matte(Look.TEAM[member.team]), Vector3(at.x, at.y, PLATE)))
	var words := words_for(place.size * 0.9, place.size.y * 0.6)
	words.position = Vector3(at.x, at.y, PLATE + 0.065)
	words.say(member.nickname)
	card.add_child(words)


func _towers(reveal: Dictionary) -> void:
	var groups: Array = reveal.groups
	if groups.is_empty():
		return
	var place := part_of_area(0.03, 0.22, 0.94, 0.68)
	var plan := best_plan(groups.map(func(group): return group.members.size()), place.size)
	var shelf_height: float = place.size.y / plan.shelves.size()
	for shelf in plan.shelves.size():
		var room_on_shelf := Rect2(place.position + Vector2(0, shelf * shelf_height), Vector2(place.size.x, shelf_height))
		_shelf(groups, plan.shelves[shelf], plan, room_on_shelf)


func _shelf(groups: Array, places: Array, plan: Dictionary, room_on_shelf: Rect2) -> void:
	var block: Vector2 = plan.block
	var gap: float = plan.gap
	var wides := places.map(func(i): return maxi(1, ceili(float(groups[i].members.size()) / plan.rows)))
	var units: int = wides.reduce(func(sum, wide): return sum + wide, 0)
	var left := room_on_shelf.get_center().x - (units * block.x + (places.size() - 1) * gap) / 2.0
	var name_height: float = plan.name_height
	for at in places.size():
		var number: int = places[at]
		var group: Dictionary = groups[number]
		var width: float = wides[at] * block.x
		_tower(group, number, Rect2(left, room_on_shelf.position.y, width, room_on_shelf.size.y), block, wides[at], name_height)
		left += width + gap


func _tower(group: Dictionary, number: int, place: Rect2, block: Vector2, across: int, name_height: float) -> void:
	var foot_size := Vector2(place.size.x + 0.1, name_height)
	var foot := holder(Rect2(place.position.x - 0.05, place.end.y - name_height, foot_size.x, foot_size.y))
	var own: bool = view.get("ownAnswer") != null and group.members.any(func(member): return member.typed == view.ownAnswer)
	if group.majority or own:
		ring(foot, foot_size, Look.GOLD if group.majority else Look.WHITE)
	plate(foot, foot_size, Look.PANEL if group.majority else Look.PANEL_QUIET)
	label(foot, group.name, foot_size * Vector2(0.92, 0.9), name_height * 0.5, Vector2.ZERO, Look.WHITE, HORIZONTAL_ALIGNMENT_CENTER, 2)
	var floor_of_tower := place.end.y - name_height - 0.03
	for i in group.members.size():
		var member: Dictionary = group.members[i]
		var row: int = i / across
		var in_row := mini(across, group.members.size() - row * across)
		var x: float = place.get_center().x + (i % across - (in_row - 1) / 2.0) * block.x - block.x / 2.0
		var stone := holder(Rect2(x, floor_of_tower - (row + 1) * block.y, block.x, block.y), 0.1)
		var size := block * Vector2(0.95, 0.93)
		var body := Shapes.plate(Vector3(size.x, size.y, 0.2), minf(0.08, size.y * 0.2), 0.03)
		stone.add_child(Shapes.node(body, Look.matte(Look.TEAM[member.team])))
		var words := words_for(size * Vector2(0.9, 0.9), size.y * 0.55)
		words.position.z = 0.115
		words.say(member.nickname)
		stone.add_child(words)
		drop_in(stone, open_area.size.y * 0.4, 0.12 * i + 0.05 * number)
	if group.majority:
		var rows := ceili(float(group.members.size()) / across)
		var size := minf(block.y * 1.1, open_area.size.y * 0.09)
		var crown := _crown(size)
		crown.position = middle(Rect2(place.get_center().x, floor_of_tower - rows * block.y - size * 0.55, 0, 0), 0.14)
		solid.add_child(crown)
		pop_in(crown, 0.12 * group.members.size() + 0.5)


static func _crown(size: float) -> Node3D:
	var crown := Node3D.new()
	var gold := Look.matte(Look.GOLD, 0.3)
	crown.add_child(Shapes.node(Shapes.box(Vector3(size * 1.5, size * 0.35, size * 0.4)), gold, Vector3(0, -size * 0.3, 0)))
	for i in 3:
		var x := (i - 1) * size * 0.55
		crown.add_child(Shapes.node(Shapes.rod(0.001, size * 0.27, size * 0.62), gold, Vector3(x, size * 0.15, 0)))
		crown.add_child(Shapes.node(Shapes.ball(size * 0.12), Look.matte(Look.RED), Vector3(x, size * 0.48, 0)))
	return crown


## How the towers stand so that the names on their stones are as large as possible: how high they may
## be, and on one shelf or two.
static func best_plan(sizes: Array, room_for_all: Vector2) -> Dictionary:
	var best := {"score": 0.0}
	for shelf_count in ([1, 2] if sizes.size() > 5 else [1]):
		var on_first := ceili(float(sizes.size()) / shelf_count)
		var shelves := [range(on_first)]
		if shelf_count == 2:
			shelves.append(range(on_first, sizes.size()))
		var height: float = room_for_all.y / shelf_count
		var name_height := minf(height * 0.24, 0.6)
		for rows in range(1, sizes.max() + 1):
			var gap := 0.22
			var block := Vector2(2.2, INF)
			var highest := 1
			for shelf: Array in shelves:
				var units := 0
				for i: int in shelf:
					units += maxi(1, ceili(float(sizes[i]) / rows))
					highest = maxi(highest, mini(rows, sizes[i]))
				block.x = minf(block.x, (room_for_all.x - gap * (shelf.size() - 1) - 0.1) / units)
			block.y = minf((height - name_height - 0.08) / (highest + 0.9), block.x / 1.6)
			block.y = minf(block.y, 0.6)
			var score := minf(block.y, block.x / BLOCK_SHAPE)
			if score > best.score:
				best = {"score": score, "shelves": shelves, "rows": rows, "block": block, "gap": gap, "name_height": name_height}
	return best
