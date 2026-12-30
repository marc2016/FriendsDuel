class_name FieldWindow
extends Node3D
## A window in the wall onto a field. Several windows can show the same field.

const FAR := 6000.0
const RIM := 0.05
## What a map shows stands on this layer, see FieldBoard.on_the_map.
const MAP_LAYER := 2

var viewport := SubViewport.new()
var _camera := Camera3D.new()
var _glass := MeshInstance3D.new()
var _rim := MeshInstance3D.new()
var _space: FieldSpace
var _size := Vector2.ZERO
var _middle := Vector2.ZERO
var _high := 1.0


func _init(world: World3D, space: FieldSpace) -> void:
	_space = space
	viewport.world_3d = world
	viewport.msaa_3d = Viewport.MSAA_2X
	# UPDATE_WHEN_VISIBLE would leave the first picture of a new window black.
	viewport.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(viewport)
	_camera.projection = Camera3D.PROJECTION_ORTHOGONAL
	_camera.near = 1.0
	_camera.far = FAR
	_camera.basis = space.facing()
	_camera.cull_mask = 1
	viewport.add_child(_camera)
	_camera.make_current()
	add_child(_rim)
	add_child(_glass)
	var picture := StandardMaterial3D.new()
	picture.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	picture.albedo_texture = viewport.get_texture()
	_glass.material_override = picture
	_rim.material_override = Look.matte(Look.PANEL)


## Where the window is on the wall in metres, and how many real pixels it has there.
func fit(place: Rect2, pixels: Vector2, depth: float) -> void:
	position = Vector3(place.get_center().x, place.get_center().y, depth)
	var points := Vector2i(maxi(2, roundi(pixels.x)), maxi(2, roundi(pixels.y)))
	if viewport.size != points:
		viewport.size = points
		redraw()
	if place.size.is_equal_approx(_size):
		return
	_size = place.size
	var quad := QuadMesh.new()
	quad.size = _size
	_glass.mesh = quad
	_rim.mesh = Shapes.plate(Vector3(_size.x + RIM * 2.0, _size.y + RIM * 2.0, 0.04), 0.08, 0.02)
	_rim.position.z = -0.03


## The middle of what is seen and how much of the field from top to bottom.
func look(x: float, y: float, high: float) -> void:
	if Vector2(x, y).is_equal_approx(_middle) and is_equal_approx(high, _high):
		return
	_middle = Vector2(x, y)
	_high = high
	_camera.size = high
	_camera.position = _space.at(x, y) + _camera.basis.z * FAR / 2.0
	redraw()


## Shows only what is on the map, and draws it only when it changes: a map stands still.
func become_map() -> void:
	_camera.cull_mask = MAP_LAYER
	viewport.render_target_update_mode = SubViewport.UPDATE_ONCE


func redraw() -> void:
	if _camera.cull_mask == MAP_LAYER:
		viewport.render_target_update_mode = SubViewport.UPDATE_ONCE


## Where a place of the field is seen, in metres from the middle of the window.
func seen_at(x: float, y: float) -> Vector2:
	return Vector2(x - _middle.x, _middle.y - y) * _size.y / _high
