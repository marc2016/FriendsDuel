class_name FinalePlatform
extends Node3D
## A platform for one team that rises as high as its points. The front shows team and points.

const LOWEST := 0.75
const RISE := 1.35
const RISE_SECONDS := 1.8
const FULL_WIDTH := 4.0
const DEPTH := 2.0
const ROW_LENGTH := 5
const BACK_ROW_STEP := 0.35
const NAME_SIZE := 72
const NICKNAMES := 0.24

var team := ""
var height := LOWEST:
	set(value):
		height = value
		_lift()

var _width := FULL_WIDTH
var _column := MeshInstance3D.new()
var _box := BoxMesh.new()
var _strips: Array[MeshInstance3D] = []
var _top := Node3D.new()
var _sign := Node3D.new()
var _name_text := Label3D.new()
var _points_text := Label3D.new()
var _shown_points := 0.0
var _growth: Tween


func _init(of_team := "RED", width := FULL_WIDTH) -> void:
	team = of_team
	_width = width
	var colour := FinaleLook.team_colour(team)
	_box.size = Vector3(_width, 1, DEPTH)
	_column.mesh = _box
	_column.material_override = FinaleLook.paint(colour.darkened(0.62), 0.5, 0.12)
	add_child(_column)
	add_child(_top)
	var plate := BoxMesh.new()
	plate.size = Vector3(_width + 0.16, 0.1, DEPTH + 0.16)
	var floor_plate := FinaleLook.mesh(plate, FinaleLook.paint(colour.darkened(0.15), 0.3, 0.1))
	floor_plate.position.y = -0.05
	_top.add_child(floor_plate)
	var edge := BoxMesh.new()
	edge.size = Vector3(_width + 0.18, 0.035, 0.03)
	var strip := FinaleLook.mesh(edge, FinaleLook.neon(colour.lightened(0.2)))
	strip.position = Vector3(0, -0.05, DEPTH / 2.0 + 0.09)
	_top.add_child(strip)
	for side in [-1.0, 1.0]:
		var upright := BoxMesh.new()
		upright.size = Vector3(0.05, 1, 0.03)
		var post := FinaleLook.mesh(upright, FinaleLook.neon(colour))
		post.position = Vector3(side * (_width / 2.0 - 0.12), 0, DEPTH / 2.0 + 0.012)
		_strips.append(post)
		add_child(post)
	_sign.position.z = DEPTH / 2.0 + 0.03
	add_child(_sign)
	_write(_name_text, NAME_SIZE, Vector3(-_width / 2.0 + 0.28, 0, 0), HORIZONTAL_ALIGNMENT_LEFT)
	_write(_points_text, 150, Vector3(_width / 2.0 - 0.28, 0, 0), HORIZONTAL_ALIGNMENT_RIGHT)
	_points_text.modulate = FinaleLook.GOLD_LIGHT
	_lift()


func set_font(font: Font) -> void:
	_name_text.font = font
	_points_text.font = font


func label(team_name: String) -> void:
	_name_text.text = team_name
	# A long name shrinks until it leaves room for the points.
	var room := _width * 0.52 / _name_text.pixel_size
	var font := _name_text.font if _name_text.font else ThemeDB.fallback_font
	var needed := font.get_string_size(team_name, HORIZONTAL_ALIGNMENT_LEFT, -1, NAME_SIZE).x
	_name_text.font_size = int(NAME_SIZE * minf(1.0, room / maxf(needed, 1.0)))


## Rises to [param share] of the full height, 0 to 1, while the points count up beside it.
func rise(share: float, points: int, still := false) -> void:
	var target := LOWEST + clampf(share, 0.0, 1.0) * RISE
	if _growth:
		_growth.kill()
	if still or not is_inside_tree():
		height = target
		_count(points)
		return
	_growth = create_tween().set_parallel()
	_growth.tween_property(self, "height", target, RISE_SECONDS).set_trans(Tween.TRANS_BACK).set_ease(
		Tween.EASE_OUT
	)
	_growth.tween_method(_count, _shown_points, float(points), RISE_SECONDS * 0.8)


## Whatever stands on the platform is a child of this and goes up with it.
func top() -> Node3D:
	return _top


func shown_points() -> int:
	return roundi(_shown_points)


## Where the figure at [param place] of [param players] stands on a stage: up to five in front, the
## others behind them and one step higher, seen between those in front.
static func place_of(place: int, players: int, width := FULL_WIDTH) -> Vector3:
	var front := players if players <= ROW_LENGTH else ceili(players / 2.0)
	var behind := place >= front
	var row := players - front if behind else front
	var column := place - front if behind else place
	var gap := minf(0.95, (width - 0.7) / maxf(front - 1, 1))
	var side := (column - (row - 1) / 2.0) * gap
	var depth := 0.35 if front == players else 0.55
	return Vector3(side, BACK_ROW_STEP if behind else 0.0, -0.45 if behind else depth)


static func has_back_row(players: int) -> bool:
	return players > ROW_LENGTH


func _count(points: float) -> void:
	_shown_points = points
	_points_text.text = str(roundi(points))


func _lift() -> void:
	_box.size.y = height
	_column.position.y = height / 2.0
	_top.position.y = height
	for post in _strips:
		(post.mesh as BoxMesh).size.y = height
		post.position.y = height / 2.0
	# The nicknames of the figures hang over the upper edge.
	_sign.position.y = (height - NICKNAMES) / 2.0
	# The lowest platform has room for small signs only.
	var size := clampf((height - NICKNAMES) / 0.9, 0.45, 1.0)
	_name_text.scale = Vector3.ONE * size
	_points_text.scale = Vector3.ONE * size


func _write(text: Label3D, size: int, place: Vector3, side: HorizontalAlignment) -> void:
	text.font_size = size
	text.outline_size = 10
	text.outline_modulate = FinaleLook.NIGHT
	text.pixel_size = 0.006
	text.position = place
	text.horizontal_alignment = side
	text.modulate = Color.WHITE
	_sign.add_child(text)
