class_name StudioSet
extends Node3D
## Everything that never moves: floor, back wall with light strips, towers and the lighting rig.
## Each kind of surface is one mesh, so the whole set costs five draw calls.

const BACK := -3.2
const HALF := 12.0
const CEILING := 11.0

var _floor := ShaderMaterial.new()
var _beams := ShaderMaterial.new()


func _init() -> void:
	name = "Set"
	_floor.shader = preload("floor.gdshader")
	_beams.shader = preload("beam.gdshader")
	add_child(_ground())
	add_child(_solid())
	add_child(_lights())
	add_child(_light_beams())


func set_still(still: bool) -> void:
	_beams.set_shader_parameter("still", still)


## The pools of light on the floor follow the desks.
func follow(layout: StudioLayout) -> void:
	_floor.set_shader_parameter("red_at", Vector2(layout.desk_x["RED"], layout.desk_z))
	_floor.set_shader_parameter("blue_at", Vector2(layout.desk_x["BLUE"], layout.desk_z))
	_floor.set_shader_parameter("wall_half", layout.wall_size.x / 2)


func _ground() -> MeshInstance3D:
	var node := MeshInstance3D.new()
	var plane := PlaneMesh.new()
	plane.size = Vector2(HALF * 2, 22)
	node.mesh = plane
	node.position = Vector3(0, 0, BACK + 11)
	node.material_override = _floor
	return node


func _solid() -> MeshInstance3D:
	var kit := StudioMesh.new()
	# The back wall: upright slats in a shallow bow, lighter towards the middle.
	var slats := 30
	for i in slats:
		var x := lerpf(-HALF, HALF, (i + 0.5) / slats)
		var bow := pow(absf(x) / HALF, 2.0) * 2.2
		var shade := StudioLook.PURPLE.lightened(0.05).darkened(0.12 + 0.4 * absf(x) / HALF)
		if i % 2 == 1:
			shade = shade.darkened(0.25)
		kit.box(Vector3(x, CEILING / 2, BACK + bow), Vector3(HALF * 2 / slats - 0.08, CEILING, 0.3), shade, 0.08)
	kit.box(Vector3(0, CEILING / 2, BACK - 0.4), Vector3(HALF * 2.2, CEILING, 0.2), StudioLook.NIGHT, 0.0)
	# A low round stage under the wall.
	kit.box(Vector3(0, 0.04, -0.6), Vector3(13, 0.08, 3.0), StudioLook.INK.lightened(0.08), 0.04)
	# The rig: two bars with struts, and a lamp housing every two metres.
	for z: float in [1.0, 4.0]:
		for y: float in [8.6, 9.0]:
			kit.box(Vector3(0, y, z), Vector3(HALF * 2, 0.08, 0.08), Color("4a4d78"), 0.0)
		for i in 24:
			kit.box(Vector3(-HALF + i + 0.5, 8.8, z), Vector3(0.05, 0.5, 0.05), Color("3a3d64"), 0.0, Basis(Vector3.BACK, 0.7 if i % 2 else -0.7))
		for i in 8:
			kit.round_shape(Vector3(-7.7 + i * 2.2, 8.0, z), 0.5, 0.26, 0.16, Color("23254d"), 12)
	return kit.instance(StudioMesh.matte())


func _lights() -> MeshInstance3D:
	var kit := StudioMesh.new()
	for side: float in [-1.0, 1.0]:
		var team := "RED" if side < 0 else "BLUE"
		for i in 5:
			var x := side * (7.0 + i * 1.12)
			var bow := pow(absf(x) / HALF, 2.0) * 2.2
			kit.box(Vector3(x, 4.8 - i * 0.35, BACK + bow + 0.2), Vector3(0.1, 7.6 - i * 1.3, 0.08), StudioLook.TEAM[team].lerp(StudioLook.PURPLE, i * 0.14), 0.04)
	kit.box(Vector3(0, 0.05, 0.92), Vector3(13, 0.05, 0.04), StudioLook.GOLD, 0.0)
	for z: float in [1.0, 4.0]:
		for i in 8:
			kit.round_shape(Vector3(-7.7 + i * 2.2, 7.98, z), 0.03, 0.22, 0.22, Color("fff3c8"), 12)
	return kit.instance(StudioMesh.shining())


# Cones of light from the rig, brightest at the lamp.
func _light_beams() -> MeshInstance3D:
	var tool := SurfaceTool.new()
	tool.begin(Mesh.PRIMITIVE_TRIANGLES)
	for i in 8:
		var x := -7.7 + i * 2.2
		var team := "RED" if i < 4 else "BLUE"
		var colour: Color = StudioLook.TEAM[team] if i % 2 == 0 else Color("fff0c0")
		var top := Vector3(x, 8.0, 1.0)
		var foot := Vector3(x * 0.75, 0.0, 2.2)
		var corners := [top + Vector3.LEFT * 0.2, top + Vector3.RIGHT * 0.2, foot + Vector3.RIGHT * 1.1, foot + Vector3.LEFT * 1.1]
		var maps := [Vector2(0, 0), Vector2(1, 0), Vector2(1, 1), Vector2(0, 1)]
		for corner: int in [0, 1, 2, 0, 2, 3]:
			tool.set_color(colour)
			tool.set_uv(maps[corner])
			tool.set_uv2(Vector2(i, 0))
			tool.add_vertex(corners[corner])
	var node := MeshInstance3D.new()
	node.mesh = tool.commit()
	node.material_override = _beams
	# Behind the wall, so that no beam veils a game.
	node.position.z = -3.0
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return node
