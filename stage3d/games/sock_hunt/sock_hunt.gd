class_name SockHuntBoard
extends FieldBoard
## Sockenjagd: a backyard that stands upright, with socks that fly past in three distances.

const INK := Color("05030c")
const WHITE := Color("ffffff")
const PAPER := Color("f4f0ff")
const WOOD := Color("e8b878")
const WOOD_DARK := Color("b8804a")
const ROPE := Color("4a4478")
const GRASS := Color("4fae52")
const HEDGE := Color("1f7a44")
const FUR := Color("ffa12e")
const STRIPE := Color("c86a10")
const LIT := Color("ffe9a0")
const PANE := Color("5fb0e0")
const HOUSE := 88.0
## So much of the yard goes on beside what the rules know, for pictures that are wider.
const BESIDE := 500.0
const NAME_PIXELS := 13.0
const SOCK_NEAR := 150.0
const FRONT := 1200.0

var _left := 0.0
var _right := 480.0
var _high := 360.0
var _bodies: FieldSwarm
var _trims: FieldSwarm
var _stripes: FieldSwarm
var _dots: FieldSwarm
var _faces: FieldSwarm
var _caught_faces: FieldSwarm
var _wings: FieldSwarm
var _pegs: FieldSwarm
var _boxes: FieldSwarm
var _balls: FieldSwarm
var _asleep: MeshInstance3D
var _awake: MeshInstance3D
var _signs: FieldSigns


func game() -> String:
	return "sockHunt"


func tilt() -> float:
	return 0.0


func build_scenery(yard: Dictionary) -> void:
	_left = yard.left
	_right = yard.right
	_high = yard.height
	var mesh := FieldMesh.new(space)
	_build_sky(mesh)
	_build_roofs(mesh, yard.roofs)
	_build_house(mesh, _left, -1.0, Color("d88a5a"))
	_build_house(mesh, _right, 1.0, Color("d8b05a"))
	_build_garden(mesh)
	_build_lines(mesh, yard.ropes, yard.laundry)
	_build_washing_machine(mesh, _left + 28.0)
	_build_basket(mesh, yard.cat.x, yard.cat.y + 6.0)
	space.add_child(mesh.node())
	_asleep = _new_cat(false)
	_awake = _new_cat(true)
	for cat: Node3D in [_asleep, _awake]:
		cat.position = space.at(yard.cat.x, yard.cat.y, 50.0)
		space.add_child(cat)
	_bodies = swarm(_sock_body())
	_trims = swarm(_sock_trim())
	_stripes = swarm(_sock_stripes())
	_dots = swarm(_sock_dots())
	_faces = swarm(_face(false))
	_caught_faces = swarm(_face(true))
	_wings = swarm(_wing())
	_pegs = swarm(_peg())
	_boxes = swarm(Shapes.box(Vector3.ONE))
	_balls = swarm(FieldMesh.round_mesh())
	_signs = FieldSigns.new(space)
	space.add_child(_signs)


# --- What does not move ---


func _build_sky(mesh: FieldMesh) -> void:
	var middle := (_left + _right) / 2.0
	var wide := _right - _left + BESIDE * 2.0
	var bands: Array[String] = ["4fa8e8", "66b6ee", "7dc4f2", "96d1f5", "b0ddf6", "cbe8f4"]
	for band in bands.size():
		var high := 32.0 if band else 432.0
		mesh.box_at(space.at(middle, band * 32.0 + 32.0 - high / 2.0, -400.0), Vector3(wide, high, 1.0), FieldMesh.glow(Color(bands[band])))
	mesh.ball_at(space.at(_left + (_right - _left) * 0.68, 34.0, -390.0), Vector3(17, 17, 2), FieldMesh.glow(Color("fff2b0")))
	var spread := (_right - _left) / 480.0
	var clouds := [[72, 40, 64], [240, 26, 52], [411, 46, 70], [-120, 34, 70], [600, 30, 60]]
	for cloud: Array in clouds:
		var x: float = _left + cloud[0] * spread
		for puff in 5:
			var off := puff - 2.0
			var size: float = cloud[2] * (0.2 - absf(off) * 0.035)
			mesh.ball_at(space.at(x + off * cloud[2] * 0.2, cloud[1] - size * 0.35, -380.0 + puff), Vector3(size * 1.25, size, 6.0), Color("f4f9ff"))


