class_name GolfCourse
## The hole of Kartengolf from above, in fields of the size 1: ground, bushes, tee and cup.

const COLUMNS := 9
const ROWS := 11
const GROUND := {
	"F": [Color("46b04f"), Color("3fa348"), 0.14],
	"R": [Color("1f6b3a"), Color("1b6035"), 0.24],
	"B": [Color("f0d58a"), Color("e6c878"), 0.03],
	"G": [Color("8fe36a"), Color("84d960"), 0.18],
}
const GRASS := Color("2c8a4b")
const LEAVES := [Color("2f8f4c"), Color("277a40"), Color("3aa35a")]


## The middle of a field on the ground, with (0, 0) in the middle of the course.
static func place(column: float, row: float) -> Vector3:
	return Vector3(column + 0.5 - COLUMNS / 2.0, ROWS / 2.0 - row - 0.5, 0)


static func height(rows: Array, column: int, row: int) -> float:
	return GROUND[rows[row][column]][2]


static func build(rows: Array, cup: Dictionary, tee: Dictionary) -> Node3D:
	var course := Solid.new()
	course.put(Shapes.plate(Vector3(COLUMNS + 0.5, ROWS + 0.5, 0.3), 0.4, 0.1), Vector3(0, 0, -0.18), Color("6b4423"))
	for row in ROWS:
		for column in COLUMNS:
			_field(course, rows, column, row)
	for side in [-0.38, 0.38]:
		var at := place(tee.column + side, tee.row) + Vector3(0, 0, height(rows, tee.column, tee.row) + 0.1)
		course.put(Shapes.ball(0.1), at, Look.RED)
	var hole := place(cup.column, cup.row) + Vector3(0, 0, height(rows, cup.column, cup.row))
	var lying := Basis(Vector3.RIGHT, PI / 2.0)
	course.add(Shapes.rod(0.34, 0.34, 0.02), Transform3D(lying, hole), Look.WHITE)
	course.add(Shapes.rod(0.28, 0.28, 0.03), Transform3D(lying, hole), Color("0b0716"))
	return course.node()


static func _field(course: Solid, rows: Array, column: int, row: int) -> void:
	var letter: String = rows[row][column]
	var kind: Array = GROUND[letter]
	var at := place(column, row)
	var top: float = kind[2]
	course.put(Shapes.box(Vector3(1, 1, 0.3)), at + Vector3(0, 0, top - 0.15), kind[0 if (column + row) % 2 == 0 else 1])
	match letter:
		"R":
			for blade in [[-0.28, 0.2], [0.26, -0.24], [0.1, 0.3]]:
				var foot := at + Vector3(blade[0], blade[1], top)
				course.add(Shapes.rod(0.0, 0.05, 0.22), Solid.standing(foot + Vector3(0, 0.05, 0.04)), GRASS)
			# Bushes stand where four fields of rough meet, out of the way of the balls.
			if row > 0 and column > 0 and (column * 7 + row * 5) % 3 != 0:
				if [rows[row - 1][column], rows[row][column - 1], rows[row - 1][column - 1]] == ["R", "R", "R"]:
					_bush(course, at + Vector3(-0.5, 0.5, top), column + row)
		"B":
			for line in [-0.25, 0.0, 0.25]:
				course.put(Shapes.box(Vector3(0.7, 0.04, 0.02)), at + Vector3(0, line, top), Color("cfae5c"))


static func _bush(course: Solid, at: Vector3, kind: int) -> void:
	course.put(Shapes.ball(0.26), at + Vector3(0, 0, 0.1), LEAVES[kind % 3])
	course.put(Shapes.ball(0.18), at + Vector3(0.17, -0.1, 0.12), LEAVES[(kind + 1) % 3])
	course.put(Shapes.ball(0.16), at + Vector3(-0.16, -0.08, 0.14), LEAVES[(kind + 2) % 3])


## The flag leans out of the cup; it stands on its own, because it waves.
static func flag(short: bool) -> Node3D:
	var stand := Node3D.new()
	stand.transform = Solid.standing(Vector3.ZERO)
	var tall := 0.75 if short else 1.35
	stand.add_child(Shapes.node(Shapes.rod(0.035, 0.035, tall), Look.matte(Look.WHITE), Vector3(0, tall / 2.0, 0)))
	var cloth := Node3D.new()
	cloth.name = "Cloth"
	cloth.position.y = tall - 0.24
	var shape := PackedVector2Array([Vector2(0, -0.22), Vector2(0.72, 0), Vector2(0, 0.22)])
	cloth.add_child(Solid.new().slab(shape, -0.025, 0.025, Look.RED).node())
	stand.add_child(cloth)
	return stand
