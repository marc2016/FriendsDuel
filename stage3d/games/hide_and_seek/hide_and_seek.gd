class_name HideAndSeekBoard
extends FieldBoard
## Versteckspiel: a world with woods, a village, a fair and a pond, which lies in the dark while
## the seekers walk through it with their torches.

const TILE := 40.0
const FIGURE_HIGH := 40.0
const NAME_ABOVE := 46.0
const NAME_HIGH := 14.0
## Who ducks is this much lower.
const DUCKED := 15.0
const PATH := Color("b39b72")
const PATH_EDGE := Color("8f7a58")
const CLOSED := Color("05030c")
const NAMES := {"RED": Color("ff8a96"), "BLUE": Color("8accff")}
const GIGGLE := Color("ffd23f")
const RUSTLE := Color("9af0b0")
const ARROW_PIXELS := 15.0

var _size := Vector2(1440, 1080)
var _light: FieldLight
var _shadows: FieldSwarm
var _walls: FieldSwarm
var _eyes: FieldSwarm
var _arrows: FieldSwarm
var _torches: FieldSwarm
var _figures: FieldFigures
var _signs: FieldSigns
var _things := {}
var _things_on_map := {}
var _map_for := ""
var _open := Rect2()


func game() -> String:
	return "hideAndSeek"


func tilt() -> float:
	return 52.0


func build_scenery(world: Dictionary) -> void:
	_size = Vector2(world.width, world.height)
	_open = Rect2(world.open.x, world.open.y, world.open.width, world.open.height)
	_things.clear()
	_things_on_map.clear()
	_map_for = ""
	var mesh := FieldMesh.new(space)
	_build_ground(mesh)
	_build_fence(mesh)
	on_the_map(mesh.node())
	# In parts, so that a window leaves out what it does not show.
	var parts := {}
	for prop: Dictionary in world.props:
		if not _open.grow(30.0).has_point(Vector2(prop.x, prop.y)):
			continue
		var part := Vector2i(int(prop.x) / 360, int(prop.y) / 360)
		if not parts.has(part):
			parts[part] = FieldMesh.new(space)
		WorldProps.build(parts[part], space, prop)
	for part: FieldMesh in parts.values():
		on_the_map(part.node())
	_shadows = swarm(Shapes.rod(1.0, 1.0, 0.1), true)
	_walls = swarm(Shapes.box(Vector3.ONE))
	_eyes = swarm(FieldMesh.round_mesh())
	_arrows = swarm(Shapes.rod(0.0, 1.0, 1.0))
	_torches = swarm(FieldMesh.new().rod_at(Vector3(4, 0, 0), 2.0, 12.0, Color("4a4470"), Vector3(0, 0, -PI / 2.0)).rod_at(Vector3(11, 0, 0), 2.4, 4.0, FieldMesh.glow(Color("fff2b0")), Vector3(0, 0, -PI / 2.0), 3.6).made())
	for kind: String in ["BARREL", "CRATES", "BUSH", "HAY"]:
		var shape := WorldProps.thing(kind)
		_things[kind] = swarm(shape)
		_things_on_map[kind] = swarm(shape)
		_things_on_map[kind].material_override = FieldMesh.surface_by_day()
		_things_on_map[kind].layers = FieldWindow.MAP_LAYER
	_figures = FieldFigures.new(self, FIGURE_HIGH)
	space.add_child(_figures)
	_signs = FieldSigns.new(space)
	space.add_child(_signs)
	if _light:
		_light.queue_free()
	_light = FieldLight.new(_size)
	add_child(_light)


func _build_ground(mesh: FieldMesh) -> void:
	mesh.block(_size.x / 2.0, _size.y + 400.0, _size.x + 800.0, _size.y + 800.0, 1.0, CLOSED, -1.4)
	for row in ceili(_size.y / TILE):
		for column in ceili(_size.x / TILE):
			var at := Vector2((column + 0.5) * TILE, (row + 0.5) * TILE)
			if not _open.has_point(at) and not _open.grow(TILE).has_point(at):
				continue
			var tone := _ground_at(at)
			mesh.patch(at.x, at.y, TILE, TILE, tone if (row + column) % 2 else tone.lightened(0.05), 0)
	var chance := RandomNumberGenerator.new()
	chance.seed = 9
	for i in 420:
		var at := Vector2(chance.randf() * _size.x, chance.randf() * _size.y)
		if _open.has_point(at):
			mesh.block(at.x, at.y, 1.8, 1.8, 4.0, Color("5fb573"))
			mesh.block(at.x + 3.0, at.y + 1.0, 1.6, 1.6, 2.8, Color("5fb573"))
	_build_paths(mesh)
	_build_pond(mesh)


