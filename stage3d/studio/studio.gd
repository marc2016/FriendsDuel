class_name Studio
extends StageSet
## The TV studio while a game is played: the LED wall, both teams at their desks, the host and the
## audience.
##
## The page knows how large the wall and the desks have to be on this screen, from a television to a
## laptop, and sends their places in state.layout. The camera looks straight ahead from the origin,
## so the studio puts the wall and the desks exactly there; a game that the page still draws itself
## lies on the wall without a gap.

const CAMERA_ANGLE := 40.0
const WALL_DISTANCE := 12.0
const DESK_DISTANCE := 8.5
const HEAD_SHARE := 0.115
const FRAME := 0.16

## The middle of the free surface of the wall; here stands the game.
var wall_front := Node3D.new()

var _camera := Camera3D.new()
var _room := StudioRoom.new()
var _wall := StudioWall.new()
var _desks := {"RED": TeamDesk.new("RED"), "BLUE": TeamDesk.new("BLUE")}
var _host := Figure.host()
var _board: GameBoard
var _board_name := ""
var _layout := {}
var _canvas := Vector2(1920, 1080)
var _state := {}


func _init() -> void:
	_camera.fov = CAMERA_ANGLE
	_camera.keep_aspect = Camera3D.KEEP_HEIGHT
	_camera.near = 0.5
	_camera.far = 60.0
	for part: Node in [_camera, _room, _wall, wall_front, _host]:
		add_child(part)
	for desk: Node in _desks.values():
		add_child(desk)


func camera() -> Camera3D:
	return _camera


func show_state(state: Dictionary) -> void:
	_state = state
	var match_now: Variant = state.room.get("match")
	var layout: Dictionary = state.get("layout", {})
	if layout != _layout:
		_layout = layout
		_arrange()
	_room.still = state.get("still", false)
	_show_teams(state, match_now)
	var round_now: Variant = match_now.get("round") if match_now else null
	_show_game(state, round_now)


func play(moment: Dictionary) -> void:
	if moment.get("type") == "roundEffect" and _board and moment.get("roundType") == _board_name:
		_board.play(moment.effect)
	elif moment.get("type") == "scoreChanged" and moment.get("team") in _desks:
		_desks[moment.team].cheer_for(int(moment.points), _room.still)


## What the audience does: "applause", "ooh" or nothing.
func react(reaction: String) -> void:
	_room.reaction = reaction


## The size of the wall in metres, with its frame.
func wall_size() -> Vector2:
	return _wall.size


func _arrange() -> void:
	_canvas = Vector2(_layout.get("width", 1920.0), _layout.get("height", 1080.0))
	var place: Rect2 = _in_the_studio(_layout.get("wall"), WALL_DISTANCE)
	if not place.has_area():
		place = _in_the_studio([0.17, 0.02, 0.66, 0.62], WALL_DISTANCE)
	_wall.position = Vector3(place.get_center().x, place.get_center().y, -WALL_DISTANCE)
	_wall.build(place.size)
	var floor_line := _in_the_studio([0, 0, 1, 1], DESK_DISTANCE).position.y
	for team: String in _desks:
		var teams: Dictionary = _layout.get("teams", {})
		var desk: TeamDesk = _desks[team]
		var room := _in_the_studio(teams.get(team), DESK_DISTANCE)
		desk.visible = room.has_area()
		if desk.visible:
			floor_line = room.position.y
			desk.position = Vector3(room.get_center().x, room.position.y, -DESK_DISTANCE)
			desk.fit(room.size)
	var host_place := _in_the_studio(_layout.get("host"), DESK_DISTANCE + 0.5)
	_host.visible = host_place.has_area()
	if _host.visible:
		_host.position = Vector3(host_place.get_center().x, floor_line, -DESK_DISTANCE - 0.5)
		_host.scale = Vector3.ONE * clampf(host_place.size.y / 1.9, 0.5, 1.1)
	_room.build(floor_line, place)
	if _board:
		_fit_board()


# A place on the screen, [left, top, width, height] as parts of the canvas, in metres at a distance.
func _in_the_studio(part: Variant, distance: float) -> Rect2:
	if not part is Array:
		return Rect2()
	var height := 2.0 * distance * tan(deg_to_rad(CAMERA_ANGLE / 2.0))
	var seen := Vector2(height * _canvas.x / _canvas.y, height)
	return Rect2(
		(part[0] - 0.5) * seen.x,
		(0.5 - part[1] - part[3]) * seen.y,
		part[2] * seen.x,
		part[3] * seen.y
	)


func _show_teams(state: Dictionary, match_now: Variant) -> void:
	var scores: Array = match_now.get("scores", []) if match_now else []
	for team: Dictionary in state.room.teams:
		var points := 0
		for score: Dictionary in scores:
			if score.team == team.id:
				points = int(score.points)
		_desks[team.id].show_team(team, points, state)


func _show_game(state: Dictionary, round_now: Variant) -> void:
	var name_of_game: String = round_now.roundType if round_now else ""
	var drawn: bool = state.get("wall") == "godot" and Games.BOARDS.has(name_of_game)
	if _board and (not drawn or name_of_game != _board_name):
		_board.queue_free()
		_board = null
		_board_name = ""
	_wall.show_head(state.room, round_now if drawn else null)
	if not drawn:
		return
	if not _board:
		_board_name = name_of_game
		_board = Games.BOARDS[name_of_game].new()
		wall_front.add_child(_board)
		_board.still = state.get("still", false)
		_fit_board()
	_board.still = state.get("still", false)
	_board.show_view(round_now.content, state.room)


func _fit_board() -> void:
	var inner := _wall.size - Vector2.ONE * FRAME * 2.0
	var head := inner.y * HEAD_SHARE
	wall_front.position = _wall.position + Vector3(0, -head / 2.0, StudioWall.SURFACE)
	_board.area = Vector2(inner.x, inner.y - head)
	_board.arrange()
