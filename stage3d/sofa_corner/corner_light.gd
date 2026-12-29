## The evening light of the sofa corner.
class_name CornerLight
extends Node3D


func _init() -> void:
	var surroundings := Environment.new()
	surroundings.background_mode = Environment.BG_COLOR
	surroundings.background_color = Look.NIGHT
	surroundings.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	surroundings.ambient_light_color = Color("b9a4e8")
	surroundings.ambient_light_energy = 0.4
	surroundings.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	var world := WorldEnvironment.new()
	world.environment = surroundings
	add_child(world)
	var lamp := DirectionalLight3D.new()
	lamp.rotation_degrees = Vector3(-48.0, 28.0, 0.0)
	lamp.light_color = Color("ffe2b8")
	lamp.light_energy = 0.75
	lamp.shadow_enabled = true
	# One map is enough for a room of this size and spares a television three more passes.
	lamp.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	lamp.directional_shadow_max_distance = 30.0
	add_child(lamp)
