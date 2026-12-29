class_name ArrivalStreet
extends Node3D
## The street in front of the show building in the evening: road, pavement, red carpet between
## velvet ropes, the building with crest and marquee, and the city behind it.

const PAVEMENT_Y := 0.12
const CARPET_HALF := 0.95
const ROPE_X := 1.3
const FRONT_Z := ArrivalTimeline.DOOR_Z
const BULBS_ACROSS := 13
const BULB_STEP_MILLIS := 160.0

const WALL := Color("#d9587a")
const WALL_DEEP := Color("#a23a66")
const GOLD := Color("#ffc94a")
const GOLD_DEEP := Color("#d98a1a")

var _bulbs := MultiMesh.new()
var _beams: Array[Node3D] = []
var _door_light := OmniLight3D.new()
var _hall: StandardMaterial3D


func _init() -> void:
	var still := Node3D.new()
	add_child(still)
	_build_ground(still)
	_build_ropes(still)
	_build_front(still)
	_build_lanterns(still)
	_build_trees(still)
	MeshKit.bake(still)
	_build_city()
	_build_signs()
	_build_bulbs()
	_build_beams()
	_door_light.position = Vector3(0, 2.0, FRONT_Z + 0.9)
	_door_light.light_color = Color("#ffce8a")
	_door_light.omni_range = 7.0
	add_child(_door_light)


## Lights that move by themselves; door_glow opens the hall wide for the end of the intro.
func show_at(elapsed: float, door_glow: float) -> void:
	var chase := int(elapsed / BULB_STEP_MILLIS)
	for index in _bulbs.instance_count:
		_bulbs.set_instance_color(index, GOLD * 1.5 if (index + chase) % 3 == 0 else Color("#7a4d1c"))
	for index in _beams.size():
		_beams[index].rotation.z = sin(elapsed / 1600.0 + index * PI) * 0.5
	_door_light.light_energy = 1.8 + 1.6 * door_glow
	_hall.emission_energy_multiplier = 0.6 + 0.7 * door_glow


func _build_ground(still: Node3D) -> void:
	MeshKit.add(still, _flat(Vector2(90, 16)), MeshKit.paint(Color("#3a3566"), 0.55), Vector3(0, 0, 8))
	for index in 23:
		MeshKit.add(still, _flat(Vector2(1.5, 0.13)), MeshKit.paint(Color("#ffe08a"), 0.8), Vector3((index - 11) * 3.2, 0.006, 3.6))
	var kerb := MeshKit.paint(Color("#cfc6f2"), 0.8)
	MeshKit.add(still, MeshKit.soft_box(Vector3(90, 0.2, 0.26), 0.05), kerb, Vector3(0, 0.03, -0.02))
	MeshKit.add(still, _flat(Vector2(90, 16)), MeshKit.paint(Color("#7468b4"), 0.85), Vector3(0, PAVEMENT_Y, -8.1))
	# Joints between the paving slabs.
	var joint := MeshKit.paint(Color("#62569f"), 0.9)
	for index in 21:
		if absi(index - 10) > 0:
			MeshKit.add(still, _flat(Vector2(0.035, 5.8)), joint, Vector3((index - 10) * 1.5, PAVEMENT_Y + 0.004, -3.05))
	for z: float in [-1.6, -3.1, -4.6]:
		MeshKit.add(still, _flat(Vector2(32, 0.035)), joint, Vector3(0, PAVEMENT_Y + 0.004, z))
	# The carpet runs over the kerb, right up to the car.
	var length := absf(FRONT_Z) + 1.6
	MeshKit.add(still, MeshKit.soft_box(Vector3(CARPET_HALF * 2, 0.05, length), 0.02), MeshKit.paint(Color("#e0344a"), 0.95), Vector3(0, PAVEMENT_Y + 0.02, 0.05 - length / 2))
	MeshKit.add(still, MeshKit.soft_box(Vector3(CARPET_HALF * 2, 0.17, 0.05), 0.02), MeshKit.paint(Color("#c42a42"), 0.95), Vector3(0, 0.085, 0.13))
	for side: float in [-1.0, 1.0]:
		MeshKit.add(still, _flat(Vector2(0.07, length)), MeshKit.paint(GOLD, 0.6), Vector3(side * (CARPET_HALF - 0.09), PAVEMENT_Y + 0.049, 0.05 - length / 2))


