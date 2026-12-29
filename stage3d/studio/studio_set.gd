class_name StudioSet
extends Node3D
## Everything that never moves: floor, back wall with light strips, towers and the lighting rig.
## Each kind of surface is one mesh, so the whole set costs five draw calls.

const BACK := -3.2
const HALF := 12.0
const CEILING := 11.0

var _floor := ShaderMaterial.new()
var _beams := ShaderMaterial.new()
var _rig: MeshInstance3D
var _cones: MeshInstance3D


func _init() -> void:
	name = "Set"
	_floor.shader = preload("floor.gdshader")
	_floor.set_shader_parameter("gold", Vector3(StudioLook.GOLD.r, StudioLook.GOLD.g, StudioLook.GOLD.b))
	_beams.shader = preload("beam.gdshader")
	add_child(_ground())
	add_child(_solid())
	add_child(_lights())
	_rig = _lighting_rig()
	_rig.position.z = -1.0
	_cones = _light_beams()
	_cones.add_to_group(QualityKeeper.EXTRAS)
	add_child(_rig)
	add_child(_cones)


func set_still(still: bool) -> void:
	_beams.set_shader_parameter("still", still)


## The pools of light on the floor follow the desks.
func follow(layout: StudioLayout) -> void:
	_floor.set_shader_parameter("red_at", Vector2(layout.desk_x["RED"], layout.desk_z))
	_floor.set_shader_parameter("blue_at", Vector2(layout.desk_x["BLUE"], layout.desk_z))
	_floor.set_shader_parameter("wall_half", layout.wall_size.x / 2)
	_floor.set_shader_parameter("wall_middle", Vector2(layout.wall_centre.x, layout.wall_centre.y))
	_floor.set_shader_parameter("wall_reach", layout.wall_size / 2 + Vector2.ONE * (LedWall.FRAME - LedWall.INSET))
	_rig.position.y = layout.wall_centre.y + layout.wall_size.y / 2 + 0.35
	_cones.position.y = _rig.position.y - 8.0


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
	return kit.instance(StudioMesh.matte())


func _lights() -> MeshInstance3D:
	var kit := StudioMesh.new()
	for side: float in [-1.0, 1.0]:
		var team := "RED" if side < 0 else "BLUE"
		for i in 5:
			var x := side * (7.0 + i * 1.12)
			var bow := pow(absf(x) / HALF, 2.0) * 2.2
			kit.box(Vector3(x, 4.8 - i * 0.35, BACK + bow + 0.2), Vector3(0.1, 7.6 - i * 1.3, 0.08), StudioLook.TEAM[team].lerp(StudioLook.PURPLE, i * 0.14), 0.04)
	return kit.instance(StudioMesh.shining())


# Two bars with struts and the lamps. It hangs behind the wall, a little above its upper edge.
func _lighting_rig() -> MeshInstance3D:
	var kit := StudioMesh.new()
	for y: float in [0.6, 1.0]:
		kit.box(Vector3(0, y, 0), Vector3(HALF * 2, 0.08, 0.08), Color("4a4d78"), 0.0)
	for i in 24:
		kit.box(Vector3(-HALF + i + 0.5, 0.8, 0), Vector3(0.05, 0.5, 0.05), Color("3a3d64"), 0.0, Basis(Vector3.BACK, 0.7 if i % 2 else -0.7))
	for i in 8:
		kit.round_shape(Vector3(-7.7 + i * 2.2, 0.0, 0), 0.5, 0.26, 0.16, Color("23254d"), 12)
	return kit.instance(StudioMesh.matte())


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
	node.position.z = -2.0
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return node
