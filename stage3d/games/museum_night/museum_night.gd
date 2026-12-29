class_name MuseumNightBoard
extends FieldBoard
## Nacht im Museum: six dark halls with pictures and exhibits, the cameras and the torches.

const FLOORS := [
	["7a4456", "6d3c4e"], ["4a578c", "424e80"], ["447a68", "3c6e5d"],
	["58498c", "4f4180"], ["8c6846", "7f5d3e"], ["6a457c", "5f3d70"],
]
const TILE := 20.0
const WALL := Color("8a80b0")
const WALL_TOP := Color("c9bff0")
const WALL_FOOT := Color("574d86")
const EXIT := Color("3fffb0")
const EXIT_DARK := Color("1f7a5a")
const GOLD := Color("ffd23f")
const GOLD_DARK := Color("c98a24")
const INK := Color("0b0716")
const STONE := Color("b8b0d8")
const BONE := Color("f0e6cf")
const ALARM := Color("ff3b4f")
const CAMERA := Color("8accff")
const NAMES := {"RED": Color("ff8a96"), "BLUE": Color("8accff")}
const FRAME := Vector2(28, 20)
const FRAME_ABOVE_THE_FLOOR := 5.0
const FIGURE_HIGH := 40.0
const NAME_ABOVE := 46.0
const NAME_HIGH := 14.0

var _size := Vector2(720, 480)
var _light: FieldLight
var _shadows: FieldSwarm
var _bars: FieldSwarm
var _torches: FieldSwarm
var _masks: FieldSwarm
var _loot: FieldSwarm
var _cases: FieldSwarm
var _eyes: FieldSwarm
var _figures: FieldFigures
var _signs: FieldSigns
var _pictures := {}


func game() -> String:
	return "museumNight"


func tilt() -> float:
	return 52.0


func build_scenery(museum: Dictionary) -> void:
	_size = Vector2(museum.width, museum.height)
	_pictures.clear()
	var mesh := FieldMesh.new(space)
	_build_floor(mesh, museum)
	_build_walls(mesh, museum)
	for exhibit: Dictionary in museum.exhibits:
		_build_exhibit(mesh, exhibit)
	on_the_map(mesh.node())
	_shadows = swarm(Shapes.rod(1.0, 1.0, 0.1), true)
	_bars = swarm(Shapes.box(Vector3.ONE))
	_torches = swarm(FieldMesh.new().rod_at(Vector3(4, 0, 0), 2.0, 12.0, Color("4a4470"), Vector3(0, 0, -PI / 2.0)).rod_at(Vector3(11, 0, 0), 2.4, 4.0, FieldMesh.glow(Color("fff2b0")), Vector3(0, 0, -PI / 2.0), 3.6).made())
	_masks = swarm(_mask_mesh())
	_cases = swarm(FieldMesh.new().box_at(Vector3(-1, 0, 0), Vector3(14, 8, 9), Color.WHITE).rod_at(Vector3(8, 0, 0), 3.8, 5.0, INK, Vector3(0, 0, -PI / 2.0)).made())
	_eyes = swarm(FieldMesh.round_mesh())
	_loot = swarm(_frame_mesh("sun"))
	_figures = FieldFigures.new(self, FIGURE_HIGH)
	space.add_child(_figures)
	_signs = FieldSigns.new(space)
	space.add_child(_signs)
	if _light:
		_light.queue_free()
	_light = FieldLight.new(_size)
	add_child(_light)


