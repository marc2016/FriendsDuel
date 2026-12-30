class_name Swarm
extends MultiMeshInstance3D
## Many equal solids in different colours that cost a single draw call.

static var _coloured: StandardMaterial3D
static var _shining: StandardMaterial3D

var _transforms: Array[Transform3D] = []
var _colours: Array[Color] = []


static func of(solid: Mesh, shines := false) -> Swarm:
	var swarm := Swarm.new()
	swarm.multimesh = MultiMesh.new()
	swarm.multimesh.transform_format = MultiMesh.TRANSFORM_3D
	swarm.multimesh.use_colors = true
	swarm.multimesh.mesh = solid
	swarm.material_override = _material(shines)
	return swarm


## Begins a new picture; `add` everything again and end with `done`.
func clear() -> void:
	_transforms.clear()
	_colours.clear()


func add(at: Vector3, size: Vector3, colour: Color, turn := Basis.IDENTITY) -> void:
	_transforms.append(Transform3D(turn * Basis.from_scale(size), at))
	_colours.append(colour)


func done() -> void:
	# Makes room for more in steps, because each change of the count allots everything anew.
	if multimesh.instance_count < _transforms.size():
		multimesh.instance_count = ceili(_transforms.size() / 32.0) * 32
	multimesh.visible_instance_count = _transforms.size()
	for index in _transforms.size():
		multimesh.set_instance_transform(index, _transforms[index])
		multimesh.set_instance_color(index, _colours[index])


static func _material(shines: bool) -> StandardMaterial3D:
	if not _coloured:
		_coloured = StandardMaterial3D.new()
		_coloured.vertex_color_use_as_albedo = true
		_coloured.vertex_color_is_srgb = true
		_coloured.roughness = 0.6
		_shining = _coloured.duplicate()
		_shining.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	return _shining if shines else _coloured
