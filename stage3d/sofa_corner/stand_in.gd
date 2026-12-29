## A plain figure that keeps the places of the real ones (#424) until they are there. It knows the
## same calls, so that only CornerPeople has to choose.
class_name StandIn
extends Node3D

const TEAM := {"RED": Color("#f0626c"), "BLUE": Color("#5498f0"), "": Color("#ffcf6b")}
const SKIN := Color("#ecc0a0")
const TROUSERS := Color("#2b2a4a")

var mood := "idle"
var _movement := "stand"
var _legs: Array[Node3D] = []
var _arms: Array[Node3D] = []
var _trunk: Node3D
var _time := 0.0


func _init(team: String) -> void:
	_trunk = Node3D.new()
	add_child(_trunk)
	var trunk := CornerMesh.new()
	trunk.box(Vector3(0.0, 0.3, 0.0), Vector3(0.46, 0.62, 0.3), TEAM[team], 0.14)
	trunk.box(Vector3(0.0, 0.85, 0.0), Vector3(0.46, 0.46, 0.42), SKIN, 0.2)
	for side: float in [-1.0, 1.0]:
		trunk.box(Vector3(side * 0.09, 0.88, 0.2), Vector3(0.06, 0.09, 0.04), TROUSERS, 0.02)
	_add_mesh(_trunk, trunk)
	for side: float in [-1.0, 1.0]:
		_arms.append(_limb(_trunk, Vector3(side * 0.27, 0.5, 0.0), 0.44, 0.13, TEAM[team]))
		_legs.append(_limb(self, Vector3(side * 0.12, 0.55, 0.0), 0.55, 0.17, TROUSERS))


func play(movement: String, _blend := 0.25) -> void:
	_movement = movement


func _process(delta: float) -> void:
	_time += delta
	var sits := _movement in ["sit", "wave_sitting"]
	var step := sin(_time * 14.0) * 0.7 if _movement == "walk" else 0.0
	_trunk.position = Vector3(0.0, 0.45 if sits else 0.55, -0.35 if sits else 0.0)
	for i in 2:
		var side := 1.0 if i == 0 else -1.0
		_legs[i].position = Vector3(-side * 0.12, 0.5 if sits else 0.55, -0.35 if sits else 0.0)
		_legs[i].rotation.x = -1.25 if sits else side * step
		_arms[i].rotation.x = -0.5 if sits else -side * step
		_arms[i].rotation.z = 0.0
	if _movement == "wave" or _movement == "cheer":
		_arms[1].rotation = Vector3(0.0, 0.0, 2.6 + sin(_time * 10.0) * 0.3)


func _limb(parent: Node3D, at: Vector3, length: float, wide: float, colour: Color) -> Node3D:
	var joint := Node3D.new()
	joint.position = at
	var mesh := CornerMesh.new()
	mesh.box(Vector3(0.0, -length / 2.0, 0.0), Vector3(wide, length, wide), colour, wide / 2.2)
	_add_mesh(joint, mesh)
	parent.add_child(joint)
	return joint


func _add_mesh(parent: Node3D, mesh: CornerMesh) -> void:
	var part := MeshInstance3D.new()
	part.mesh = mesh.build(CornerMesh.lit())
	parent.add_child(part)