func _build_floor(mesh: FieldMesh, museum: Dictionary) -> void:
	mesh.block(_size.x / 2.0, _size.y + 400.0, _size.x + 1600.0, _size.y + 800.0, 1.0, Color("05030c"), -1.2)
	for row in ceili(_size.y / TILE):
		for column in ceili(_size.x / TILE):
			var at := Vector2((column + 0.5) * TILE, (row + 0.5) * TILE)
			var hall := clampi(int(at.x * 3.0 / _size.x), 0, 2) + (0 if at.y < _size.y / 2.0 else 3)
			mesh.patch(at.x, at.y, TILE, TILE, Color(FLOORS[hall][(row + column) % 2]), 0)
	for exit: Dictionary in museum.exits:
		var y: float = _size.y - museum.edge.bottom
		mesh.patch(exit.x, y - 13.0, 52.0, 26.0, EXIT_DARK, 2)
		mesh.patch(exit.x, y - 24.0, 48.0, 3.0, FieldMesh.glow(EXIT), 3)
		for step in 4:
			mesh.patch(exit.x, y - 15.0 + step * 3.0, 18.0 - step * 4.4, 3.0, FieldMesh.glow(EXIT), 3)


func _build_walls(mesh: FieldMesh, museum: Dictionary) -> void:
	var edge: Dictionary = museum.edge
	_face(mesh, _size.x / 2.0, edge.top, _size.x, edge.top)
	for wall: Dictionary in museum.walls:
		if wall.width > wall.height:
			_face(mesh, wall.x + wall.width / 2.0, wall.y + wall.height, wall.width, wall.height)
		else:
			_low(mesh, wall.x + wall.width / 2.0, wall.y + wall.height, wall.width, wall.height)
	# The walls at the sides and in front are low, so that nobody hides behind them.
	_low(mesh, edge.left / 2.0, _size.y, edge.left, _size.y - 10.0)
	_low(mesh, _size.x - edge.right / 2.0, _size.y, edge.right, _size.y - 10.0)
	var from := 0.0
	for exit: Dictionary in museum.exits + [{"x": _size.x + 26.0}]:
		var to: float = exit.x - 26.0
		mesh.block((from + to) / 2.0, _size.y, to - from, 6.0, 6.0, WALL)
		mesh.block((from + to) / 2.0, _size.y, to - from, 6.0, 1.0, WALL_TOP, 6.0)
		from = exit.x + 26.0


# A wall across, whose side with the pictures is seen from the front. Its picture is as high as
# the block of the rules, so nothing behind it is hidden more than on the plan.
func _face(mesh: FieldMesh, x: float, y: float, wide: float, all: float) -> void:
	var deep := 10.0
	var high := all - deep
	mesh.block(x, y, wide, deep, high, WALL)
	mesh.block(x, y + 0.5, wide, deep, 5.0, WALL_FOOT)
	mesh.block(x, y, wide, deep, 1.4, WALL_TOP, high)


func _low(mesh: FieldMesh, x: float, y: float, wide: float, deep: float) -> void:
	mesh.block(x, y, wide, deep, 6.0, WALL)
	mesh.block(x, y, wide - 2.0, deep, 1.0, WALL_TOP, 6.0)


