class_name FinalePlatform
extends Node3D
## A platform for one team that rises as high as its points. The front shows team and points, and
## the players stand on it with their names. It fits itself into the place the page keeps for the team.

const LOWEST := 0.95
const LEAST_RISE := 0.7
const MOST_RISE := 2.4
const RISE_SECONDS := 1.8

## How far it can rise above its lowest height.
var reach := LEAST_RISE
var height := LOWEST:
	set(value):
		height = value
		_lift()

var _team := ""
var _rows: FinaleRows
var _column: MeshInstance3D
var _posts: Array[MeshInstance3D] = []
var _top := Node3D.new()
var _plate := Node3D.new()
var _title: Words
var _points: Words
var _shown_points := 0
var _growth: Tween


## `space` is the place for the platform and its figures in metres; `rises` leaves room to go up.
func _init(team: Dictionary, space: Vector2, movement: String, rises := true) -> void:
	_team = team.id
	var needed := LOWEST + (LEAST_RISE if rises else 0.0)
	_rows = FinaleRows.new(team, space, needed, 1.25)
	scale = Vector3.ONE * _rows.fitting
	if rises:
		reach = clampf(space.y / _rows.fitting - LOWEST - _rows.tall(), LEAST_RISE, MOST_RISE)
	var wide := _rows.wide()
	var deep := _rows.deep()
	var colour: Color = Look.TEAM[_team]
	# As tall as it gets; the rest stays below the floor, which hides it.
	_column = Shapes.node(
		Shapes.box(Vector3(wide, LOWEST + MOST_RISE, deep)), Look.matte(colour.darkened(0.35))
	)
	add_child(_column)
	add_child(_top)
	_top.add_child(
		Shapes.node(Shapes.plate(Vector3(wide + 0.16, 0.12, deep + 0.16), 0.05, 0.03), Look.matte(colour), Vector3(0, -0.06, 0))
	)
	_top.add_child(
		Shapes.node(Shapes.box(Vector3(wide + 0.1, 0.03, 0.02)), Look.lit(Look.TEAM_SOFT[_team]), Vector3(0, -0.06, deep / 2.0 + 0.085))
	)
	for side in [-1.0, 1.0]:
		var post := Shapes.node(
			Shapes.box(Vector3(0.05, LOWEST + MOST_RISE, 0.03)), Look.lit(Look.TEAM_SOFT[_team])
		)
		post.position = Vector3(side * (wide / 2.0 - 0.1), 0, deep / 2.0 + 0.015)
		_posts.append(post)
		add_child(post)
	_rows.stand(_top, movement, -deep / 2.0, deep / 2.0 + 0.12)
	_plate.position.z = deep / 2.0 + 0.03
	add_child(_plate)
	_title = Words.make(Vector2(wide * 0.46, 0.5), 0.34, Look.WHITE, 2)
	_title.position = Vector3(-wide * 0.2, 0, 0)
	_points = Words.make(Vector2(wide * 0.34, 0.62), 0.62, Look.GOLD)
	_points.position = Vector3(wide * 0.24, 0, 0)
	_plate.add_child(_title)
	_plate.add_child(_points)
	_title.say(team.name)
	_lift()


## Rises to `share` of its reach, 0 to 1, while the points count up on its front.
func rise(share: float, points: int, still: bool) -> void:
	var target := LOWEST + clampf(share, 0.0, 1.0) * reach
	if _growth:
		_growth.kill()
	if still or not is_inside_tree():
		height = target
		_count(points)
		return
	_growth = create_tween().set_parallel()
	_growth.tween_property(self, "height", target, RISE_SECONDS).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	_growth.tween_method(_count, _shown_points, points, RISE_SECONDS * 0.8)


## How far the front stands before the origin, in metres of the studio.
func front() -> float:
	return _rows.deep() / 2.0 * scale.z


func shown_points() -> int:
	return _shown_points


func _count(points: int) -> void:
	_shown_points = points
	_points.say(str(points))


func _lift() -> void:
	_column.position.y = height - (LOWEST + MOST_RISE) / 2.0
	_top.position.y = height
	for post in _posts:
		post.position.y = _column.position.y
	# The names of the players hang over the upper edge.
	_plate.position.y = (height - 0.34) / 2.0
	_plate.scale = Vector3.ONE * clampf((height - 0.34) / 0.75, 0.8, 1.0)
