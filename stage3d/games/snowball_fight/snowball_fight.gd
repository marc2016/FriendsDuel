class_name SnowballFightBoard
extends FieldBoard
## Schneeballschlacht: a snowy field in the evening with a wood, a hut and two teams.

const SNOW := Color("c4dcf2")
const SNOW_FAR := Color("dbe9f7")
const FIELD_SNOW := Color("a4c6e6")
const FIELD_LIGHT := Color("b0d0ec")
const LINE := Color("6f97c2")
const SKY := Color("35509a")
const WOOD := Color("8a5c3c")
const WOOD_DARK := Color("5b3a26")
const TREE := Color("1f6a54")
const WHITE := Color("f4f9ff")
const SHADE := Color("c2d8ee")
const WINDOW := Color("ffd98a")
const ICE := Color("7fd4ff")
const GOLD := Color("ffd23f")
const FIGURE_HIGH := 33.0
const NAME_PIXELS := 14.0
const NAME_BESIDE := 15.0
## A duck of this many pixels hides the legs behind the heap.
const DUCKED := 13.0

var _size := Vector2(480, 270)
var _shadows: FieldSwarm
var _balls: FieldSwarm
var _ice: FieldSwarm
var _blocks: FieldSwarm
var _dots: FieldSwarm
var _balloon: Node3D
var _figures: FieldFigures
var _signs: FieldSigns


func game() -> String:
	return "snowballFight"


# A metre across the field is 11 pixels, one along it or upwards 18 (field.ts of the page).
func tilt() -> float:
	return rad_to_deg(asin(11.0 / 18.0))


func build_scenery(field: Dictionary) -> void:
	_size = Vector2(field.width, field.height)
	var mesh := FieldMesh.new(space)
	var middle: float = (field.left + field.right) / 2.0
	var wide: float = field.right - field.left
	var deep: float = field.front - field.back
	mesh.block(_size.x / 2.0, _size.y + 400.0, _size.x * 5.0, _size.y + 330.0, 1.0, SNOW, -1.0)
	for stripe in 12:
		mesh.block(field.left + (stripe + 0.5) * wide / 12.0, field.front, wide / 12.0, deep, 0.1, FIELD_SNOW if stripe % 2 else FIELD_LIGHT, 0.1)
	for x: float in [field.left, middle, field.right]:
		mesh.block(x, field.front, 2.0, deep, 0.1, LINE, 0.3)
	for y: float in [field.back, field.front]:
		mesh.block(middle, y + 1.0, wide + 2.0, 2.0, 0.1, LINE, 0.3)
	_build_background(mesh, field)
	space.add_child(mesh.node())
	_shadows = swarm(Shapes.rod(1.0, 1.0, 0.1), true)
	_balls = swarm(FieldMesh.round_mesh())
	_blocks = swarm(Shapes.plate(Vector3.ONE, 0.12, 0.08))
	_ice = swarm(Shapes.plate(Vector3.ONE, 0.14, 0.08), true)
	_dots = swarm(FieldMesh.round_mesh())
	_figures = FieldFigures.new(self, FIGURE_HIGH)
	space.add_child(_figures)
	_signs = FieldSigns.new(space)
	space.add_child(_signs)
	_balloon = _new_balloon()
	space.add_child(_balloon)


func _build_background(mesh: FieldMesh, field: Dictionary) -> void:
	var back: float = field.back
	mesh.block(_size.x / 2.0, back - 60.0, _size.x * 5.0, 2.0, 500.0, FieldMesh.glow(SKY))
	for band in 4:
		mesh.block(_size.x / 2.0, back - 59.0 + band * 0.5, _size.x * 5.0, 1.0, 60.0 - band * 13.0, FieldMesh.glow(SKY.lightened(0.14 + band * 0.14)))
	for star in 34:
		mesh.ball(fmod(star * 97.0, _size.x * 1.6) - _size.x * 0.3, back - 55.0, 0.6 + (star % 4) * 0.25, FieldMesh.glow(Color("eaf2ff")), 62.0 + fmod(star * 31.0, 60.0))
	mesh.ball(_size.x * 0.82, back - 56.0, 9.0, FieldMesh.glow(Color("fff4cf")), 88.0)
	var hills := [[-90, 90, 26], [40, 120, 34], [190, 100, 26], [330, 130, 38], [470, 110, 28], [600, 100, 34]]
	for hill: Array in hills:
		mesh.ball(hill[0], back - 46.0, 1.0, SNOW_FAR, 0.0, Vector3(hill[1], hill[2], 10.0))
	for tree in 26:
		var x := -130.0 + tree * 29.0 + fmod(tree * 13.0, 11.0)
		if x > 318.0 and x < 408.0:
			continue
		_build_tree(mesh, x, back - 24.0 + fmod(tree * 7.0, 9.0), 0.85 + fmod(tree * 5.0, 7.0) / 14.0)
	_build_hut(mesh, 362.0, back - 18.0)
	# The fence at the back, and one lamp at each corner of the field.
	for post in 38:
		var x := -40.0 + post * 15.0
		mesh.block(x, back - 7.0, 2.4, 2.4, 9.0, WOOD)
		mesh.block(x, back - 7.0, 3.2, 3.0, 1.6, WHITE, 9.0)
	for bar: float in [3.0, 6.5]:
		mesh.block(238.0, back - 8.0, 556.0, 1.0, 1.4, WOOD_DARK, bar)
	for x: float in [field.left - 8.0, field.right + 8.0]:
		for y: float in [back + 6.0, field.front - 6.0]:
			mesh.rod(x, y, 1.0, 24.0, WOOD_DARK)
			mesh.ball(x, y, 3.4, FieldMesh.glow(WINDOW), 26.0)
	for heap in 16:
		var x := fmod(heap * 83.0, _size.x + 80.0) - 40.0
		mesh.ball(x, field.front + 8.0 + fmod(heap * 17.0, 26.0), 1.0, WHITE, 0.0, Vector3(9 + heap % 4 * 4, 2.6 + heap % 3, 7))