func _build_roofs(mesh: FieldMesh, roofs: Array) -> void:
	for index in roofs.size():
		var roof: Dictionary = roofs[index]
		var colour := Color(roof.colour)
		var top: float = 200.0 - roof.high
		var middle: float = roof.x + roof.width / 2.0
		var depth := -300.0 + index % 2 * 12.0
		mesh.box_at(space.at(middle, (top + 290.0) / 2.0, depth), Vector3(roof.width, 290.0 - top, 30.0), colour)
		mesh.box_at(space.at(middle, top, depth), Vector3(roof.width + 4.0, 4.0, 36.0), colour.lightened(0.3))
		if index % 3 == 1:
			mesh.box_at(space.at(middle + roof.width * 0.2, top - 8.0, depth), Vector3(8, 16, 8), colour.darkened(0.15))
		var column := 10.0
		while column < roof.width - 6.0:
			var row := 14.0
			while row < roof.high + 40.0:
				var lit := int(column + row) % 5 == 0
				var pane := FieldMesh.glow(LIT) if lit else Color("5f72a8")
				mesh.box_at(space.at(roof.x + column, top + row, depth + 15.0), Vector3(5, 7, 1), pane)
				row += 14.0
			column += 12.0


func _build_house(mesh: FieldMesh, edge: float, side: float, colour: Color) -> void:
	var wide := HOUSE + BESIDE
	var middle := edge + side * (wide / 2.0 - HOUSE)
	mesh.box_at(space.at(middle, 230.0, -60.0), Vector3(wide, 280.0, 100.0), colour)
	mesh.box_at(space.at(middle - side * 3.0, 90.0, -56.0), Vector3(wide + 6.0, 11.0, 116.0), Color("8a3a4a"))
	mesh.box_at(space.at(middle - side * 3.0, 85.0, -56.0), Vector3(wide + 6.0, 3.0, 117.0), Color("c0607a"))
	var inner := edge - side * HOUSE
	for row in 15:
		for brick in 14:
			var x := inner + side * (6.0 + brick * 18.0 + row % 2 * 8.0)
			mesh.box_at(space.at(x, 101.0 + row * 12.0, -10.0), Vector3(7, 2, 1), colour.darkened(0.14))
	for column in 5:
		for y: float in [127.0, 193.0]:
			_build_window(mesh, inner + side * (26.0 + column * 36.0), y)


func _build_window(mesh: FieldMesh, x: float, y: float) -> void:
	mesh.box_at(space.at(x, y, -9.0), Vector3(24, 34, 4), PAPER)
	for half: int in [-1, 1]:
		mesh.box_at(space.at(x + half * 4.6, y, -7.0), Vector3(7.4, 27, 2), PANE)
		mesh.box_at(space.at(x + half * 4.6, y - 10.5, -6.0), Vector3(7.4, 5, 1), Color("b8e4ff"))
	mesh.box_at(space.at(x, y + 20.0, -3.0), Vector3(30, 6, 14), Color("d8c8a8"))
	for flower in 5:
		var at := x - 10.0 + flower * 5.0
		mesh.ball_at(space.at(at, y + 15.0, -2.0), Vector3(3, 3.4, 3), Color("2f9a4f"))
		mesh.ball_at(space.at(at, y + 11.6, 0.0), Vector3(1.9, 1.9, 1.9), Color("ffd23f") if flower % 2 else Color("ff4a5e"))


func _build_garden(mesh: FieldMesh) -> void:
	var middle := (_left + _right) / 2.0
	var wide := _right - _left + BESIDE * 2.0
	mesh.box_at(space.at(middle, 272.0 + 200.0, 0.0), Vector3(wide, 400.0, 30.0), GRASS)
	var bushes := int(wide / 17.0)
	for bush in bushes:
		var x := middle - wide / 2.0 + bush * 17.0
		var higher := fmod(bush * 7.0, 13.0)
		mesh.ball_at(space.at(x, 272.0, -8.0), Vector3(13.0, 20.0 + higher, 12.0), HEDGE.lightened(fmod(bush * 3.0, 5.0) * 0.03))
		if bush % 3 == 0:
			mesh.ball_at(space.at(x - 3.0, 260.0 - higher * 0.6, 3.0), Vector3(2.0, 2.0, 1.6), Color("ffc4dc"))
	for tuft in int(wide / 7.0):
		var x := middle - wide / 2.0 + fmod(tuft * 97.0, wide)
		var y := 288.0 + fmod(tuft * 41.0, 70.0)
		var colour := Color("3f9a46") if tuft % 3 else Color("7ad06a")
		for blade: int in [-1, 0, 1]:
			mesh.box_at(space.at(x + blade * 1.6, y, 16.0), Vector3(1.0, 5.0 - absf(blade), 1.0), colour, Vector3(0, 0, -blade * 0.4))
	for flower in int(wide / 40.0):
		var x := middle - wide / 2.0 + fmod(flower * 71.0 + 13.0, wide)
		var y := 292.0 + fmod(flower * 29.0, 60.0)
		for petal in 5:
			var way := Vector2.from_angle(petal * TAU / 5.0) * 1.7
			mesh.ball_at(space.at(x + way.x, y + way.y, 17.0), Vector3(1.3, 1.3, 1.0), WHITE)
		mesh.ball_at(space.at(x, y, 18.0), Vector3(1.2, 1.2, 1.2), Color("ffd23f"))


