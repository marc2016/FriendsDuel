class_name TowerDefenseBoard
extends SkillBoard
## The tower defense (Turmverteidigung), seen from above: the field lies on the wall, and towers and
## monsters stand out of it. All fields share a handful of swarms, so twelve cost as little as two.

const FLOOR := Color("262c86")
const FLOOR_ALTERNATE := Color("2d349a")
const STEEL := Color("aab4e6")
const STEEL_DARK := Color("565f9e")
const BARRIER := Color("ffb21f")
const BARRIER_STRIPE := Color("3a2410")
const MONSTERS := {
	"pink": Color("ff5fb0"), "orange": Color("ffa12e"), "lime": Color("4be36b"), "violet": Color("b77bff"), "cyan": Color("3fe0e8"),
	"yellow": Color("ffe14a"), "coral": Color("ff7a6b"), "sky": Color("5fb4ff"), "mint": Color("9ff5c8"), "lavender": Color("d9b8ff"),
	"peach": Color("ffc59a"), "white": Color("f2f0ff"),
}
## The server moves everything once a second.
const STEP_SECONDS := 1.0
const SHOT_SECONDS := 0.18
const MOST_IN_A_ROW := 3

var _ground: Swarm
## Everything that moves, by its form; drawn anew in every frame.
var _flat: Swarm
var _boxes: Swarm
var _rods: Swarm
var _balls: Swarm
var _shine: Swarm
var _fields := {}
var _colours := {}
var _shots: Array[Dictionary] = []
var _time := 0.0
var _score: Words
var _plan_line: Words


func scene_key() -> String:
	return "%s %s" % [view.phase == "finalWhistle", view.fields.map(func(field: Dictionary) -> String: return field.id)]


func build() -> void:
	# What the monsters were doing survives a new layout of the page.
	var before := _fields
	_fields = {}
	_shots.clear()
	_ground = _swarm(Shapes.box(Vector3.ONE))
	_flat = _swarm(Shapes.box(Vector3.ONE), true)
	_boxes = _swarm(Shapes.plate(Vector3.ONE, 0.18, 0.1))
	_rods = _swarm(Shapes.rod(0.5, 0.5, 1.0))
	_balls = _swarm(Shapes.ball(0.5))
	_shine = _swarm(Shapes.ball(0.5), true)
	for player: Dictionary in view.players:
		_colours[player.nickname] = MONSTERS.get(player.colour, MONSTERS.pink)
	_plan_line = null
	var own_screen := not spots_named("field-").is_empty()
	var top := part(0.3, 0.005, 0.4, 0.085)
	_score = write("", _or(spot("breakthroughs"), top) if own_screen else top, Look.WHITE, CENTRE, 1, 0.1)
	if own_screen:
		_build_own()
	else:
		_build_television()
	for id: String in _fields:
		_lay_floor(_fields[id])
		if before.has(id):
			_fields[id].seen = before[id].seen
			_fields[id].aims = before[id].aims
	_ground.done()
	if view.phase == "finalWhistle":
		pop(banner(result_text(view)))


func refresh(fresh: bool) -> void:
	_score.say("Rot %d : %d Blau" % [view.breakthroughs.get("RED", 0), view.breakthroughs.get("BLUE", 0)])
	for field: Dictionary in view.fields:
		if _fields.has(field.id):
			_show_field(_fields[field.id], field, fresh)
	if _plan_line:
		_plan_line.say(str(detail.get("text", "")))
		_plan_line.modulate = Look.RED_SOFT if detail.get("blocked") else Look.WHITE
	_draw()


func play(effect: Dictionary) -> void:
	if effect.type == "breakthrough" and _fields.has(effect.field):
		var field: Dictionary = _fields[effect.field]
		var goal := _at(field, _goal_of(field), 0.3)
		burst(goal, [_colours.get(effect.sender, Look.GOLD), Look.GOLD, Look.WHITE], 20, 0.12)
	elif effect.type == "finalWhistle" and effect.winners:
		burst(Vector3(0, 0, 0.5), [Look.GOLD, Look.WHITE] + effect.winners.map(func(team: String) -> Color: return Look.TEAM[team]), 60)


func _process(delta: float) -> void:
	_time += delta
	if _fields:
		_draw()