func _build_tree(mesh: FieldMesh, x: float, y: float, size: float) -> void:
	mesh.rod(x, y, 1.8 * size, 6.0, WOOD_DARK)
	for level in 3:
		var radius := (11.0 - level * 2.6) * size
		mesh.rod(x, y, radius, 13.0 * size, TREE, 4.0 + level * 9.0 * size, 0.8)
		mesh.rod(x, y, radius * 0.62, 6.0 * size, WHITE, 4.0 + (level * 9.0 + 7.4) * size, 0.5)


func _build_hut(mesh: FieldMesh, x: float, y: float) -> void:
	mesh.block(x, y, 50.0, 20.0, 22.0, WOOD)
	for row in 3:
		mesh.block(x, y + 0.3, 50.6, 0.6, 0.8, WOOD_DARK, 5.0 + row * 6.0)
	mesh.block(x - 12.0, y + 0.8, 13.0, 1.0, 11.0, WOOD_DARK, 7.0)
	mesh.block(x - 12.0, y + 1.4, 10.0, 1.0, 8.0, FieldMesh.glow(WINDOW), 8.5)
	mesh.block(x + 12.0, y + 0.8, 11.0, 1.0, 17.0, WOOD_DARK)
	for side: int in [-1, 1]:
		var roof := space.at(x + side * 15.0, y - 10.0, 29.0)
		mesh.box_at(roof, Vector3(37.0, 4.0, 42.0), WHITE, Vector3(0, 0, -side * 0.5))
	mesh.block(x + 14.0, y - 10.0, 7.0, 7.0, 18.0, Color("9a4a3a"), 26.0)
	mesh.block(x + 14.0, y - 9.0, 8.4, 8.0, 2.4, WHITE, 44.0)


func _new_balloon() -> Node3D:
	var mesh := FieldMesh.new()
	for part in 10:
		var angle := part * TAU / 10.0
		var colour := Color("ff5a6e") if part % 2 else Color("ffd23f")
		mesh.ball_at(Vector3(cos(angle) * 4.0, 40.0, sin(angle) * 4.0), Vector3(12.0, 17.0, 12.0), colour)
	mesh.rod_at(Vector3(0, 24.5, 0), 4.0, 6.0, Color("c93a52"), Vector3.ZERO, 7.0)
	for side: int in [-1, 1]:
		mesh.rod_at(Vector3(side * 4.4, 15.0, 0), 0.5, 18.0, WOOD_DARK, Vector3(0, 0, side * 0.06))
	mesh.ball_at(Vector3.ZERO, Vector3.ONE * 8.0, WHITE)
	mesh.ball_at(Vector3(0, 0, 0.8), Vector3(8.3, 1.6, 7.8), GOLD)
	return mesh.node()


func draw(_part: String, picture: Dictionary) -> void:
	var swarms: Array[FieldSwarm] = [_shadows, _balls, _ice, _blocks, _dots]
	for each in swarms:
		each.begin()
	_figures.begin()
	_signs.begin()
	for wall: Dictionary in picture.walls:
		_draw_wall(wall)
	for thrower: Dictionary in picture.throwers:
		_draw_thrower(thrower, picture.pixel)
	for ball: Dictionary in picture.balls:
		_shadow(ball.x, ball.y, ball.radius)
		_balls.ball(space.at(ball.x, ball.y, ball.up), ball.radius, Color("fff0b8") if ball.giant else WHITE)
	_balloon.visible = picture.balloon != null
	if picture.balloon:
		var sway := 0.0 if still else sin(time / 700.0) * 0.06
		_balloon.transform = Transform3D(Basis(Vector3.BACK, sway), space.at(picture.balloon.x, picture.balloon.y, picture.balloon.up))
		_shadow(picture.balloon.x, picture.balloon.y, 12.0)
	_draw_bursts(picture.bursts)
	_draw_notes(picture.notes, picture.pixel)
	for i in picture.aim.size():
		var dot: Dictionary = picture.aim[i]
		_dots.ball(space.at(dot.x, dot.y, dot.up), 3.0 - i * 0.2, Color(GOLD, 0.0))
	for each in swarms:
		each.done()
	_figures.done()
	_signs.done()


