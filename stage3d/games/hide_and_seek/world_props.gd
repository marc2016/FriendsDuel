class_name WorldProps
## What stands in the world of the Versteckspiel, as solids. The page names kind, place and colour.

const INK := Color("1a1230")
const WOOD := Color("a8794a")
const WOOD_DARK := Color("7a4a2a")
const WOOD_LIGHT := Color("d0a068")
const STONE := Color("9a94b4")
const STONE_DARK := Color("6d6788")
const LEAF := Color("2f9a4a")
const LEAF_DARK := Color("1f7038")
const LEAF_LIGHT := Color("59c66a")
const WALL := Color("efe2c8")
const WINDOW := Color("ffd98a")
const WHITE := Color("f7f3ff")
const STRAW := Color("e0b84a")
const STRAW_DARK := Color("b98d2c")


static func build(mesh: FieldMesh, space: FieldSpace, prop: Dictionary) -> void:
	var x: float = prop.x
	var y: float = prop.y
	var colour := Color(prop.get("color", "ffffff"))
	match prop.kind:
		"tree":
			_tree(mesh, x, y)
		"house":
			_house(mesh, space, x, y, colour, 92.0, 26.0, 46.0)
		"shed":
			_shed(mesh, space, x, y)
		"well":
			_well(mesh, space, x, y)
		"lamp":
			mesh.rod(x, y, 3.6, 4.0, INK).rod(x, y, 1.6, 54.0, Color("4a4470"))
			mesh.ball(x, y, 6.0, FieldMesh.glow(WINDOW), 58.0)
			mesh.rod(x, y, 6.5, 4.0, Color("4a4470"), 63.0, 1.0)
		"stall":
			_stall(mesh, x, y, colour)
		"tent":
			_tent(mesh, space, x, y)
		"flowers":
			var tones := [Color("ff5a7a"), Color("ffd23f"), Color("c77bff"), Color("ffffff")]
			for i in 12:
				var at := Vector2(x - 25.0 + i * 4.6, y - 2.0 - (i * 5) % 9)
				mesh.rod(at.x, at.y, 0.6, 5.0, LEAF).ball(at.x, at.y, 2.3, tones[i % 4], 6.0)
		"wheel":
			_wheel(mesh, space, x, y)


static func _tree(mesh: FieldMesh, x: float, y: float) -> void:
	var size := 0.92 + fmod(x * 3.0 + y * 5.0, 9.0) / 50.0
	mesh.rod(x, y, 6.0, 26.0, WOOD_DARK, 0.0, 4.0)
	mesh.ball(x, y, 27.0 * size, LEAF_DARK, 38.0, Vector3(1.0, 0.8, 0.9))
	mesh.ball(x - 11.0, y + 1.0, 17.0 * size, LEAF, 46.0)
	mesh.ball(x + 12.0, y + 1.0, 16.0 * size, LEAF, 44.0)
	mesh.ball(x, y, 19.0 * size, LEAF, 55.0)
	mesh.ball(x - 5.0, y + 1.0, 11.0 * size, LEAF_LIGHT, 63.0)


# A roof over a box: two boards that lean against each other, and the gable below them.
static func _roof(mesh: FieldMesh, space: FieldSpace, x: float, y: float, wide: float, deep: float, up: float, high: float, colour: Color) -> void:
	var half := wide / 2.0 + 5.0
	var slope := atan2(high * space.rise, half)
	var long := half / cos(slope) + 3.0
	for side: int in [-1, 1]:
		var middle := space.at(x + side * half / 2.0, y - deep / 2.0, up + high / 2.0)
		mesh.box_at(middle, Vector3(long, 5.0, (deep + 8.0) * space.ground), colour if side < 0 else colour.darkened(0.15), Vector3(0, 0, -side * slope))
	for step in 5:
		var part := (step + 0.5) / 5.0
		mesh.block(x, y - 0.5, wide * (1.0 - part), deep - 1.0, high / 5.0, WALL.darkened(0.06), up + step * high / 5.0)


static func _window(mesh: FieldMesh, x: float, y: float, up: float) -> void:
	mesh.block(x, y + 0.6, 15.0, 0.8, 15.0, WOOD_DARK, up)
	mesh.block(x, y + 1.0, 12.0, 0.8, 12.0, FieldMesh.glow(WINDOW), up + 1.5)
	mesh.block(x, y + 1.4, 1.4, 0.8, 12.0, WOOD_DARK, up + 1.5)