# The fields of both teams side by side; a team with many of them has two rows.
func _build_television() -> void:
	var rules: Dictionary = view.rules
	var legend := "Kanone %d, trifft %d Plätze weit · Barriere %d, Monster laufen drumherum · Monster %d, läuft zum Gegner"
	write(legend % [rules.cannon, rules.cannonRange, rules.barrier, rules.monster], part(0.02, 0.905, 0.96, 0.09), Look.SOFT, CENTRE, 2)
	for team: String in ["RED", "BLUE"]:
		var side := part(0.015 if team == "RED" else 0.51, 0.1, 0.475, 0.79)
		var fields: Array = view.fields.filter(func(field: Dictionary) -> bool: return field.team == team)
		if not fields:
			var middle := Rect2(side.position.x, -area.y * 0.08, side.size.x, area.y * 0.16)
			write("Team %s spielt nicht mit." % Look.TEAM_NAMES[team], middle, Look.SOFT, CENTRE, 2)
			continue
		var columns := fields.size() if fields.size() <= MOST_IN_A_ROW else ceili(fields.size() / 2.0)
		var rows := ceili(fields.size() / float(columns))
		var cell := Vector2(side.size.x / columns, side.size.y / rows)
		for index in fields.size():
			var corner := Vector2(side.position.x + (index % columns) * cell.x, side.end.y - (index / columns + 1) * cell.y)
			_place_field(fields[index], Rect2(corner, cell).grow(-area.y * 0.006))


func _place_field(field: Dictionary, free: Rect2) -> void:
	var line := minf(free.size.y * 0.12, area.y * 0.055)
	var room_left := free.grow_individual(0, -line, 0, -line)
	var unit := minf(room_left.size.x / field.width, room_left.size.y / field.rows)
	var size := Vector2(field.width, field.rows) * unit
	var place := Rect2(room_left.get_center() - size / 2.0, size)
	_add_field(field, place)
	# A narrow field lets its lines reach into the free space beside it.
	var wide := maxf(size.x, minf(free.size.x * 0.96, size.x * 1.6))
	var from := place.get_center().x - wide / 2.0
	var colour: Color = _colours.get(field.player, Look.TEAM_SOFT[field.team])
	write(field.owner, Rect2(from, place.end.y + line * 0.12, wide, line), colour, CENTRE, 1, 0.05)
	_fields[field.id].words = write("", Rect2(from, place.position.y - line * 1.12, wide, line), Look.WHITE, CENTRE, 1, 0.05)


# On the own screen the page has the places of the fields, because one builds by clicking on them.
func _build_own() -> void:
	for field: Dictionary in view.fields:
		var place := spot("field-" + field.id)
		if not place.has_area():
			continue
		_add_field(field, place)
		var label := spot("name-" + field.id)
		if label.has_area():
			write(field.owner, label, Look.TEAM_SOFT[field.team], CENTRE, 1, 0.05)
	var purse := spot("coins")
	if purse.has_area() and _fields.has(detail.get("own")):
		plate(purse, Look.PANEL, 0.08)
		var own: Dictionary = _fields[detail.own]
		var inner := purse.grow(-purse.size.y * 0.1)
		own.words = write("", Rect2(inner.position + Vector2(0, inner.size.y * 0.42), inner.size * Vector2(1, 0.58)), Look.GOLD, CENTRE, 1, 0.11)
		own.income = write("", Rect2(inner.position, inner.size * Vector2(1, 0.4)), Look.WHITE, CENTRE, 1, 0.11)
	if view.phase != "finalWhistle":
		_plan_line = write("", _or(spot("line"), part(0.03, 0.92, 0.94, 0.07)), Look.WHITE, CENTRE, 1, 0.1)


func _add_field(field: Dictionary, place: Rect2) -> void:
	_fields[field.id] = {
		"place": place, "width": int(field.width), "rows": int(field.rows), "team": field.team, "words": null, "income": null, "now": field,
		"unit": Vector2(place.size.x / field.width, place.size.y / field.rows),
		# Each monster by its number: from and to which place it goes, since when, and its health.
		"seen": {},
		# At which place each cannon has fired last.
		"aims": {},
	}
	plate(place.grow(area.y * 0.008), Look.TEAM[field.team], 0.04)


func _lay_floor(field: Dictionary) -> void:
	var unit: Vector2 = field.unit
	var width: int = field.width
	for index in width * int(field.rows):
		var light := (index % width + index / width) % 2 == 1
		_ground.add(_at(field, index, 0.05), Vector3(unit.x * 0.95, unit.y * 0.95, 0.03), FLOOR if light else FLOOR_ALTERNATE)
	_ground.add(_at(field, width / 2, 0.07) + Vector3(0, unit.y * 0.4, 0), Vector3(unit.x, unit.y * 0.25, 0.06), Look.GOLD)
	var goal := _at(field, _goal_of(field), 0.07)
	for square in 6:
		var at := goal + Vector3((square - 2.5) * unit.x / 6.0, -unit.y * 0.38, 0)
		_ground.add(at, Vector3(unit.x / 6.0, unit.y * 0.25, 0.04), Look.WHITE if square % 2 else Look.INK)


