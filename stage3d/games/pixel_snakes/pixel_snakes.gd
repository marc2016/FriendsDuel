class_name PixelSnakesBoard
extends FieldBoard
## Pixel-Schlangen: a sunken arena in which the snakes crawl as chains of balls.

const BODY := 6.0
const HEAD := 7.6
const WALL := 8.0
const FIELD := 28.0
## A link in another tone after so many units of length.
const LINKS_PER_LENGTH := 3
const FLOOR := Color("241a5c")
const FLOOR_LIGHT := Color("2f2374")
const EDGE := Color("6a55d8")
const COIN := Color("ffc21f")
const CRASH := Color("ff4d5e")
const NAME_PIXELS := 16.0
const ARROW_PIXELS := 14.0

var _links: FieldSwarm
var _rings: FieldSwarm
var _coins: FieldSwarm
var _shadows: FieldSwarm
var _dust: FieldSwarm
var _arrows: FieldSwarm
var _signs: FieldSigns


func game() -> String:
	return "pixelSnakes"


func tilt() -> float:
	return 58.0


func build_scenery(arena: Dictionary) -> void:
	var w: float = arena.width
	var h: float = arena.height
	var mesh := FieldMesh.new(space)
	mesh.block(w / 2.0, h + 200.0, w + 800.0, h + 400.0, 1.0, Color("140f36"), -9.0)
	mesh.block(w / 2.0, h, w, h, 1.0, FLOOR, -1.0)
	for row in ceili(h / FIELD):
		for column in ceili(w / FIELD):
			if (row + column) % 2 == 0:
				var size := Vector2(minf(FIELD, w - column * FIELD), minf(FIELD, h - row * FIELD))
				mesh.patch(column * FIELD + size.x / 2.0, row * FIELD + size.y / 2.0, size.x - 2.0, size.y - 2.0, FLOOR_LIGHT)
	mesh.block(w / 2.0, 0, w + WALL * 2.0, WALL, 9.0, EDGE)
	mesh.block(w / 2.0, h + WALL, w + WALL * 2.0, WALL, 5.0, EDGE)
	for x: float in [-WALL / 2.0, w + WALL / 2.0]:
		mesh.block(x, h, WALL, h, 6.0, EDGE)
	for corner in [Vector2(0, 0), Vector2(w, 0), Vector2(0, h), Vector2(w, h)]:
		var out := Vector2(-4 if corner.x == 0 else 4, -4 if corner.y == 0 else 4)
		mesh.ball(corner.x + out.x, corner.y + out.y, 9.0, FieldMesh.glow(Look.GOLD), 7.0)
	space.add_child(mesh.node())
	_shadows = _swarm(Shapes.rod(1.0, 1.0, 0.1), true)
	_rings = _swarm(Shapes.rod(1.0, 1.0, 0.1), true)
	_links = _swarm(FieldMesh.round_mesh())
	_coins = _swarm(Shapes.rod(1.0, 1.0, 0.3))
	_dust = _swarm(FieldMesh.round_mesh(), true)
	_arrows = _swarm(Shapes.rod(0.0, 1.0, 1.0))
	_signs = FieldSigns.new(space)
	space.add_child(_signs)


func _swarm(shape: Mesh, see_through := false) -> FieldSwarm:
	var swarm := FieldSwarm.of(shape, see_through)
	space.add_child(swarm)
	return swarm


func draw(_part: String, picture: Dictionary) -> void:
	var swarms: Array[FieldSwarm] = [_shadows, _rings, _links, _coins, _dust, _arrows]
	for swarm in swarms:
		swarm.begin()
	_signs.begin()
	_draw_coins(picture.coins)
	for snake: Dictionary in picture.snakes:
		_draw_snake(snake, picture.pixel)
	for crash: Dictionary in picture.crashes:
		_draw_crash(crash)
	for arrow: Dictionary in picture.arrows:
		_draw_arrow(arrow, picture.pixel)
	for swarm in swarms:
		swarm.done()
	_signs.done()


