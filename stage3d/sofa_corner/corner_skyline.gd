## The city at night behind the window: real towers in three rows, so that they shift against each
## other when the camera moves. Everything glows by itself and belongs to one mesh.
class_name CornerSkyline
extends RefCounted

const SKY_HIGH := Color("#1a1650")
const SKY_LOW := Color("#a2467e")
const MOON := Color("#fff3c4")
const ROWS := [
	{"back": 16.0, "towers": 17, "low": 3.0, "high": 8.5, "wide": 2.6, "wall": "#4a3585", "lit": "#a896e6"},
	{"back": 10.0, "towers": 14, "low": 2.0, "high": 6.4, "wide": 2.3, "wall": "#2a1d62", "lit": "#ffc266"},
	{"back": 5.0, "towers": 13, "low": 0.6, "high": 3.4, "wide": 1.7, "wall": "#150f3c", "lit": "#ffe08a"},
]
const LOWEST := -3.0


## Adds the city to `mesh`; `z` is the plane where its nearest part may begin.
static func build_into(mesh: CornerMesh, z: float) -> void:
	# The same city on every screen and at every start.
	var dice := RandomNumberGenerator.new()
	dice.seed = 427
	mesh.shaded_pane(Vector3(0.0, 6.0, z - 24.0), Vector2(70.0, 18.0), SKY_HIGH, SKY_LOW)
	for star in 60:
		var at := Vector3(dice.randf_range(-24.0, 24.0), dice.randf_range(6.0, 14.0), z - 23.5)
		mesh.pane(at, Vector2.ONE * dice.randf_range(0.04, 0.09), Color("#d8d2ff"))
	_moon(mesh, Vector3(7.5, 5.0, z - 23.0))
	for row: Dictionary in ROWS:
		_towers(mesh, dice, row, z)


static func _moon(mesh: CornerMesh, middle: Vector3) -> void:
	for slice in 12:
		var from := -1.0 + slice / 6.0
		var height := from + 1.0 / 12.0
		mesh.pane(middle + Vector3.UP * height, Vector2(2.0 * sqrt(1.0 - height * height), 1.0 / 6.0), MOON)


static func _towers(
	mesh: CornerMesh, dice: RandomNumberGenerator, row: Dictionary, z: float
) -> void:
	var count: int = row.towers
	var wide: float = row.wide
	var wall := Color(row.wall as String)
	var lit := Color(row.lit as String)
	for tower in count:
		var x := (tower - (count - 1) / 2.0) * wide + dice.randf_range(-0.3, 0.3)
		var top := dice.randf_range(row.low, row.high)
		var width := wide * dice.randf_range(0.7, 1.05)
		var front: float = z - row.back
		var size := Vector2(width, top - LOWEST)
		var middle := Vector3(x, (top + LOWEST) / 2.0, front - dice.randf_range(0.02, 0.4))
		mesh.shaded_pane(middle, size, wall.lightened(0.06), wall)
		if tower % 4 == 1:
			mesh.pane(Vector3(x, top + 0.4, middle.z), Vector2(0.06, 0.8), wall)
			mesh.pane(Vector3(x, top + 0.85, middle.z), Vector2(0.13, 0.13), Color("#ff5a6e"))
		_windows(mesh, dice, middle, size, lit, wall)


static func _windows(
	mesh: CornerMesh, dice: RandomNumberGenerator, middle: Vector3, size: Vector2, lit: Color, wall: Color
) -> void:
	var step := 0.42
	var columns := int((size.x - 0.2) / step)
	var top := middle.y + size.y / 2.0
	for column in columns:
		var x := middle.x + (column - (columns - 1) / 2.0) * step
		var y := top - 0.35
		while y > -0.5:
			if dice.randf() < 0.42:
				var glow := lit.lerp(wall, dice.randf_range(0.0, 0.55))
				mesh.pane(Vector3(x, y, middle.z + 0.01), Vector2(0.17, 0.24), glow)
			y -= step