func _build_lines(mesh: FieldMesh, ropes: Array, laundry: Array) -> void:
	for rope: Array in ropes:
		for i in rope.size() - 1:
			var from := space.at(rope[i][0], rope[i][1], 0.0)
			var to := space.at(rope[i + 1][0], rope[i + 1][1], 0.0)
			var way := to - from
			mesh.box_at((from + to) / 2.0, Vector3(way.length() + 0.6, 2.0, 2.0), ROPE, Vector3(0, 0, atan2(way.y, way.x)))
	for piece: Dictionary in laundry:
		var colour := Color(piece.colour)
		var x: float = piece.x + piece.width / 2.0
		# Folds: narrow strips, every second one a little nearer.
		var strips := 6
		for strip in strips:
			var wide: float = piece.width / strips
			var at := space.at(piece.x + (strip + 0.5) * wide, piece.y + piece.high / 2.0, 1.0)
			mesh.box_at(at, Vector3(wide * 1.25, piece.high, 2.0), colour, Vector3(0, 0.5 if strip % 2 else -0.5, 0))
		mesh.box_at(space.at(x, piece.y + 2.0, 2.0), Vector3(piece.width, 3.0, 4.0), colour.lightened(0.4))
		for side: int in [-1, 1]:
			mesh.box_at(space.at(x + side * (piece.width / 2.0 - 4.0), piece.y, 5.0), Vector3(2.4, 8.0, 2.4), WOOD)


func _build_washing_machine(mesh: FieldMesh, x: float) -> void:
	var middle := x + 33.0
	mesh.plate_at(space.at(middle, 316.0, 34.0), Vector3(64, 62, 30), 4.0, Color("e8ecff"))
	mesh.box_at(space.at(middle, 291.0, 49.0), Vector3(58, 9, 2), Color("b8c0e0"))
	mesh.box_at(space.at(middle - 20.0, 291.0, 51.0), Vector3(14, 4, 1), ROPE)
	mesh.ball_at(space.at(middle + 14.0, 291.0, 51.0), Vector3(2.8, 2.8, 2), Color("ff4a5e"))
	mesh.ball_at(space.at(middle + 22.0, 291.0, 51.0), Vector3(2.4, 2.4, 2), FieldMesh.glow(Color("3fffb0")))
	var round_front := Vector3(PI / 2.0, 0, 0)
	mesh.rod_at(space.at(middle, 320.0, 49.0), 20.0, 4.0, Color("8a94c0"), round_front)
	mesh.rod_at(space.at(middle, 320.0, 51.0), 15.0, 3.0, Color("1a2a5a"), round_front)
	for bubble: Array in [[-6, 6, 4], [2, -5, 3], [4, 7, 4.6], [-7, -6, 2.4]]:
		mesh.ball_at(space.at(middle + bubble[0], 320.0 + bubble[1], 53.0), Vector3(bubble[2], bubble[2], 2.0), Color("d6f0ff"))
	# The door stands open.
	mesh.rod_at(space.at(middle + 40.0, 320.0, 60.0), 18.0, 4.0, Color("8a94c0"), Vector3(PI / 2.0, 0.0, 0.0) + Vector3(0, 1.1, 0))


