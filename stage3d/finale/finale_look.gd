class_name FinaleLook
## Materials of the finale beside those of the kit.

const GOLD_LIGHT := Color("ffe9a3")
const VELVET := Color("7a2350")

static var _gold: StandardMaterial3D


## Polished gold. The studio has no surroundings that could mirror in it, so it shines a little itself.
static func gold() -> StandardMaterial3D:
	if not _gold:
		_gold = StandardMaterial3D.new()
		_gold.albedo_color = Color("ffc94a")
		_gold.roughness = 0.25
		_gold.metallic = 0.3
		_gold.metallic_specular = 0.9
		_gold.rim_enabled = true
		_gold.rim = 0.5
		_gold.emission_enabled = true
		_gold.emission = Color("c47a1c")
		_gold.emission_energy_multiplier = 0.35
	return _gold


static func ring(radius: float, thickness: float, material: Material) -> MeshInstance3D:
	var shape := TorusMesh.new()
	shape.inner_radius = radius - thickness
	shape.outer_radius = radius + thickness
	shape.rings = 48
	shape.ring_segments = 8
	return Shapes.node(shape, material)