func _build_exhibit(mesh: FieldMesh, exhibit: Dictionary) -> void:
	var x: float = exhibit.x
	var y: float = exhibit.y
	var foot := func(high: float) -> void:
		mesh.block(x, y, 32.0, 14.0, high, STONE)
		mesh.block(x, y + 1.0, 35.0, 16.0, 2.4, STONE.lightened(0.3), high)
	match exhibit.kind:
		"vase":
			foot.call(12.0)
			mesh.rod(x, y - 6.0, 5.0, 4.0, Color("3f6ad0"), 14.0, 8.0)
			mesh.ball(x, y - 6.0, 9.5, Color("4a7ae8"), 24.0)
			mesh.rod(x, y - 6.0, 9.7, 3.0, WALL_TOP, 23.0)
			mesh.rod(x, y - 6.0, 4.0, 8.0, Color("3f6ad0"), 31.0, 6.5)
		"globe":
			foot.call(8.0)
			mesh.rod(x, y - 6.0, 2.0, 8.0, GOLD_DARK, 10.0)
			mesh.ball(x, y - 6.0, 13.0, Color("3a8ad8"), 29.0)
			for land: Array in [[-5, 5, 32, 7], [6, 6, 26, 6], [1, 4, 38, 5]]:
				mesh.ball(x + land[0], y - 6.0 + land[1], land[3], Color("5cc06a"), land[2], Vector3(1, 0.8, 0.9))
		"armour":
			foot.call(6.0)
			var steel := Color("c4cbe0")
			for side: int in [-1, 1]:
				mesh.rod(x + side * 4.0, y - 6.0, 3.0, 16.0, steel, 8.0)
				mesh.rod(x + side * 9.5, y - 6.0, 2.6, 15.0, steel.darkened(0.1), 24.0)
				mesh.ball(x + side * 9.0, y - 6.0, 4.4, steel.lightened(0.2), 39.0)
			mesh.rod(x, y - 6.0, 6.5, 17.0, steel, 23.0, 8.5)
			mesh.ball(x, y - 6.0, 7.0, steel.lightened(0.15), 47.0)
			mesh.block(x, y + 1.6, 9.0, 1.0, 2.0, INK, 47.0)
			mesh.rod(x, y - 6.0, 2.0, 9.0, ALARM, 52.0, 3.4)
			mesh.rod(x + 14.0, y - 4.0, 0.9, 50.0, Color("a8794a"), 6.0)
			mesh.rod(x + 14.0, y - 4.0, 2.6, 8.0, steel, 56.0, 0.2)
		"bench":
			mesh.block(x, y, 44.0, 10.0, 3.4, Color("a8623a"), 7.0)
			for side: int in [-1, 1]:
				mesh.block(x + side * 17.0, y - 1.0, 4.0, 8.0, 7.0, INK)
		"dinosaur":
			mesh.block(x, y, 100.0, 16.0, 5.0, STONE)
			for i in 15:
				var part := i / 14.0
				var up := 24.0 + sin(part * PI) * 12.0 + (maxf(0.0, part - 0.7) * 62.0)
				mesh.ball(x - 48.0 + part * 88.0, y - 7.0, 2.2 + sin(part * PI) * 2.4, BONE, up)
			for i in 4:
				mesh.ball(x + 38.0 + i * 1.6, y - 7.0, 2.4, BONE, 42.0 + i * 5.0)
			for i in 6:
				var up := 27.0 + sin((i + 4.0) / 14.0 * PI) * 4.0
				mesh.block(x - 22.0 + i * 7.0, y - 3.0, 1.8, 7.0, 13.0, BONE.darkened(0.06), up - 9.0)
			for leg: float in [-16.0, 14.0]:
				for side: int in [-1, 1]:
					mesh.block(x + leg + side * 2.0, y - 7.0 + side * 5.0, 3.4, 2.6, 22.0, BONE.darkened(0.1), 5.0)
			mesh.ball(x + 46.0, y - 6.0, 9.0, BONE, 60.0, Vector3(1.4, 0.8, 0.9))
			mesh.block(x + 52.0, y - 2.0, 13.0, 6.0, 2.4, BONE.darkened(0.1), 50.0)
			mesh.ball(x + 45.0, y + 1.0, 2.2, INK, 62.0)
		"crown":
			foot.call(12.0)
			mesh.ball(x, y - 6.0, 10.0, Color("b8324e"), 15.0, Vector3(1.1, 0.4, 0.8))
			mesh.rod(x, y - 6.0, 7.0, 5.0, FieldMesh.glow(GOLD), 18.0, 8.0)
			for i in 6:
				var way := Vector2.from_angle(i * TAU / 6.0 + 0.5) * 7.0
				mesh.rod(x + way.x, y - 6.0 + way.y * 0.7, 2.0, 7.0, FieldMesh.glow(GOLD), 23.0, 0.3)
				mesh.ball(x + way.x, y - 6.0 + way.y * 0.7, 1.4, ALARM, 30.0)


