class_name StudioRoom
extends Node3D
## Everything around the wall and the desks: floor, back wall, lights and the audience.

const SEATS_IN_A_ROW := 6
const ROWS := 4
const SHIRTS := ["6b4fd8", "3f7fd0", "c04f8a", "2fa08a", "d07a3a", "8a5fd0"]
const SKINS := ["ffd9b8", "d79a6a", "a8714a", "6b4430"]

var still := false
var reaction := ""

var _solid := Node3D.new()
var _bodies: MultiMeshInstance3D
var _heads: MultiMeshInstance3D
var _places: Array[Vector3] = []


func _init() -> void:
	add_child(_solid)
	var surroundings := Environment.new()
	surroundings.background_mode = Environment.BG_COLOR
	surroundings.background_color = Look.NIGHT
	surroundings.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	surroundings.ambient_light_color = Color("aab4ff")
	surroundings.ambient_light_energy = 0.55
	var world := WorldEnvironment.new()
	world.environment = surroundings
	add_child(world)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-38, -24, 0)
	sun.light_color = Color("fff1d6")
	sun.light_energy = 1.1
	add_child(sun)


func build(floor_line: float, wall: Rect2) -> void:
	for part in _solid.get_children():
		part.free()
	var far := -Studio.WALL_DISTANCE - 1.2
	_solid.add_child(Shapes.node(Shapes.box(Vector3(44, 0.2, 24)), Look.matte(Color("241c5c"), 0.25), Vector3(0, floor_line - 0.1, -8)))
	_solid.add_child(Shapes.node(Shapes.box(Vector3(44, 20, 0.2)), Look.matte(Color("2a1f66")), Vector3(0, 4, far)))
	for i in 15:
		var colour := Color("ff5fb0") if i % 2 else Color("5f8bff")
		_solid.add_child(Shapes.node(Shapes.box(Vector3(0.09, 14, 0.06)), Look.lit(colour.darkened(0.25)), Vector3((i - 7) * 1.7, 2, far + 0.15)))
	for side in [-1, 1]:
		for i in 2:
			var beam := Shapes.node(Shapes.rod(0.1, 1.3, 9), Look.beam(Color(0.7, 0.75, 1.0, 0.05)), Vector3(side * (wall.size.x / 2 + 0.6 + i * 1.6), 2.2, far + 1.0))
			beam.rotation.z = side * (0.18 + i * 0.12)
			_solid.add_child(beam)
	_build_audience(floor_line, wall)


# Two stands beside the wall, their guests turned towards the desks.
func _build_audience(floor_line: float, wall: Rect2) -> void:
	_places.clear()
	for side in [-1, 1]:
		var edge: float = wall.get_center().x + side * (wall.size.x / 2.0 + 0.5)
		for row in ROWS:
			var height := floor_line + 0.5 + row * 0.55
			var depth := -10.6 - row * 0.45
			_solid.add_child(
				Shapes.node(Shapes.box(Vector3(SEATS_IN_A_ROW * 0.72, 0.55 * (row + 1), 0.45)), Look.matte(Color("3a2f86")), Vector3(edge + side * SEATS_IN_A_ROW * 0.36, floor_line + 0.275 * (row + 1) - 0.1, depth))
			)
			for seat in SEATS_IN_A_ROW:
				_places.append(Vector3(edge + side * (seat + 0.5) * 0.72, height, depth))
	_bodies = _crowd(Shapes.rod(0.2, 0.26, 0.6), SHIRTS, 7)
	_heads = _crowd(Shapes.ball(0.2), SKINS, 5)
	_solid.add_child(_bodies)
	_solid.add_child(_heads)
	_move_audience(0.0)


func _crowd(mesh: Mesh, colours: Array, step: int) -> MultiMeshInstance3D:
	var many := MultiMesh.new()
	many.transform_format = MultiMesh.TRANSFORM_3D
	many.use_colors = true
	many.mesh = mesh
	many.instance_count = _places.size()
	for i in _places.size():
		many.set_instance_color(i, Color(colours[(i * step + i / 4) % colours.size()]))
	var crowd := MultiMeshInstance3D.new()
	crowd.multimesh = many
	var material := StandardMaterial3D.new()
	material.vertex_color_use_as_albedo = true
	material.vertex_color_is_srgb = true
	crowd.material_override = material
	return crowd


func _process(_delta: float) -> void:
	if _bodies and not still:
		_move_audience(Time.get_ticks_msec() / 1000.0)


func _move_audience(time: float) -> void:
	for i in _places.size():
		var hop := sin(time * 1.6 + i * 1.7) * 0.015
		if reaction == "applause":
			hop = absf(sin(time * 9.0 + i * 1.3)) * 0.16
		elif reaction == "ooh":
			hop = -0.08
		var at := _places[i] + Vector3(0, hop, 0)
		_bodies.multimesh.set_instance_transform(i, Transform3D(Basis(), at + Vector3(0, 0.3, 0)))
		_heads.multimesh.set_instance_transform(i, Transform3D(Basis(), at + Vector3(0, 0.76, 0)))
