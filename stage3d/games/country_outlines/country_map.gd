class_name CountryMap3d
extends Node3D
## The shape to guess as a golden block on a radar; the hints add sea, neighbours and the place.

# The size of every map, as in OutlineMap.java.
const COLUMNS := 200
const ROWS := 150
const FINENESS := 6.0
const RADAR := "#232a86"
const RADAR_LINE := "#4450c8"
const SEA := "#1d5fae"
const WAVE := "#3b82d6"
const LAND := "#6f62b8"
const BORDER := "#b9b0ee"
const SHAPE := "#ffd23f"
const SHAPE_EDGE := "#fff3c4"
const SOLVED := "#4ade80"
const SOLVED_EDGE := "#ecfff3"

var size := Vector2(4.0, 3.0)

var _ground: MeshInstance3D
var _block := Node3D.new()
var _marks := Node3D.new()
var _drawn_ground := []
var _drawn_block := []
var _outlines: Array[PackedVector2Array] = []
var _outlined := ""


func _init() -> void:
	add_child(_block)
	add_child(_marks)


func fit(room: Vector2) -> void:
	var ratio := float(COLUMNS) / ROWS
	size = Vector2(minf(room.x, room.y * ratio), minf(room.y, room.x / ratio))
	_drawn_ground = []
	_drawn_block = []


func show_map(view: Dictionary) -> void:
	var ground := [view.land, view.borders]
	if ground != _drawn_ground:
		_drawn_ground = ground
		_draw_ground(view.land, view.borders)
	var solved: bool = view.solution != null
	var block := [view.outline, solved]
	if block != _drawn_block:
		_drawn_block = block
		_draw_block(view.outline, solved)
	_draw_marks(view)


func block() -> Node3D:
	return _block


func _draw_ground(land: Variant, borders: Variant) -> void:
	if _ground:
		_ground.queue_free()
	var elements := '<rect width="%d" height="%d" fill="%s"/>' % [COLUMNS, ROWS, RADAR if land == null else SEA]
	if land == null:
		var lines := ""
		for x in range(10, COLUMNS, 20):
			lines += "M%d 0V%d" % [x, ROWS]
		for y in range(15, ROWS, 20):
			lines += "M0 %dH%d" % [y, COLUMNS]
		elements += '<path d="%s" stroke="%s" stroke-width="0.6" fill="none"/>' % [lines, RADAR_LINE]
		for radius in [30, 60, 90]:
			elements += '<circle cx="100" cy="75" r="%d" stroke="%s" stroke-width="0.6" fill="none"/>' % [radius, RADAR_LINE]
	else:
		var waves := ""
		for y in range(5, ROWS, 9):
			for x in range((y % 2) * 7 + 2, COLUMNS, 15):
				waves += "M%d %dq2 -1.6 4 0" % [x, y]
		elements += '<path d="%s" stroke="%s" stroke-width="0.8" fill="none" stroke-linecap="round"/>' % [waves, WAVE]
		var around := CellShapes.outlines(cells_of(land), COLUMNS, ROWS)
		elements += CellShapes.svg_path(around, 'fill="%s" stroke="%s" stroke-width="0.8"' % [LAND, BORDER])
		elements += CellShapes.svg_path(CellShapes.outlines(cells_of(borders), COLUMNS, ROWS), 'fill="%s" stroke="%s" stroke-width="0.7"' % [BORDER, BORDER])
	_ground = CellShapes.sheet(CellShapes.picture(elements, COLUMNS, ROWS, FINENESS), size, false)
	_ground.position.z = 0.012
	add_child(_ground)


func _draw_block(outline: Variant, solved: bool) -> void:
	PictureGame.clear(_block)
	if outline == null:
		return
	if outline != _outlined:
		_outlined = outline
		_outlines = CellShapes.outlines(cells_of(outline), COLUMNS, ROWS)
	var height := size.y * 0.07
	var shade := Color(SOLVED if solved else SHAPE).darkened(0.45)
	var walls := Shapes.node(CellShapes.walls(_outlines, COLUMNS, ROWS, size, height), _both_sides(shade))
	_block.add_child(walls)
	var looks := 'fill="%s" stroke="%s" stroke-width="1.2"' % [SOLVED if solved else SHAPE, SOLVED_EDGE if solved else SHAPE_EDGE]
	var top := CellShapes.sheet(CellShapes.picture(CellShapes.svg_path(_outlines, looks), COLUMNS, ROWS, FINENESS), size, true)
	top.position.z = height
	_block.add_child(top)
	_block.position.z = 0.014


static func _both_sides(colour: Color) -> StandardMaterial3D:
	var material: StandardMaterial3D = Look.matte(colour).duplicate()
	material.cull_mode = BaseMaterial3D.CULL_DISABLED
	return material


func _draw_marks(view: Dictionary) -> void:
	PictureGame.clear(_marks)
	var height := size.y * 0.07 + 0.02
	var line := size.y * 0.085
	if view.place != null:
		var x: float = (view.place.x + 0.5) / COLUMNS
		var y: float = (view.place.y + 0.5) / ROWS
		var at := Vector3((x - 0.5) * size.x, (0.5 - y) * size.y, height)
		var pin := MapNeedle.new(Look.RED, size.y * 0.035)
		pin.position = at
		_marks.add_child(pin)
		if view.place.get("name"):
			var wide := size.x * 0.4
			var side := -1.0 if x > 0.5 else 1.0
			var plate := PictureGame.sign_of(_marks, Vector2.ZERO, Vector2(wide, line), view.place.name, Look.INK)
			# The plate is as wide as its words, so its edge is known only now.
			var half: float = (plate.get_child(1) as MeshInstance3D).get_aabb().size.x / 2.0
			plate.position = Vector3(
				at.x + side * (half + size.y * 0.06),
				clampf(at.y, -size.y / 2.0 + line, size.y / 2.0 - line),
				height
			)
	if view.firstLetter != null and view.solution == null:
		var hint := PictureGame.sign_of(_marks, Vector2.ZERO, Vector2(size.x * 0.5, line * 1.1), "Beginnt mit %s" % view.firstLetter, Look.INK, Look.GOLD)
		var half: float = (hint.get_child(1) as MeshInstance3D).get_aabb().size.x / 2.0
		hint.position = Vector3(-size.x / 2.0 + half + line * 0.3, size.y / 2.0 - line * 0.9, height)


## The cells of a layer from its run lengths, which begin with the cells that are not set.
static func cells_of(layer: Variant) -> PackedByteArray:
	var cells := PackedByteArray()
	cells.resize(COLUMNS * ROWS)
	if layer == null:
		return cells
	var at := 0
	var set_now := false
	for run in str(layer).split(" ", false):
		var length := int(run)
		if set_now:
			for i in range(at, mini(at + length, cells.size())):
				cells[i] = 1
		at += length
		set_now = not set_now
	return cells
