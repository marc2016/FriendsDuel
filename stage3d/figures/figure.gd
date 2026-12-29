class_name Figure
extends Node3D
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
	return figure


static func host() -> Figure:
	var figure := Figure.new()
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