func _shadow(x: float, y: float, radius: float) -> void:
	_shadows.put(Transform3D(Basis.from_scale(Vector3(radius, 1.0, radius)), space.at(x, y, 0.6)), Color(0.14, 0.26, 0.5, 0.35))


func _draw_wall(wall: Dictionary) -> void:
	var rows := int(wall.part)
	_shadow(wall.x, wall.y, 15.0)
	if rows == 0:
		for i in 5:
			_balls.ball(space.at(wall.x + (i % 3 - 1) * 4.0, wall.y + (i - 2) * 4.0, 0.0), 4.0, SHADE)
		return
	for row in rows:
		for i in 3:
			var shift := 3.4 if row % 2 else 0.0
			var at := space.at(wall.x, wall.y + (i - 1) * 8.0 + shift - 1.7, 3.0 + row * 6.0)
			_blocks.put(Transform3D(Basis.from_scale(Vector3(13.0, 5.8 * space.rise, 7.6 * space.ground)), at), WHITE if (row + i) % 2 else SHADE)


func _draw_thrower(thrower: Dictionary, pixel: float) -> void:
	var x: float = thrower.x
	var y: float = thrower.y
	var away := -1.0 if thrower.leftSide else 1.0
	var angle: float = 0.0 if thrower.leftSide else PI
	if thrower.way != null:
		angle = thrower.way
	# From the side only half of a face is seen, so everybody turns to the camera a little.
	angle = lerp_angle(angle, PI / 2.0, 0.3)
	var movement := "walk" if thrower.way != null else "stand"
	if thrower.frozen:
		movement = "shocked"
	var figure := _figures.show_figure(thrower.name, x, y, angle, movement)
	if figure:
		figure.visible = not thrower.safe or still or floori(time / 120.0) % 2 == 1
		if thrower.ducked:
			figure.position.y -= DUCKED * space.rise
	_shadow(x, y, 9.0)
	if thrower.ducked:
		for i in 5:
			_balls.ball(space.at(x + (i - 2) * 6.0, y + 6.0 - absf(i - 2.0), 1.0), 7.4 - absf(i - 2.0) * 1.2, WHITE if i % 2 else SHADE)
	if thrower.frozen:
		_ice.put(Transform3D(Basis.from_scale(Vector3(26.0, 38.0 * space.rise, 20.0)), space.at(x, y, 18.0)), Color(ICE, 0.55))
		_balls.ball(space.at(x - 9.0, y + 4.0, 33.0), 2.0, Color(1, 1, 1, 0))
	if thrower.growing > 0:
		_balls.ball(space.at(x - away * 16.0, y + 7.0, thrower.growing), thrower.growing, WHITE)
	var high := maxf(NAME_PIXELS * pixel, 11.0)
	var half := FieldSigns.width_of(thrower.name, high) / 2.0
	var beside := clampf(x + away * (half + NAME_BESIDE), half, _size.x - half)
	_signs.write(thrower.name, beside, y - 2.0, high, Color(thrower.colour), true)


func _draw_bursts(bursts: Array) -> void:
	for burst: Dictionary in bursts:
		var part: float = burst.part
		var far: float = (7.0 + burst.size * 4.5) * part
		for i in 10:
			var way := Vector2.from_angle(i * TAU / 10.0 + burst.size)
			var up: float = maxf(0.6, burst.up + sin(part * PI) * (4.0 + i % 3 * 4.0) - 10.0 * part * part)
			_balls.ball(space.at(burst.x + way.x * far, burst.y + way.y * far * 0.6, up), (1.4 + burst.size * 0.4) * (1.0 - part) + 0.2, WHITE)


func _draw_notes(notes: Array, pixel: float) -> void:
	for note: Dictionary in notes:
		var part: float = note.part
		var high: float = note.high * maxf(pixel, 0.85)
		var half := FieldSigns.width_of(note.text, high) / 2.0 + 4.0
		var fade := 1.0 if part < 0.7 else (1.0 - part) / 0.3
		_signs.write(note.text, clampf(note.x, half, _size.x - half), maxf(20.0, note.y - note.up - 12.0 - 22.0 * part), high, Color(Color(note.colour), fade))
