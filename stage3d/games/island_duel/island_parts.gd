class_name IslandParts
## Everything on the island of Insel-Duell, in the pixels of the drawing on the page, so that both
## have the same places: a field is 48 wide and 56 high.

const HALF_WIDTH := 24.0
const QUARTER := 14.0
const MARGIN := Vector2(14, 16)
const PICTURE := Vector2(8 * HALF_WIDTH + 28, 16 * QUARTER + 32)
const TOP := 9.0
const TONES := {
	"WOOD": [Color("2f7d46"), Color("4fa85f"), Color("1d5532")],
	"CLAY": [Color("b8623a"), Color("d98455"), Color("863f22")],
	"GRAIN": [Color("d9a72c"), Color("f3cf5c"), Color("a87514")],
	"STONE": [Color("717a92"), Color("a3adc4"), Color("4a5168")],
}
const TEAMS := {
	"RED": [Color("ff4b5e"), Color("ff98a2"), Color("a81f35")],
	"BLUE": [Color("3f9bff"), Color("a6d2ff"), Color("1c58ad")],
}
const SAND := Color("ecd08a")
const SHALLOW := Color("3f8fd0")
const WALL := Color("f3e6c8")
const INK := Color("0b0716")
const DIE := Color("fff8e6")
const HOT := Color("ffd23f")
## Where the motifs of a field stand around its number.
const AROUND := [Vector2(0, 17), Vector2(-15, 2), Vector2(15, 2), Vector2(-8, -17), Vector2(8, -17)]
const PIPS := {1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8]}


## The server counts in half widths to the right and quarters of the height downwards.
static func place(x: float, y: float) -> Vector2:
	var at := MARGIN + Vector2(x * HALF_WIDTH, y * QUARTER)
	return Vector2(at.x - PICTURE.x / 2.0, PICTURE.y / 2.0 - at.y)


## A corner is named 10 * y + x.
static func corner(number: int) -> Vector2:
	return place(number % 10, number / 10)


## The corners of a field, by their numbers.
static func corners_of(field: Dictionary) -> Array:
	var x := int(field.x)
	var y := int(field.y)
	return [
		[x, y - 2], [x + 1, y - 1], [x + 1, y + 1], [x, y + 2], [x - 1, y + 1], [x - 1, y - 1]
	].map(func(at): return at[1] * 10 + at[0])


static func hexagon(middle: Vector2, grown: float) -> PackedVector2Array:
	var wide := HALF_WIDTH + grown
	var tall := 2.0 * QUARTER + grown
	var half := QUARTER + grown / 2.0
	var points := PackedVector2Array()
	for point in [[0, tall], [-wide, half], [-wide, -half], [0, -tall], [wide, -half], [wide, half]]:
		points.append(middle + Vector2(point[0], point[1]))
	return points


static func land(fields: Array) -> MeshInstance3D:
	var made := Solid.new()
	for field: Dictionary in fields:
		var at := place(field.x, field.y)
		made.slab(hexagon(at, 11), 0.0, 1.5, SHALLOW, 1.5)
		made.slab(hexagon(at, 6), 0.0, 4.5, SAND, 3.0)
		made.slab(hexagon(at, 0), 0.0, TOP - 1.0, TONES[field.resource][2], 1.0)
		made.slab(hexagon(at, -1.2), 0.0, TOP, TONES[field.resource][0], 1.2)
		for i in AROUND.size():
			var spot: Vector2 = at + AROUND[i]
			var size := 0.92 + 0.16 * fposmod(sin(spot.x * 12.9 + spot.y * 4.1) * 43.7, 1.0)
			motif(made, field.resource, Solid.standing(Vector3(spot.x, spot.y - 4.0, TOP), size))
		die_face(made, Vector3(at.x, at.y, TOP + 2.0), int(field.number), DIE)
	return made.node()


static func motif(made: Solid, resource: String, at: Transform3D) -> void:
	var tones: Array = TONES[resource]
	match resource:
		"WOOD":
			made.add(Shapes.rod(1.2, 1.2, 4), at.translated_local(Vector3(0, 1.5, 0)), Color("5a3a2a"))
			made.add(Shapes.rod(0.6, 5.0, 7), at.translated_local(Vector3(0, 6, 0)), tones[1])
			made.add(Shapes.rod(0.0, 3.8, 6), at.translated_local(Vector3(0, 10, 0)), tones[1])
		"CLAY":
			var brick := Shapes.plate(Vector3(6.2, 3.4, 4.0), 0.7, 0.5)
			for part in [[-3.3, 2, 0], [3.3, 2, 1], [0, 5.8, 0]]:
				made.add(brick, at.translated_local(Vector3(part[0], part[1], 0)), tones[part[2]].lightened(0.12))
		"GRAIN":
			for stalk in [-3.2, 0.0, 3.2]:
				made.add(Shapes.rod(0.5, 0.5, 7), at.translated_local(Vector3(stalk, 3.5, 0)), tones[2])
				made.add(Shapes.ball(1.7), at.translated_local(Vector3(stalk, 8.0, 0)).scaled_local(Vector3(1, 1.7, 1)), tones[1])
		"STONE":
			made.add(Shapes.rod(1.0, 6.0, 8.5), at.translated_local(Vector3(0, 4, 0)), tones[1])
			made.add(Shapes.rod(0.0, 1.1, 1.6), at.translated_local(Vector3(0, 9, 0)), Color.WHITE)
			made.add(Shapes.rod(0.6, 3.4, 4.5), at.translated_local(Vector3(5, 2, 1)), tones[2].lightened(0.25))


