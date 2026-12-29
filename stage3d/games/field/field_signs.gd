class_name FieldSigns
extends Node3D
## Names and short words on a field. They face the camera, lie over everything else, and those that
## belong to figures never cover each other.

const PIXELS := 48
const EDGE := 12

var _space: FieldSpace
var _labels: Array[Label3D] = []
var _used := 0
# Of the names that may move: label, x, lower edge, width, height.
var _names: Array[Dictionary] = []


func _init(space: FieldSpace) -> void:
	_space = space


func begin() -> void:
	_used = 0
	_names.clear()


## Writes a word with the middle of its lower edge at a place of the field; `high` is the height
## of a line. Names that are `lifted` move up until none covers another.
func write(text: String, x: float, y: float, high: float, colour: Color, lifted := false) -> Label3D:
	if _used == _labels.size():
		_labels.append(_new_label())
	var label := _labels[_used]
	_used += 1
	label.visible = true
	if label.text != text:
		label.text = text
	label.modulate = colour
	label.outline_modulate = Color(Look.NIGHT, colour.a)
	label.pixel_size = high / PIXELS
	var width := width_of(text, high)
	if lifted:
		_names.append({"label": label, "x": x, "y": y, "width": width, "height": high})
	_put(label, x, y, high)
	return label


static func width_of(text: String, high: float) -> float:
	var size := Words.font_of_the_show().get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, PIXELS)
	return size.x * high / PIXELS


func done() -> void:
	for i in range(_used, _labels.size()):
		_labels[i].visible = false
	var lifts := lifted_names(_names)
	for i in _names.size():
		if lifts[i] > 0.0:
			_put(_names[i].label, _names[i].x, _names[i].y - lifts[i], _names[i].height)


## How far each name moves up. The lowest, whose figure is in front, stays where it is. The same as
## liftedNames in web/src/rounds/moving/names.ts.
static func lifted_names(names: Array[Dictionary]) -> Array[float]:
	var lifts: Array[float] = []
	lifts.resize(names.size())
	lifts.fill(0.0)
	var order := range(names.size())
	order.sort_custom(func(a, b): return names[a].y > names[b].y)
	var placed: Array[Dictionary] = []
	for index: int in order:
		var name := names[index].duplicate()
		var moved := true
		while moved:
			moved = false
			for other in placed:
				if _cover(name, other):
					name.y = other.y - other.height
					moved = true
					break
		placed.append(name)
		lifts[index] = names[index].y - name.y
	return lifts


static func _cover(one: Dictionary, other: Dictionary) -> bool:
	return (
		absf(one.x - other.x) < (one.width + other.width) / 2.0
		and one.y > other.y - other.height + 0.001
		and other.y > one.y - one.height + 0.001
	)


func _put(label: Label3D, x: float, y: float, high: float) -> void:
	label.transform = Transform3D(_space.facing(), _space.at(x, y - high / 2.0))


func _new_label() -> Label3D:
	var label := Label3D.new()
	label.font = Words.font_of_the_show()
	label.font_size = PIXELS
	label.outline_size = EDGE
	label.no_depth_test = true
	label.render_priority = 20
	label.outline_render_priority = 19
	label.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	add_child(label)
	return label