func _show_field(shown: Dictionary, field: Dictionary, fresh: bool) -> void:
	shown.now = field
	var purse := "Teamkasse" if field.player == null else "Münzen"
	if shown.income:
		shown.words.say("%s: %d" % [purse, field.coins])
		shown.income.say("+%d je Sek." % field.income)
	elif shown.words:
		shown.words.say("%d %s · %d durch" % [field.coins, purse, field.letThrough])
	var seen := {}
	for monster: Dictionary in field.monsters:
		var number := int(monster.number)
		var place := int(monster.place)
		var known: Variant = shown.seen.get(number)
		if known == null:
			seen[number] = {"from": place, "to": place, "since": -STEP_SECONDS, "health": monster.health, "sender": monster.sender}
			continue
		if known.to != place:
			known.from = known.to
			known.to = place
			known.since = _time
		if monster.health < known.health and not fresh:
			_shoot_at(shown, place)
		known.health = monster.health
		seen[number] = known
	shown.seen = seen


# The view does not say who has fired; it was a cannon near the monster.
func _shoot_at(field: Dictionary, place: int) -> void:
	var from := -1
	var nearest := INF
	for building: Dictionary in field.now.buildings:
		var distance := _steps_between(field, int(building.place), place)
		if building.kind == "CANNON" and distance < nearest:
			nearest = distance
			from = int(building.place)
	if from < 0:
		return
	field.aims[from] = place
	if not still:
		_shots.append({"field": field, "from": from, "to": place, "since": _time})


func _draw() -> void:
	var moving: Array[Swarm] = [_flat, _boxes, _rods, _balls, _shine]
	for swarm in moving:
		swarm.clear()
	for id: String in _fields:
		var field: Dictionary = _fields[id]
		var plan := _plan_on(id)
		_draw_way(field, field.now.path, STEEL_DARK if plan else Look.GOLD, 0.16)
		for building: Dictionary in field.now.buildings:
			_draw_building(field, int(building.place), building.kind)
		if plan:
			_draw_plan(field, plan)
		_draw_monsters(field)
	_shots = _shots.filter(func(shot: Dictionary) -> bool: return _time - shot.since < SHOT_SECONDS)
	for shot in _shots:
		var way: float = (_time - shot.since) / SHOT_SECONDS
		_shine.add(_at(shot.field, shot.from, 0.3).lerp(_at(shot.field, shot.to, 0.2), way), Vector3.ONE * _least(shot.field) * 0.3, Look.GOLD)
	for swarm in moving:
		swarm.done()


func _draw_way(field: Dictionary, way: Array, colour: Color, size: float) -> void:
	for place: float in way:
		_flat.add(_at(field, int(place), 0.075), Vector3(1, 1, 0.1) * _least(field) * size, colour)


## `tint` for a building that is only planned.
func _draw_building(field: Dictionary, place: int, kind: String, tint: Variant = null) -> void:
	var size := _least(field)
	var at := _at(field, place, 0.06)
	if kind == "BARRIER":
		var wide: float = field.unit.x
		_boxes.add(at + Vector3(0, 0, size * 0.25), Vector3(wide * 0.88, size * 0.56, size * 0.5), tint if tint != null else BARRIER)
		for stripe in [-1, 0, 1]:
			_flat.add(at + Vector3(stripe * wide * 0.26, 0, size * 0.505), Vector3(size * 0.11, size * 0.5, 0.005), BARRIER_STRIPE, Basis(Vector3.BACK, -0.45))
		return
	var towards := Vector3.UP
	if field.aims.has(place) and field.aims[place] != place:
		towards = (_at(field, field.aims[place]) - _at(field, place)).normalized()
	var team_colour: Color = Look.TEAM[field.team]
	_rods.add(at + Vector3(0, 0, size * 0.1), Vector3(size * 0.9, size * 0.2, size * 0.9), tint if tint != null else STEEL_DARK, Basis(Vector3.RIGHT, PI / 2.0))
	_balls.add(at + Vector3(0, 0, size * 0.25), Vector3.ONE * size * 0.62, tint if tint != null else team_colour)
	var turn := Basis(Vector3.BACK, Vector3.UP.signed_angle_to(towards, Vector3.BACK))
	_rods.add(at + towards * size * 0.36 + Vector3(0, 0, size * 0.36), Vector3(size * 0.24, size * 0.6, size * 0.24), tint if tint != null else STEEL, turn)