func _build_basket(mesh: FieldMesh, x: float, y: float) -> void:
	mesh.rod_at(space.at(x, y + 20.0, 60.0), 22.0, 32.0, Color("c8904a"), Vector3.ZERO, 27.0)
	for row in 4:
		for column in 8:
			var angle := (column + row % 2 * 0.5) * PI / 8.0
			var far := 26.6 - row * 1.3
			mesh.box_at(space.at(x + cos(angle) * far, y + 9.0 + row * 7.0, 60.0 + sin(angle) * far), Vector3(6.0, 4.0, 2.0), Color("94602a"), Vector3(0, PI / 2.0 - angle, 0))
	mesh.rod_at(space.at(x, y + 3.0, 60.0), 29.0, 6.0, WOOD)


func _new_cat(awake: bool) -> MeshInstance3D:
	var mesh := FieldMesh.new()
	mesh.ball_at(Vector3(0, -2, 0), Vector3(14, 11, 10), FUR)
	for side: int in [-1, 1]:
		mesh.rod_at(Vector3(side * 8.0, 9.0, 0), 4.6, 9.0, FUR, Vector3(0, 0, -side * 0.25), 0.4)
		mesh.rod_at(Vector3(side * 7.8, 8.4, 2.4), 2.6, 6.0, Color("ff9ab0"), Vector3(0, 0, -side * 0.25), 0.3)
		mesh.ball_at(Vector3(side * 2.6, -5.6, 9.0), Vector3(3.6, 2.8, 2.4), Color("fff0d8"))
		mesh.box_at(Vector3(side * 2.2, 6.4, 7.4), Vector3(1.6, 4.6, 1.4), STRIPE, Vector3(-0.6, 0, 0))
		mesh.box_at(Vector3(side * 12.4, -2.0, 5.0), Vector3(3.6, 1.4, 1.6), STRIPE)
		for hair: int in [-1, 1]:
			mesh.box_at(Vector3(side * 11.0, -5.6 + hair * 1.2, 9.6), Vector3(9.0, 0.5, 0.5), WHITE, Vector3(0, 0, side * hair * 0.16))
		if awake:
			mesh.ball_at(Vector3(side * 5.4, 0.4, 8.6), Vector3(3.2, 3.6, 1.6), WHITE)
			mesh.ball_at(Vector3(side * 5.0, 0.2, 10.0), Vector3(1.2, 2.6, 0.8), INK)
		else:
			mesh.box_at(Vector3(side * 5.4, -0.4, 9.4), Vector3(5.0, 1.0, 1.0), INK, Vector3(0, 0, side * 0.12))
	mesh.ball_at(Vector3(0, -3.4, 11.0), Vector3(1.7, 1.2, 1.0), Color("ff7a86"))
	if awake:
		mesh.ball_at(Vector3(0, -8.0, 9.6), Vector3(1.8, 2.0, 1.4), INK)
	return mesh.node()


# --- The parts of a sock, in its own pixels around its middle, as it flies to the right. Both
# sides are the same, so that it can turn round. ---


func _sock_body() -> Mesh:
	var mesh := FieldMesh.new()
	mesh.plate_at(Vector3(-3, 0.6, 0), Vector3(8.4, 12.5, 6.4), 2.0, WHITE)
	mesh.ball_at(Vector3(-2.8, -4.2, 0), Vector3(4.9, 3.9, 3.7), WHITE)
	mesh.ball_at(Vector3(2.6, -4.5, 0), Vector3(5.4, 3.5, 3.6), WHITE)
	return mesh.made()


func _sock_trim() -> Mesh:
	var mesh := FieldMesh.new()
	mesh.plate_at(Vector3(-3, 6.4, 0), Vector3(10.6, 4.4, 8.0), 1.6, WHITE)
	mesh.ball_at(Vector3(5.8, -4.6, 0), Vector3(2.7, 3.2, 3.5), WHITE)
	mesh.ball_at(Vector3(-5.8, -4.8, 0), Vector3(2.5, 2.8, 3.4), WHITE)
	return mesh.made()


func _sock_stripes() -> Mesh:
	var mesh := FieldMesh.new()
	for x: float in [-1.6, 2.0]:
		mesh.ball_at(Vector3(x, -4.4, 0), Vector3(0.95, 3.75, 3.95), WHITE)
	return mesh.made()


func _sock_dots() -> Mesh:
	var mesh := FieldMesh.new()
	for side: int in [-1, 1]:
		mesh.ball_at(Vector3(-1.8, -3.2, side * 3.3), Vector3(1.2, 1.2, 0.7), WHITE)
		mesh.ball_at(Vector3(1.8, -5.6, side * 3.2), Vector3(1.2, 1.2, 0.7), WHITE)
		mesh.ball_at(Vector3(2.6, -2.7, side * 2.9), Vector3(0.9, 0.9, 0.7), WHITE)
	return mesh.made()


