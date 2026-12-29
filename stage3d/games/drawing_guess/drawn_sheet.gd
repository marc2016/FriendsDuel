class_name DrawnSheet
extends Node3D
## A sheet of paper with the strokes of a player, 4 : 3, its middle at the origin. The strokes come
## as the pieces of the server: "<stroke>:<tool>:<points>", see web/src/rounds/drawingGuess/strokes.ts.

const SHEET := Vector2(1000, 750)
const PEN_WIDTH := 7.0
const ERASER := "e"
const ERASER_WIDTH := PEN_WIDTH * 3.0
const PAPER := Color("ffffff")
const PENS := {
	"0": Color("1b1b1f"), "1": Color("e3342f"), "2": Color("1f5fd6"),
	"3": Color("2f9e44"), "4": Color("f2c200"), "5": Color("8a5a2b"),
}
const DIGITS := "0123456789abcdefghijklmnopqrstuvwxyz"

var size := Vector2.ONE
## Where the last piece ended and with which tool, for the pen that follows.
var tip := Vector2.ZERO
var tool := "0"
var _picture := SubViewport.new()
var _strokes := {}
var _pen_scale := 1.0


func _init() -> void:
	_picture.disable_3d = true
	# The strokes are placed on a sheet of 1000 × 750, however many pixels the picture has.
	_picture.size_2d_override = Vector2i(SHEET)
	_picture.size_2d_override_stretch = true
	_picture.render_target_update_mode = SubViewport.UPDATE_ONCE
	var paper := ColorRect.new()
	paper.color = PAPER
	paper.size = SHEET
	_picture.add_child(paper)
	add_child(_picture)


## `pixels` is the width of the picture; thicker pens suit small sheets that are seen from afar.
func build(new_size: Vector2, pixels := 1600, pen_scale := 1.0) -> void:
	size = new_size
	_pen_scale = pen_scale
	_picture.size = Vector2i(pixels, roundi(pixels * 0.75))
	var face := QuadMesh.new()
	face.size = size
	var material := StandardMaterial3D.new()
	material.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	material.albedo_texture = _picture.get_texture()
	add_child(Shapes.node(face, material))


## All strokes of the sheet, in place of the ones before.
func show_pieces(pieces: Array) -> void:
	var there := {}
	for text: String in pieces:
		var piece := read(text)
		if piece.is_empty():
			continue
		if there.has(piece.id):
			there[piece.id].points.append_array(piece.points)
		else:
			there[piece.id] = piece
	for id in _strokes.keys():
		if not there.has(id):
			_strokes[id].queue_free()
			_strokes.erase(id)
	for id in there:
		var known: Line2D = _strokes.get(id)
		if known and known.get_meta("count") == there[id].points.size():
			continue
		if known:
			known.queue_free()
		_strokes[id] = _line(there[id])
	_draw()


## A piece that has just been drawn; it continues its stroke.
func add_piece(text: String) -> bool:
	var piece := read(text)
	if piece.is_empty():
		return false
	var known: Line2D = _strokes.get(piece.id)
	if known:
		var points := known.points
		points.append_array(piece.points)
		known.points = points
		known.set_meta("count", known.get_meta("count") + piece.points.size())
	else:
		_strokes[piece.id] = _line(piece)
	tip = piece.points[-1]
	tool = piece.tool
	_draw()
	return true


func stroke_count() -> int:
	return _strokes.size()


func point_count() -> int:
	return _strokes.values().reduce(func(sum, line): return sum + line.get_meta("count"), 0)


## A point of the drawing on the sheet, in metres.
func place_of(point: Vector2) -> Vector3:
	return Vector3((point.x / SHEET.x - 0.5) * size.x, (0.5 - point.y / SHEET.y) * size.y, 0)


func _line(piece: Dictionary) -> Line2D:
	var line := Line2D.new()
	line.width = ERASER_WIDTH if piece.tool == ERASER else PEN_WIDTH * _pen_scale
	line.default_color = PENS.get(piece.tool, PAPER)
	line.joint_mode = Line2D.LINE_JOINT_ROUND
	line.begin_cap_mode = Line2D.LINE_CAP_ROUND
	line.end_cap_mode = Line2D.LINE_CAP_ROUND
	line.round_precision = 12
	var points: PackedVector2Array = piece.points
	line.set_meta("count", points.size())
	# A dot is a line of almost no length.
	if points.size() == 1:
		points = PackedVector2Array([points[0], points[0] + Vector2(0.2, 0)])
	line.points = points
	_picture.add_child(line)
	return line


func _draw() -> void:
	_picture.render_target_update_mode = SubViewport.UPDATE_ONCE


## A piece as {id, tool, points}, or nothing if the text is none.
static func read(text: String) -> Dictionary:
	var parts := text.split(":")
	if parts.size() != 3 or not parts[0].is_valid_int() or parts[2].is_empty() or parts[2].length() % 4 != 0:
		return {}
	if parts[1] != ERASER and not PENS.has(parts[1]):
		return {}
	var points := PackedVector2Array()
	for at in range(0, parts[2].length(), 4):
		points.append(Vector2(_number(parts[2], at), _number(parts[2], at + 2)))
	return {"id": int(parts[0]), "tool": parts[1], "points": points}


static func _number(text: String, at: int) -> int:
	return maxi(0, DIGITS.find(text[at])) * 36 + maxi(0, DIGITS.find(text[at + 1]))
