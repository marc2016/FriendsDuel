class_name Limousine
extends Node3D
## The stretch limousine that brings the guests. It looks along +x, stands on its wheels at y = 0
## and has the guest's door at the back of its left side, towards -z.

const LENGTH := 7.8
const HALF_WIDTH := 0.95
const WHEEL_RADIUS := 0.37
const AXLES: Array[float] = [-2.55, 2.5]
const DOOR_WIDTH := 1.0

const PAINT := Color("#1a1636")
const GLASS := Color("#5d7fc4")
const CHROME := Color("#dcd8ee")

var _wheels: Array[Node3D] = []
var _door := Node3D.new()
var _light_from_inside := OmniLight3D.new()


func _init() -> void:
	var body := Node3D.new()
	add_child(body)
	_build_body(body)
	_build_lamps(body)
	_build_cabin(body)
	MeshKit.bake(body)
	_build_door()
	for x in AXLES:
		for side: float in [-1.0, 1.0]:
			_wheels.append(_build_wheel(Vector3(x, WHEEL_RADIUS, side * (HALF_WIDTH - 0.14)), side))
	_light_from_inside.position = Vector3(ArrivalTimeline.LIMO_DOOR_X, 0.9, -HALF_WIDTH - 0.35)
	_light_from_inside.light_color = Color("#ffc98a")
	_light_from_inside.omni_range = 2.6
	add_child(_light_from_inside)
	open_door(0.0)


## Places the car on the street and turns its wheels by the way it has driven.
func drive_to(x: float) -> void:
	position.x = x
	for wheel in _wheels:
		wheel.rotation.z = -x / WHEEL_RADIUS


func open_door(amount: float) -> void:
	# Hinged at its front edge, like a real car door.
	_door.rotation.y = -deg_to_rad(78) * amount
	_light_from_inside.light_energy = 1.6 * amount
	_light_from_inside.visible = amount > 0.0


func _build_body(body: Node3D) -> void:
	var gloss := MeshKit.paint(PAINT, 0.16, 0.35)
	var end := LENGTH / 2
	var corners: Array[Vector3] = [Vector3(-end, 0.32, 0.12)]
	for axle in AXLES:
		corners.append_array(_arch(axle))
	corners.append_array([
		Vector3(end, 0.32, 0.14),
		Vector3(end, 0.80, 0.22),
		Vector3(2.15, 0.95, 0.3),
		Vector3(-end + 0.1, 0.97, 0.26),
	])
	MeshKit.add(body, MeshKit.extrude(MeshKit.rounded(corners), HALF_WIDTH, 0.13, 6), gloss)
	# The long cabin: glass all around below a painted roof.
	var glass := MeshKit.rounded([
		Vector3(-3.05, 0.9, 0.05), Vector3(2.35, 0.9, 0.05),
		Vector3(1.55, 1.42, 0.2), Vector3(-2.55, 1.42, 0.2),
	])
	MeshKit.add(body, MeshKit.extrude(glass, 0.8, 0.12, 5), MeshKit.paint(GLASS, 0.08, 0.5))
	var roof := MeshKit.rounded([
		Vector3(-2.6, 1.36, 0.05), Vector3(1.6, 1.36, 0.05),
		Vector3(1.52, 1.5, 0.08), Vector3(-2.52, 1.5, 0.08),
	])
	MeshKit.add(body, MeshKit.extrude(roof, 0.81, 0.045, 5), gloss)
	for x: float in [-1.95, -0.75, 0.35, 1.35]:
		for side: float in [-1.0, 1.0]:
			MeshKit.add(body, MeshKit.soft_box(Vector3(0.1, 0.5, 0.05), 0.02), gloss, Vector3(x, 1.15, side * 0.79))
	# Chrome along the sides and around the bumpers.
	var chrome := MeshKit.paint(CHROME, 0.22, 0.75)
	for side: float in [-1.0, 1.0]:
		MeshKit.add(body, MeshKit.soft_box(Vector3(LENGTH - 0.7, 0.035, 0.03), 0.012), chrome, Vector3(0, 0.64, side * (HALF_WIDTH + 0.005)))
		MeshKit.add(body, MeshKit.soft_box(Vector3(5.0, 0.03, 0.03), 0.012), chrome, Vector3(-0.4, 0.93, side * 0.85))
	for side: float in [-1.0, 1.0]:
		MeshKit.add(body, MeshKit.soft_box(Vector3(0.16, 0.13, 1.78), 0.06), chrome, Vector3(side * (end + 0.01), 0.41, 0))