func _face(caught: bool) -> Mesh:
	var mesh := FieldMesh.new()
	for side: int in [-1, 1]:
		mesh.ball_at(Vector3(-3.9, 1.8, side * 3.1), Vector3(1.9, 2.4, 0.9), WHITE)
		mesh.ball_at(Vector3(-0.3, 1.8, side * 3.1), Vector3(1.6, 2.2, 0.9), WHITE)
		var down := -0.8 if caught else 0.0
		mesh.ball_at(Vector3(-3.4, 1.6 + down, side * 3.8), Vector3(0.95, 1.2, 0.5), INK)
		mesh.ball_at(Vector3(0.1, 1.6 + down, side * 3.8), Vector3(0.85, 1.1, 0.5), INK)
		if caught:
			mesh.ball_at(Vector3(-2.0, -1.6, side * 3.6), Vector3(2.0, 1.3, 0.8), INK)
			mesh.ball_at(Vector3(-1.8, -2.3, side * 4.0), Vector3(1.2, 0.9, 0.7), Color("ff7a86"))
	return mesh.made()


# The wings are fixed at the origin and point to the back.
func _wing() -> Mesh:
	var mesh := FieldMesh.new()
	for side: int in [-1, 1]:
		for feather in 3:
			var angle := 0.36 * (feather - 1)
			var far := 5.0 - absf(feather - 1.0) * 0.8
			var colour := WHITE if feather == 1 else Color("d8e4ff")
			mesh.ball_at(Vector3(-cos(angle) * far, sin(angle) * far, side * (3.9 + feather * 0.3)), Vector3(4.6, 1.8, 0.8), colour, Vector3(0, 0, -angle))
	return mesh.made()


func _peg() -> Mesh:
	var mesh := FieldMesh.new()
	for side: int in [-1, 1]:
		mesh.box_at(Vector3(side * 1.2, 0, 0), Vector3(1.9, 12.0, 3.0), WOOD if side < 0 else WOOD_DARK, Vector3(0, 0, side * 0.05))
	mesh.box_at(Vector3(0, 1.4, 0), Vector3(6.2, 1.8, 3.6), Color("d8d3f0"))
	return mesh.made()


# --- What moves ---


func draw(_part: String, picture: Dictionary) -> void:
	var swarms: Array[FieldSwarm] = [_bodies, _trims, _stripes, _dots, _faces, _caught_faces, _wings, _pegs, _boxes, _balls]
	for each in swarms:
		each.begin()
	_signs.begin()
	_asleep.visible = not picture.catAwake
	_awake.visible = picture.catAwake
	if not still:
		_asleep.scale = Vector3(1.0, 1.0 + sin(time / 700.0) * 0.03, 1.0)
	for i in picture.socks.size():
		_draw_flying(picture.socks[i], SOCK_NEAR + i * 28.0)
	for sock: Dictionary in picture.caught:
		_draw_caught(sock)
	for peg: Dictionary in picture.pegs:
		var from := _high + 10.0
		var part: float = peg.part
		var turn := Basis(Vector3.BACK, -part * TAU).scaled(Vector3.ONE * (4.0 - 2.6 * part))
		_pegs.put(Transform3D(turn, space.at(peg.x, from + (peg.y - from) * part, FRONT + 100.0)), WHITE)
	_draw_crosshairs(picture.crosshairs, picture.pixel)
	_draw_notes(picture.notes, picture.pixel)
	for each in swarms:
		each.done()
	_signs.done()


func _put_sock(sock: Dictionary, depth: float, lean: float, size: float) -> Transform3D:
	var turn := Basis(Vector3.UP, PI if sock.leftwards else 0.0) * Basis(Vector3.BACK, lean)
	var place := Transform3D(turn * Basis.from_scale(Vector3.ONE * size), space.at(sock.x, sock.y, depth))
	var light := Color(sock.light)
	_bodies.put(place, Color(sock.plain))
	_trims.put(place, light)
	(_dots if sock.dotted else _stripes).put(place, light)
	return place


