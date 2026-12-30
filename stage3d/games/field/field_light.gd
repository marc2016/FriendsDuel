class_name FieldLight
extends SubViewport
## The light on a dark field, seen from above: red where a camera looks, green where a torch
## shines. The surfaces of the field take it from here, see field_surface.gdshader.

const POINTS_ACROSS := 720

var _canvas := Node2D.new()
var _field: Vector2


func _init(field: Vector2) -> void:
	_field = field
	disable_3d = true
	size = Vector2i(POINTS_ACROSS, roundi(POINTS_ACROSS * field.y / field.x))
	render_target_update_mode = SubViewport.UPDATE_ALWAYS
	var mixing := CanvasItemMaterial.new()
	mixing.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	_canvas.material = mixing
	_canvas.scale = Vector2(size) / field
	add_child(_canvas)
	var ground := ColorRect.new()
	ground.color = Color.BLACK
	ground.size = size
	ground.z_index = -1
	add_child(ground)


## Day, or a night in which the dark is so bright. The lights have their own colour and, as alpha,
## their brightness.
func shine(space: FieldSpace, night: float, camera_light: Color, camera_tint: float, torch_light: Color) -> void:
	var surface := FieldMesh.surface()
	surface.set_shader_parameter("field_light", get_texture())
	surface.set_shader_parameter("field_size", Vector3(_field.x, _field.y, space.ground))
	surface.set_shader_parameter("field_night", night)
	surface.set_shader_parameter("field_camera_light", camera_light)
	surface.set_shader_parameter("field_camera_tint", camera_tint)
	surface.set_shader_parameter("field_torch_light", torch_light)


static func day() -> void:
	FieldMesh.surface().set_shader_parameter("field_night", 1.0)


## Each light has a `kind`, "camera" or "torch", its place `x`, `y` and `rim`: the places its rays
## reach, one after the other as x, y, x, y. A torch glows around itself, too.
func show_lights(lights: Array) -> void:
	var item := _canvas.get_canvas_item()
	RenderingServer.canvas_item_clear(item)
	var points := PackedVector2Array()
	var colours := PackedColorArray()
	var indices := PackedInt32Array()
	for light: Dictionary in lights:
		var colour := Color.RED if light.kind == "camera" else Color.GREEN
		var first := points.size()
		points.append(Vector2(light.x, light.y))
		colours.append(colour)
		var rim: Array = light.rim
		for i in range(0, rim.size() - 1, 2):
			points.append(Vector2(rim[i], rim[i + 1]))
			colours.append(colour * 0.7)
		for i in range(first + 1, points.size() - 1):
			indices.append_array([first, i, i + 1])
		if light.get("glow", 0.0) > 0.0:
			_add_glow(Vector2(light.x, light.y), light.glow, colour, points, colours, indices)
	if indices:
		RenderingServer.canvas_item_add_triangle_array(item, indices, points, colours)


func _add_glow(middle: Vector2, radius: float, colour: Color, points: PackedVector2Array, colours: PackedColorArray, indices: PackedInt32Array) -> void:
	var first := points.size()
	points.append(middle)
	colours.append(colour)
	for i in 17:
		points.append(middle + Vector2.from_angle(i * TAU / 16.0) * radius)
		colours.append(colour * 0.4)
	for i in range(first + 1, first + 17):
		indices.append_array([first, i, i + 1])