# The outline of a wheel arch, from back to front.
func _arch(axle: float) -> Array[Vector3]:
	var points: Array[Vector3] = []
	var radius := WHEEL_RADIUS + 0.07
	for step in 13:
		var angle := PI - PI * step / 12
		var y := maxf(0.32, WHEEL_RADIUS + radius * sin(angle))
		points.append(Vector3(axle + radius * cos(angle), y, 0.0))
	return points


func _build_lamps(body: Node3D) -> void:
	var end := LENGTH / 2
	var chrome := MeshKit.paint(CHROME, 0.22, 0.75)
	var lens := SphereMesh.new()
	lens.radius = 0.13
	lens.height = 0.26
	lens.radial_segments = 16
	lens.rings = 8
	for side: float in [-1.0, 1.0]:
		MeshKit.add(body, lens, MeshKit.paint(Color("#fff3c4"), 0.3, 0.0, 2.2), Vector3(end - 0.06, 0.64, side * 0.66))
		MeshKit.add(body, MeshKit.soft_box(Vector3(0.08, 0.13, 0.42), 0.04), MeshKit.paint(Color("#ff3b4f"), 0.3, 0.0, 1.5), Vector3(-end + 0.0, 0.67, side * 0.62))
	for bar in 7:
		MeshKit.add(body, MeshKit.soft_box(Vector3(0.05, 0.2, 0.035), 0.012), chrome, Vector3(end, 0.63, (bar - 3) * 0.11))
	MeshKit.add(body, MeshKit.soft_box(Vector3(0.05, 0.12, 0.44), 0.02), MeshKit.paint(Color("#fff8ec"), 0.6), Vector3(-end - 0.02, 0.62, 0))
	# Two small flags on the bonnet, in the colours of both teams.
	for side: float in [-1.0, 1.0]:
		MeshKit.add(body, MeshKit.soft_box(Vector3(0.02, 0.34, 0.02), 0.008), chrome, Vector3(3.3, 1.0, side * 0.74))
		var team := Color("#ff4d5e") if side < 0 else Color("#4fa8ff")
		MeshKit.add(body, MeshKit.soft_box(Vector3(0.24, 0.14, 0.015), 0.006), MeshKit.paint(team, 0.8), Vector3(3.18, 1.1, side * 0.74))


# What the open door shows: warm light and red seats, flat behind the door panel.
func _build_cabin(body: Node3D) -> void:
	var x := ArrivalTimeline.LIMO_DOOR_X
	var z := -HALF_WIDTH - 0.004
	MeshKit.add(body, MeshKit.soft_box(Vector3(DOOR_WIDTH - 0.06, 0.5, 0.02), 0.01), MeshKit.paint(Color("#7a2338"), 0.9, 0.0, 0.5), Vector3(x, 0.66, z))
	MeshKit.add(body, MeshKit.soft_box(Vector3(0.3, 0.42, 0.03), 0.014), MeshKit.paint(Color("#e2566c"), 0.9, 0.0, 0.4), Vector3(x - 0.28, 0.68, z))
	MeshKit.add(body, MeshKit.soft_box(Vector3(0.62, 0.16, 0.035), 0.016), MeshKit.paint(Color("#f0788a"), 0.9, 0.0, 0.4), Vector3(x - 0.1, 0.55, z))
	MeshKit.add(body, MeshKit.soft_box(Vector3(DOOR_WIDTH - 0.1, 0.42, 0.02), 0.01), MeshKit.paint(Color("#ffcf8f"), 0.9, 0.0, 0.9), Vector3(x, 1.16, -0.805))


