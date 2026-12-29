class_name IslandDuel
extends DrawnBoard
## Insel-Duell: the island in its sea, and beside it what each team has. The dice fall onto the
## island, matching fields light up, and their yield flies to the teams.

const RESOURCES := ["WOOD", "CLAY", "GRAIN", "STONE"]
const THROW_SECONDS := 1.0
const SHOW_SECONDS := 0.9

var _view := {}
var _island := Node3D.new()
var _built := Node3D.new()
var _glow := Node3D.new()
var _tips := Node3D.new()
var _panels := Node3D.new()
var _sea: ShaderMaterial
var _land_of: Array = []
var _known := {}
var _glows := ""
var _panels_shown := ""
var _throw: Node3D


func _init() -> void:
	super()
	add_child(_island)
	add_child(_panels)
	_sea = ShaderMaterial.new()
	_sea.shader = preload("res://games/island_duel/island_sea.gdshader")


## The island on the wall: where the page has it, or in the middle of a television.
func island_place() -> Rect2:
	if field.has_area():
		return field
	var ratio := IslandParts.PICTURE.x / IslandParts.PICTURE.y
	var high := minf(area.y * 0.86, area.x * 0.54 / ratio)
	return Rect2(-high * ratio / 2.0, -area.y * 0.485, high * ratio, high)


func arrange() -> void:
	var place := island_place()
	_island.position = Vector3(place.get_center().x, place.get_center().y, 0.02)
	_island.scale = Vector3.ONE * place.size.y / IslandParts.PICTURE.y
	_panels_shown = ""
	if _view:
		_show_panels()


func show_view(view: Dictionary, _room: Dictionary) -> void:
	var fresh := _view.is_empty()
	_view = view
	_sea.set_shader_parameter("moving", 0.0 if still else 1.0)
	if view.fields != _land_of:
		_land_of = view.fields
		_build_land()
		fresh = true
	_show_built(fresh)
	_show_glow(fresh)
	_show_tips()
	_show_panels()


func play(effect: Dictionary) -> void:
	match effect.type:
		"islandDiceThrown":
			if moves():
				_throw_dice(effect.dice)
		"islandLongRoadWon":
			show_banner("Längste Straße: Team %s (+2)" % Look.TEAM_NAMES[effect.team], Look.TEAM[effect.team])
			_run_along_roads(effect.team)
		"islandWon":
			var colours := [Look.GOLD, Look.WHITE]
			if effect.get("team") != null:
				colours = [Look.GOLD, Look.TEAM[effect.team], Look.TEAM_SOFT[effect.team]]
			for side in [-0.4, 0.0, 0.4]:
				confetti(Vector3(area.x * side, -area.y * 0.35, 0.7), colours, 70, 1.5)


func _build_land() -> void:
	for part in _island.get_children():
		_island.remove_child(part)
		if part not in [_built, _glow, _tips]:
			part.queue_free()
	for part in _built.get_children():
		part.queue_free()
	_known.clear()
	var size := IslandParts.PICTURE
	_island.add_child(Shapes.node(Shapes.plate(Vector3(size.x + 5, size.y + 5, 6), 10, 2), Look.matte(Look.PANEL), Vector3(0, 0, -4.5)))
	_island.add_child(Shapes.node(Shapes.plate(Vector3(size.x, size.y, 2), 8, 0.4), _sea, Vector3(0, 0, -1)))
	_island.add_child(IslandParts.land(_view.fields))
	for part: Node3D in [_built, _glow, _tips]:
		_island.add_child(part)


