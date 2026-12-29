class_name Photographer
extends Node3D
## One of the photographers behind the ropes, camera at the eye, looking towards -x or +x.

var _flash := MeshInstance3D.new()
var _light := OmniLight3D.new()


func _init(coat: Color, hair: Color, hat: bool) -> void:
	var body := Node3D.new()
	add_child(body)
	var trousers := MeshKit.paint(Color("#2e2b5e"), 0.9)
	var skin := MeshKit.paint(Color("#f2b48a"), 0.75)
	var cloth := MeshKit.paint(coat, 0.85)
	for side: float in [-1.0, 1.0]:
		MeshKit.add(body, _capsule(0.09, 0.72), trousers, Vector3(side * 0.13, 0.38, 0))
		MeshKit.add(body, MeshKit.soft_box(Vector3(0.16, 0.1, 0.28), 0.045), MeshKit.paint(Color("#1d1a2b"), 0.8), Vector3(side * 0.13, 0.05, 0.05))
		# The arms hold the camera up to the face.
		MeshKit.add(body, MeshKit.tube([Vector3(side * 0.27, 1.12, 0), Vector3(side * 0.34, 0.98, 0.16), Vector3(side * 0.26, 1.1, 0.3), Vector3(side * 0.13, 1.33, 0.36)], 0.065), cloth)
		MeshKit.add(body, _ball(0.075), skin, Vector3(side * 0.13, 1.36, 0.37))
	MeshKit.add(body, MeshKit.lathe([Vector2(0, 0.62), Vector2(0.24, 0.62), Vector2(0.29, 0.72), Vector2(0.28, 0.95), Vector2(0.25, 1.12), Vector2(0.14, 1.22), Vector2(0, 1.23)]), cloth)
	MeshKit.add(body, _ball(0.24), skin, Vector3(0, 1.42, 0))
	MeshKit.add(body, MeshKit.lathe([Vector2(0.253, -0.02), Vector2(0.25, 0.08), Vector2(0.19, 0.18), Vector2(0.1, 0.24), Vector2(0, 0.255)]), MeshKit.paint(hair, 0.9), Vector3(0, 1.42, -0.015), Vector3(-0.3, 0, 0))
	if hat:
		MeshKit.add(body, MeshKit.lathe([Vector2(0.36, 0), Vector2(0.37, 0.02), Vector2(0.24, 0.05), Vector2(0.22, 0.17), Vector2(0.16, 0.22), Vector2(0, 0.22)]), MeshKit.paint(Color("#3a3560"), 0.85), Vector3(0, 1.55, -0.03), Vector3(-0.12, 0, 0))
	var dark := MeshKit.paint(Color("#262338"), 0.45)
	MeshKit.add(body, MeshKit.soft_box(Vector3(0.3, 0.19, 0.12), 0.035), dark, Vector3(0, 1.43, 0.31))
	MeshKit.add(body, MeshKit.lathe([Vector2(0.075, 0), Vector2(0.085, 0.12), Vector2(0.06, 0.13), Vector2(0, 0.11)], 14), dark, Vector3(0, 1.42, 0.36), Vector3(PI / 2, 0, 0))
	MeshKit.add(body, MeshKit.soft_box(Vector3(0.16, 0.09, 0.07), 0.02), MeshKit.paint(Color("#d8d4ec"), 0.4), Vector3(0, 1.57, 0.32))
	MeshKit.bake(body)

	var glare := QuadMesh.new()
	glare.size = Vector2(1.5, 1.5)
	_flash.mesh = glare
	_flash.material_override = _glare_material()
	_flash.position = Vector3(0, 1.58, 0.42)
	add_child(_flash)
	_light.position = Vector3(0, 1.6, 0.6)
	_light.light_color = Color("#fff8dc")
	_light.omni_range = 5.0
	add_child(_light)
	flash(0.0)


## How brightly the camera flashes, from 0 to 1.
func flash(amount: float) -> void:
	_flash.visible = amount > 0.0
	_light.visible = amount > 0.0
	_light.light_energy = 3.0 * amount
	_flash.scale = Vector3.ONE * (0.6 + 0.4 * amount)


static func _capsule(radius: float, height: float) -> CapsuleMesh:
	var mesh := CapsuleMesh.new()
	mesh.radius = radius
	mesh.height = height
	mesh.radial_segments = 14
	mesh.rings = 4
	return mesh


static func _ball(radius: float) -> SphereMesh:
	var mesh := SphereMesh.new()
	mesh.radius = radius
	mesh.height = radius * 2
	mesh.radial_segments = 20
	mesh.rings = 10
	return mesh


static func _glare_material() -> StandardMaterial3D:
	var gradient := Gradient.new()
	gradient.offsets = PackedFloat32Array([0.0, 0.18, 0.45, 1.0])
	gradient.colors = PackedColorArray([Color.WHITE, Color(1, 0.98, 0.85, 0.9), Color(1, 0.95, 0.75, 0.25), Color(1, 0.95, 0.75, 0)])
	var glow := GradientTexture2D.new()
	glow.gradient = gradient
	glow.fill = GradientTexture2D.FILL_RADIAL
	glow.fill_from = Vector2(0.5, 0.5)
	glow.fill_to = Vector2(1.0, 0.5)
	glow.width = 128
	glow.height = 128
	var material := StandardMaterial3D.new()
	material.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	material.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	material.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
	material.billboard_mode = BaseMaterial3D.BILLBOARD_ENABLED
	material.billboard_keep_scale = true
	material.albedo_texture = glow
	return material