static func _house(mesh: FieldMesh, space: FieldSpace, x: float, y: float, colour: Color, wide: float, deep: float, high: float) -> void:
	mesh.block(x, y, wide, deep, high, WALL)
	mesh.block(x, y + 0.4, wide + 1.0, deep + 0.4, 5.0, STONE)
	mesh.block(x, y + 0.7, 18.0, 0.8, 29.0, WOOD_DARK)
	mesh.block(x, y + 1.1, 14.0, 0.8, 26.0, WOOD)
	mesh.ball(x + 4.5, y + 2.0, 1.2, Color("ffd23f"), 13.0)
	for side: int in [-1, 1]:
		_window(mesh, x + side * 29.0, y, 16.0)
	mesh.block(x + 26.0, y - 12.0, 11.0, 7.0, 34.0, STONE_DARK, high)
	_roof(mesh, space, x, y, wide, deep, high, 34.0, colour)


static func _shed(mesh: FieldMesh, space: FieldSpace, x: float, y: float) -> void:
	mesh.block(x, y, 74.0, 22.0, 38.0, WOOD)
	for board in 9:
		mesh.block(x - 34.0 + board * 8.5, y + 0.4, 1.0, 0.6, 38.0, WOOD_DARK)
	mesh.block(x, y + 0.8, 26.0, 0.8, 30.0, WOOD_DARK)
	mesh.block(x, y + 1.2, 22.0, 0.8, 27.0, Color("8a5a34"))
	_roof(mesh, space, x, y, 74.0, 22.0, 38.0, 22.0, Color("7a5a8a"))


static func _well(mesh: FieldMesh, space: FieldSpace, x: float, y: float) -> void:
	for i in 14:
		var way := Vector2.from_angle(i * TAU / 14.0)
		mesh.block(x + way.x * 17.0, y - 4.0 + way.y * 9.0, 9.0, 5.0, 15.0, STONE if i % 2 else STONE_DARK)
	mesh.spot(x, y - 7.0, 15.0, 7.0, Color("2f8ac0"), 60)
	for side: int in [-1, 1]:
		mesh.block(x + side * 19.0, y - 5.0, 4.0, 4.0, 46.0, WOOD_DARK)
	_roof(mesh, space, x, y - 1.0, 44.0, 12.0, 44.0, 14.0, Color("a84a4a"))


static func _stall(mesh: FieldMesh, x: float, y: float, colour: Color) -> void:
	mesh.block(x, y, 84.0, 18.0, 24.0, WOOD)
	mesh.block(x, y + 1.0, 88.0, 20.0, 3.0, WOOD_LIGHT, 24.0)
	for i in 8:
		mesh.ball(x - 34.0 + i * 9.6, y - 4.0, 4.0, [Color("ff5a4a"), Color("ffb03a"), LEAF_LIGHT][i % 3], 30.0)
	for side: int in [-1, 1]:
		mesh.block(x + side * 40.0, y - 14.0, 3.6, 3.6, 62.0, WOOD_DARK)
	for stripe in 8:
		var tone := colour if stripe % 2 == 0 else WHITE
		mesh.block(x - 42.0 + stripe * 12.0, y + 2.0, 12.0, 24.0, 5.0, tone, 60.0)
		mesh.ball(x - 42.0 + stripe * 12.0, y + 2.0, 6.0, tone, 59.0, Vector3(1.0, 0.9, 0.4))


static func _tent(mesh: FieldMesh, space: FieldSpace, x: float, y: float) -> void:
	var slope := atan2(46.0 * space.rise, 40.0)
	for side: int in [-1, 1]:
		var middle := space.at(x + side * 20.0, y - 8.0, 23.0)
		mesh.box_at(middle, Vector3(40.0 / cos(slope) + 2.0, 2.4, 18.0 * space.ground), Color("ff7a4a") if side < 0 else Color("e0603a"), Vector3(0, 0, -side * slope))
	for step in 7:
		mesh.block(x, y - 1.0, 74.0 * (1.0 - (step + 0.5) / 7.0), 1.0, 46.0 / 7.0, Color("ffd9a0"), step * 46.0 / 7.0)
	for step in 5:
		mesh.block(x, y - 0.2, 26.0 * (1.0 - (step + 0.5) / 5.0), 1.0, 6.4, INK, step * 6.4)
	mesh.rod(x, y - 1.0, 1.2, 8.0, WOOD_DARK, 44.0)


