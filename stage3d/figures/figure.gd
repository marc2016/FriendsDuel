class_name Figure
extends Node3D
<<<<<<< HEAD
## A figure of the show: a player's avatar, the robot of a bot, or the host. See README.md.

signal finished(movement: String)

const MOVEMENTS: Array[String] = [
	"stand", "walk", "sit", "wave", "cheer", "shocked", "sad", "lift"
]
const MOODS: Array[String] = ["idle", "happy", "shocked", "sad"]
## Metres per second at which the feet of `walk` do not slide.
const WALK_SPEED := 1.0
const RUN_SPEED := 4.0
## From this pace on, a figure runs instead of walking.
const RUNS_FROM := 2.0
const SEAT_HEIGHT := 0.45

const FACES := {"wave": "happy", "cheer": "happy", "lift": "happy", "shocked": "shocked", "sad": "sad"}
const GETS_UP: Array[String] = ["stand", "walk"]
## Movements in which the arms hang beside the body and have to keep clear of it.
const ARMS_DOWN: Array[String] = ["stand", "walk", "sit", "wave", "sad"]
## What the builds change on the shared skeleton: how far shoulders and legs move out (metres)
## and how far hanging arms are held away from the body (degrees).
const BUILDS := {
	"SLIM": {"shoulders": -0.030, "arms": 0.0, "legs": -0.012},
	"MEDIUM": {"shoulders": 0.0, "arms": 0.0, "legs": 0.0},
	"STURDY": {"shoulders": 0.045, "arms": 3.0, "legs": 0.012},
	"ROUND": {"shoulders": 0.060, "arms": 20.0, "legs": 0.030},
	"ROBOT": {"shoulders": 0.060, "arms": 0.0, "legs": 0.010},
}

var mood := "idle":
	set(value):
		mood = value if value in MOODS else "idle"
		_show_face(mood)

## How many times faster than WALK_SPEED `walk` is; a quick figure runs.
var pace := 1.0:
	set(value):
		pace = maxf(value, 0.1)
		if _movement == "walk":
			_start("walk", 0.15)

var _build := "MEDIUM"
var _is_host := false
var _seated := false
var _movement := ""
var _before := ""
var _once_left := 0.0
var _blink_in := randf_range(1.0, 5.0)
var _blinking := false
var _arms_out := 0.0
var _arms_tween: Tween

var _skeleton: Skeleton3D
var _body: MeshInstance3D
var _face: MeshInstance3D
var _microphone: MeshInstance3D
var _player: AnimationPlayer
var _grip: BoneAttachment3D
var _held: Node3D


static func of_avatar(avatar: Dictionary, team := "") -> Figure:
	var figure := Figure.new()
	figure._assemble()
	figure.dress(avatar, team)
	figure.play("stand", 0.0)
=======
## Placeholder of the real figures (issue 424), with the same functions. Metres, origin between the
## feet, looking towards +Z.

const SKINS := {
	"PORCELAIN": "ffe6d5", "LIGHT": "ffd9b8", "BEIGE": "f2c29a", "TAN": "d79a6a", "BROWN": "a8714a",
	"DEEP": "6b4430", "SKY": "8ecbff", "MINT": "93e6c0", "LILAC": "c9a8ff", "GOLD": "ffd23f",
}

var mood := "idle"
var _arms: Array[Node3D] = []
var _movement := "stand"
var _once_until := 0.0
var _once := ""


static func of_avatar(avatar: Dictionary, team: String) -> Figure:
	var figure := Figure.new()
	figure.dress(avatar, team)
>>>>>>> origin/423-add-a-3d-show-look-with-godot-starting-with-the-survey-board
	return figure


static func host() -> Figure:
	var figure := Figure.new()
<<<<<<< HEAD
	figure._is_host = true
	figure._assemble()
	figure._body.mesh = FigureKit.host_mesh()
	figure._microphone = figure._add_mesh(FigureKit.microphone_mesh())
	figure._fit_skeleton("MEDIUM")
	figure.play("stand", 0.0)
	return figure