func _draw_snake(snake: Dictionary, pixel: float) -> void:
	var line: Array = snake.line
	var body := Color(snake.colour)
	var stripe := body.darkened(0.28)
	var count := line.size() / 2
	for i in count:
		var x: float = line[i * 2]
		var y: float = line[i * 2 + 1]
		var last := count - 1 - i
		var radius := HEAD if i == 0 else BODY * (0.62 + 0.38 * minf(1.0, last / 4.0))
		_shadows.put(Transform3D(Basis.from_scale(Vector3(radius * 1.15, 1, radius * 1.15)), space.at(x + 2.0, y + 1.5, 0.5)), Color(0.02, 0.01, 0.08, 0.35))
		if snake.mine:
			_rings.put(Transform3D(Basis.from_scale(Vector3(radius + 3.0, 1, radius + 3.0)), space.at(x, y, 0.7)), Color(1, 1, 1, 1))
		_links.ball(space.at(x, y, radius * 0.45), radius, stripe if (i / LINKS_PER_LENGTH) % 2 == 1 else body)
	var turn := space.heading(snake.heading)
	var head := space.at(line[0], line[1], HEAD * 0.45)
	for side: int in [-1, 1]:
		var eye := head + turn * Vector3(3.4, 5.0, side * 3.6)
		_links.ball(eye, 2.9, Color.WHITE)
		_links.ball(eye + turn * Vector3(1.4, 1.2, 0.0), 1.7, Look.NIGHT)
	var name := "Du" if snake.mine else str(snake.name)
	var high := NAME_PIXELS * pixel
	var above: float = line[1] - 15.0
	_signs.write(name, line[0], above if above - high > -WALL else line[1] + 16.0 + high, high, Color.WHITE if snake.mine else body.lightened(0.25))


func _draw_coins(places: Array) -> void:
	for i in range(0, places.size() - 1, 2):
		var turn := 0.0 if still else time / 500.0 + i
		var lift := 6.5 if still else 6.5 + sin(time / 300.0 + i) * 1.0
		_shadows.put(Transform3D(Basis.from_scale(Vector3(5, 1, 5)), space.at(places[i], places[i + 1] + 3.0, 0.5)), Color(0.02, 0.01, 0.08, 0.35))
		var basis := Basis(Vector3.UP, sin(turn) * 0.9) * Basis(Vector3.RIGHT, PI / 2.0 - 0.7)
		_coins.put(Transform3D(basis.scaled_local(Vector3(6.0, 7.0, 6.0)), space.at(places[i], places[i + 1], lift * 0.4)), COIN)


func _draw_crash(crash: Dictionary) -> void:
	var part: float = clampf(crash.part, 0.0, 1.0)
	var line: Array = crash.line
	for i in line.size() / 2:
		var up := 3.0 if still else 3.0 + sin(part * PI) * (14.0 + i % 3 * 6.0)
		_dust.ball(space.at(line[i * 2], line[i * 2 + 1], up), BODY * (1.0 - part * 0.5), Color(CRASH, 1.0 - part))


func _draw_arrow(arrow: Dictionary, pixel: float) -> void:
	var size: float = ARROW_PIXELS * pixel * arrow.size
	var way := Vector2.from_angle(arrow.angle)
	# The tip of a cone points up, so it lies down on the glass of the window.
	var basis := space.facing() * Basis(Vector3.BACK, -arrow.angle - PI / 2.0)
	_arrows.put(Transform3D(basis.scaled_local(Vector3(size * 0.8, size * 1.7, size * 0.8)), space.at(arrow.x, arrow.y, 40.0) - space.facing().y * 40.0), Color(arrow.colour))
	if arrow.name:
		var high := NAME_PIXELS * pixel
		var inwards := 24.0 * pixel
		var half := FieldSigns.width_of(arrow.name, high) / 2.0
		_signs.write(arrow.name, arrow.x - way.x * (inwards + half), arrow.y - way.y * inwards + high / 2.0, high, Color(arrow.colour).lightened(0.25))