## Roads and houses, each by itself, because a new one falls onto its place.
func _show_built(fresh: bool) -> void:
	var there := {}
	for built: Dictionary in _view.roads:
		var key := "road %d %d %s" % [built.road.from, built.road.to, built.team]
		there[key] = func():
			return IslandParts.road(IslandParts.corner(int(built.road.from)), IslandParts.corner(int(built.road.to)), built.team)
	for house: Dictionary in _view.houses:
		var key := "%s %d %s" % ["castle" if house.castle else "village", house.corner, house.team]
		there[key] = func():
			var made := IslandParts.castle(house.team) if house.castle else IslandParts.village(house.team)
			var at := IslandParts.corner(int(house.corner))
			# Houses further below stand in front of the ones above.
			made.position = Vector3(at.x, at.y, IslandParts.TOP + 1.0)
			return made
	for key: String in _known.keys():
		if not there.has(key):
			_known[key].queue_free()
			_known.erase(key)
	for key: String in there:
		if _known.has(key):
			continue
		var made: Node3D = there[key].call()
		_built.add_child(made)
		_known[key] = made
		if not fresh and moves():
			_land(made)


func _land(made: Node3D) -> void:
	var rest := made.position.z
	made.position.z = rest + 70.0
	var fall := made.create_tween()
	fall.tween_property(made, "position:z", rest, 0.6).set_trans(Tween.TRANS_BOUNCE).set_ease(Tween.EASE_OUT)
	var at := _island.transform * Vector3(made.position.x, made.position.y, rest)
	fall.parallel().tween_callback(func(): confetti(at, [IslandParts.SAND, Look.WHITE], 14, 0.35)).set_delay(0.25)


## The fields that match the dice shine while the harvest is shown.
func _show_glow(fresh: bool) -> void:
	var dice: Variant = _view.get("dice")
	var hot := []
	if _view.phase == "harvest" and dice:
		hot = _view.fields.filter(func(each): return each.number in [dice.first, dice.second])
	var shown := "%s %s" % [_view.round, hot.size()]
	if shown == _glows:
		return
	_glows = shown
	for part in _glow.get_children():
		part.queue_free()
	var wait := 0.0 if fresh else THROW_SECONDS + SHOW_SECONDS
	for each: Dictionary in hot:
		var at := IslandParts.place(each.x, each.y)
		var made := Solid.new()
		var ring := IslandParts.hexagon(Vector2.ZERO, 0.5)
		for i in 6:
			var from := ring[i]
			var to := ring[(i + 1) % 6]
			var edge := Transform3D(Basis(Vector3.BACK, (to - from).angle()), Vector3((from.x + to.x) / 2.0, (from.y + to.y) / 2.0, 0))
			made.add(Shapes.plate(Vector3(from.distance_to(to) + 3, 3.4, 4), 1.6, 1), edge, IslandParts.HOT)
		IslandParts.die_face(made, Vector3(0, 0, 4), int(each.number), IslandParts.HOT)
		var node := made.node(Vector3(at.x, at.y, IslandParts.TOP + 0.5))
		_glow.add_child(node)
		if moves():
			node.visible = wait == 0.0
			var shine := node.create_tween()
			shine.tween_interval(wait)
			shine.tween_callback(node.show)
			shine.tween_property(node, "position:z", node.position.z + 9.0, 0.25).set_ease(Tween.EASE_OUT)
			shine.tween_property(node, "position:z", node.position.z, 0.45).set_trans(Tween.TRANS_BOUNCE).set_ease(Tween.EASE_OUT)
			if not fresh and not field.has_area():
				_carry_harvest(each, wait + 0.35)


# From the field to the panel of every team that has a house at it, two from a castle.
func _carry_harvest(from: Dictionary, wait: float) -> void:
	var corners := IslandParts.corners_of(from)
	var start := IslandParts.place(from.x, from.y)
	var count := 0
	for house: Dictionary in _view.houses:
		if int(house.corner) not in corners:
			continue
		for i in (2 if house.castle else 1):
			var token := IslandParts.token(from.resource)
			token.scale = Vector3.ONE * _island.scale.x * 1.1
			token.position = _island.transform * Vector3(start.x, start.y, 24)
			token.visible = false
			add_child(token)
			var to := Vector3(_panel_x(house.team), area.y * 0.02, 0.35)
			var flight := token.create_tween()
			flight.tween_interval(wait + count * 0.12)
			flight.tween_callback(token.show)
			flight.tween_property(token, "position:z", 0.9, 0.2).set_ease(Tween.EASE_OUT)
			flight.tween_property(token, "position", to, 0.6).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN_OUT)
			flight.tween_property(token, "scale", Vector3.ONE * 0.001, 0.15)
			flight.tween_callback(token.queue_free)
			count += 1