func dress(avatar: Dictionary, team := "") -> void:
	if _is_host:
		return
	_body.mesh = FigureKit.avatar_mesh(avatar, team)
	var build := str(avatar.get("build", ""))
	_fit_skeleton(build if BUILDS.has(build) else "MEDIUM")
	_show_face(mood)


func play(movement: String, blend := 0.25) -> void:
	_once_left = 0.0
	_start(movement, blend)


func play_once(movement: String) -> void:
	if not movement in MOVEMENTS:
		push_warning("A figure has no movement '%s'" % movement)
		return
	# A second movement during the first still goes back to the lasting one.
	if _once_left <= 0.0:
		_before = _movement
	_start(movement, 0.2)
	_once_left = _player.current_animation_length / _player.speed_scale


func hold(node: Node3D) -> Node3D:
	var held := _held
	if held:
		_grip.remove_child(held)
	_held = node
	if node:
		if node.get_parent():
			node.get_parent().remove_child(node)
		_grip.add_child(node)
		node.transform = Transform3D.IDENTITY
	_show_microphone()
	return held


func _process(delta: float) -> void:
	if _once_left > 0.0:
		_once_left -= delta
		if _once_left <= 0.0:
			var done := _movement
			_start(_before if _before else "stand", 0.25)
			finished.emit(done)
	_blink_in -= delta
	if _blink_in <= 0.0:
		_blinking = not _blinking
		_blink_in = 0.12 if _blinking else randf_range(2.0, 6.0)
		if mood == "idle":
			_show_face("blink" if _blinking else "idle")


func _assemble() -> void:
	_skeleton = FigureKit.new_skeleton()
	add_child(_skeleton)
	_body = _add_mesh(null)
	_face = _add_mesh(null)
	_grip = BoneAttachment3D.new()
	_skeleton.add_child(_grip)
	_grip.bone_name = "hold"
	_player = AnimationPlayer.new()
	add_child(_player)
	_player.add_animation_library("", FigureKit.movements())


func _add_mesh(mesh: Mesh) -> MeshInstance3D:
	var part := MeshInstance3D.new()
	part.mesh = mesh
	part.skin = FigureKit.skin()
	_skeleton.add_child(part)
	part.skeleton = NodePath("..")
	# The bounds of the resting body do not cover raised arms and the seat.
	part.custom_aabb = AABB(Vector3(-0.8, -0.1, -0.9), Vector3(1.6, 2.4, 1.7))
	return part


func _fit_skeleton(build: String) -> void:
	_build = build
	for side: Array in [[".L", 1.0], [".R", -1.0]]:
		for joint: Array in [["shoulder", "shoulders"], ["upper_leg", "legs"]]:
			var bone := _skeleton.find_bone(joint[0] + side[0])
			var place := _skeleton.get_bone_rest(bone).origin
			place.x += float(side[1]) * float(BUILDS[build][joint[1]])
			_skeleton.set_bone_pose_position(bone, place)
	_hold_arms_out(_arms_out)


func _hold_arms_out(share: float) -> void:
	_arms_out = share
	var angle := deg_to_rad(float(BUILDS[_build]["arms"])) * share
	_skeleton.set_bone_pose_rotation(
		_skeleton.find_bone("shoulder.L"), Quaternion(Vector3.BACK, angle)
	)
	_skeleton.set_bone_pose_rotation(
		_skeleton.find_bone("shoulder.R"), Quaternion(Vector3.BACK, -angle)
	)


func _start(movement: String, blend: float) -> void:
	if not movement in MOVEMENTS:
		push_warning("A figure has no movement '%s'" % movement)
		return
	_movement = movement
	if movement == "sit":
		_seated = true
	elif movement in GETS_UP:
		_seated = false
	_show_microphone()
	mood = FACES.get(movement, "idle")
	var clip := _clip_for(movement)
	_player.speed_scale = _speed_of(clip)
	if _player.current_animation != clip:
		_player.play(clip, blend)
		if blend == 0.0:
			_player.advance(0.0)
		if movement == "stand" or movement == "sit":
			# A group of figures does not breathe in step.
			_player.seek(randf() * _player.current_animation_length)
	var arms_out := 1.0 if movement in ARMS_DOWN else 0.0
	if _arms_tween:
		_arms_tween.kill()
	if blend > 0.0 and is_inside_tree():
		_arms_tween = create_tween()
		_arms_tween.tween_method(_hold_arms_out, _arms_out, arms_out, blend)
	else:
		_hold_arms_out(arms_out)


