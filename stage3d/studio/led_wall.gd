class_name LedWall
extends Node3D
## The LED wall. Its surface shows either the picture of a flat game (`viewport`) or a quiet dark
## picture, on which the page lays the present drawing of a game that is not made in Godot yet.

const FRAME := 0.22

## A flat game adds its Control here. One unit is one pixel of the page, so letters stay sharp.
var viewport := SubViewport.new()
## A game with real parts adds them here: middle of the wall, z pointing to the camera.
var front := Node3D.new()

var _screen := MeshInstance3D.new()
var _frame := MeshInstance3D.new()
var _bulbs := MultiMeshInstance3D.new()
var _material := ShaderMaterial.new()
var _size := Vector2.ZERO
var _built := Vector2.ZERO


func _init() -> void:
	viewport.disable_3d = true
	viewport.transparent_bg = true
	viewport.render_target_update_mode = SubViewport.UPDATE_DISABLED
	viewport.size_2d_override_stretch = true
	add_child(viewport)
	_material.shader = preload("led_wall.gdshader")
	_material.set_shader_parameter("picture", viewport.get_texture())
	_screen.mesh = QuadMesh.new()
	_screen.material_override = _material
	_frame.material_override = StudioMesh.matte()
	_bulbs.multimesh = _bulb_mesh()
	_bulbs.material_override = _bulb_material()
	front.position.z = 0.02
	for part: Node3D in [_screen, _frame, _bulbs, front]:
		add_child(part)


## `pixels` is the size of the wall on the page, `sharpness` how many real pixels one of them takes.
func fit(size: Vector2, pixels: Vector2, sharpness: float) -> void:
	_size = size
	(_screen.mesh as QuadMesh).size = size
	_material.set_shader_parameter("size", size)
	# While the wall changes its size the old frame is stretched; it is built anew at the end.
	if _built != Vector2.ZERO:
		_frame.scale = Vector3(size.x / _built.x, size.y / _built.y, 1)
		_bulbs.scale = _frame.scale
	var logical := Vector2i(pixels.round())
	if logical.x > 0 and logical.y > 0 and viewport.size_2d_override != logical:
		viewport.size_2d_override = logical
		viewport.size = Vector2i((pixels * sharpness).round()).clampi(16, 2048)


## Builds the frame for the size the wall has now.
func settle() -> void:
	if _built.is_equal_approx(_size) or _size == Vector2.ZERO:
		return
	_built = _size
	var kit := StudioMesh.new()
	var across := Vector3(_size.x + FRAME * 2, FRAME, 0.5)
	var up := Vector3(FRAME, _size.y, 0.5)
	for side: float in [-1.0, 1.0]:
		kit.box(Vector3(0, side * (_size.y + FRAME) / 2, 0), across, StudioLook.PURPLE.darkened(0.15), 0.08)
		kit.box(Vector3(side * (_size.x + FRAME) / 2, 0, 0), up, StudioLook.PURPLE.darkened(0.15), 0.08)
	kit.box(Vector3(0, 0, -0.3), Vector3(_size.x, _size.y, 0.3), StudioLook.INK, 0.0)
	_frame.mesh = kit.mesh()
	_frame.scale = Vector3.ONE
	_bulbs.scale = Vector3.ONE
	_place_bulbs()


## True while a flat game draws on the wall.
func show_picture(on: bool) -> void:
	_material.set_shader_parameter("with_picture", on)
	viewport.render_target_update_mode = SubViewport.UPDATE_WHEN_VISIBLE if on else SubViewport.UPDATE_DISABLED


func set_still(still: bool) -> void:
	_material.set_shader_parameter("still", still)
	(_bulbs.material_override as ShaderMaterial).set_shader_parameter("still", still)


func _place_bulbs() -> void:
	var places: Array[Vector2] = []
	var w := _size.x + FRAME
	var h := _size.y + FRAME
	var across := maxi(2, roundi(w / 0.55))
	var up := maxi(2, roundi(h / 0.55))
	for i in across:
		places.append(Vector2(-w / 2 + w * i / across, h / 2))
	for i in up:
		places.append(Vector2(w / 2, h / 2 - h * i / up))
	for i in across:
		places.append(Vector2(w / 2 - w * i / across, -h / 2))
	for i in up:
		places.append(Vector2(-w / 2, -h / 2 + h * i / up))
	var multimesh := _bulbs.multimesh
	multimesh.instance_count = places.size()
	for i in places.size():
		multimesh.set_instance_transform(i, Transform3D(Basis.IDENTITY, Vector3(places[i].x, places[i].y, 0.27)))
		multimesh.set_instance_custom_data(i, Color(float(i % 3) / 3.0, 0, 0))


func _bulb_mesh() -> MultiMesh:
	var multimesh := MultiMesh.new()
	multimesh.transform_format = MultiMesh.TRANSFORM_3D
	multimesh.use_custom_data = true
	multimesh.mesh = StudioMesh.new().ball(Vector3.ZERO, Vector3.ONE * 0.17, Color.WHITE, 5, 8).mesh()
	return multimesh


func _bulb_material() -> ShaderMaterial:
	var material := ShaderMaterial.new()
	material.shader = preload("bulbs.gdshader")
	return material
