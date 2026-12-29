class_name FramedPicture
extends Node3D
## A picture of the round in a golden frame that hangs in front of the wall.

const SHADER := preload("res://games/picture_kit/picture.gdshader")

## The place it may fill; the picture keeps its shape inside.
var _room := Vector2.ONE
var _ratio := 0.0
var _solid := Node3D.new()
var _failure: Words
var _picture := _surface(0.0)
# While the picture zooms, the next stage lies on top and moves from this one out to its whole part.
var _next := _surface(0.01)
var _address := ""
# Counts the wanted pictures, so that a late one never covers a newer one.
var _wanted := 0
var _shown := 0
var _next_address := ""
var _zoom: Tween
var _pictures: PagePictures


func _init(pictures: PagePictures, ratio: float) -> void:
	_pictures = pictures
	_ratio = ratio
	add_child(_solid)
	add_child(_picture)
	add_child(_next)


func fit(room: Vector2) -> void:
	_room = room
	_build()


func size() -> Vector2:
	return Vector2(minf(_room.x, _room.y * _ratio), minf(_room.y, _room.x / _ratio))


func _build() -> void:
	PictureGame.clear(_solid)
	var inner := size()
	var beam := minf(inner.x, inner.y) * 0.035
	_solid.add_child(Shapes.node(Shapes.box(Vector3(inner.x, inner.y, 0.04)), Look.matte(Look.INK), Vector3(0, 0, 0.03)))
	var gold := Look.matte(Look.GOLD, 0.35)
	for side in [-1.0, 1.0]:
		_solid.add_child(Shapes.node(Shapes.plate(Vector3(inner.x + beam * 2.0, beam, 0.2), beam * 0.4, 0.03), gold, Vector3(0, side * (inner.y + beam) / 2.0, 0.1)))
		_solid.add_child(Shapes.node(Shapes.plate(Vector3(beam, inner.y + beam * 2.0, 0.2), beam * 0.4, 0.03), gold, Vector3(side * (inner.x + beam) / 2.0, 0, 0.1)))
	_failure = PictureGame.write(_solid, Vector2.ZERO, Vector2(inner.x * 0.8, inner.y * 0.1), "Bild lädt nicht", Look.SOFT, HORIZONTAL_ALIGNMENT_CENTER, 1, 0.07)
	_failure.visible = false
	for surface: MeshInstance3D in [_picture, _next]:
		surface.scale = Vector3(inner.x, inner.y, 1.0)


## Shows the picture of an address. The one before stays until the new one has loaded.
func show_picture(address: String, own_ratio := false) -> void:
	if address == _address:
		return
	_address = address
	_wanted += 1
	_pictures.fetch(address, _on_picture.bind(_wanted, own_ratio))


# On a slow device the next picture may be wanted before this one is there: it still shows meanwhile.
func _on_picture(_loaded: String, texture: Texture2D, number: int, own_ratio: bool) -> void:
	if number < _shown or (not texture and number < _wanted):
		return
	_shown = number
	_failure.visible = texture == null
	_picture.visible = texture != null
	if not texture:
		return
	_material(_picture).set_shader_parameter("picture", texture)
	var ratio := texture.get_size().x / texture.get_size().y
	if own_ratio and absf(ratio - _ratio) > 0.01:
		_ratio = ratio
		_build()


## Zooms from the shown picture to the next one; `from` is where this one lies in the next one.
func zoom_to(address: String, from: Dictionary, seconds: float) -> void:
	stop_zoom()
	_next_address = address
	_pictures.fetch(address, func(loaded: String, texture: Texture2D) -> void:
		if loaded != _next_address or not texture or not is_inside_tree():
			return
		_material(_next).set_shader_parameter("picture", texture)
		_show_part(0.0, from)
		_next.visible = true
		_zoom = create_tween()
		_zoom.tween_method(_show_part.bind(from), 0.0, 1.0, seconds))


## Loads the next picture before it is needed.
func prepare(address: String) -> void:
	_pictures.fetch(address, func(_loaded: String, _texture: Texture2D) -> void: pass)


func stop_zoom() -> void:
	_next_address = ""
	_next.visible = false
	if _zoom:
		_zoom.kill()


func _show_part(progress: float, from: Dictionary) -> void:
	_material(_next).set_shader_parameter("window", part_at(progress, from))


## The seen part of the next picture; it grows as in the page, evenly in its enlargement.
static func part_at(progress: float, from: Dictionary) -> Vector4:
	var enlarged := lerpf(1.0 / from.size, 1.0, progress)
	var part := 1.0 / enlarged
	var left := lerpf(from.left / from.size, 0.0, progress) * part
	var top := lerpf(from.top / from.size, 0.0, progress) * part
	return Vector4(left, top, part, part)


func fade(grey: bool) -> void:
	_material(_picture).set_shader_parameter("grey", 1.0 if grey else 0.0)


static func _surface(z: float) -> MeshInstance3D:
	var quad := QuadMesh.new()
	quad.size = Vector2.ONE
	var material := ShaderMaterial.new()
	material.shader = SHADER
	var surface := Shapes.node(quad, material, Vector3(0, 0, 0.06 + z))
	surface.visible = false
	return surface


static func _material(surface: MeshInstance3D) -> ShaderMaterial:
	return surface.material_override
