class_name Audience
extends MultiMeshInstance3D
## The guests in front, seen from behind. All of them are one draw call; the shader moves them.

const ROWS := 2
const IN_A_ROW := 26
## How much of the height of the picture the heads take.
const SHOWN := 0.075
const HAIR: Array[Color] = [Color("2a1a1a"), Color("5a3a1a"), Color("c8a050"), Color("3a2a3a"), Color("888090"), Color("8a3a1a")]
const SHIRTS: Array[Color] = [Color("4a3a8a"), Color("2a5a8a"), Color("7a3a6a"), Color("2a6a6a"), Color("8a5a3a")]

var _guests := ShaderMaterial.new()
var _settling: Tween


func _init() -> void:
	name = "Audience"
	_guests.shader = preload("audience.gdshader")
	_guests.set_shader_parameter("hair", PackedColorArray(HAIR))
	_guests.set_shader_parameter("shirts", PackedColorArray(SHIRTS))
	material_override = _guests
	cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	multimesh = MultiMesh.new()
	multimesh.transform_format = MultiMesh.TRANSFORM_3D
	# Without colours of its own an instance hides those of the mesh, which tell the parts apart.
	multimesh.use_colors = true
	multimesh.use_custom_data = true
	multimesh.mesh = _guest()
	multimesh.instance_count = ROWS * IN_A_ROW
	var dice := RandomNumberGenerator.new()
	dice.seed = 425
	for i in multimesh.instance_count:
		var row := i / IN_A_ROW
		var x := (i % IN_A_ROW - IN_A_ROW / 2.0 + 0.5 * (row % 2)) * 0.62 + dice.randf_range(-0.06, 0.06)
		var place := Vector3(x, -0.12 * row + dice.randf_range(-0.05, 0.05), 9.4 + row * 0.85)
		multimesh.set_instance_transform(i, Transform3D(Basis.IDENTITY.scaled(Vector3.ONE * dice.randf_range(0.92, 1.06)), place))
		multimesh.set_instance_color(i, Color.WHITE)
		multimesh.set_instance_custom_data(
			i, Color(dice.randi() % HAIR.size(), dice.randi() % SHIRTS.size(), 0, dice.randf()))


## Lifts the first row until the heads reach a little into the picture, whatever the camera shows.
func follow(layout: StudioLayout) -> void:
	visible = layout.eye.z > 13.0
	var heads := layout.eye.z - 9.4
	var wanted := layout.frame.position.y + layout.frame.size.y * SHOWN
	position.y = layout.eye.y + (wanted - layout.eye.y) * heads / layout.eye.z - 1.42


## "clap" for points, "ooh" for a mistake; both end by themselves.
func react(how: String, seconds := 2.5, still := false) -> void:
	if _settling:
		_settling.kill()
	_guests.set_shader_parameter("clapping", 1.0 if how == "clap" and not still else 0.0)
	_guests.set_shader_parameter("shocked", 1.0 if how == "ooh" else 0.0)
	_settling = create_tween()
	_settling.tween_interval(seconds)
	_settling.tween_method(_calm, 1.0, 0.0, 0.5)


func set_still(still: bool) -> void:
	_guests.set_shader_parameter("still", still)


func _calm(left: float) -> void:
	for state: String in ["clapping", "shocked"]:
		var now: float = _guests.get_shader_parameter(state)
		_guests.set_shader_parameter(state, minf(now, left))


# Red marks the hair, green the arms, both together the hands and blue the shirt; the shader turns them into colours.
func _guest() -> ArrayMesh:
	var kit := StudioMesh.new()
	kit.ball(Vector3(0, 1.22, 0), Vector3(0.36, 0.4, 0.36), Color(1, 0, 0), 8, 14)
	kit.ball(Vector3(0, 0.72, 0), Vector3(0.54, 0.8, 0.34), Color(0, 0, 1), 6, 10)
	for side: float in [-1.0, 1.0]:
		kit.ball(Vector3(side * 0.24, 1.1, -0.22), Vector3(0.13, 0.4, 0.13), Color(0, 1, 0), 6, 8)
		kit.ball(Vector3(side * 0.24, 1.3, -0.22), Vector3(0.14, 0.17, 0.12), Color(1, 1, 0), 5, 8)
	return kit.mesh()
