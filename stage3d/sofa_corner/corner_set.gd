## The furniture of the sofa corner: riser, rug, both sofas, table, lamps, plants and the wall with
## the window to the city. It never moves, so it is built once, in few meshes.
class_name CornerSet
extends Node3D

const WALL_Z := -2.7
const WALL_HEIGHT := 7.6
const WALL_LEFT := -9.2
## Farther to the right, where the camera follows everyone to the desks.
const WALL_RIGHT := 15.8
const WINDOW_LOW := 1.15
const WINDOW_HIGH := 4.35
const WINDOW_HALF := 5.3
const PANES := 5

const WALL := Color("#4b2f7a")
const WALL_LOW := Color("#38215f")
const FRAME := Color("#ffcf6b")
const WOOD := Color("#a8653a")
const WOOD_DARK := Color("#6e3d26")
const FLOOR := Color("#5b3a78")
const RISER := Color("#7a4a86")
const RUG := Color("#d9b48a")
const RUG_RING := Color("#c9684a")
const LEAF := Color("#3f9a62")
const SOFA_COLOURS := {
	"RED": [Color("#d93a4c"), Color("#f0626c"), Color("#e8a07c")],
	"BLUE": [Color("#2c6fd0"), Color("#5498f0"), Color("#8cc4ea")],
}

var _layout: CornerLayout


func _init(layout: CornerLayout) -> void:
	_layout = layout
	var solid := CornerMesh.new()
	var bright := CornerMesh.new()
	_wall(solid)
	_floor(solid)
	for team: String in ["RED", "BLUE"]:
		_sofa(solid, team)
	_table(solid, bright)
	for side: float in [-1.0, 1.0]:
		_lamp(solid, bright, Vector3(side * 5.8, 0.0, -2.1))
		_plant(solid, Vector3(side * 6.75, 0.0, -1.9))
	CornerSkyline.build_into(bright, WALL_Z - 1.0)
	_show(solid.build(CornerMesh.lit()), "Furniture", true)
	_show(bright.build(CornerMesh.glowing()), "Glowing", false)


func _show(mesh: Mesh, title: String, shadow: bool) -> void:
	var part := MeshInstance3D.new()
	part.name = title
	part.mesh = mesh
	if not shadow:
		part.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(part)


func _wall(mesh: CornerMesh) -> void:
	var depth := 0.3
	for side: Array in [[WALL_LEFT, -WINDOW_HALF], [WINDOW_HALF, WALL_RIGHT]]:
		mesh.box(
			Vector3((side[0] + side[1]) / 2.0, WALL_HEIGHT / 2.0, WALL_Z),
			Vector3(side[1] - side[0], WALL_HEIGHT, depth), WALL, 0.0
		)
	mesh.box(
		Vector3(0.0, WINDOW_LOW / 2.0, WALL_Z), Vector3(WINDOW_HALF * 2.0, WINDOW_LOW, depth), WALL, 0.0
	)
	mesh.box(
		Vector3(0.0, (WINDOW_HIGH + WALL_HEIGHT) / 2.0, WALL_Z),
		Vector3(WINDOW_HALF * 2.0, WALL_HEIGHT - WINDOW_HIGH, depth), WALL, 0.0
	)
	# Padded panels below the window and beside it.
	for x in range(-8, 16):
		mesh.box(Vector3(x, 0.55, WALL_Z + 0.16), Vector3(0.92, 0.86, 0.12), WALL_LOW, 0.06)
	for x: float in [-7.75, -6.25, 6.25, 7.75, 9.25, 10.75, 12.25, 13.75, 15.25]:
		for row in 5:
			mesh.box(
				Vector3(x, 1.75 + row * 1.2, WALL_Z + 0.16), Vector3(1.4, 1.1, 0.12), WALL_LOW, 0.06
			)
	var middle := (WINDOW_LOW + WINDOW_HIGH) / 2.0
	var height := WINDOW_HIGH - WINDOW_LOW
	for y: float in [WINDOW_LOW, WINDOW_HIGH]:
		mesh.box(
			Vector3(0.0, y, WALL_Z + 0.1), Vector3(WINDOW_HALF * 2.0 + 0.24, 0.16, 0.34), FRAME, 0.05
		)
	for bar in PANES + 1:
		var x := -WINDOW_HALF + bar * WINDOW_HALF * 2.0 / PANES
		var wide := 0.16 if bar == 0 or bar == PANES else 0.08
		mesh.box(Vector3(x, middle, WALL_Z + 0.08), Vector3(wide, height, 0.2), FRAME, 0.03)


func _floor(mesh: CornerMesh) -> void:
	mesh.box(Vector3(3.0, -0.16, 9.0), Vector3(50.0, 0.2, 24.0), FLOOR, 0.0)
	# A round, low stage under the corner, and the rug between the sofas.
	mesh.lathe(
		Vector3(0.0, -0.06, 0.4),
		PackedVector2Array([Vector2(4.2, 0.0), Vector2(4.2, 0.065), Vector2(4.1, 0.075), Vector2(0.0, 0.075)]),
		RISER, 48
	)
	for ring: Array in [[2.5, 0.022, RUG_RING], [2.3, 0.026, RUG], [1.75, 0.03, RUG_RING], [1.62, 0.034, RUG]]:
		var wide: float = ring[0]
		var high: float = ring[1]
		mesh.lathe(
			Vector3(0.0, 0.0, 1.2),
			PackedVector2Array([Vector2(wide, 0.0), Vector2(wide, high), Vector2(0.0, high)]),
			ring[2], 48
		)


