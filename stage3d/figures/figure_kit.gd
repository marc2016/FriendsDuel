class_name FigureKit
extends RefCounted
## The models, colours and movements behind all figures. Every part of figures.glb names the
## colour role of its surfaces; a figure joins its parts into one mesh with coloured points, so
## that a stage full of guests stays cheap to draw.

const SCENE := "res://figures/figures.glb"
const PALETTE := "res://figures/palette.json"
const SHADE := 0.72
const MOST_KEPT := 64

## Roles that do not look like cloth, by material. All others are matt.
const SHINY: Array[String] = [
	"gold", "jewel", "metal", "visor", "sunglasses", "microphone_grille", "robot_eyes"
]
const GLASS: Array[String] = ["lens"]
## Only these bones are moved, all others just turn. The places of shoulders and legs belong to
## the build of a figure.
const MOVED: Array[String] = [
	"hips", "lower_arm.L", "lower_arm.R", "hand.L", "hand.R", "hold"
]

static var _parts := {}
static var _bones: Skeleton3D
static var _skin: Skin
static var _movements: AnimationLibrary
static var _palette := {}
static var _materials: Array[StandardMaterial3D] = []
static var _bodies := {}
static var _faces := {}


static func avatar_mesh(avatar: Dictionary, team: String) -> ArrayMesh:
	_load()
	var key := JSON.stringify([avatar, team], "", true)
	if not _bodies.has(key):
		if _bodies.size() >= MOST_KEPT:
			_bodies.clear()
		_bodies[key] = _join(part_names(avatar), colours_of(avatar, team))
	return _bodies[key]


static func host_mesh() -> ArrayMesh:
	_load()
	if not _bodies.has("host"):
		var names: Array[String] = [
			"hips_MEDIUM", "legs", "host_suit_MEDIUM", "arms_HOST", "head", "hair_HOST"
		]
		_bodies["host"] = _join(names, _host_colours())
	return _bodies["host"]


static func microphone_mesh() -> ArrayMesh:
	_load()
	return _join(["microphone"], _host_colours())


static func face_mesh(face: String, robot: bool) -> ArrayMesh:
	_load()
	var name := ("face_robot_" if robot else "face_") + face
	if not _faces.has(name):
		_faces[name] = _join([name], _palette["fixed"])
	return _faces[name]


## The parts of an avatar. Parts this kit does not know are left out.
static func part_names(avatar: Dictionary) -> Array[String]:
	_load()
	if avatar.get("build") == "ROBOT":
		return ["robot"]
	var build := str(avatar.get("build", ""))
	if not _parts.has("hips_" + build):
		build = "MEDIUM"
	var top := str(avatar.get("top", ""))
	if not _parts.has("arms_" + top) or top == "HOST":
		top = "TEE"
	var names: Array[String] = [
		"hips_" + build, "legs", "top_%s_%s" % [top, build], "arms_" + top, "scarf", "head"
	]
	var wanted: Array[String] = ["hair_" + str(avatar.get("hair", ""))]
	for extra: Variant in avatar.get("extras", []):
		wanted.append("extra_" + str(extra))
	for name in wanted:
		if _parts.has(name) and name != "hair_HOST":
			names.append(name)
	return names


## The colour of every role for an avatar.
static func colours_of(avatar: Dictionary, team: String) -> Dictionary:
	_load()
	var colours: Dictionary = _palette["fixed"].duplicate()
	var tops: Dictionary = _palette["topColours"]
	var top := str(avatar.get("topColour", ""))
	colours["skin"] = _palette["skins"].get(avatar.get("skin"), _palette["skins"]["BEIGE"])
	colours["hair"] = _palette["hairColours"].get(
		avatar.get("hairColour"), _palette["hairColours"]["BROWN"]
	)
	colours["top"] = tops.get(top, tops["GREY"])
	# A white cap would look like a bandage, as in the other looks.
	colours["cap"] = tops["ROSE"] if top == "WHITE" else colours["top"]
	colours["scarf"] = _palette["scarves"].get(team, _palette["scarves"][""])
	if avatar.get("top") == "DUNGAREES":
		colours["trousers"] = colours["dungarees"]
	return colours


static func new_skeleton() -> Skeleton3D:
	_load()
	return _bones.duplicate()


static func skin() -> Skin:
	_load()
	return _skin


static func movements() -> AnimationLibrary:
	_load()
	return _movements


static func has_part(name: String) -> bool:
	_load()
	return _parts.has(name)


static func _host_colours() -> Dictionary:
	return _palette["fixed"].merged(_palette["host"], true)


