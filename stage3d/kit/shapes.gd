class_name Shapes
## Simple solids, made in code. Equal ones share one mesh.

const CORNER_STEPS := 5

static var _meshes := {}


static func node(mesh: Mesh, material: Material, at := Vector3.ZERO) -> MeshInstance3D:
	var instance := MeshInstance3D.new()
	instance.mesh = mesh
	instance.material_override = material
	instance.position = at
	return instance


static func box(size: Vector3) -> Mesh:
	return _made("box %s" % size, func():
		var mesh := BoxMesh.new()
		mesh.size = size
		return mesh)


static func ball(radius: float) -> Mesh:
	return _made("ball %s" % radius, func():
		var mesh := SphereMesh.new()
		mesh.radius = radius
		mesh.height = radius * 2.0
		mesh.radial_segments = 20
		mesh.rings = 10
		return mesh)


static func rod(top: float, bottom: float, height: float) -> Mesh:
	return _made("rod %s %s %s" % [top, bottom, height], func():
		var mesh := CylinderMesh.new()
		mesh.top_radius = top
		mesh.bottom_radius = bottom
		mesh.height = height
		mesh.radial_segments = 20
		mesh.rings = 1
		return mesh)


## A plate with round corners and a soft edge at the front and the back, centred on its origin.
static func plate(size: Vector3, radius: float, edge := 0.03) -> Mesh:
	var corner := minf(radius, minf(size.x, size.y) / 2.0)
	var bevel := minf(edge, minf(corner, size.z / 2.0))
	return _made("plate %s %s %s" % [size, corner, bevel], func():
		return _plate(size, corner, bevel))


static func _plate(size: Vector3, corner: float, bevel: float) -> Mesh:
	var outer := _outline(Vector2(size.x, size.y), corner)
	var inner := _outline(Vector2(size.x, size.y) - Vector2.ONE * bevel * 2.0, corner - bevel)
	var z := size.z / 2.0
	var tool := SurfaceTool.new()
	tool.begin(Mesh.PRIMITIVE_TRIANGLES)
	for i in outer.size():
		var j := (i + 1) % outer.size()
		var out_i: Vector3 = outer[i][1]
		var out_j: Vector3 = outer[j][1]
		var side := [
			[_at(inner[i][0], z), out_i + Vector3.BACK], [_at(inner[j][0], z), out_j + Vector3.BACK],
			[_at(outer[i][0], z - bevel), out_i], [_at(outer[j][0], z - bevel), out_j],
			[_at(outer[i][0], bevel - z), out_i], [_at(outer[j][0], bevel - z), out_j],
			[_at(inner[i][0], -z), out_i + Vector3.FORWARD],
			[_at(inner[j][0], -z), out_j + Vector3.FORWARD],
		]
		for ring in 3:
			var k := ring * 2
			for corner_of in [k, k + 1, k + 2, k + 1, k + 3, k + 2]:
				_vertex(tool, side[corner_of][0], side[corner_of][1])
		for point in [Vector3(0, 0, z), _at(inner[j][0], z), _at(inner[i][0], z)]:
			_vertex(tool, point, Vector3.BACK)
		for point in [Vector3(0, 0, -z), _at(inner[i][0], -z), _at(inner[j][0], -z)]:
			_vertex(tool, point, Vector3.FORWARD)
	tool.index()
	return tool.commit()


static func _vertex(tool: SurfaceTool, point: Vector3, normal: Vector3) -> void:
	tool.set_normal(normal.normalized())
	tool.add_vertex(point)


static func _at(point: Vector2, z: float) -> Vector3:
	return Vector3(point.x, point.y, z)


# The points of a rectangle with round corners, against the clock, each with its direction outwards.
static func _outline(size: Vector2, corner: float) -> Array:
	var points := []
	var reach := size / 2.0 - Vector2.ONE * corner
	for quarter in 4:
		var middle := Vector2(
			reach.x * (1 if quarter in [0, 3] else -1), reach.y * (1 if quarter < 2 else -1)
		)
		for step in CORNER_STEPS + 1:
			var direction := Vector2.from_angle((quarter + float(step) / CORNER_STEPS) * PI / 2.0)
			points.append([middle + direction * corner, _at(direction, 0.0)])
	return points


static func _made(key: String, build: Callable) -> Mesh:
	if not _meshes.has(key):
		_meshes[key] = build.call()
	return _meshes[key]
