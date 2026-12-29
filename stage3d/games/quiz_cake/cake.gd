class_name QuizCakePlate
extends Node3D
## The cake of a team on its stand: a slice for each topic, those still missing as pale traces.

const PIECE_COLOURS: Array[Color] = [
	Color("ff3b4f"), Color("ffd23f"), Color("3fdc7a"), Color("2fa8ff"), Color("ff9a3f"), Color("c06bff"),
]
const CREAM := Color("f4f0ff")
const EMPTY := Color("4d4585")
const STEPS_IN_FULL := 48

var slices := {}


func build(radius: float, pieces: int, owned: Array, current: int) -> void:
	add_child(Shapes.node(Shapes.rod(radius * 1.12, radius * 1.05, radius * 0.08), Look.matte(CREAM), Vector3(0, -radius * 0.04, 0)))
	add_child(Shapes.node(Shapes.rod(radius * 0.18, radius * 0.4, radius * 0.24), Look.matte(Look.SOFT), Vector3(0, -radius * 0.2, 0)))
	if pieces == 0:
		return
	for piece in pieces:
		var slice := Node3D.new()
		add_child(slice)
		slices[piece] = slice
		var turn := -TAU * piece / pieces
		slice.rotation.y = turn
		var arc := TAU / pieces
		if not owned.has(float(piece)) and not owned.has(piece):
			var trace := PIECE_COLOURS[piece] if piece == current else EMPTY
			slice.add_child(Shapes.node(wedge(radius * 0.96, arc * 0.95, radius * 0.05), Look.matte(trace)))
			continue
		slice.add_child(Shapes.node(wedge(radius, arc * 0.95, radius * 0.38), Look.matte(PIECE_COLOURS[piece])))
		slice.add_child(Shapes.node(wedge(radius * 1.02, arc * 0.95, radius * 0.1), Look.matte(CREAM), Vector3(0, radius * 0.38, 0)))
		var berry := Vector3(sin(arc / 2.0), 0, cos(arc / 2.0)) * radius * 0.72 + Vector3(0, radius * 0.54, 0)
		slice.add_child(Shapes.node(Shapes.ball(radius * 0.1), Look.matte(PIECE_COLOURS[piece]), berry))


## A slice from the middle, its first side towards +Z, standing on y = 0.
static func wedge(radius: float, arc: float, height: float) -> Mesh:
	return Shapes._made("wedge %s %s %s" % [radius, arc, height], func():
		var tool := SurfaceTool.new()
		tool.begin(Mesh.PRIMITIVE_TRIANGLES)
		var steps := maxi(3, ceili(STEPS_IN_FULL * arc / TAU))
		var rim := []
		for i in steps + 1:
			rim.append(Vector3(sin(arc * i / steps), 0, cos(arc * i / steps)))
		var up := Vector3.UP * height
		for i in steps:
			var one: Vector3 = rim[i] * radius
			var next: Vector3 = rim[i + 1] * radius
			_face(tool, [up, next + up, one + up], [Vector3.UP, Vector3.UP, Vector3.UP])
			_face(tool, [one, one + up, next + up], [rim[i], rim[i], rim[i + 1]])
			_face(tool, [one, next + up, next], [rim[i], rim[i + 1], rim[i + 1]])
		for side: Array in [[rim[0], -1.0], [rim[-1], 1.0]]:
			var out: Vector3 = side[0] * radius
			var normal: Vector3 = Vector3.UP.cross(side[0]) * side[1]
			var corners := [Vector3.ZERO, up, out + up, Vector3.ZERO, out + up, out]
			if side[1] > 0:
				corners.reverse()
			_face(tool, corners.slice(0, 3), [normal, normal, normal])
			_face(tool, corners.slice(3), [normal, normal, normal])
		return tool.commit())


static func _face(tool: SurfaceTool, corners: Array, normals: Array) -> void:
	for i in 3:
		tool.set_normal(normals[i])
		tool.add_vertex(corners[i])
