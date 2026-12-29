## Collects many simple shapes into one mesh with vertex colours, so that a whole piece of the set
## costs one draw call.
class_name CornerMesh
extends RefCounted

const ROUND_STEPS := 2

var _vertices := PackedVector3Array()
var _normals := PackedVector3Array()
var _colours := PackedColorArray()
var _indices := PackedInt32Array()


## A box with soft edges around `middle`; `turned` is applied before the box is put there.
func box(middle: Vector3, size: Vector3, colour: Color, radius := 0.05, turned := Basis.IDENTITY) -> void:
	var half := size / 2.0
	var r := minf(radius, minf(half.x, minf(half.y, half.z)))
	for axis in 3:
		for side: float in [-1.0, 1.0]:
			_box_side(middle, half, r, axis, side, colour, turned)


func _box_side(
	middle: Vector3, half: Vector3, r: float, axis: int, side: float, colour: Color, turned: Basis
) -> void:
	var u := (axis + 1) % 3
	var v := (axis + 2) % 3
	var us := _lines(half[u], r)
	var vs := _lines(half[v], r)
	var first := _vertices.size()
	var inner := half - Vector3.ONE * r
	for a in us:
		for b in vs:
			var point := Vector3.ZERO
			point[axis] = side * half[axis]
			point[u] = a
			point[v] = b
			var core := point.clamp(-inner, inner)
			var normal := (point - core).normalized() if r > 0.0 else Vector3.ZERO
			if r <= 0.0:
				normal[axis] = side
			_add(middle + turned * (core + normal * r), turned * normal, colour)
	_grid(first, us.size(), vs.size(), side > 0.0)


# Where the grid lines of a side run: close together in the soft edges, none in between.
func _lines(half: float, r: float) -> PackedFloat32Array:
	if r <= 0.0:
		return PackedFloat32Array([-half, half])
	var lines := PackedFloat32Array()
	for step in ROUND_STEPS + 1:
		lines.append(-half + r - r * tan((1.0 - float(step) / ROUND_STEPS) * PI / 4.0))
	for step in ROUND_STEPS + 1:
		lines.append(half - r + r * tan(float(step) / ROUND_STEPS * PI / 4.0))
	return lines


## A shape turned around the upright axis; `profile` holds radius and height from bottom to top.
func lathe(foot: Vector3, profile: PackedVector2Array, colour: Color, sides := 20) -> void:
	for part in profile.size() - 1:
		var low := profile[part]
		var high := profile[part + 1]
		var along := high - low
		var first := _vertices.size()
		for side in sides + 1:
			var angle := TAU * side / sides
			var out := Vector3(sin(angle), 0.0, cos(angle))
			var normal := (out * along.y - Vector3.UP * along.x).normalized()
			_add(foot + out * low.x + Vector3.UP * low.y, normal, colour)
			_add(foot + out * high.x + Vector3.UP * high.y, normal, colour)
		_grid(first, sides + 1, 2, true)


## A flat rectangle that looks towards +z.
func pane(middle: Vector3, size: Vector2, colour: Color) -> void:
	shaded_pane(middle, size, colour, colour)


## A flat rectangle that looks towards +z and fades from `top` to `bottom`.
func shaded_pane(middle: Vector3, size: Vector2, top: Color, bottom: Color) -> void:
	var first := _vertices.size()
	for x: float in [-0.5, 0.5]:
		for y: float in [-0.5, 0.5]:
			_add(
				middle + Vector3(x * size.x, y * size.y, 0.0), Vector3.BACK, top if y > 0.0 else bottom
			)
	_grid(first, 2, 2, true)


func build(material: Material) -> ArrayMesh:
	var arrays := []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = _vertices
	arrays[Mesh.ARRAY_NORMAL] = _normals
	arrays[Mesh.ARRAY_COLOR] = _colours
	arrays[Mesh.ARRAY_INDEX] = _indices
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	mesh.surface_set_material(0, material)
	return mesh


func _add(at: Vector3, normal: Vector3, colour: Color) -> void:
	_vertices.append(at)
	_normals.append(normal)
	_colours.append(colour)


# Joins `columns` × `rows` points, added column by column, to triangles. Godot shows the side from
# which the corners of a triangle run clockwise.
func _grid(first: int, columns: int, rows: int, flipped: bool) -> void:
	for column in columns - 1:
		for row in rows - 1:
			var a := first + column * rows + row
			var b := a + rows
			if flipped:
				_indices.append_array([a, a + 1, b, b, a + 1, b + 1])
			else:
				_indices.append_array([a, b, a + 1, b, b + 1, a + 1])


## The material for everything that the lights of the studio reach.
static func lit(roughness := 0.8) -> StandardMaterial3D:
	var material := StandardMaterial3D.new()
	material.vertex_color_use_as_albedo = true
	material.vertex_color_is_srgb = true
	material.roughness = roughness
	return material


## The material for what glows by itself, such as the city at night.
static func glowing() -> StandardMaterial3D:
	var material := lit()
	material.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	return material
