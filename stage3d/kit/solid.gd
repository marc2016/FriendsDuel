class_name Solid
## Collects many simple solids of any colour in one mesh, so that they cost one draw call.

## Things that stand on a board seen from above lean like this, so that their front is seen too.
const STANDING := 0.62

static var _material: StandardMaterial3D

var _points := PackedVector3Array()
var _normals := PackedVector3Array()
var _colours := PackedColorArray()


## `mesh` is one of Shapes. Transforms may scale.
func add(mesh: Mesh, at: Transform3D, colour: Color) -> Solid:
	var parts := mesh.surface_get_arrays(0)
	var points: PackedVector3Array = parts[Mesh.ARRAY_VERTEX]
	var normals: PackedVector3Array = parts[Mesh.ARRAY_NORMAL]
	var order: PackedInt32Array = parts[Mesh.ARRAY_INDEX] if parts[Mesh.ARRAY_INDEX] else PackedInt32Array(range(points.size()))
	var turned := at.basis.inverse().transposed()
	for i in order:
		_points.append(at * points[i])
		_normals.append((turned * normals[i]).normalized())
		_colours.append(colour)
	return self


func put(mesh: Mesh, at: Vector3, colour: Color) -> Solid:
	return add(mesh, Transform3D(Basis(), at), colour)


## A flat solid with the outline `corners` (against the clock), from the depth `back` to `front`.
func slab(corners: PackedVector2Array, back: float, front: float, colour: Color, edge := 0.0) -> Solid:
	var middle := Vector2.ZERO
	for corner in corners:
		middle += corner / corners.size()
	for i in corners.size():
		var a := corners[i]
		var b := corners[(i + 1) % corners.size()]
		var inner_a := a - (a - middle).normalized() * edge
		var inner_b := b - (b - middle).normalized() * edge
		var out := Vector3(b.y - a.y, a.x - b.x, 0).normalized()
		_face([_at(middle, front), _at(inner_a, front), _at(inner_b, front)], Vector3.BACK, colour)
		_side(inner_a, inner_b, front, a, b, front - edge, (out + Vector3.BACK).normalized(), colour)
		_side(a, b, front - edge, a, b, back, out, colour)
	return self


func _side(a: Vector2, b: Vector2, front: float, c: Vector2, d: Vector2, back: float, normal: Vector3, colour: Color) -> void:
	_face([_at(a, front), _at(c, back), _at(b, front)], normal, colour)
	_face([_at(b, front), _at(c, back), _at(d, back)], normal, colour)


# Godot takes the side as the front on which the corners go with the clock.
func _face(corners: Array, normal: Vector3, colour: Color) -> void:
	var with_the_clock: bool = (corners[1] - corners[0]).cross(corners[2] - corners[0]).dot(normal) < 0.0
	for i in ([0, 1, 2] if with_the_clock else [0, 2, 1]):
		_points.append(corners[i])
		_normals.append(normal)
		_colours.append(colour)


func node(at := Vector3.ZERO) -> MeshInstance3D:
	var parts := []
	parts.resize(Mesh.ARRAY_MAX)
	parts[Mesh.ARRAY_VERTEX] = _points
	parts[Mesh.ARRAY_NORMAL] = _normals
	parts[Mesh.ARRAY_COLOR] = _colours
	var mesh := ArrayMesh.new()
	if _points:
		mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, parts)
	return Shapes.node(mesh, coloured(), at)


## A place on the board for something whose top is +Y and whose front is +Z.
static func standing(at: Vector3, size := 1.0) -> Transform3D:
	return Transform3D(Basis(Vector3.RIGHT, STANDING).scaled(Vector3.ONE * size), at)


static func coloured() -> StandardMaterial3D:
	if not _material:
		_material = StandardMaterial3D.new()
		_material.vertex_color_use_as_albedo = true
		_material.vertex_color_is_srgb = true
		_material.roughness = 0.75
	return _material


static func _at(point: Vector2, z: float) -> Vector3:
	return Vector3(point.x, point.y, z)