func _draw_monsters(field: Dictionary) -> void:
	var size := _least(field)
	var together := {}
	for number: int in field.seen:
		var monster: Dictionary = field.seen[number]
		var way := 1.0 if still else clampf((_time - monster.since) / STEP_SECONDS, 0.0, 1.0)
		var at := _at(field, monster.from, 0.08).lerp(_at(field, monster.to, 0.08), way)
		# Several on one place stand a little apart.
		var before: int = together.get(monster.to, 0)
		together[monster.to] = before + 1
		if before:
			at += Vector3(cos(before * 2.4), sin(before * 2.4), 0.0) * size * minf(0.36, 0.14 + before * 0.03)
		var body := size * (0.56 if before else 0.72)
		var colour: Color = _colours.get(monster.sender, MONSTERS.pink)
		at.z += body * 0.4 + (0.0 if still else absf(sin(_time * 7.0 + number)) * size * 0.1)
		_balls.add(at, Vector3(body, body * 0.92, body), colour)
		for side in [-1, 1]:
			var eye := at + Vector3(side * body * 0.2, body * 0.04, body * 0.42)
			_balls.add(eye, Vector3.ONE * body * 0.28, Look.WHITE)
			_balls.add(eye + Vector3(0, -body * 0.05, body * 0.1), Vector3.ONE * body * 0.15, Look.INK)
			_balls.add(at + Vector3(side * body * 0.34, body * 0.42, 0), Vector3.ONE * body * 0.26, colour.darkened(0.25))
		var health: float = monster.health / view.rules.monsterHealth
		if health < 1.0:
			var bar := at + Vector3(0, body * 0.72, body * 0.5)
			_flat.add(bar, Vector3(size * 0.8, size * 0.16, 0.01), Look.INK)
			_flat.add(bar + Vector3(-size * 0.37 * (1.0 - health), 0, 0.01), Vector3(size * 0.74 * health, size * 0.1, 0.01), Look.GREEN if health > 0.4 else Look.RED)


# The building that the player of this device is about to place.
func _draw_plan(field: Dictionary, plan: Dictionary) -> void:
	var colour := Look.RED if detail.get("blocked") else Look.GOLD
	var unit: Vector2 = field.unit
	if plan.get("way"):
		_draw_way(field, plan.way, Look.GOLD, 0.2)
	_draw_building(field, int(plan.place), plan.kind, colour)
	var middle := _at(field, int(plan.place), 0.1)
	for side in [-1, 1]:
		_flat.add(middle + Vector3(0, side * unit.y * 0.5, 0), Vector3(unit.x * 1.08, unit.y * 0.1, 0.02), colour)
		_flat.add(middle + Vector3(side * unit.x * 0.5, 0, 0), Vector3(unit.x * 0.1, unit.y * 1.08, 0.02), colour)


func _plan_on(id: String) -> Dictionary:
	var plan: Variant = detail.get("plan")
	return plan if plan is Dictionary and plan.get("place") != null and detail.get("own") == id else {}


func _at(field: Dictionary, place: int, z := 0.0) -> Vector3:
	var width: int = field.width
	var from: Rect2 = field.place
	return Vector3(from.position.x + (place % width + 0.5) * field.unit.x, from.end.y - (place / width + 0.5) * field.unit.y, z)


func _goal_of(field: Dictionary) -> int:
	return (int(field.rows) - 1) * int(field.width) + int(field.width) / 2


func _steps_between(field: Dictionary, one: int, other: int) -> float:
	var width: int = field.width
	return Vector2(one % width - other % width, one / width - other / width).length()


func _least(field: Dictionary) -> float:
	return minf(field.unit.x, field.unit.y)


func _swarm(mesh: Mesh, shines := false) -> Swarm:
	var swarm := Swarm.of(mesh, shines)
	solid.add_child(swarm)
	return swarm


static func _or(place: Rect2, otherwise: Rect2) -> Rect2:
	return place if place.has_area() else otherwise


static func result_text(shown: Dictionary) -> String:
	var red := int(shown.breakthroughs.get("RED", 0))
	var blue := int(shown.breakthroughs.get("BLUE", 0))
	if shown.winners.size() != 1:
		return "Unentschieden %d : %d" % [red, blue]
	return "Rot gewinnt %d : %d" % [red, blue] if shown.winners[0] == "RED" else "Blau gewinnt %d : %d" % [blue, red]