func _build_ropes(still: Node3D) -> void:
	var brass := MeshKit.paint(GOLD, 0.28, 0.6)
	var velvet := MeshKit.paint(Color("#b81f4c"), 0.9)
	var post := MeshKit.lathe([
		Vector2(0, 0), Vector2(0.17, 0), Vector2(0.17, 0.025), Vector2(0.06, 0.06), Vector2(0.03, 0.1),
		Vector2(0.03, 0.84), Vector2(0.055, 0.86), Vector2(0.055, 0.9), Vector2(0.03, 0.92),
		Vector2(0.058, 0.94), Vector2(0.075, 0.97), Vector2(0.08, 1.0), Vector2(0.075, 1.03),
		Vector2(0.058, 1.06), Vector2(0.032, 1.075), Vector2(0, 1.08),
	], 18)
	var zs: Array[float] = [-0.55, -1.85, -3.15, -4.45, -5.6]
	for side: float in [-1.0, 1.0]:
		for index in zs.size():
			MeshKit.add(still, post, brass, Vector3(side * ROPE_X, PAVEMENT_Y, zs[index]))
			if index == 0:
				continue
			var path: Array[Vector3] = []
			for step in 13:
				var p := step / 12.0
				var sag := 0.24 * (1 - pow(2 * p - 1, 2))
				path.append(Vector3(side * ROPE_X, PAVEMENT_Y + 0.86 - sag, lerpf(zs[index - 1], zs[index], p)))
			MeshKit.add(still, MeshKit.tube(path, 0.04), velvet)


func _build_front(still: Node3D) -> void:
	var wall := MeshKit.paint(WALL, 0.8)
	var deep := MeshKit.paint(WALL_DEEP, 0.85)
	var gold := MeshKit.paint(GOLD, 0.4, 0.3)
	# One outline with the round entrance cut into its lower edge.
	var outline: Array[Vector3] = [Vector3(-7.5, 0, 0), Vector3(-1.15, 0, 0), Vector3(-1.15, 1.7, 0)]
	outline.append_array(_half_circle(1.15, 1.7))
	outline.append_array([Vector3(1.15, 1.7, 0), Vector3(1.15, 0, 0), Vector3(7.5, 0, 0), Vector3(7.5, 6.6, 0.7), Vector3(3.2, 6.6, 0.5), Vector3(0, 9.2, 2.6), Vector3(-3.2, 6.6, 0.5), Vector3(-7.5, 6.6, 0.7)])
	MeshKit.add(still, MeshKit.extrude(MeshKit.rounded(outline, 10), 0.4, 0.12), wall, Vector3(0, PAVEMENT_Y, FRONT_Z - 0.4))
	# Golden frame around the entrance.
	var frame: Array[Vector3] = [Vector3(-1.24, 0, 0)]
	for step in 17:
		var angle := PI - PI * step / 16
		frame.append(Vector3(1.24 * cos(angle), 1.7 + 1.24 * sin(angle), 0))
	frame.append(Vector3(1.24, 0, 0))
	MeshKit.add(still, MeshKit.tube(frame, 0.12, 10), gold, Vector3(0, PAVEMENT_Y, FRONT_Z + 0.02))
	# Cornices, pillars and round windows.
	for part: Array in [[15.4, 0.26, 6.62, 0.5], [15.2, 0.16, 3.62, 0.24], [15.2, 0.5, 0.25, 0.22]]:
		for side: float in [-1.0, 1.0]:
			var inner := 3.0 if part[2] > 6 else 2.0
			var width: float = part[0] / 2 - inner
			MeshKit.add(still, MeshKit.soft_box(Vector3(width, part[1], part[3]), 0.07), gold if part[2] > 1 else deep, Vector3(side * (inner + width / 2), PAVEMENT_Y + part[2], FRONT_Z + 0.05))
	for x: float in [-7.0, -4.6, -2.25, 2.25, 4.6, 7.0]:
		MeshKit.add(still, MeshKit.lathe([Vector2(0.3, 0), Vector2(0.3, 0.2), Vector2(0.21, 0.3), Vector2(0.19, 3.2), Vector2(0.29, 3.4), Vector2(0.29, 3.55), Vector2(0, 3.55)], 16), MeshKit.paint(Color("#ffb3a8"), 0.75), Vector3(x, PAVEMENT_Y, FRONT_Z + 0.12))
	var pane := MeshKit.paint(Color("#ffc870"), 0.6, 0.0, 0.5)
	for side: float in [-1.0, 1.0]:
		for x: float in [3.42, 5.8]:
			for y: float in [1.75, 5.0]:
				var glass := MeshKit.lathe([Vector2(0.55, 0), Vector2(0.55, 0.06), Vector2(0, 0.06)], 24)
				MeshKit.add(still, glass, pane, Vector3(side * x, PAVEMENT_Y + y, FRONT_Z), Vector3(PI / 2, 0, 0))
				var ring := TorusMesh.new()
				ring.inner_radius = 0.52
				ring.outer_radius = 0.68
				ring.rings = 28
				ring.ring_segments = 10
				MeshKit.add(still, ring, gold, Vector3(side * x, PAVEMENT_Y + y, FRONT_Z + 0.04), Vector3(PI / 2, 0, 0))
				for turn: float in [0.0, PI / 2]:
					MeshKit.add(still, MeshKit.soft_box(Vector3(1.1, 0.06, 0.05), 0.02), gold, Vector3(side * x, PAVEMENT_Y + y, FRONT_Z + 0.07), Vector3(0, 0, turn))
	_build_hall(still)
	# The sign above the entrance; its lettering and bulbs lie on top.
	MeshKit.add(still, MeshKit.soft_box(Vector3(3.5, 0.66, 0.34), 0.16), gold, Vector3(0, 3.42, FRONT_Z + 0.2))
	MeshKit.add(still, MeshKit.soft_box(Vector3(3.3, 0.5, 0.34), 0.12), MeshKit.paint(Color("#15174a"), 0.6), Vector3(0, 3.42, FRONT_Z + 0.24))


