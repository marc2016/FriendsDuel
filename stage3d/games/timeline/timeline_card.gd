class_name TimelineCard
extends Node3D
## A card of the timeline: a plate with a picture made of small blocks, its title and its year.
## card_pictures.json holds the pictures of the page (web/src/rounds/timeline/cards); a web test
## keeps them equal.

const PICTURES := preload("res://games/timeline/card_pictures.json")
const CELLS := 12.0

static var _blocks := {}


func build(size: Vector2, title: String, year: String, icon: String, gold: bool) -> void:
	if gold:
		add_child(Shapes.node(Shapes.plate(Vector3(size.x, size.y, 0.08), size.x * 0.1, 0.03), Look.matte(Look.GOLD), Vector3(0, 0, 0.03)))
	var edge := size.x * 0.05 if gold else 0.0
	add_child(Shapes.node(Shapes.plate(Vector3(size.x - edge, size.y - edge, 0.1), size.x * 0.1, 0.03), Look.matte(Look.PANEL), Vector3(0, 0, 0.05)))
	var year_high := size.y * 0.17
	var side := minf(size.x * 0.62, size.y * 0.36)
	var top := size.y / 2.0
	var drawn := picture(icon, side)
	drawn.position = Vector3(0, top - size.y * 0.05 - side / 2.0, 0.1)
	add_child(drawn)
	add_child(Shapes.node(Shapes.plate(Vector3(size.x * 0.9, year_high, 0.03), year_high * 0.25, 0.01), Look.matte(Look.INK), Vector3(0, -top + size.y * 0.04 + year_high / 2.0, 0.11)))
	PictureGame.write(self, Vector2(0, -top + size.y * 0.04 + year_high / 2.0), Vector2(size.x * 0.84, year_high * 0.82), year, Look.GOLD, HORIZONTAL_ALIGNMENT_CENTER, 1, 0.14)
	var upper := top - size.y * 0.08 - side
	var lower := -top + size.y * 0.06 + year_high
	PictureGame.write(self, Vector2(0, (upper + lower) / 2.0), Vector2(size.x * 0.9, (upper - lower) * 0.94), title, Look.WHITE, HORIZONTAL_ALIGNMENT_CENTER, 4, 0.12)


## The picture as blocks, `side` wide and high; all blocks together are one draw call.
static func picture(icon: String, side: float) -> Node3D:
	var node := MultiMeshInstance3D.new()
	if not _blocks.has(icon):
		_blocks[icon] = _made_of(PICTURES.data.get(icon, []))
	node.multimesh = _blocks[icon]
	node.material_override = _painted()
	node.scale = Vector3(side, side, minf(side, 0.7) * 0.8)
	return node


static func _made_of(rects: Array) -> MultiMesh:
	var many := MultiMesh.new()
	many.transform_format = MultiMesh.TRANSFORM_3D
	many.use_colors = true
	many.mesh = Shapes.box(Vector3.ONE)
	many.instance_count = rects.size()
	for i in rects.size():
		var rect: Array = rects[i]
		var size := Vector3(rect[2], rect[3], 1.2) / CELLS
		var middle := Vector3(rect[0] + rect[2] / 2.0 - CELLS / 2.0, CELLS / 2.0 - rect[1] - rect[3] / 2.0, 0.6) / CELLS
		many.set_instance_transform(i, Transform3D(Basis.from_scale(size), middle))
		many.set_instance_color(i, Color(str(rect[4])))
	return many


static func _painted() -> StandardMaterial3D:
	var material: StandardMaterial3D = Look.matte(Color.WHITE, 0.55)
	if not material.vertex_color_use_as_albedo:
		material = material.duplicate()
		material.vertex_color_use_as_albedo = true
		material.vertex_color_is_srgb = true
	return material
