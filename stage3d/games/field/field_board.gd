class_name FieldBoard
extends GameBoard
## The base of the games on a playing field. The page works out for every picture on the screen
## where everything is (its Watch classes go ahead of the server and even out the steps) and sends
## it; the board only draws it. See README.md in this folder.

const DEPTH := 0.04
## A part that the page takes away stays for so many milliseconds: between two halves of a game the
## page starts it anew at once, and the wall should not flash.
const STAYS := 250.0

var space: FieldSpace
var room := {}
var writing: FieldWriting
var windows := {}
## Milliseconds that the wall has shown this game, for everything that moves by itself.
var time := 0.0

var _world: World3D
# When the parts leave that the page has taken away.
var _leaving := {}
var _scenery := ""
var _strength := 0.0
var _shaken_until := 0.0
var _written: Array = []
# The whole screen on this wall when the words were placed.
var _screen := Rect2()


## The name of the round type.
func game() -> String:
	return ""


## The angle from which the camera looks at the field; 0 for an upright scene.
func tilt() -> float:
	return 50.0


## Builds what does not move. `scenery` is what the page sends once.
func build_scenery(_scenery_now: Dictionary) -> void:
	pass


## Shows a part of the field, usually "main", as the page sees it now.
func draw(_part: String, _picture: Dictionary) -> void:
	pass


func _init() -> void:
	writing = FieldWriting.new(self)
	add_child(writing)


## Many equal solids on the field, see FieldSwarm.
func swarm(shape: Mesh, see_through := false) -> FieldSwarm:
	var made := FieldSwarm.of(shape, see_through)
	space.add_child(made)
	return made


func _ready() -> void:
	Page.picture_shown.connect(_on_picture)
	Page.writing_shown.connect(_on_writing)
	# The page may have sent it before this board was there.
	Page.tell("fieldWanted")


func _process(delta: float) -> void:
	time += delta * 1000.0
	for part: String in _leaving.keys():
		if time >= _leaving[part]:
			_leaving.erase(part)
			windows[part].map(func(window): window.queue_free())
			windows.erase(part)
	# The page sends its words once, but the studio may still move the wall to its new place.
	if _written and not on_the_wall([0, 0, 1, 1]).is_equal_approx(_screen):
		_write()


func show_view(_view: Dictionary, room_now: Dictionary) -> void:
	room = room_now


func avatar_of(nickname: String) -> Dictionary:
	for team: Dictionary in room.get("teams", []):
		for player: Dictionary in team.players:
			if player.nickname == nickname:
				return {"avatar": player.avatar, "team": team.id}
	return {}


## A place on the canvas, [left, top, width, height] as parts of it, on the wall in metres.
func on_the_wall(part: Array) -> Rect2:
	var from := _hit(Vector2(part[0], part[1] + part[3]))
	var to := _hit(Vector2(part[0] + part[2], part[1]))
	return Rect2(from, to - from)


func _hit(part: Vector2) -> Vector2:
	var camera := get_viewport().get_camera_3d() if is_inside_tree() else null
	if not camera:
		return (part - Vector2(0.5, 0.5)) * Vector2(area.x, -area.y)
	var origin := to_local(camera.global_position)
	var way := to_local(_behind_screen(camera, part, 1.0)) - origin
	var far := (DEPTH - origin.z) / way.z if way.z else 0.0
	return Vector2(origin.x + way.x * far, origin.y + way.y * far)


func _on_writing(message: Dictionary) -> void:
	_written = message.parts
	_write()


func _write() -> void:
	_screen = on_the_wall([0, 0, 1, 1])
	writing.show_parts(_written, room)


func _on_picture(message: Dictionary) -> void:
	if message.game != game():
		return
	var part: String = message.part
	if message.picture == null:
		if windows.has(part):
			_leaving[part] = time + STAYS
		return
	_leaving.erase(part)
	if message.has("scenery"):
		var scenery := JSON.stringify(message.scenery)
		if scenery != _scenery:
			_scenery = scenery
			_begin(message.scenery)
	if not space:
		return
	_show_windows(part, message.picture.windows)
	draw(part, message.picture)