func _clip_for(movement: String) -> String:
	var clip := movement
	if movement == "walk" and pace >= RUNS_FROM:
		clip = "run"
	if _seated and movement != "sit":
		clip = "sit_" + movement
	if _is_host and _microphone.visible and _player.has_animation("host_" + clip):
		clip = "host_" + clip
	return clip


func _speed_of(clip: String) -> float:
	if clip.ends_with("walk"):
		return pace
	return pace * WALK_SPEED / RUN_SPEED if clip.ends_with("run") else 1.0


## The host puts the microphone away while the hands are needed.
func _show_microphone() -> void:
	if _microphone:
		_microphone.visible = _held == null and _movement != "lift"


func _show_face(face: String) -> void:
	if _face:
		_face.mesh = FigureKit.face_mesh(face, _build == "ROBOT")
=======
	figure._build(Color("ffd9b8"), Color("2a2a5a"), Look.GOLD)
	return figure


func dress(avatar: Dictionary, team: String) -> void:
	for part in get_children():
		part.queue_free()
	_arms.clear()
	var skin := Color(SKINS.get(avatar.get("skin", ""), "d79a6a"))
	if avatar.get("build") == "ROBOT":
		skin = Color("a9b6c9")
	_build(skin, Look.PANEL, Look.TEAM.get(team, Look.GOLD))


func play(movement: String, _blend := 0.25) -> void:
	_movement = movement


func play_once(movement: String) -> void:
	_once = movement
	_once_until = Time.get_ticks_msec() / 1000.0 + 1.6


func _build(skin: Color, top: Color, scarf: Color) -> void:
	var trousers := Look.matte(Look.INK)
	for side in [-1, 1]:
		add_child(Shapes.node(Shapes.rod(0.09, 0.08, 0.5), trousers, Vector3(side * 0.12, 0.25, 0)))
		var arm := Node3D.new()
		arm.position = Vector3(side * 0.27, 1.0, 0)
		arm.add_child(Shapes.node(Shapes.rod(0.07, 0.06, 0.45), Look.matte(top), Vector3(0, -0.2, 0)))
		arm.add_child(Shapes.node(Shapes.ball(0.08), Look.matte(skin), Vector3(0, -0.45, 0)))
		add_child(arm)
		_arms.append(arm)
	add_child(Shapes.node(Shapes.rod(0.2, 0.24, 0.6), Look.matte(top), Vector3(0, 0.78, 0)))
	add_child(Shapes.node(Shapes.rod(0.17, 0.2, 0.1), Look.matte(scarf), Vector3(0, 1.1, 0)))
	add_child(Shapes.node(Shapes.ball(0.27), Look.matte(skin), Vector3(0, 1.36, 0)))
	for side in [-1, 1]:
		add_child(Shapes.node(Shapes.ball(0.035), Look.matte(Look.INK), Vector3(side * 0.1, 1.4, 0.25)))


func _process(_delta: float) -> void:
	var now := Time.get_ticks_msec() / 1000.0
	var movement := _once if now < _once_until else _movement
	var raised := 0.0
	if movement in ["cheer", "wave", "shocked", "lift"]:
		raised = 2.6 + sin(now * 12.0) * 0.25
	for i in _arms.size():
		var side := -1 if i == 0 else 1
		var up := raised if movement != "wave" or i == 1 else 0.0
		_arms[i].rotation.z = side * (0.12 + up)
>>>>>>> origin/423-add-a-3d-show-look-with-godot-starting-with-the-survey-board