# The hall behind the entrance, seen through the open door: a bright wall between parted curtains.
func _build_hall(still: Node3D) -> void:
	_hall = MeshKit.paint(Color("#ffd48a"), 0.8, 0.0, 0.6)
	var wall := MeshKit.paint(Color("#c4577a"), 0.85, 0.0, 0.25)
	var velvet := MeshKit.paint(Color("#c8304e"), 0.8, 0.0, 0.18)
	MeshKit.add(still, MeshKit.soft_box(Vector3(6, 5.4, 0.1), 0.02), _hall, Vector3(0, 2.7, FRONT_Z - 4.0))
	for side: float in [-1.0, 1.0]:
		MeshKit.add(still, MeshKit.soft_box(Vector3(0.1, 5.4, 3.4), 0.02), wall, Vector3(side * 2.6, 2.7, FRONT_Z - 2.4))
		for pleat in 6:
			var x := 0.6 + pleat * 0.3
			var fold := MeshKit.lathe([Vector2(0.2, 0), Vector2(0.17, 1.2), Vector2(0.15, 1.6), Vector2(0.19, 2.6), Vector2(0.2, 5.0)], 10)
			MeshKit.add(still, fold, velvet, Vector3(side * x, PAVEMENT_Y, FRONT_Z - 3.5))
	for swag in 5:
		var ball := SphereMesh.new()
		ball.radius = 0.62
		ball.height = 1.0
		ball.radial_segments = 16
		ball.rings = 8
		MeshKit.add(still, ball, velvet, Vector3((swag - 2) * 0.95, 3.55, FRONT_Z - 3.3))
	MeshKit.add(still, MeshKit.soft_box(Vector3(5.2, 2.0, 0.2), 0.05), velvet, Vector3(0, 4.6, FRONT_Z - 3.3))
	MeshKit.add(still, _flat(Vector2(5.2, 3.4)), MeshKit.paint(Color("#e8967a"), 0.6), Vector3(0, PAVEMENT_Y + 0.03, FRONT_Z - 2.4))
	MeshKit.add(still, _flat(Vector2(CARPET_HALF * 2, 3.0)), MeshKit.paint(Color("#e0344a"), 0.95), Vector3(0, PAVEMENT_Y + 0.045, FRONT_Z - 2.6))


