class_name FinaleRows
## The players of a team on a stage, in as many rows as make them largest in their place. The
## names of the front row stand on the edge below their feet, those behind above the heads.

const SEAT := 0.92
const ROW_RISE := 0.55
const ROW_DEPTH := 0.75
const HEAD_ROOM := 2.05

## By how much the stage has to be scaled to fill its place.
var fitting := 1.0
var figures: Array[Figure] = []

var _team: Dictionary
var _rows := 1
var _least_wide := 0.0


## `space` is the place in metres, `below` the height of the stage under the feet and `least_wide`
## its smallest width, in the measures of the figures.
func _init(team: Dictionary, space: Vector2, below: float, least_wide := 0.0) -> void:
	_team = team
	_least_wide = maxf(least_wide, 2.0 * SEAT + 0.4)
	var best := 0.0
	for rows in range(1, clampi(team.players.size(), 1, 4) + 1):
		_rows = rows
		var size := minf(space.x / (wide() + 0.2), space.y / (below + tall()))
		# A further row has to be worth it, a third one more so: there the names cover faces.
		if size > best * (1.05 if rows < 3 else 1.3):
			best = size
			fitting = minf(size, 1.6)
			figures.clear()
			figures.resize(rows)
	_rows = figures.size()
	figures.clear()


func columns() -> int:
	return ceili(maxf(_team.players.size(), 1) / float(_rows))


func wide() -> float:
	return maxf(columns() * SEAT + 0.4, _least_wide)


func deep() -> float:
	return _rows * ROW_DEPTH + 0.35


## From the feet of the front row to above the heads of the last one.
func tall() -> float:
	return HEAD_ROOM + (_rows - 1) * ROW_RISE + (0.2 if _rows > 1 else 0.0)


## Where a player stands: across, up and forward from the middle of the back edge.
func place_of(place: int) -> Vector3:
	var row := place / columns()
	var in_row := mini(columns(), _team.players.size() - row * columns())
	return Vector3(
		(place % columns() - (in_row - 1) / 2.0) * SEAT,
		row * ROW_RISE,
		deep() - 0.5 - row * ROW_DEPTH
	)


## Puts everyone onto `stage`, whose floor begins at `back`; the front names stand at
## `edge`, that much `below` the feet.
func stand(stage: Node3D, movement: String, back: float, edge: float, below := 0.18) -> void:
	for row in range(1, _rows):
		var high := row * ROW_RISE
		stage.add_child(
			Shapes.node(Shapes.box(Vector3(columns() * SEAT, high, ROW_DEPTH)), Look.matte(Look.TEAM[_team.id].darkened(0.55)), Vector3(0, high / 2.0, back + place_of(row * columns()).z))
		)
	for place in _team.players.size():
		var player: Dictionary = _team.players[place]
		var at := place_of(place) + Vector3(0, 0, back)
		var figure := Figure.of_avatar(player.avatar, _team.id)
		figure.position = at
		figure.visible = player.get("connected", true)
		stage.add_child(figure)
		figure.play(movement, 0.0)
		figures.append(figure)
		var front: bool = place < columns()
		var label := Words.make(Vector2(SEAT - 0.06, 0.3), 0.21, Look.WHITE, 2)
		label.outline_size = 16
		label.outline_modulate = Look.INK
		label.position = Vector3(at.x, -below, edge) if front else at + Vector3(0, HEAD_ROOM - 0.02, 0.2)
		stage.add_child(label)
		label.say(player.nickname)
