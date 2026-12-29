class_name GameBoard
extends Node3D
## The picture of one game on the wall of the studio. Its origin is the middle of the surface below
## the head of the wall; +Z leads towards the camera, 1 unit is 1 metre.

## The free surface in metres. It changes with the window, then `arrange` is called again.
var area := Vector2(9.0, 4.0)
## Reduced motion: everything changes at once, nothing flies or flashes.
var still := false
## What only the view on this device knows, from `useStage3dDetail` of the page.
var detail: Dictionary:
	get: return _part_of(Page.state, "detail")

var _spots := {}
var _focus := Rect2()
var _focus_frame: Node3D


## Called with a new `area` and at the start; builds what depends on the size.
func arrange() -> void:
	pass


## `view` is the content of the round as the page has it, `room` the whole room.
func show_view(_view: Dictionary, _room: Dictionary) -> void:
	pass


## A live effect of this game, such as {"type": "struck", "count": 2}.
func play(_effect: Dictionary) -> void:
	pass


## Called when a marked element of the page has come, gone or moved.
func place_spots() -> void:
	pass


## Where the page has the element with this `data-stage-spot`, in metres on the board; without an
## area if there is none. So an unseen button lies exactly over what is drawn for it.
func spot(spot_name: String) -> Rect2:
	return _spots.get(spot_name, Rect2())


## The names of all marked elements that begin like this.
func spots_named(beginning: String) -> Array:
	return _spots.keys().filter(func(each: String) -> bool: return each.begins_with(beginning))


# Not _process, so that a board may have its own.
func _notification(what: int) -> void:
	match what:
		NOTIFICATION_READY:
			set_process(true)
		NOTIFICATION_PROCESS:
			_follow_the_page()


# In every frame, because the camera may be on its way.
func _follow_the_page() -> void:
	var camera := get_viewport().get_camera_3d()
	if not camera:
		return
	var measured := _part_of(_part_of(Page.state, "layout"), "spots")
	if measured or _spots:
		var spots := {}
		for spot_name: String in measured:
			spots[spot_name] = _on_board(measured[spot_name], camera)
		if not _same(spots, _spots):
			_spots = spots
			place_spots()
	var focus: Variant = Page.state.get("focus")
	var place := _on_board(focus, camera) if focus is Array else Rect2()
	if not place.is_equal_approx(_focus):
		_focus = place
		_show_focus()


func _on_board(place: Array, camera: Camera3D) -> Rect2:
	var depth := -(camera.global_transform.affine_inverse() * global_position).z
	var from := to_local(_behind_screen(camera, Vector2(place[0], place[1] + place[3]), depth))
	var to := to_local(_behind_screen(camera, Vector2(place[0] + place[2], place[1]), depth))
	return Rect2(from.x, from.y, to.x - from.x, to.y - from.y)


## The point `depth` metres in front of the camera that is seen at this fraction of the screen.
## Camera3D.project_position leaves out the shifted lens of the studio camera (Godot 4.8).
static func _behind_screen(camera: Camera3D, at: Vector2, depth: float) -> Vector3:
	var seen := camera.get_camera_projection().inverse() * Vector4(at.x * 2.0 - 1.0, 1.0 - at.y * 2.0, 0.0, 1.0)
	return camera.global_transform * (Vector3(seen.x, seen.y, seen.z) * (depth / -seen.z))


func _show_focus() -> void:
	if _focus_frame:
		_focus_frame.queue_free()
		_focus_frame = null
	if not _focus.has_area():
		return
	_focus_frame = Node3D.new()
	add_child(_focus_frame)
	var middle := _focus.get_center()
	var size := _focus.size + Vector2.ONE * 0.06
	for side in [-1, 1]:
		var lying := Shapes.box(Vector3(size.x + 0.05, 0.05, 0.02))
		var standing := Shapes.box(Vector3(0.05, size.y, 0.02))
		_focus_frame.add_child(Shapes.node(lying, Look.lit(Look.GOLD), Vector3(middle.x, middle.y + side * size.y / 2.0, 0.01)))
		_focus_frame.add_child(Shapes.node(standing, Look.lit(Look.GOLD), Vector3(middle.x + side * size.x / 2.0, middle.y, 0.01)))


static func _same(one: Dictionary, other: Dictionary) -> bool:
	if one.size() != other.size():
		return false
	for key: String in one:
		if not other.has(key) or not one[key].is_equal_approx(other[key]):
			return false
	return true


static func _part_of(whole: Dictionary, key: String) -> Dictionary:
	var part: Variant = whole.get(key)
	return part if part is Dictionary else {}