func _half_circle(radius: float, y: float) -> Array[Vector3]:
	var points: Array[Vector3] = []
	for step in range(1, 16):
		var angle := PI - PI * step / 16
		points.append(Vector3(radius * cos(angle), y + radius * sin(angle), 0))
	return points


func _build_lanterns(still: Node3D) -> void:
	var iron := MeshKit.paint(Color("#3a3370"), 0.5, 0.3)
	var globe := MeshKit.paint(Color("#fff0c0"), 0.5, 0.0, 1.6)
	for x: float in [-9.5, -4.2, 4.2, 9.5]:
		MeshKit.add(still, MeshKit.lathe([Vector2(0.2, 0), Vector2(0.18, 0.18), Vector2(0.07, 0.3), Vector2(0.05, 2.9), Vector2(0.13, 3.0), Vector2(0.13, 3.08), Vector2(0, 3.1)], 12), iron, Vector3(x, PAVEMENT_Y, -0.75))
		MeshKit.add(still, MeshKit.lathe([Vector2(0, 0), Vector2(0.16, 0.05), Vector2(0.23, 0.2), Vector2(0.2, 0.36), Vector2(0.1, 0.44), Vector2(0, 0.46)], 16), globe, Vector3(x, 3.18, -0.75))


func _build_trees(still: Node3D) -> void:
	for x: float in [-6.9, 6.9, -11.5, 11.5]:
		MeshKit.add(still, MeshKit.lathe([Vector2(0.42, 0), Vector2(0.5, 0.5), Vector2(0.44, 0.55), Vector2(0, 0.5)], 16), MeshKit.paint(Color("#ffb3a8"), 0.8), Vector3(x, PAVEMENT_Y, -1.6))
		MeshKit.add(still, MeshKit.lathe([Vector2(0.09, 0.4), Vector2(0.07, 1.2)], 10), MeshKit.paint(Color("#6a4460"), 0.9), Vector3(x, PAVEMENT_Y, -1.6))
		for ball: Vector4 in [Vector4(0, 1.6, 0, 0.62), Vector4(0.28, 2.05, 0.1, 0.45), Vector4(-0.25, 2.1, -0.05, 0.42)]:
			var crown := SphereMesh.new()
			crown.radius = ball.w
			crown.height = ball.w * 2
			crown.radial_segments = 18
			crown.rings = 9
			MeshKit.add(still, crown, MeshKit.paint(Color("#4aa07c"), 0.9), Vector3(x + ball.x, PAVEMENT_Y + ball.y, -1.6 + ball.z))


# Houses with lit windows. One texture and one box, drawn many times.
func _build_city() -> void:
	var houses := MultiMesh.new()
	houses.transform_format = MultiMesh.TRANSFORM_3D
	houses.use_colors = true
	houses.mesh = BoxMesh.new()
	var places: Array[Array] = []
	var dice := RandomNumberGenerator.new()
	dice.seed = 426
	for index in 12:
		for side: float in [-1.0, 1.0]:
			places.append([Vector3(side * (11.5 + index * 4.4), 0, -10.5 - dice.randf() * 2), Vector3(4.2, dice.randf_range(5, 11), 6)])
	for index in 22:
		places.append([Vector3((index - 10.5) * 6, 0, -26 - dice.randf() * 6), Vector3(5, dice.randf_range(10, 21), 5)])
	# Across the street, seen behind the limousine when the guest walks towards the camera.
	for index in 24:
		places.append([Vector3((index - 11.5) * 4.6, 0, 19 + dice.randf() * 2), Vector3(4.4, dice.randf_range(6, 15), 6)])
	houses.instance_count = places.size()
	for index in places.size():
		var size: Vector3 = places[index][1]
		houses.set_instance_transform(index, Transform3D(Basis.from_scale(size), places[index][0] + Vector3(0, size.y / 2, 0)))
		houses.set_instance_color(index, [Color("#4d3d98"), Color("#5c479f"), Color("#40347f"), Color("#6a4a9c")][dice.randi() % 4])
	var node := MultiMeshInstance3D.new()
	node.multimesh = houses
	node.material_override = _house_material()
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(node)


