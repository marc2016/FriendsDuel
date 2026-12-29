class_name FieldMesh
## Collects solids of many colours in one mesh, so that a whole field is one draw call.

## White solids for instances that bring their own colour.
static var _round: Mesh
static var _surface: ShaderMaterial
static var _by_day: ShaderMaterial

var _points := PackedVector3Array()
var _normals := PackedVector3Array()
var _colours := PackedColorArray()
var _indices := PackedInt32Array()
var _space: FieldSpace


## With a space, places and sizes are those of the field; without one they are plain units.
func _init(space: FieldSpace = null) -> void:
	_space = space


## A colour that shines by itself, whatever the light is.
static func glow(colour: Color) -> Color:
	return Color(colour, 0.0)


static func surface() -> ShaderMaterial:
	if not _surface:
		_surface = ShaderMaterial.new()
		_surface.shader = preload("res://games/field/field_surface.gdshader")
	return _surface


## The same without any night, for maps.
static func surface_by_day() -> ShaderMaterial:
	if not _by_day:
		_by_day = ShaderMaterial.new()
		_by_day.shader = surface().shader
	return _by_day


func add(mesh: Mesh, place: Transform3D, colour: Color) -> FieldMesh:
	var arrays := mesh.surface_get_arrays(0)
	var points: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX]
	var normals: PackedVector3Array = arrays[Mesh.ARRAY_NORMAL]
	var turned := place.basis.inverse().transposed()
	var first := _points.size()
	var paint := colour
	paint.a = colour.a
	for i in points.size():
		_points.append(place * points[i])
		_normals.append((turned * normals[i]).normalized())
		_colours.append(paint)
	for index: int in arrays[Mesh.ARRAY_INDEX]:
		_indices.append(first + index)
	return self


## A block on the ground: `y` is its front edge, `deep` how far it reaches back, `up` where it
## begins above the ground.
func block(x: float, y: float, wide: float, deep: float, high: float, colour: Color, up := 0.0) -> FieldMesh:
	var middle := _space.at(x, y - deep / 2.0, up + high / 2.0)
	var size := Vector3(wide, high * _space.rise, deep * _space.ground)
	return add(Shapes.box(Vector3.ONE), Transform3D(Basis.from_scale(size), middle), colour)


## A flat patch on the ground, with its middle at the place.
func patch(x: float, y: float, wide: float, deep: float, colour: Color, layer := 1) -> FieldMesh:
	return block(x, y + deep / 2.0, wide, deep, 0.1, colour, layer * 0.12)


## A round patch on the ground.
func spot(x: float, y: float, radius_x: float, radius_y: float, colour: Color, layer := 1) -> FieldMesh:
	var size := Vector3(radius_x, 0.2, radius_y * _space.ground)
	return add(Shapes.rod(1.0, 1.0, 1.0), Transform3D(Basis.from_scale(size), _space.at(x, y, layer * 0.12)), colour)


func ball(x: float, y: float, radius: float, colour: Color, up: float, stretch := Vector3.ONE) -> FieldMesh:
	return add(round_mesh(), Transform3D(Basis.from_scale(stretch * radius), _space.at(x, y, up)), colour)


func rod(x: float, y: float, radius: float, high: float, colour: Color, up := 0.0, top := -1.0) -> FieldMesh:
	var upper := radius if top < 0.0 else top
	var mesh := Shapes.rod(upper / maxf(radius, upper), radius / maxf(radius, upper), 1.0)
	var size := Vector3(maxf(radius, upper), high * _space.rise, maxf(radius, upper))
	return add(mesh, Transform3D(Basis.from_scale(size), _space.at(x, y, up + high / 2.0)), colour)


## A flat piece of ground between any corners, `up` pixels above it.
func ground(corners: PackedVector2Array, colour: Color, up := 0.1) -> FieldMesh:
	var first := _points.size()
	for corner in corners:
		_points.append(_space.at(corner.x, corner.y, up))
		_normals.append(Vector3.UP)
		_colours.append(colour)
	# A narrow bend turns a piece of road inside out, which only the short way copes with.
	var parts := PackedInt32Array([0, 1, 2, 0, 2, 3]) if corners.size() == 4 else Geometry2D.triangulate_polygon(corners)
	for i in range(0, parts.size(), 3):
		var a := corners[parts[i]]
		var b := corners[parts[i + 1]]
		var c := corners[parts[i + 2]]
		var clockwise := (b - a).cross(c - a) > 0.0
		_indices.append_array([first + parts[i], first + parts[i + 1 if clockwise else i + 2], first + parts[i + 2 if clockwise else i + 1]])
	return self


## Plain solids for models that move and turn, around their own origin.
func box_at(at: Vector3, size: Vector3, colour: Color, turn := Vector3.ZERO) -> FieldMesh:
	return add(Shapes.box(Vector3.ONE), Transform3D(Basis.from_euler(turn) * Basis.from_scale(size), at), colour)


func ball_at(at: Vector3, size: Vector3, colour: Color, turn := Vector3.ZERO) -> FieldMesh:
	return add(round_mesh(), Transform3D(Basis.from_euler(turn) * Basis.from_scale(size), at), colour)


func plate_at(at: Vector3, size: Vector3, corner: float, colour: Color, turn := Vector3.ZERO) -> FieldMesh:
	return add(Shapes.plate(size, corner, corner * 0.4), Transform3D(Basis.from_euler(turn), at), colour)


func rod_at(at: Vector3, radius: float, high: float, colour: Color, turn := Vector3.ZERO, top := -1.0) -> FieldMesh:
	var upper := radius if top < 0.0 else top
	var size := maxf(radius, upper)
	var mesh := Shapes.rod(upper / size, radius / size, 1.0)
	return add(mesh, Transform3D(Basis.from_euler(turn) * Basis.from_scale(Vector3(size, high, size)), at), colour)


func made() -> ArrayMesh:
	var mesh := ArrayMesh.new()
	if _points.is_empty():
		return mesh
	var arrays := []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = _points
	arrays[Mesh.ARRAY_NORMAL] = _normals
	arrays[Mesh.ARRAY_COLOR] = _colours
	arrays[Mesh.ARRAY_INDEX] = _indices
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	mesh.surface_set_material(0, surface())
	return mesh


func node() -> MeshInstance3D:
	var instance := MeshInstance3D.new()
	instance.mesh = made()
	return instance


## A ball of radius 1 with few corners: there are often hundreds of them.
static func round_mesh() -> Mesh:
	if not _round:
		var ball := SphereMesh.new()
		ball.radius = 1.0
		ball.height = 2.0
		ball.radial_segments = 14
		ball.rings = 7
		_round = ball
	return _round
