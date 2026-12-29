class_name FinaleDummy
extends Node3D
## A stand-in for a player until the figures of issue 424 are there.

var _arms: Array[Node3D] = []


static func for_player(_player: Dictionary, team: String) -> Node3D:
	return FinaleDummy.new(team)


func _init(team := "RED") -> void:
	var clothes := FinaleLook.paint(FinaleLook.team_colour(team), 0.6)
	var skin := FinaleLook.paint(Color("e8b48c"), 0.6)
	var trousers := FinaleLook.paint(Color("33405e"), 0.7)
	_capsule(0.21, 0.62, Vector3(0, 0.83, 0), clothes, self)
	for side in [-1.0, 1.0]:
		_capsule(0.085, 0.6, Vector3(0.1 * side, 0.3, 0), trousers, self)
		var shoulder := Node3D.new()
		shoulder.position = Vector3(0.23 * side, 1.02, 0)
		shoulder.set_meta("side", side)
		add_child(shoulder)
		_arms.append(shoulder)
		_capsule(0.06, 0.5, Vector3(0, -0.2, 0), clothes, shoulder)
	var head := SphereMesh.new()
	head.radius = 0.24
	head.height = 0.48
	var ball := FinaleLook.mesh(head, skin)
	ball.position.y = 1.34
	add_child(ball)
	set_pose("idle")


func set_pose(pose: String) -> void:
	var lifted: float = {"cheer": 2.5, "lift": 2.9}.get(pose, 0.2)
	for arm in _arms:
		arm.rotation.z = lifted * float(arm.get_meta("side"))


func _capsule(radius: float, height: float, place: Vector3, material: Material, on: Node3D) -> void:
	var shape := CapsuleMesh.new()
	shape.radius = radius
	shape.height = height
	var node := FinaleLook.mesh(shape, material)
	node.position = place
	on.add_child(node)