func _throw_dice(dice: Dictionary) -> void:
	if _throw:
		_throw.queue_free()
	_throw = Node3D.new()
	add_child(_throw)
	var place := island_place()
	var size := place.size.y * 0.15
	var numbers := [int(dice.first), int(dice.second)]
	for i in 2:
		var die := IslandParts.die()
		die.scale = Vector3.ONE * size
		_throw.add_child(die)
		var to := Vector3(place.get_center().x + (i - 0.5) * size * 1.7, place.get_center().y - i * size * 0.2, size)
		var from := to + Vector3(place.size.x * 0.75, -place.size.y * 0.55, 1.5)
		# A little askew, so that more than one side is seen.
		var rest := (Basis.from_euler(Vector3(0.22, -0.28 + i * 0.5, 0.12 - i * 0.2)) * IslandParts.side_of(numbers[i]).inverse()).get_rotation_quaternion()
		var axis := Vector3(1, 0.6 - i, 0.4).normalized()
		var roll := func(part: float):
			die.position = from.lerp(to, part) + Vector3(0, 0, absf(sin(part * PI * 2.5)) * (1.0 - part) * 1.6)
			die.basis = Basis(Quaternion(axis, (1.0 - part) * 11.0) * rest).scaled(Vector3.ONE * size)
		roll.call(0.0)
		var flight := die.create_tween()
		flight.tween_method(roll, 0.0, 1.0, THROW_SECONDS + i * 0.12).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
		flight.tween_interval(SHOW_SECONDS - i * 0.12)
		flight.tween_property(die, "scale", Vector3.ONE * 0.001, 0.2)
	var end := _throw.create_tween()
	end.tween_interval(THROW_SECONDS + SHOW_SECONDS + 0.25)
	end.tween_callback(_throw.queue_free)
	var thrown := _throw
	thrown.tree_exiting.connect(func():
		if _throw == thrown:
			_throw = null)


func _run_along_roads(team: String) -> void:
	if not moves():
		return
	var i := 0
	for key: String in _known:
		if key.begins_with("road") and key.ends_with(team):
			var road: Node3D = _known[key]
			var rest := IslandParts.TOP + 0.5
			var hop := road.create_tween()
			hop.tween_interval(0.1 * i)
			hop.tween_property(road, "position:z", rest + 14.0, 0.15).set_ease(Tween.EASE_OUT)
			hop.tween_property(road, "position:z", rest, 0.35).set_trans(Tween.TRANS_BOUNCE).set_ease(Tween.EASE_OUT)
			i += 1


## The proposals of the own team; a television has none.
func _show_tips() -> void:
	for part in _tips.get_children():
		part.queue_free()
	for tip: Dictionary in _view.get("tips", []):
		var numbers: PackedStringArray = tip.command.split(" ")
		var at := IslandParts.corner(int(numbers[1]))
		if numbers[0] == "road":
			at = (at + IslandParts.corner(int(numbers[2]))) / 2.0
		var words := Words.make(Vector2(70, 11), 10, Look.INK)
		words.say(tip.nickname)
		var wide := words.font.get_string_size(words.text, HORIZONTAL_ALIGNMENT_LEFT, -1, words.font_size).x * words.pixel_size
		var sign_of_tip := Node3D.new()
		sign_of_tip.position = Vector3(at.x, at.y + 17, IslandParts.TOP + 26)
		sign_of_tip.add_child(Shapes.node(Shapes.plate(Vector3(roundf(wide + 7), 13, 2), 4, 0.6), Look.matte(Look.GOLD)))
		words.position.z = 1.4
		sign_of_tip.add_child(words)
		_tips.add_child(sign_of_tip)