## A framed picture with its middle at the origin, in pixels of the field; empty for a bare hook.
func _frame_mesh(kind: String) -> ArrayMesh:
	var mesh := FieldMesh.new()
	if not kind:
		mesh.box_at(Vector3.ZERO, Vector3(FRAME.x - 4.0, FRAME.y - 4.0, 0.6), WALL_FOOT)
		mesh.ball_at(Vector3(0, FRAME.y / 2.0 - 2.0, 1.0), Vector3.ONE * 1.2, GOLD_DARK)
		return mesh.made()
	mesh.plate_at(Vector3(0, 0, 1.0), Vector3(FRAME.x, FRAME.y, 3.0), 1.6, GOLD_DARK)
	mesh.plate_at(Vector3(0, 0, 1.8), Vector3(FRAME.x - 2.0, FRAME.y - 2.0, 2.4), 1.2, GOLD)
	var inner := FRAME - Vector2.ONE * 6.0
	var paint := func(x: float, y: float, wide: float, high: float, colour: String, layer: int) -> void:
		mesh.box_at(Vector3(x, y, 3.1 + layer * 0.25), Vector3(wide, high, 0.3), Color(colour))
	match kind:
		"landscape":
			paint.call(0, 0, inner.x, inner.y, "8ad0ff", 0)
			paint.call(0, -4.0, inner.x, 6.0, "4fae5c", 1)
			mesh.ball_at(Vector3(-4, -2, 3.3), Vector3(6, 4, 0.3), Color("3c8f4c"))
			mesh.ball_at(Vector3(6, 3.6, 3.3), Vector3(2, 2, 0.3), Color("ffe88a"))
		"portrait":
			paint.call(0, 0, inner.x, inner.y, "6a4a3a", 0)
			mesh.ball_at(Vector3(0, -4.2, 3.3), Vector3(6, 2.8, 0.3), Color("2a6a5a"))
			mesh.ball_at(Vector3(0, 1.4, 3.6), Vector3(3.4, 4, 0.3), Color("f2c29a"))
			mesh.ball_at(Vector3(0, 4.4, 3.8), Vector3(3.8, 2, 0.3), Color("2a1a14"))
		"sun":
			paint.call(0, 0, inner.x, inner.y, "ff7a5a", 0)
			mesh.ball_at(Vector3(0, 0, 3.3), Vector3(5, 5, 0.4), Color("ffe14a"))
			paint.call(0, -5.0, inner.x, 4.0, "b8325e", 2)
		"cat":
			paint.call(0, 0, inner.x, inner.y, "b77bff", 0)
			mesh.ball_at(Vector3(0, -1.6, 3.3), Vector3(5, 4.4, 0.4), INK)
			for side: int in [-1, 1]:
				mesh.rod_at(Vector3(side * 3.2, 3.2, 3.3), 1.8, 4.0, INK, Vector3.ZERO, 0.2)
				mesh.ball_at(Vector3(side * 1.9, -1.0, 3.8), Vector3(1.0, 1.2, 0.3), Color("9aff8a"))
		_:
			for stripe in 5:
				paint.call(-8.8 + stripe * 4.4, 0, 4.4, inner.y, ["ff5a6e", "ffd23f", "3fe0e8", "4be36b", "b77bff"][stripe], 0)
	return mesh.made()


# Around the head, with holes for the eyes and a knot at the back.
func _mask_mesh() -> Mesh:
	var mesh := FieldMesh.new()
	mesh.box_at(Vector3.ZERO, Vector3(17.5, 4.6, 17.5), INK)
	mesh.box_at(Vector3(0, 1.0, -10.5), Vector3(3.0, 2.6, 5.0), INK, Vector3(0.4, 0.5, 0))
	for side: int in [-1, 1]:
		mesh.ball_at(Vector3(side * 3.6, 0, 8.7), Vector3(2.1, 1.7, 0.8), Color.WHITE)
		mesh.ball_at(Vector3(side * 3.4, -0.1, 9.4), Vector3(0.9, 1.1, 0.5), INK)
	return mesh.made()


