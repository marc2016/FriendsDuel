class_name GermanyRelief
extends Node3D
## Germany as a raised relief between its sea and its neighbours, without any names.
## germany_grid.json is the one of the page (web/src/rounds/mapPin), a web test keeps them equal.

const GRID := preload("res://games/map_pin/germany_grid.json")
const FINENESS := 7.0
const HEIGHT := 0.09
const SEA := "#1f5fae"
const SHORE := "#3f86d6"
const ABROAD := "#4a4684"
const FRONTIER := "#1d1a4a"
const WATER := "#6cc0ff"
const BORDER := "#e9ffe0"
const STATES := ["#3fae5c", "#6cc56f", "#48b894", "#93cf5c", "#c3c951"]
const LAND := "#55b86a"

static var _pictures := {}
static var _outlines: Array[PackedVector2Array] = []

var size := Vector2(3.0, 4.0)


static func ratio() -> float:
	return float(GRID.data.columns) / GRID.data.rows.size()


func build(height: float, show_states: bool) -> void:
	size = Vector2(height * ratio(), height)
	PictureGame.clear(self)
	_paint(show_states)
	var columns := int(GRID.data.columns)
	var rows: int = GRID.data.rows.size()
	add_child(CellShapes.sheet(_pictures["ground"], size, false))
	var walls := Shapes.node(CellShapes.walls(_outlines, columns, rows, size, HEIGHT), CountryMap3d._both_sides(Color("2a6b3c")))
	add_child(walls)
	var top := CellShapes.sheet(_pictures[show_states], size, true)
	top.position.z = HEIGHT
	add_child(top)


## Where a position lies on top of the relief.
func place_of(position_on_earth: Dictionary) -> Vector3:
	var share := share_of(position_on_earth)
	return Vector3((share.x - 0.5) * size.x, (0.5 - share.y) * size.y, HEIGHT)


static func share_of(place: Dictionary) -> Vector2:
	var bounds: Dictionary = GRID.data.bounds
	return Vector2(
		(place.longitude - bounds.west) / (bounds.east - bounds.west),
		(bounds.north - place.latitude) / (bounds.north - bounds.south)
	)


# Every picture is drawn once and kept, for the outlines take a moment.
static func _paint(show_states: bool) -> void:
	if _pictures.has("ground") and _pictures.has(show_states):
		return
	var columns := int(GRID.data.columns)
	var rows: Array = GRID.data.rows
	var layers := {}
	var letters := "".join(rows)
	var shades: Dictionary = GRID.data.shades
	var empty := PackedByteArray()
	empty.resize(letters.length())
	for name in ["land", "abroad", "lake", "water"] + shades.keys():
		layers[name] = empty.duplicate()
	for at in letters.length():
		var letter := letters[at]
		var state := letter.to_lower()
		if shades.has(state):
			layers.land[at] = 1
			layers[state][at] = 1
			if letter != state:
				layers.water[at] = 1
		elif letter == "-":
			layers.abroad[at] = 1
		elif letter == "~":
			layers.abroad[at] = 1
			layers.lake[at] = 1
	var around := func(name: String) -> Array[PackedVector2Array]:
		return CellShapes.outlines(layers[name], columns, rows.size())
	if not _pictures.has("ground"):
		_outlines = around.call("land")
		var abroad: Array[PackedVector2Array] = around.call("abroad")
		var ground := '<rect width="100%%" height="100%%" fill="%s"/>' % SEA
		ground += CellShapes.svg_path(abroad, 'fill="%s" stroke="%s" stroke-width="2.4"' % [SHORE, SHORE])
		ground += CellShapes.svg_path(_outlines, 'fill="%s" stroke="%s" stroke-width="3.2"' % [FRONTIER, SHORE])
		ground += CellShapes.svg_path(abroad, 'fill="%s" stroke="%s" stroke-width="0.5"' % [ABROAD, ABROAD])
		# The neighbours have no borders among each other; below the relief lies its soft shadow.
		ground += CellShapes.svg_path(_outlines, 'fill="%s" stroke="%s" stroke-width="1.6"' % [FRONTIER, FRONTIER])
		ground += CellShapes.svg_path(around.call("lake"), 'fill="%s"' % WATER)
		_pictures["ground"] = CellShapes.picture(ground, columns, rows.size(), FINENESS)
	var top := CellShapes.svg_path(_outlines, 'fill="%s"' % LAND)
	if show_states:
		for state: String in shades:
			var colour: String = STATES[int(shades[state])]
			top += CellShapes.svg_path(around.call(state), 'fill="%s" stroke="%s" stroke-width="0.6"' % [colour, BORDER])
	top += CellShapes.svg_path(around.call("water"), 'fill="%s" stroke="%s" stroke-width="0.5"' % [WATER, WATER])
	top += CellShapes.svg_path(_outlines, 'fill="none" stroke="%s" stroke-width="1"' % BORDER)
	_pictures[show_states] = CellShapes.picture(top, columns, rows.size(), FINENESS)