# Woods, village and fair have grounds of their own.
func _ground_at(at: Vector2) -> Color:
	if at.x < 480.0:
		return Color("2c7048") if at.y < 400.0 else Color("3d8a50")
	if at.x < 960.0:
		return Color("4a7f63") if at.y < 400.0 else Color("378a55")
	return Color("7a7050") if at.y < 400.0 else Color("4a9054")


func _build_paths(mesh: FieldMesh) -> void:
	for part: Array in [[PATH_EDGE, 22.0, 3], [PATH, 19.0, 4]]:
		var half: float = part[1]
		for i in ceili(_size.x / 16.0):
			var x := (i + 0.5) * 16.0
			mesh.patch(x, 420.0 + sin(x / 110.0) * 20.0, 16.2, half * 2.0, part[0], part[2])
		for middle: float in [490.0, 970.0]:
			for i in ceili(_size.y / 16.0):
				var y := (i + 0.5) * 16.0
				mesh.patch(middle + sin(y / 90.0 + middle - 20.0) * 16.0, y, half * 2.0, 16.2, part[0], part[2])
		mesh.patch(740.0, 300.0, 32.0 + (half - 19.0) * 2.0, 210.0, part[0], part[2])
		mesh.patch(730.0, 196.0, 340.0, 24.0 + (half - 19.0) * 2.0, part[0], part[2])


func _build_pond(mesh: FieldMesh) -> void:
	mesh.spot(710.0, 860.0, 138.0, 86.0, Color("cdb684"), 5)
	mesh.spot(710.0, 860.0, 128.0, 76.0, Color("2f8ac0"), 6)
	mesh.spot(690.0, 850.0, 96.0, 52.0, Color("3c9cd2"), 7)
	for shine: Array in [[640, 830], [768, 872], [676, 902], [772, 822]]:
		mesh.patch(shine[0], shine[1], 24.0, 2.6, Color("a8e0ff"), 8)
	for lily: Array in [[620, 868], [790, 890], [660, 812]]:
		mesh.spot(lily[0], lily[1], 9.0, 6.0, Color("59c66a"), 8)
		mesh.ball(lily[0], lily[1], 2.8, Color("ff9ac0"), 2.6)
	for plank in 9:
		mesh.block(709.0, 787.0 + plank * 10.0, 26.0, 8.4, 2.0, WorldProps.WOOD if plank % 2 else WorldProps.WOOD_LIGHT, 1.0)


func _build_fence(mesh: FieldMesh) -> void:
	var left := _open.position.x + 6.0
	var right := _open.end.x - 6.0
	for y: float in [_open.position.y + 24.0, _open.end.y - 3.0]:
		for i in ceili((right - left) / 24.0) + 1:
			mesh.block(minf(left + i * 24.0, right), y, 7.0, 4.0, 22.0, WorldProps.WOOD)
		for bar: float in [7.0, 15.0]:
			mesh.block((left + right) / 2.0, y - 1.0, right - left, 1.6, 3.6, WorldProps.WOOD_LIGHT, bar)
	for x: float in [left, right]:
		var top := _open.position.y + 24.0
		var bottom := _open.end.y - 3.0
		for i in ceili((bottom - top) / 24.0):
			mesh.block(x, top + i * 24.0, 5.0, 5.0, 22.0, WorldProps.WOOD)
		mesh.block(x, bottom, 2.0, bottom - top, 3.6, WorldProps.WOOD_LIGHT, 14.0)


func draw(part: String, picture: Dictionary) -> void:
	if part == "map":
		_draw_map(picture)
		return
	_light.shine(space, picture.night, Color.WHITE, 0.0, Color(1.0, 0.95, 0.72, 1.0))
	_light.show_lights(picture.lights)
	var swarms: Array[FieldSwarm] = [_shadows, _walls, _eyes, _arrows, _torches]
	swarms.append_array(_things.values())
	for each in swarms:
		each.begin()
	_figures.begin()
	_signs.begin()
	_draw_closed_part()
	for thing: Dictionary in picture.things:
		var laughs: bool = picture.giggles.any(func(place): return Vector2(place.x - thing.x, place.y - thing.y).length() < 4.0)
		_draw_thing(thing.kind, thing.x, thing.y, sin(time / 45.0) * 0.09 if laughs and not still else 0.0)
	for figure: Dictionary in picture.figures:
		_draw_figure(figure)
	for place: Dictionary in picture.rustles:
		_signs.write("raschel", place.x, place.y - 8.0, NAME_HIGH, RUSTLE)
	for place: Dictionary in picture.giggles:
		_signs.write("Hihi!", place.x, place.y - 44.0, NAME_HIGH * 1.2, GIGGLE)
	for arrow: Dictionary in picture.arrows:
		_draw_arrow(arrow, picture.pixel)
	for each in swarms:
		each.done()
	_figures.done()
	_signs.done()