## The number of a field as a flat die; `z` is where its back lies.
static func die_face(made: Solid, at: Vector3, number: int, colour: Color) -> void:
	made.put(Shapes.plate(Vector3(16, 16, 5), 3.4, 1.4), at, colour)
	for pip: int in PIPS.get(number, []):
		var spot := Vector3((pip % 3 - 1) * 4.3, (1 - pip / 3) * 4.3, 2.5)
		made.add(Shapes.rod(1.5, 1.5, 0.5), Transform3D(Basis(Vector3.RIGHT, PI / 2.0), at + spot), INK)


## A whole die with the edge 1. Its sides: 1 in front, 2 right, 3 above, 4 below, 5 left, 6 behind.
static func die() -> MeshInstance3D:
	var made := Solid.new()
	made.put(Shapes.plate(Vector3.ONE, 0.16, 0.1), Vector3.ZERO, DIE)
	for number in range(1, 7):
		var side := side_of(number)
		for pip: int in PIPS[number]:
			var spot := Vector3((pip % 3 - 1) * 0.27, (1 - pip / 3) * 0.27, 0.5)
			made.add(Shapes.rod(0.095, 0.095, 0.03), Transform3D(side * Basis(Vector3.RIGHT, PI / 2.0), side * spot), INK)
	return made.node()


## How the front has to turn to become the side with this number.
static func side_of(number: int) -> Basis:
	match number:
		2:
			return Basis(Vector3.UP, PI / 2.0)
		3:
			return Basis(Vector3.RIGHT, -PI / 2.0)
		4:
			return Basis(Vector3.RIGHT, PI / 2.0)
		5:
			return Basis(Vector3.UP, -PI / 2.0)
		6:
			return Basis(Vector3.UP, PI)
	return Basis()


static func road(from: Vector2, to: Vector2, team: String) -> Node3D:
	var made := Solid.new()
	var long := from.distance_to(to) - 9.0
	made.put(Shapes.plate(Vector3(long + 2.6, 8.4, 3), 2.5, 0.8), Vector3.ZERO, INK)
	made.put(Shapes.plate(Vector3(long, 5.8, 5), 2.0, 1.4), Vector3(0, 0, 1), TEAMS[team][0])
	var node := made.node(Vector3((from.x + to.x) / 2.0, (from.y + to.y) / 2.0, TOP + 0.5))
	node.rotation.z = (to - from).angle()
	return node


static func village(team: String) -> Node3D:
	var made := Solid.new()
	made.put(Shapes.plate(Vector3(14, 9, 11), 1.0, 0.5), Vector3(0, 4.5, 0), WALL)
	_roof(made, Vector3(0, 9, 0), 18, 9, 13, TEAMS[team])
	made.put(Shapes.plate(Vector3(4, 6, 0.8), 1.0, 0.2), Vector3(1.5, 3, 5.6), INK)
	made.put(Shapes.plate(Vector3(3, 3, 0.8), 0.6, 0.2), Vector3(-3.8, 4.6, 5.6), Color("ffc94d"))
	return _standing(made)


static func castle(team: String) -> Node3D:
	var tones: Array = TEAMS[team]
	var made := Solid.new()
	made.put(Shapes.plate(Vector3(20, 13, 13), 1.0, 0.5), Vector3(0, 6.5, 0), tones[0])
	for side in [-9.0, 9.0]:
		made.put(Shapes.rod(4.4, 4.8, 18), Vector3(side, 9, 2), tones[0].lightened(0.1))
		made.put(Shapes.rod(5.4, 5.4, 3), Vector3(side, 18, 2), WALL)
		made.put(Shapes.rod(0.0, 5.2, 7), Vector3(side, 23, 2), tones[2])
	for tooth in [-3.6, 0.0, 3.6]:
		made.put(Shapes.box(Vector3(2.4, 3, 12)), Vector3(tooth, 14, 0), WALL)
	made.put(Shapes.plate(Vector3(6, 8, 0.8), 2.4, 0.2), Vector3(0, 4, 6.6), INK)
	made.put(Shapes.rod(0.5, 0.5, 14), Vector3(0, 20, -2), Color.WHITE)
	made.put(Shapes.box(Vector3(8, 5, 0.6)), Vector3(4.2, 24.4, -2), HOT)
	return _standing(made)


# It stands with its middle on the corner, like the drawing of the page.
static func _standing(made: Solid) -> Node3D:
	var house := Node3D.new()
	var body := made.node()
	body.transform = Solid.standing(Vector3(0, -8, 1.5), 1.05)
	house.add_child(body)
	return house


static func _roof(made: Solid, at: Vector3, wide: float, high: float, deep: float, tones: Array) -> void:
	var gable := PackedVector2Array([Vector2(-wide / 2, 0), Vector2(wide / 2, 0), Vector2(0, high)])
	for i in gable.size():
		gable[i] += Vector2(at.x, at.y)
	made.slab(gable, at.z - deep / 2.0, at.z + deep / 2.0, tones[0], 0.8)


## A resource as a round token for stocks and for the harvest, 18 wide.
static func token(resource: String) -> Node3D:
	var made := Solid.new()
	made.put(Shapes.plate(Vector3(19, 19, 3), 6, 1), Vector3(0, 0, -1), INK)
	made.put(Shapes.plate(Vector3(17, 17, 4), 5, 1.2), Vector3.ZERO, TONES[resource][0])
	motif(made, resource, Solid.standing(Vector3(0, -4.5, 2), 1.05))
	return made.node()