func _house_material() -> StandardMaterial3D:
	var lights := Image.create(64, 64, true, Image.FORMAT_RGB8)
	lights.fill(Color.BLACK)
	var dice := RandomNumberGenerator.new()
	dice.seed = 7
	for row in 4:
		for column in 4:
			if dice.randf() < 0.5:
				lights.fill_rect(Rect2i(column * 16 + 5, row * 16 + 4, 6, 8), Color("#ffcf7a") * dice.randf_range(0.5, 1.0))
	lights.generate_mipmaps()
	var material := StandardMaterial3D.new()
	material.vertex_color_use_as_albedo = true
	material.vertex_color_is_srgb = true
	material.roughness = 0.95
	material.emission_enabled = true
	material.emission = Color.BLACK
	material.emission_operator = BaseMaterial3D.EMISSION_OP_ADD
	material.emission_texture = ImageTexture.create_from_image(lights)
	material.uv1_triplanar = true
	material.uv1_world_triplanar = true
	material.uv1_scale = Vector3.ONE * 0.23
	return material


func _build_signs() -> void:
	_sign(preload("res://arrival/crest.png"), 3.7, Vector3(0, 5.75, FRONT_Z + 0.12))
	_sign(preload("res://arrival/live_show.png"), 2.35, Vector3(0, 3.42, FRONT_Z + 0.425))


func _sign(picture: Texture2D, width: float, at: Vector3) -> void:
	var board := QuadMesh.new()
	board.size = Vector2(width, width * picture.get_height() / picture.get_width())
	var material := StandardMaterial3D.new()
	material.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	material.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	material.albedo_texture = picture
	MeshKit.add(self, board, material, at).cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF


func _build_bulbs() -> void:
	var bulb := SphereMesh.new()
	bulb.radius = 0.05
	bulb.height = 0.1
	bulb.radial_segments = 8
	bulb.rings = 4
	var material := StandardMaterial3D.new()
	material.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	material.vertex_color_use_as_albedo = true
	material.vertex_color_is_srgb = true
	bulb.material = material
	_bulbs.transform_format = MultiMesh.TRANSFORM_3D
	_bulbs.use_colors = true
	_bulbs.mesh = bulb
	_bulbs.instance_count = BULBS_ACROSS * 2
	for index in BULBS_ACROSS:
		var x := lerpf(-1.6, 1.6, float(index) / (BULBS_ACROSS - 1))
		_bulbs.set_instance_transform(index, Transform3D(Basis(), Vector3(x, 3.7, FRONT_Z + 0.4)))
		_bulbs.set_instance_transform(BULBS_ACROSS * 2 - 1 - index, Transform3D(Basis(), Vector3(x, 3.14, FRONT_Z + 0.4)))
	var node := MultiMeshInstance3D.new()
	node.multimesh = _bulbs
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(node)


# Two searchlights on the roof sweep over the sky.
func _build_beams() -> void:
	var beam := ArrayMesh.new()
	var arrays := []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = PackedVector3Array([Vector3(-0.3, 0, 0), Vector3(0.3, 0, 0), Vector3(3, 22, 0), Vector3(-3, 22, 0), Vector3(0, 0, 0), Vector3(0, 22, 0)])
	var bright := Color(1, 0.95, 0.8, 0.4)
	var gone := Color(1, 0.95, 0.8, 0)
	arrays[Mesh.ARRAY_COLOR] = PackedColorArray([gone, gone, gone, gone, bright, gone])
	arrays[Mesh.ARRAY_INDEX] = PackedInt32Array([0, 4, 3, 4, 5, 3, 4, 1, 2, 4, 2, 5])
	beam.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	var material := StandardMaterial3D.new()
	material.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	material.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	material.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
	material.cull_mode = BaseMaterial3D.CULL_DISABLED
	material.vertex_color_use_as_albedo = true
	for x: float in [-5.8, 5.8]:
		var node := MeshKit.add(self, beam, material, Vector3(x, 6.7, FRONT_Z - 1.5))
		node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		_beams.append(node)


static func _flat(size: Vector2) -> PlaneMesh:
	var mesh := PlaneMesh.new()
	mesh.size = size
	return mesh
