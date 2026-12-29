class_name Look
## Colours of the 3D show.

const INK := Color("14123a")
const NIGHT := Color("0f0d29")
const SCREEN := Color("1b1f63")
const PANEL := Color("3d49c4")
const PANEL_QUIET := Color("2a3190")
const GOLD := Color("ffd23f")
const GOLD_DEEP := Color("c98a24")
const WHITE := Color("ffffff")
const SOFT := Color("c9cffb")
const GREEN := Color("4ade80")
const RED := Color("e83a55")
const RED_SOFT := Color("ff9aa8")
const BLUE := Color("2f7bf0")
const BLUE_SOFT := Color("9cc6ff")

const TEAM := {"RED": RED, "BLUE": BLUE}
const TEAM_SOFT := {"RED": RED_SOFT, "BLUE": BLUE_SOFT}
const TEAM_NAMES := {"RED": "Rot", "BLUE": "Blau"}

static var _materials := {}


## A lit surface. Equal colours share one material, which spares draw calls.
static func matte(colour: Color, roughness := 0.6) -> StandardMaterial3D:
	return _made("matte %s %s" % [colour.to_html(), roughness], colour, func(material):
		material.roughness = roughness)


## A surface that shines by itself, such as a lamp or the wall.
static func lit(colour: Color) -> StandardMaterial3D:
	return _made("lit %s" % colour.to_html(), colour, func(material):
		material.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		if colour.a < 1.0:
			material.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA)


## A beam of light: adds its colour to what is behind it.
static func beam(colour: Color) -> StandardMaterial3D:
	return _made("beam %s" % colour.to_html(), colour, func(material):
		material.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		material.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		material.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
		material.cull_mode = BaseMaterial3D.CULL_DISABLED)


static func _made(key: String, colour: Color, finish: Callable) -> StandardMaterial3D:
	if not _materials.has(key):
		var material := StandardMaterial3D.new()
		material.albedo_color = colour
		finish.call(material)
		_materials[key] = material
	return _materials[key]