func _sofa(mesh: CornerMesh, team: String) -> void:
	var place := _layout.sofa(team)
	var colours: Array = SOFA_COLOURS[team]
	var put := func(middle: Vector3, size: Vector3, colour: Color, radius: float, tilt := 0.0) -> void:
		mesh.box(place * middle, size, colour, radius, place.basis * Basis(Vector3.RIGHT, tilt))
	var wide := _layout.sofa_width()
	var inside := _layout.seats * CornerLayout.SEAT_WIDTH
	var cushion := CornerLayout.SEAT_WIDTH - 0.02
	put.call(Vector3(0.0, 0.2, 0.0), Vector3(wide - 0.1, 0.2, 0.92), colours[0], 0.08)
	put.call(Vector3(0.0, 0.56, -0.42), Vector3(wide - 0.1, 0.8, 0.26), colours[0], 0.12)
	for side: float in [-1.0, 1.0]:
		var x := side * (wide - CornerLayout.ARM_WIDTH) / 2.0
		put.call(Vector3(x, 0.4, 0.0), Vector3(CornerLayout.ARM_WIDTH, 0.56, 1.0), colours[0], 0.13)
		for z: float in [-0.35, 0.35]:
			put.call(Vector3(side * (wide / 2.0 - 0.2), 0.06, z), Vector3(0.09, 0.14, 0.09), FRAME, 0.02)
	for each in _layout.seats:
		var x := -inside / 2.0 + (each + 0.5) * CornerLayout.SEAT_WIDTH
		put.call(Vector3(x, 0.36, 0.09), Vector3(cushion, 0.2, 0.78), colours[1], 0.08)
		put.call(Vector3(x, 0.74, -0.27), Vector3(cushion, 0.56, 0.2), colours[1], 0.09, -0.16)
	# A small pillow in the outer corner of each sofa.
	var outwards := -1.0 if team == "RED" else 1.0
	put.call(
		Vector3(outwards * (inside / 2.0 - 0.08), 0.64, -0.08), Vector3(0.14, 0.36, 0.36), colours[2], 0.07
	)


func _table(mesh: CornerMesh, bright: CornerMesh) -> void:
	var foot := Vector3(0.0, 0.03, 1.35)
	mesh.lathe(
		foot,
		PackedVector2Array([Vector2(0.34, 0.0), Vector2(0.3, 0.05), Vector2(0.09, 0.09), Vector2(0.08, 0.32)]),
		FRAME
	)
	mesh.lathe(
		foot,
		PackedVector2Array(
			[Vector2(0.0, 0.32), Vector2(0.52, 0.32), Vector2(0.56, 0.345), Vector2(0.52, 0.37), Vector2(0.0, 0.37)]
		),
		WOOD, 32
	)
	var top := foot + Vector3.UP * 0.37
	for mug: Array in [[Vector3(-0.3, 0.0, 0.08), "RED"], [Vector3(0.28, 0.0, 0.12), "BLUE"]]:
		var at: Vector3 = top + mug[0]
		mesh.lathe(
			at,
			PackedVector2Array([Vector2(0.045, 0.0), Vector2(0.055, 0.1), Vector2(0.045, 0.1), Vector2(0.0, 0.09)]),
			SOFA_COLOURS[mug[1]][1], 14
		)
	# A bowl with something to nibble.
	mesh.lathe(
		top + Vector3(0.02, 0.0, -0.16),
		PackedVector2Array([Vector2(0.06, 0.0), Vector2(0.16, 0.08), Vector2(0.14, 0.08), Vector2(0.0, 0.05)]),
		RUG
	)
	for piece in 9:
		var angle := piece * 2.4
		var at := Vector3(sin(angle), 0.0, cos(angle)) * (0.028 * sqrt(piece) + 0.01)
		bright.box(
			top + Vector3(0.02, 0.085, -0.16) + at, Vector3.ONE * 0.045, Color("#ffd98a"), 0.02,
			Basis(Vector3.UP, angle)
		)


func _lamp(mesh: CornerMesh, bright: CornerMesh, foot: Vector3) -> void:
	mesh.lathe(
		foot,
		PackedVector2Array([Vector2(0.24, 0.0), Vector2(0.22, 0.05), Vector2(0.03, 0.08), Vector2(0.025, 1.75)]),
		FRAME
	)
	bright.lathe(
		foot, PackedVector2Array([Vector2(0.34, 1.7), Vector2(0.2, 2.15), Vector2(0.0, 2.15)]),
		Color("#ffdf9e")
	)


func _plant(mesh: CornerMesh, foot: Vector3) -> void:
	mesh.lathe(
		foot,
		PackedVector2Array([Vector2(0.17, 0.0), Vector2(0.25, 0.4), Vector2(0.2, 0.4), Vector2(0.0, 0.36)]),
		RUG_RING
	)
	for leaf in 11:
		var turn := Basis(Vector3.UP, leaf * 2.4) * Basis(Vector3.RIGHT, 0.25 + 0.06 * leaf)
		var length := 0.95 - 0.035 * leaf
		mesh.box(
			foot + Vector3.UP * 0.35 + turn * Vector3(0.0, length / 2.0, 0.0),
			Vector3(0.16, length, 0.035), LEAF.lightened(0.02 * leaf), 0.017, turn
		)