func _draw_flying(sock: Dictionary, depth: float) -> void:
	var size: float = sock.scale
	var beat := sin(sock.flown * PI / 130.0)
	var place := _put_sock(sock, depth, 0.0 if still else beat * 0.05, size)
	_faces.put(place, WHITE)
	var wing := Transform3D(Basis(Vector3.BACK, 0.1 - beat * 0.6), Vector3(-3.0, -0.6, 0))
	_wings.put(place * wing, WHITE)
	var wanted: Array = sock.wanted
	var grown := 1.0 if still else 1.0 + 0.25 * sin(sock.flown / 100.0)
	for i in wanted.size():
		var x: float = sock.x + (i - (wanted.size() - 1) / 2.0) * 12.0 * size
		_star(x, sock.y - 14.0 * size, size * 0.85 * grown, Color(wanted[i]))


## A sparkle over a sock whose partner a team already has.
func _star(x: float, y: float, size: float, colour: Color) -> void:
	for layer in 2:
		var at := space.at(x, y, FRONT + layer * 8.0)
		var paint := FieldMesh.glow(colour if layer else INK)
		var more := (1.0 - layer) * 1.1
		for way in 2:
			var shape := Vector3(4.6 + more, 1.5 + more, 0.6) if way else Vector3(1.5 + more, 4.6 + more, 0.6)
			_balls.put(Transform3D(Basis.from_scale(shape * size), at), paint)


func _draw_caught(sock: Dictionary) -> void:
	var part: float = sock.part
	# It gets smaller in the end instead of fading away.
	var size: float = sock.scale * (1.0 if part < 0.6 else maxf(0.01, (1.0 - part) / 0.4))
	var place := _put_sock(sock, FRONT - 60.0 if part > 0.0 else 8.0, 0.0 if still else part * 1.2, size)
	_caught_faces.put(place, WHITE)
	_pegs.put(place * Transform3D(Basis.IDENTITY, Vector3(-2.0, 10.0, 2.0)), WHITE)


func _draw_crosshairs(crosshairs: Array, pixel: float) -> void:
	var high := maxf(14.0, NAME_PIXELS * pixel)
	var below: Array[Dictionary] = []
	var above: Array[Dictionary] = []
	for i in crosshairs.size():
		var aim: Dictionary = crosshairs[i]
		var depth := FRONT + 200.0 + i * 6.0
		var colour := Color(aim.colour)
		if aim.faint:
			colour = colour.darkened(0.3)
		for arm in 4:
			var way := Vector2.from_angle(arm * PI / 2.0) * 8.5
			var flat := way.y == 0.0 or absf(way.x) > 1.0
			var size := Vector3(9, 4, 1) if flat else Vector3(4, 9, 1)
			_boxes.put(Transform3D(Basis.from_scale(size + Vector3(2, 2, 0)), space.at(aim.x + way.x, aim.y + way.y, depth)), FieldMesh.glow(INK))
			_boxes.put(Transform3D(Basis.from_scale(size), space.at(aim.x + way.x, aim.y + way.y, depth + 2.0)), FieldMesh.glow(colour))
		_balls.put(Transform3D(Basis.from_scale(Vector3(1.4, 1.4, 0.5)), space.at(aim.x, aim.y, depth + 2.0)), FieldMesh.glow(colour))
		if aim.name:
			var half := FieldSigns.width_of(aim.name, high) / 2.0 + 2.0
			var name := {"text": aim.name, "colour": colour, "x": clampf(aim.x, _left + half, _right - half), "width": half * 2.0, "height": high}
			var is_low: bool = aim.y > _high - 16.0 - high
			name.middle = aim.y + (-15.0 - high / 2.0 if is_low else 15.0 + high / 2.0)
			(above if is_low else below).append(name)
	_write_names(below, -1.0, high)
	_write_names(above, 1.0, high)


# Names of players who aim at the same place go below each other, at the lower edge above.
func _write_names(names: Array[Dictionary], side: float, high: float) -> void:
	for name in names:
		name.y = name.middle * side + high / 2.0
	var lifts := FieldSigns.lifted_names(names)
	for i in names.size():
		var name := names[i]
		_signs.write(name.text, name.x, name.middle - side * lifts[i] + high / 2.0, high, name.colour)


func _draw_notes(notes: Array, pixel: float) -> void:
	for note: Dictionary in notes:
		var part: float = note.part
		var high := maxf(note.high, NAME_PIXELS * pixel)
		var half := FieldSigns.width_of(note.text, high) / 2.0 + 4.0
		var fade := 1.0 if part < 0.7 else (1.0 - part) / 0.3
		var y := maxf(high, note.y - 18.0 * part + high / 2.0)
		_signs.write(note.text, clampf(note.x, _left + half, _right - half), y, high, Color(Color(note.colour), fade))