func _build_door() -> void:
	var gloss := MeshKit.paint(PAINT, 0.16, 0.35)
	_door.position = Vector3(ArrivalTimeline.LIMO_DOOR_X + DOOR_WIDTH / 2, 0, -HALF_WIDTH - 0.03)
	add_child(_door)
	var panel := Node3D.new()
	_door.add_child(panel)
	MeshKit.add(panel, MeshKit.soft_box(Vector3(DOOR_WIDTH, 0.58, 0.07), 0.03), gloss, Vector3(-DOOR_WIDTH / 2, 0.65, 0))
	MeshKit.add(panel, MeshKit.soft_box(Vector3(DOOR_WIDTH - 0.04, 0.035, 0.03), 0.012), MeshKit.paint(CHROME, 0.22, 0.75), Vector3(-DOOR_WIDTH / 2, 0.64, -0.04))
	MeshKit.add(panel, MeshKit.soft_box(Vector3(0.2, 0.04, 0.04), 0.015), MeshKit.paint(CHROME, 0.22, 0.75), Vector3(-DOOR_WIDTH + 0.17, 0.78, -0.045))
	# The window leans in with the cabin.
	var lean := atan2(0.13, 0.48)
	MeshKit.add(panel, MeshKit.soft_box(Vector3(DOOR_WIDTH - 0.04, 0.5, 0.045), 0.02), gloss, Vector3(-DOOR_WIDTH / 2, 1.15, 0.085), Vector3(lean, 0, 0))
	MeshKit.add(panel, MeshKit.soft_box(Vector3(DOOR_WIDTH - 0.18, 0.37, 0.055), 0.02), MeshKit.paint(GLASS, 0.08, 0.5), Vector3(-DOOR_WIDTH / 2, 1.15, 0.083), Vector3(lean, 0, 0))
	MeshKit.bake(panel)


func _build_wheel(at: Vector3, side: float) -> Node3D:
	var wheel := Node3D.new()
	wheel.position = at
	add_child(wheel)
	var turned := Vector3(side * PI / 2, 0, 0)
	var r := WHEEL_RADIUS
	var tyre := MeshKit.lathe([
		Vector2(0.0, -0.11), Vector2(r - 0.05, -0.11), Vector2(r - 0.01, -0.08), Vector2(r, -0.03),
		Vector2(r, 0.03), Vector2(r - 0.01, 0.08), Vector2(r - 0.05, 0.11), Vector2(r - 0.13, 0.11), Vector2(0, 0.09),
	], 28)
	MeshKit.add(wheel, tyre, MeshKit.paint(Color("#17141f"), 0.85), Vector3.ZERO, turned)
	var white := MeshKit.lathe([Vector2(r - 0.07, 0.112), Vector2(r - 0.1, 0.118), Vector2(r - 0.13, 0.112)], 28)
	MeshKit.add(wheel, white, MeshKit.paint(Color("#fff8ec"), 0.6), Vector3.ZERO, turned)
	var chrome := MeshKit.paint(CHROME, 0.22, 0.75)
	MeshKit.add(wheel, MeshKit.lathe([Vector2(0.07, 0.1), Vector2(0.05, 0.15), Vector2(0, 0.16)], 16), chrome, Vector3.ZERO, turned)
	for spoke in 5:
		var angle := TAU * spoke / 5
		MeshKit.add(wheel, MeshKit.soft_box(Vector3(0.19, 0.055, 0.03), 0.014), chrome, Vector3(cos(angle) * 0.13, sin(angle) * 0.13, side * 0.112), Vector3(0, 0, angle))
	MeshKit.bake(wheel)
	return wheel