func _panel_width() -> float:
	return (area.x - island_place().size.x) / 2.0 - area.x * 0.035


func _panel_x(team: String) -> float:
	var x := area.x / 2.0 - area.x * 0.012 - _panel_width() / 2.0
	return -x if team == "RED" else x


func _show_panels() -> void:
	_panels.visible = not field.has_area()
	if field.has_area():
		return
	var shown := JSON.stringify([_view.phase, _view.round, _view.teams, _view.dice, _view.roundPoints])
	if shown == _panels_shown:
		return
	_panels_shown = shown
	for part in _panels.get_children():
		_panels.remove_child(part)
		part.queue_free()
	var h := area.y
	var line := h * 0.44
	text(round_text(_view), Vector3(-area.x * 0.35, line, 0.03), Vector2(area.x * 0.26, h * 0.045), Look.SOFT, HORIZONTAL_ALIGNMENT_LEFT, 1, _panels)
	text(news_text(_view), Vector3(0, line, 0.03), Vector2(area.x * 0.44, h * 0.07), Look.GOLD, HORIZONTAL_ALIGNMENT_CENTER, 1, _panels)
	if _view.dice:
		var numbers := [int(_view.dice.first), int(_view.dice.second)]
		for i in 2:
			var die := IslandParts.die()
			die.basis = (Basis.from_euler(Vector3(0.15, -0.2, 0)) * IslandParts.side_of(numbers[i]).inverse()).scaled(Vector3.ONE * h * 0.065)
			die.position = Vector3(area.x * 0.37 + i * h * 0.1, line, 0.12)
			_panels.add_child(die)
	for team: Dictionary in _view.teams:
		_show_team(team)


func _show_team(team: Dictionary) -> void:
	var id: String = team.team
	var h := area.y
	var x := _panel_x(id)
	var w := _panel_width()
	var place := island_place()
	var top := place.end.y
	var tall := place.size.y
	plate(Vector3(x, place.get_center().y, 0.03), Vector2(w, tall), Look.PANEL_QUIET, 0.08, _panels)
	plate(Vector3(x, top - h * 0.012, 0.07), Vector2(w, h * 0.024), Look.TEAM[id], 0.08, _panels)
	var z := 0.09
	text(str(int(team.points)), Vector3(x - w * 0.12, top - h * 0.115, z), Vector2(w * 0.5, h * 0.14), Look.TEAM_SOFT[id], HORIZONTAL_ALIGNMENT_CENTER, 1, _panels)
	text("/ %d" % _view.target, Vector3(x + w * 0.28, top - h * 0.13, z), Vector2(w * 0.34, h * 0.05), Look.SOFT, HORIZONTAL_ALIGNMENT_LEFT, 1, _panels)
	text("Siegpunkte", Vector3(x, top - h * 0.205, z), Vector2(w * 0.9, h * 0.038), Look.SOFT, HORIZONTAL_ALIGNMENT_CENTER, 1, _panels)
	var over: bool = _view.roundPoints != null
	if over:
		var houses := houses_of(_view, id)
		text("Dörfer %d" % houses[0], Vector3(x, top - h * 0.32, z), Vector2(w * 0.9, h * 0.06), Look.WHITE, HORIZONTAL_ALIGNMENT_CENTER, 1, _panels)
		text("Burgen %d" % houses[1], Vector3(x, top - h * 0.4, z), Vector2(w * 0.9, h * 0.06), Look.WHITE, HORIZONTAL_ALIGNMENT_CENTER, 1, _panels)
	else:
		for i in 4:
			_show_stock(team, RESOURCES[i], Vector3(x, top - h * (0.275 + 0.083 * i), z), w)
	var road := "Straße %d%s" % [team.longestRoad, " (+2)" if team.longRoad else ""]
	text(road, Vector3(x, place.position.y + h * 0.2, z), Vector2(w * 0.9, h * 0.045), Look.GOLD if team.longRoad else Look.WHITE, HORIZONTAL_ALIGNMENT_CENTER, 1, _panels)
	if over:
		text("+" + points_text(int(_view.roundPoints.get(id, 0))), Vector3(x, place.position.y + h * 0.09, z), Vector2(w * 0.9, h * 0.065), Look.GOLD, HORIZONTAL_ALIGNMENT_CENTER, 1, _panels)
	elif team.builder != null:
		text("Baut:", Vector3(x, place.position.y + h * 0.125, z), Vector2(w * 0.9, h * 0.035), Look.SOFT, HORIZONTAL_ALIGNMENT_CENTER, 1, _panels)
		text(team.builder, Vector3(x, place.position.y + h * 0.07, z), Vector2(w * 0.9, h * 0.055), Look.GOLD if team.atTurn else Look.WHITE, HORIZONTAL_ALIGNMENT_CENTER, 1, _panels)