static func _wheel(mesh: FieldMesh, space: FieldSpace, x: float, y: float) -> void:
	var tones := [Color("ff5a6e"), Color("ffd23f"), Color("3fe0e8"), Color("b77bff")]
	for side: int in [-1, 1]:
		var leg := space.at(x + side * 17.0, y - 2.0, 37.0)
		mesh.box_at(leg, Vector3(5.0, 78.0 * space.rise, 5.0), STONE, Vector3(0, 0, side * 0.29))
	var hub := space.at(x, y - 3.0, 76.0)
	var turn := Basis.from_euler(Vector3(-space.tilt * 0.35, 0, 0))
	for i in 24:
		var angle := i * TAU / 24.0
		mesh.box_at(hub + turn * Vector3(cos(angle) * 60.0, sin(angle) * 60.0, 0), Vector3(17.0, 3.6, 5.0), WHITE, Vector3(-space.tilt * 0.35, 0, angle + PI / 2.0))
	for i in 8:
		var angle := i * TAU / 8.0
		mesh.box_at(hub + turn * Vector3(cos(angle) * 30.0, sin(angle) * 30.0, 0), Vector3(60.0, 2.2, 3.0), STONE, Vector3(-space.tilt * 0.35, 0, angle))
		var at := hub + turn * Vector3(cos(angle) * 60.0, sin(angle) * 60.0 - 8.0, 3.0)
		mesh.plate_at(at, Vector3(17.0, 13.0, 13.0), 4.0, tones[i % 4])
		mesh.ball_at(at + Vector3(0, 10, 0), Vector3.ONE * 2.6, FieldMesh.glow(WINDOW))
	mesh.ball_at(hub + Vector3(0, 0, 4), Vector3(8, 8, 5), Color("ffd23f"))
	mesh.block(x, y, 80.0, 10.0, 6.0, WOOD_DARK)


## The things that somebody may be inside of. They stand on their origin, in plain units; `rise`
## and `ground` are those of the space.
static func thing(kind: String) -> ArrayMesh:
	var mesh := FieldMesh.new()
	match kind:
		"BARREL":
			mesh.rod_at(Vector3(0, 9, 0), 12.0, 18.0, WOOD, Vector3.ZERO, 14.5)
			mesh.rod_at(Vector3(0, 27, 0), 14.5, 18.0, WOOD, Vector3.ZERO, 12.0)
			for up: float in [6.0, 30.0]:
				mesh.rod_at(Vector3(0, up, 0), 14.4, 3.4, STONE_DARK)
			mesh.rod_at(Vector3(0, 36.4, 0), 10.5, 0.8, WOOD_LIGHT)
		"CRATES":
			_crate(mesh, Vector3(-14, 12, 0), 24.0)
			_crate(mesh, Vector3(14, 12, 2), 24.0)
			_crate(mesh, Vector3(-3, 34, 0), 20.0)
		"BUSH":
			mesh.ball_at(Vector3(0, 14, 0), Vector3(24, 18, 16), LEAF_DARK)
			mesh.ball_at(Vector3(-11, 19, 5), Vector3(14, 13, 12), LEAF)
			mesh.ball_at(Vector3(11, 18, 5), Vector3(14, 12, 12), LEAF)
			mesh.ball_at(Vector3(0, 27, 3), Vector3(14, 11, 11), LEAF_LIGHT.lerp(LEAF, 0.4))
			for berry: Array in [[-13, 22, 16], [4, 20, 17], [14, 25, 14], [-3, 33, 12]]:
				mesh.ball_at(Vector3(berry[0], berry[1], berry[2]), Vector3.ONE * 2.2, Color("ff5a7a"))
		_:
			mesh.rod_at(Vector3(0, 17, 0), 17.0, 40.0, STRAW, Vector3(0, 0, PI / 2.0))
			for side: int in [-1, 1]:
				mesh.rod_at(Vector3(side * 20.2, 17, 0), 14.0, 0.8, STRAW_DARK, Vector3(0, 0, PI / 2.0))
				mesh.rod_at(Vector3(side * 20.6, 17, 0), 8.0, 0.8, STRAW, Vector3(0, 0, PI / 2.0))
				mesh.rod_at(Vector3(side * 9.0, 17, 0), 17.4, 2.2, STRAW_DARK, Vector3(0, 0, PI / 2.0))
	return mesh.made()


static func _crate(mesh: FieldMesh, middle: Vector3, size: float) -> void:
	mesh.box_at(middle, Vector3.ONE * (size - 2.0), WOOD_LIGHT)
	for side: int in [-1, 1]:
		mesh.box_at(middle + Vector3(side * (size / 2.0 - 1.6), 0, 0), Vector3(3.2, size, size), WOOD)
		mesh.box_at(middle + Vector3(0, side * (size / 2.0 - 1.6), 0), Vector3(size, 3.2, size), WOOD)
	mesh.box_at(middle + Vector3(0, 0, size / 2.0 - 1.0), Vector3(size * 1.15, 2.6, 1.6), WOOD, Vector3(0, 0, PI / 4.0))