func draw(part: String, picture: Dictionary) -> void:
	if part == "map":
		draw_dots(picture.dots)
		return
	var camera_light := Color("ff3c50", 0.95) if picture.sneaking else Color("78ffc8", 0.9)
	_light.shine(space, picture.night, camera_light, 0.36 if picture.sneaking else 0.14, Color(1.0, 0.95, 0.72, 1.0))
	_light.show_lights(picture.lights)
	var swarms: Array[FieldSwarm] = [_shadows, _bars, _torches, _masks, _loot, _cases, _eyes]
	for each in swarms:
		each.begin()
	_figures.begin()
	_signs.begin()
	_draw_pictures(picture.pictures)
	for figure: Dictionary in picture.figures:
		_draw_figure(figure)
	for camera: Dictionary in picture.cameras:
		_draw_camera(camera, picture.pixel)
	if picture.alarm and (still or floori(time / 250.0) % 3 != 0):
		_signs.write("!", picture.alarm.x, picture.alarm.y - 40.0, 48.0, ALARM)
	for each in swarms:
		each.done()
	_figures.done()
	_signs.done()


# Each kind of picture is one swarm, which hangs at the foot of the walls.
func _draw_pictures(pictures: Array) -> void:
	for each: FieldSwarm in _pictures.values():
		each.begin()
	for hanging: Dictionary in pictures:
		var kind: String = hanging.picture if hanging.picture else ""
		if not _pictures.has(kind):
			_pictures[kind] = swarm(_frame_mesh(kind))
			_pictures[kind].begin()
		var at := space.at(hanging.x, hanging.y + 1.0, FRAME_ABOVE_THE_FLOOR + FRAME.y / 2.0)
		_pictures[kind].put(Transform3D(Basis.from_scale(Vector3(1.0, space.rise, 1.0)), at), Color.WHITE)
	for each: FieldSwarm in _pictures.values():
		each.done()


func _draw_figure(figure: Dictionary) -> void:
	var x: float = figure.x
	var y: float = figure.y
	var angle: float = figure.angle
	var shown := _figures.show_figure(figure.name, x, y, angle, "sad" if figure.out else "")
	_shadows.put(Transform3D(Basis.from_scale(Vector3(10.0, 1.0, 10.0)), space.at(x, y, 1.0)), Color(0.02, 0.01, 0.08, 0.35))
	var turn := space.heading(angle)
	if figure.guards:
		_torches.put(Transform3D(turn, space.at(x, y, 17.0) + turn * Vector3(8, 0, 7)), Color.WHITE)
	elif shown:
		# The mask of the sneakers goes around the head, about where the eyes are.
		_masks.put(shown.transform.orthonormalized().translated(shown.transform.basis.y * 1.36), Color.WHITE)
	for i in int(figure.carries):
		var beside := -13.0 if i == 0 else 13.0
		_loot.put(Transform3D(space.facing().scaled_local(Vector3.ONE * 0.6), space.at(x + beside, y + 1.0, 11.0)), Color.WHITE)
	if figure.bar > 0:
		_bar(x, y + 6.5, 30.0, 7.0, INK, 500.0)
		var long: float = 28.0 * figure.bar / 100.0
		_bar(x - 14.0 + long / 2.0, y + 6.5, long, 5.0, Color(figure.barColour), 502.0)
	var team: String = avatar_of(figure.name).get("team", "")
	_signs.write("%s (Pause)" % figure.name if figure.out else figure.name, x, y - NAME_ABOVE, NAME_HIGH, NAMES.get(team, Color.WHITE), true)


func _bar(x: float, y: float, wide: float, high: float, colour: Color, near: float) -> void:
	_bars.put(Transform3D(space.facing().scaled_local(Vector3(wide, high, 0.1)), space.in_front(x, y, near)), Color(colour, 0.0))


func _draw_camera(camera: Dictionary, pixel: float) -> void:
	var turn := space.heading(camera.angle) * Basis(Vector3.BACK, -0.35)
	var at := space.at(camera.x, camera.y + 8.0, 12.0)
	_cases.put(Transform3D(turn, at), Color(GOLD if camera.own else CAMERA, 0.55))
	_eyes.ball(at + turn * Vector3(10.4, 0, 0), 2.8, Color(ALARM if camera.on else Color("5a5070"), 0.0))
	_signs.write(str(int(camera.number)), camera.x, camera.y - 6.0, maxf(NAME_HIGH, 12.0 * pixel), CAMERA)