func _show_stock(team: Dictionary, resource: String, at: Vector3, w: float) -> void:
	var key := resource.to_lower()
	var count := int(team.stock[key])
	var token := IslandParts.token(resource)
	token.scale = Vector3.ONE * area.y * 0.072 / 19.0
	token.position = at + Vector3(-w * 0.27, 0, 0.03)
	_panels.add_child(token)
	var number := text(str(count), at + Vector3(w * 0.04, 0, 0), Vector2(w * 0.24, area.y * 0.065), Look.WHITE if count else Look.SOFT.darkened(0.35), HORIZONTAL_ALIGNMENT_CENTER, 1, _panels)
	var harvest: Variant = team.get("harvest")
	if harvest and int(harvest[key]) > 0:
		var added := text("+%d" % harvest[key], at + Vector3(w * 0.31, 0, 0), Vector2(w * 0.28, area.y * 0.055), Look.GOLD, HORIZONTAL_ALIGNMENT_CENTER, 1, _panels)
		if _throw:
			pop(added, 0.01, 0.4, THROW_SECONDS + SHOW_SECONDS + 1.0)
			pop(number, 0.01, 0.4, THROW_SECONDS + SHOW_SECONDS + 1.0)


static func houses_of(view: Dictionary, team: String) -> Array:
	var own: Array = view.houses.filter(func(house): return house.team == team)
	var castles := own.filter(func(house): return house.castle).size()
	return [own.size() - castles, castles]


static func round_text(view: Dictionary) -> String:
	return "Aufbau" if view.round == 0 else "Runde %d von %d" % [view.round, view.rounds]


## What is going on right now.
static func news_text(view: Dictionary) -> String:
	var at_turn: Array = view.teams.filter(func(team): return team.atTurn)
	match view.phase:
		"settling":
			return "%s setzt ein Dorf für %s" % [at_turn[0].builder, Look.TEAM_NAMES[at_turn[0].team]] if at_turn else ""
		"rolling":
			return "%s würfelt für alle" % at_turn[0].builder if at_turn else ""
		"harvest":
			var double: bool = view.dice != null and view.dice.first == view.dice.second
			return "Pasch! Doppelte Ernte!" if double else "Die Ernte ist da!"
		"building":
			if at_turn.size() == 1:
				return "%s baut noch für %s" % [at_turn[0].builder, Look.TEAM_NAMES[at_turn[0].team]]
			return "Beide Teams bauen!"
	var points: Array = view.teams.map(func(team): return int(team.points))
	if points[0] == points[1]:
		return "Unentschieden!"
	return "Team %s gewinnt die Insel!" % Look.TEAM_NAMES["RED" if points[0] > points[1] else "BLUE"]