func _begin(scenery: Dictionary) -> void:
	FieldLight.day()
	for each: Array in windows.values():
		each.map(func(window): window.free())
	windows.clear()
	_leaving.clear()
	if space:
		space.free()
	if not _world:
		_world = FieldSpace.world()
	space = FieldSpace.new(tilt())
	_stage().add_child(space)
	build_scenery(scenery)


# The nodes of the field live in a viewport of their own, so that no window takes them along.
var _home: SubViewport


func _stage() -> SubViewport:
	if not _home:
		_home = SubViewport.new()
		_home.world_3d = _world
		_home.size = Vector2i(2, 2)
		_home.render_target_update_mode = SubViewport.UPDATE_DISABLED
		add_child(_home)
	return _home


# Each window has a `place` on the canvas and `seen`: the middle and the height of what it shows.
func _show_windows(part: String, wanted: Array) -> void:
	var known: Array = windows.get(part, [])
	while known.size() > wanted.size():
		known.pop_back().queue_free()
	while known.size() < wanted.size():
		var window := FieldWindow.new(_world, space)
		add_child(window)
		known.append(window)
		if part == "map":
			window.become_map()
	windows[part] = known
	var jolt := Vector2.ZERO if time > _shaken_until else Vector2.from_angle(randf() * TAU) * _strength
	var canvas := get_viewport().get_visible_rect().size if is_inside_tree() else Vector2(1920, 1080)
	for i in wanted.size():
		var place: Array = wanted[i].place
		var seen: Array = wanted[i].seen
		var before := 0.0 if part == "main" else 0.02
		known[i].fit(on_the_wall(place), Vector2(place[2], place[3]) * canvas, DEPTH + before)
		known[i].look(seen[0] + jolt.x, seen[1] + jolt.y, seen[2])


## Puts something that stands still on the field and on its map, where it is always day.
func on_the_map(node: MeshInstance3D) -> void:
	space.add_child(node)
	var copy := MeshInstance3D.new()
	copy.mesh = node.mesh
	copy.material_override = FieldMesh.surface_by_day()
	copy.layers = FieldWindow.MAP_LAYER
	space.add_child(copy)


## Shows dots on the part "map": each has a place `x`, `y`, a `colour` and a `size` in pixels of the
## field; an `edge` is the colour around it.
func draw_dots(dots: Array) -> void:
	var map: FieldWindow = windows.map[0]
	var swarm_of_dots: FieldSwarm = map.get_node_or_null("Dots")
	if not swarm_of_dots:
		swarm_of_dots = FieldSwarm.of(FieldMesh.round_mesh())
		swarm_of_dots.name = "Dots"
		swarm_of_dots.material_override = FieldMesh.surface_by_day()
		map.add_child(swarm_of_dots)
	swarm_of_dots.begin()
	for i in dots.size():
		var dot: Dictionary = dots[i]
		var at := map.seen_at(dot.x, dot.y)
		var radius := map.seen_at(dot.x + dot.size / 2.0, dot.y).x - at.x
		var flat := func(size: float) -> Basis: return Basis.from_scale(Vector3(size, size, 0.004))
		swarm_of_dots.put(Transform3D(flat.call(radius * 1.35), Vector3(at.x, at.y, 0.004 + i * 0.0004)), Color(Color(dot.edge), 0.0))
		swarm_of_dots.put(Transform3D(flat.call(radius), Vector3(at.x, at.y, 0.009 + i * 0.0004)), Color(Color(dot.colour), 0.0))
	swarm_of_dots.done()


## Shakes what the windows show by up to so many pixels of the field. Reduced motion keeps it still.
func shake(strength: float, millis: float) -> void:
	if not still:
		_strength = strength
		_shaken_until = time + millis
