class_name FieldSwarm
extends MultiMeshInstance3D
## Many equal solids that are placed anew for every picture, such as the links of the snakes or
## sparks: one draw call for all of them. `begin`, then `put` for each one, then `done`.

const FIRST_ROOM := 64

var _used := 0


## `see_through` for shadows and light, whose colour has an alpha.
static func of(shape: Mesh, see_through := false) -> FieldSwarm:
	var swarm := FieldSwarm.new()
	var many := MultiMesh.new()
	many.transform_format = MultiMesh.TRANSFORM_3D
	many.use_colors = true
	many.mesh = shape
	many.instance_count = FIRST_ROOM
	many.visible_instance_count = 0
	swarm.multimesh = many
	swarm.material_override = haze() if see_through else FieldMesh.surface()
	# The places change all the time and are always in the picture.
	swarm.custom_aabb = AABB(Vector3.ONE * -4000.0, Vector3.ONE * 8000.0)
	return swarm


static var _haze: ShaderMaterial


static func haze() -> ShaderMaterial:
	if not _haze:
		_haze = ShaderMaterial.new()
		_haze.shader = preload("res://games/field/field_haze.gdshader")
	return _haze


func begin() -> void:
	_used = 0


func put(place: Transform3D, colour: Color) -> void:
	if _used == multimesh.instance_count:
		_grow()
	var paint := colour
	paint.a = colour.a
	multimesh.set_instance_transform(_used, place)
	multimesh.set_instance_color(_used, paint)
	_used += 1


func ball(at: Vector3, radius: float, colour: Color) -> void:
	put(Transform3D(Basis.from_scale(Vector3.ONE * radius), at), colour)


func done() -> void:
	multimesh.visible_instance_count = _used


func count() -> int:
	return _used


# A larger room is empty, so what stands in it already moves over.
func _grow() -> void:
	var places: Array[Transform3D] = []
	var colours: Array[Color] = []
	for i in _used:
		places.append(multimesh.get_instance_transform(i))
		colours.append(multimesh.get_instance_color(i))
	multimesh.instance_count = _used * 2
	for i in _used:
		multimesh.set_instance_transform(i, places[i])
		multimesh.set_instance_color(i, colours[i])
