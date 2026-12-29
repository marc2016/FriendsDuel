class_name FinaleLook
extends RefCounted
## Colours and materials that the pieces of the finale share.

const GOLD := Color("ffc94a")
const GOLD_LIGHT := Color("ffe9a3")
const GOLD_DARK := Color("c47a1c")
const NIGHT := Color("2a1740")
const TEAMS := {"RED": Color("ff3b4f"), "BLUE": Color("2fa8ff")}


static func team_colour(team: String) -> Color:
	return TEAMS.get(team, GOLD)


## Glossy paint. A little light of its own keeps it readable where no lamp reaches.
static func paint(colour: Color, roughness := 0.45, glow := 0.06) -> StandardMaterial3D:
	var material := StandardMaterial3D.new()
	material.albedo_color = colour
	material.roughness = roughness
	if glow > 0.0:
		material.emission_enabled = true
		material.emission = colour
		material.emission_energy_multiplier = glow
	return material


static func gold() -> StandardMaterial3D:
	var material := paint(GOLD, 0.24, 0.16)
	material.metallic = 0.55
	material.metallic_specular = 0.9
	material.rim_enabled = true
	material.rim = 0.5
	return material


## A strip of light, bright enough to glow.
static func neon(colour: Color, energy := 1.6) -> StandardMaterial3D:
	var material := StandardMaterial3D.new()
	material.albedo_color = colour.darkened(0.3)
	material.emission_enabled = true
	material.emission = colour
	material.emission_energy_multiplier = energy
	return material


static func mesh(shape: Mesh, material: Material) -> MeshInstance3D:
	var node := MeshInstance3D.new()
	node.mesh = shape
	node.material_override = material
	return node


## A flat round slab whose top lies at [param top].
static func disc(radius: float, height: float, top: float, material: Material) -> MeshInstance3D:
	var shape := CylinderMesh.new()
	shape.top_radius = radius
	shape.bottom_radius = radius
	shape.height = height
	shape.radial_segments = 48
	shape.rings = 1
	var node := mesh(shape, material)
	node.position.y = top - height / 2.0
	return node


static func ring(radius: float, thickness: float, material: Material) -> MeshInstance3D:
	var shape := TorusMesh.new()
	shape.inner_radius = radius - thickness
	shape.outer_radius = radius + thickness
	shape.rings = 48
	shape.ring_segments = 8
	return mesh(shape, material)