static func _load() -> void:
	if _bones:
		return
	_palette = (load(PALETTE) as JSON).data
	var scene: Node = (load(SCENE) as PackedScene).instantiate()
	var skeleton: Skeleton3D = scene.find_children("*", "Skeleton3D", true, false)[0]
	for model: MeshInstance3D in skeleton.find_children("*", "MeshInstance3D", true, false):
		_parts[str(model.name)] = model.mesh
		_skin = model.skin
	var player: AnimationPlayer = scene.find_children("*", "AnimationPlayer", true, false)[0]
	_movements = _cleaned(player.get_animation_library(player.get_animation_library_list()[0]))
	_bones = Skeleton3D.new()
	_bones.name = "Skeleton"
	for bone in skeleton.get_bone_count():
		_bones.add_bone(skeleton.get_bone_name(bone))
	for bone in skeleton.get_bone_count():
		_bones.set_bone_parent(bone, skeleton.get_bone_parent(bone))
		_bones.set_bone_rest(bone, skeleton.get_bone_rest(bone))
	_bones.reset_bone_poses()
	scene.free()
	for i in 3:
		var material := StandardMaterial3D.new()
		material.vertex_color_use_as_albedo = true
		material.vertex_color_is_srgb = true
		material.roughness = 0.75
		_materials.append(material)
	_materials[1].roughness = 0.25
	_materials[1].metallic_specular = 0.8
	_materials[2].roughness = 0.1
	_materials[2].transparency = BaseMaterial3D.TRANSPARENCY_ALPHA


static func _cleaned(source: AnimationLibrary) -> AnimationLibrary:
	var library := AnimationLibrary.new()
	for name in source.get_animation_list():
		var movement: Animation = source.get_animation(name).duplicate(true)
		movement.loop_mode = Animation.LOOP_LINEAR
		for track in range(movement.get_track_count() - 1, -1, -1):
			var bone := movement.track_get_path(track).get_concatenated_subnames()
			var kind := movement.track_get_type(track)
			var moves := kind == Animation.TYPE_POSITION_3D and bone in MOVED
			var turns := kind == Animation.TYPE_ROTATION_3D and not bone.begins_with("shoulder")
			if moves or turns:
				movement.track_set_path(track, NodePath("Skeleton:" + bone))
			else:
				movement.remove_track(track)
		library.add_animation(name, movement)
	return library


static func _join(names: Array[String], colours: Dictionary) -> ArrayMesh:
	var joined: Array[Dictionary] = [{}, {}, {}]
	for name in names:
		var model: Mesh = _parts.get(name)
		if model == null:
			continue
		for surface in model.get_surface_count():
			var role := model.surface_get_material(surface).resource_name
			var kind := 1 if role in SHINY else 2 if role in GLASS else 0
			_append(joined[kind], model.surface_get_arrays(surface), _colour(role, colours))
	var mesh := ArrayMesh.new()
	for kind in 3:
		var pile := joined[kind]
		if pile.is_empty():
			continue
		var arrays := []
		arrays.resize(Mesh.ARRAY_MAX)
		arrays[Mesh.ARRAY_VERTEX] = pile["points"]
		arrays[Mesh.ARRAY_NORMAL] = pile["normals"]
		arrays[Mesh.ARRAY_COLOR] = pile["colours"]
		arrays[Mesh.ARRAY_BONES] = pile["bones"]
		arrays[Mesh.ARRAY_WEIGHTS] = pile["weights"]
		arrays[Mesh.ARRAY_INDEX] = pile["indices"]
		mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
		mesh.surface_set_material(mesh.get_surface_count() - 1, _materials[kind])
	return mesh


static func _append(pile: Dictionary, arrays: Array, colour: Color) -> void:
	if pile.is_empty():
		pile["points"] = PackedVector3Array()
		pile["normals"] = PackedVector3Array()
		pile["colours"] = PackedColorArray()
		pile["bones"] = PackedInt32Array()
		pile["weights"] = PackedFloat32Array()
		pile["indices"] = PackedInt32Array()
	var points: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX]
	var first: int = pile["points"].size()
	var painted := PackedColorArray()
	painted.resize(points.size())
	painted.fill(colour)
	var indices: PackedInt32Array = arrays[Mesh.ARRAY_INDEX]
	for i in indices.size():
		indices[i] += first
	pile["points"].append_array(points)
	pile["normals"].append_array(arrays[Mesh.ARRAY_NORMAL])
	pile["colours"].append_array(painted)
	pile["bones"].append_array(PackedInt32Array(arrays[Mesh.ARRAY_BONES]))
	pile["weights"].append_array(PackedFloat32Array(arrays[Mesh.ARRAY_WEIGHTS]))
	pile["indices"].append_array(indices)


static func _colour(role: String, colours: Dictionary) -> Color:
	if role in GLASS:
		return Color(Color.html(colours[role]), 0.35)
	if role.ends_with("_shade"):
		return Color.html(colours[role.trim_suffix("_shade")]) * Color(SHADE, SHADE, SHADE)
	return Color.html(colours[role])