func _draw_thing(kind: String, x: float, y: float, lean := 0.0) -> void:
	_things[kind].put(Transform3D(Basis(Vector3.BACK, lean).scaled_local(Vector3(1.0, space.rise * 0.8, 1.0)), space.at(x, y - 8.0)), Color.WHITE)
	_shadows.put(Transform3D(Basis.from_scale(Vector3(22.0, 1.0, 16.0)), space.at(x, y - 6.0, 1.2)), Color(0.02, 0.01, 0.08, 0.3))


func _draw_figure(figure: Dictionary) -> void:
	var x: float = figure.x
	var y: float = figure.y
	var lower := DUCKED if figure.ducked and not figure.costume else 0.0
	if figure.costume:
		_draw_thing(figure.costume, x, y)
		# Somebody looks out of it.
		for side: int in [-1, 1]:
			var eye := space.at(x + side * 5.0, y - 8.0, 29.0) + Vector3(0, 0, 17.0)
			_eyes.ball(eye, 3.6, Color(1, 1, 1, 0))
			_eyes.ball(eye + Vector3(0, 0, 2.4), 1.9, Color(WorldProps.INK, 0.0))
	else:
		var shown := _figures.show_figure(figure.name, x, y, figure.angle, "sad" if figure.found else "")
		if shown:
			shown.position.y -= lower * space.rise
		_shadows.put(Transform3D(Basis.from_scale(Vector3(10.0, 1.0, 10.0)), space.at(x, y, 1.2)), Color(0.02, 0.01, 0.08, 0.3))
	if figure.torch:
		var turn := space.heading(figure.angle)
		_torches.put(Transform3D(turn, space.at(x, y, 17.0) + turn * Vector3(8, 0, 7)), Color.WHITE)
	var player := avatar_of(figure.name)
	var text: String = "%s gefunden" % figure.name if figure.found else figure.name
	_signs.write(text, x, y - NAME_ABOVE + lower, NAME_HIGH, NAMES.get(player.get("team", ""), Color.WHITE), true)


# With few players a part of the world is closed; it is as dark as the wall around a stage.
func _draw_closed_part() -> void:
	var around := 700.0
	var whole := Rect2(-around, -around, _size.x + around * 2.0, _size.y + around * 2.0)
	for closed: Rect2 in [
		Rect2(whole.position, Vector2(whole.size.x, _open.position.y - whole.position.y)),
		Rect2(whole.position.x, _open.end.y, whole.size.x, whole.end.y - _open.end.y),
		Rect2(whole.position.x, _open.position.y, _open.position.x - whole.position.x, _open.size.y),
		Rect2(_open.end.x, _open.position.y, whole.end.x - _open.end.x, _open.size.y),
	]:
		var middle := closed.get_center()
		_walls.put(Transform3D(space.facing().scaled_local(Vector3(closed.size.x, closed.size.y, 1.0)), space.in_front(middle.x, middle.y, 900.0)), Color(CLOSED, 0.0))


func _draw_arrow(arrow: Dictionary, pixel: float) -> void:
	var size := ARROW_PIXELS * pixel
	var basis := space.facing() * Basis(Vector3.BACK, -arrow.angle - PI / 2.0)
	_arrows.put(Transform3D(basis.scaled_local(Vector3(size * 0.8, size * 1.8, size * 0.8)), space.in_front(arrow.x, arrow.y, 950.0)), Color(GIGGLE, 0.0))


func _draw_map(picture: Dictionary) -> void:
	var things := JSON.stringify(picture.things)
	if things != _map_for:
		_map_for = things
		for each: FieldSwarm in _things_on_map.values():
			each.begin()
		for thing: Dictionary in picture.things:
			_things_on_map[thing.kind].put(Transform3D(Basis.from_scale(Vector3(1.0, space.rise * 0.8, 1.0)), space.at(thing.x, thing.y - 8.0)), Color.WHITE)
		for each: FieldSwarm in _things_on_map.values():
			each.done()
		windows.map[0].redraw()
	draw_dots(picture.dots)
