class_name Studio
extends StageSet
## The TV studio of lobby, announcement and games: LED wall, both teams at their desks, host,
## lights and audience. Where everything stands follows from the layout the page measured, see
## StudioLayout. How a game gets onto the wall is written in README.md.

const SLIDE_SECONDS := 1.4
## Crest and room code of the page take this part of the height above the teams.
const PAGE_HEAD := 0.105

var wall := LedWall.new()
## For a game with real 3D parts: middle of the wall, z pointing to the camera, in metres.
var wall_front: Node3D:
	get: return wall.front
## For a flat game: add a Control here, one unit is one pixel of the page.
var wall_viewport: SubViewport:
	get: return wall.viewport

var _camera := Camera3D.new()
var _set := StudioSet.new()
var _audience := Audience.new()
var _desks := {"RED": TeamDesk.new("RED"), "BLUE": TeamDesk.new("BLUE")}
var _teams := {"RED": DeskTeam.new("RED"), "BLUE": DeskTeam.new("BLUE")}
var _host: Figure
var _board: GameBoard
var _board_name := ""
var _state := {}
var _still := false
var _audience_does: Variant = null
var _measured := {}
var _seen_canvas := Vector2.ZERO
var _with_notes := false
var _from: StudioLayout
var _to: StudioLayout
var _now: StudioLayout
var _progress := 1.0


func _init() -> void:
	name = "Studio"
	add_child(surroundings())
	add_child(sun())
	add_child(_camera)
	add_child(_set)
	add_child(wall)
	add_child(_audience)
	for team in StudioLayout.TEAMS:
		add_child(_desks[team])
		add_child(_teams[team])
	_host = Figure.host()
	add_child(_host)


func camera() -> Camera3D:
	return _camera


## Width and height of the wall in metres, at the end of the slide that may be running.
func wall_size() -> Vector2:
	return _to.wall_size if _to else Vector2(13, 5)


## "wide", "close" or "full", see StudioLayout.
func shot() -> String:
	return _to.shot if _to else "wide"


## Global place of a player's feet behind the desk, for figures who walk there.
func seat_transform(team: String, index: int, count: int) -> Transform3D:
	return global_transform * _layout().seat(team, index, count)


func host_transform() -> Transform3D:
	return global_transform * _layout().host()


## Where a point of the studio is on the screen, as fractions of the canvas.
func on_screen(global_point: Vector3) -> Vector2:
	return _now.on_screen(to_local(global_point)) if _now else Vector2.ZERO


func show_state(state: Dictionary) -> void:
	_state = state
	_still = state.get("still", false)
	_set.set_still(_still)
	_audience.set_still(_still)
	wall.set_still(_still)
	_measure(state.get("layout") if state.get("layout") is Dictionary else {})
	_show_teams()
	_show_audience()
	_show_game()


func play(moment: Dictionary) -> void:
	if moment.get("type") == "scoreChanged" and _desks.has(moment.get("team")):
		var before: Variant = _points_of(_dictionary("room"), moment.team)
		if not _still and int(moment.points) > (before if before != null else 0):
			_desks[moment.team].burst()
	if moment.get("type") != "roundEffect":
		return
	var effect: Dictionary = moment.effect
	if effect.get("type") == "buzzed":
		buzz(_team_of(effect.get("player", effect.get("nickname", ""))))
	if _board and moment.get("roundType") == _board_name:
		_board.play(effect)


## A flat game that adds its Control after show_state calls this, so that the wall shows it.
func show_flat_picture(on: bool) -> void:
	wall.show_picture(on)


func react(how: String) -> void:
	_audience.react(how, 2.5, _still)


func buzz(team: String) -> void:
	if _desks.has(team):
		_desks[team].buzz(_still)


func scored(team: String) -> void:
	react("clap")
	if _teams.has(team) and not _still:
		_teams[team].cheer()


func _process(delta: float) -> void:
	if _seen_canvas != _canvas() and not _measured.is_empty():
		_measure(_measured)
	if _progress < 1.0:
		_progress = minf(1.0, _progress + delta / SLIDE_SECONDS)
		_place(StudioLayout.between(_from, _to, _progress))
		if _progress == 1.0:
			_settle()


func _canvas() -> Vector2:
	return get_viewport().get_visible_rect().size if is_inside_tree() else Vector2(1920, 1080)


func _layout() -> StudioLayout:
	return _to if _to else StudioLayout.from_page({}, 16.0 / 9.0)


func _measure(measured: Dictionary) -> void:
	var with_notes := not _dictionary("notes").is_empty()
	var canvas := _canvas()
	if measured == _measured and canvas == _seen_canvas and with_notes == _with_notes and _to:
		return
	var same_canvas := canvas == _seen_canvas
	_measured = measured
	_with_notes = with_notes
	_seen_canvas = canvas
	var next := StudioLayout.from_page(measured, measured.get("width", canvas.x) / maxf(measured.get("height", canvas.y), 1.0), with_notes)
	# Only a new shot slides. A window that changes its size, or a longer text, is followed at once,
	# because the drawing of the page is already there.
	var slides := _now != null and same_canvas and next.shot != _now.shot and not _still
	_from = _now if slides else next
	_to = next
	_progress = 0.0 if slides else 1.0
	_place(_from)
	if not slides:
		_settle()


func _place(layout: StudioLayout) -> void:
	_now = layout
	layout.aim(_camera)
	_set.follow(layout)
	wall.position = layout.wall_centre
	var part := layout.wall_size / layout.frame.size
	wall.fit(layout.wall_size, part * _page_pixels(), _sharpness())
	_audience.follow(layout)
	var sign_z := layout.desk_z - 1.0
	var sharpness := _canvas().y / 1080.0
	for team in StudioLayout.TEAMS:
		_desks[team].position = Vector3(layout.desk_x[team], 0, layout.desk_z)
		var sign_at := layout.behind_desk(team, sign_z)
		sign_at.y = layout.height_at(minf(layout.wall_centre.y + layout.wall_size.y / 2 - 0.5, layout.frame.end.y - layout.frame.size.y * PAGE_HEAD - 0.6), sign_z)
		_desks[team].fit(layout.desk_width[team], layout.shot == "close", sign_at - _desks[team].position, sharpness)
		_desks[team].visible = layout.shot != "full"
		_teams[team].visible = layout.shot != "full"
	_host.transform = layout.host()
	_host.visible = layout.host_scale > 0.0


func _settle() -> void:
	wall.settle()
	for team in StudioLayout.TEAMS:
		_desks[team].settle(_to.desk_width[team])
	_seat_teams()
	_fit_board()
	wall.show_head(_state.get("room", {}), _round_now() if _board else null)


func _seat_teams() -> void:
	for team in StudioLayout.TEAMS:
		_teams[team].seat(_to, _still)


func _show_teams() -> void:
	var room: Dictionary = _dictionary("room")
	var finished: Dictionary = _dictionary("finished")
	var notes: Dictionary = _dictionary("notes")
	var spotlit: Array = _state.get("spotlit") if _state.get("spotlit") is Array else []
	for team: Dictionary in room.get("teams", []):
		var id: String = team["id"]
		var players: Array = team.get("players", []).map(func(player: Dictionary) -> Dictionary:
			var shown := player.duplicate()
			shown["own"] = player["nickname"] == _state.get("viewer")
			shown["lamp"] = finished.get(player["nickname"])
			return shown)
		var free := int(_dictionary("free").get(id, 0))
		_desks[id].show_team(team.get("name", ""), _points_of(room, id), players, spotlit)
		_teams[id].show_players(players, free, spotlit)
		_teams[id].show_notes(notes)
		_teams[id].show_moods(_dictionary("moods"), _still)
	_seat_teams()


# The page works out how the audience reacts, as in the other looks; each reaction plays once.
func _show_audience() -> void:
	var reaction: Variant = _state.get("audience")
	if reaction == _audience_does:
		return
	_audience_does = reaction
	if reaction != null:
		react("ooh" if reaction == "ooh" else "clap")


func _round_now() -> Variant:
	var match_now: Variant = _state.room.get("match") if _state.get("room") else null
	return match_now.get("round") if match_now else null


func _show_game() -> void:
	var round_now: Variant = _round_now()
	var game: String = round_now.roundType if round_now else ""
	var drawn: bool = _state.get("wall") == "godot" and Games.BOARDS.has(game)
	if _board and (not drawn or game != _board_name):
		_board.queue_free()
		_board = null
		_board_name = ""
		show_flat_picture(false)
	wall.show_head(_state.room, round_now if drawn else null)
	if not drawn:
		return
	if not _board:
		_board_name = game
		_board = Games.BOARDS[game].new()
		_board.still = _still
		wall_front.add_child(_board)
		_fit_board()
	_board.still = _still
	_board.show_view(round_now.content, _state.room)


# The board is built for the wall as it is after the slide and waits at that size.
func _fit_board() -> void:
	if not _board or not _to:
		return
	var inner := _to.wall_size - Vector2.ONE * LedWall.INSET * 2.0
	var free := Vector2(inner.x, inner.y * (1.0 - LedWall.HEAD_SHARE))
	if _board.area != free or not _board.has_meta("arranged"):
		_board.set_meta("arranged", true)
		_board.area = free
		_board.arrange()


func _team_of(nickname: String) -> String:
	for team: Dictionary in _state.get("room", {}).get("teams", []):
		if team.players.any(func(player: Dictionary) -> bool: return player.nickname == nickname):
			return team.id
	return ""


# The page leaves out or empties what a scene does not have.
func _dictionary(key: String) -> Dictionary:
	return _state[key] if _state.get(key) is Dictionary else {}


func _points_of(room: Dictionary, team: String) -> Variant:
	if not room.get("match") is Dictionary:
		return null
	for score: Dictionary in room["match"].get("scores", []):
		if score["team"] == team:
			return int(score["points"])
	return null


# How many pixels of the page the canvas is wide and high, and how many real ones each of them takes.
func _page_pixels() -> Vector2:
	return Vector2(_measured.get("width", _canvas().x), _measured.get("height", _canvas().y))


func _sharpness() -> float:
	return _canvas().y / maxf(_page_pixels().y, 1.0)


## Air and light of the studio, for every scene that plays in it.
static func surroundings() -> WorldEnvironment:
	var node := WorldEnvironment.new()
	var environment := Environment.new()
	environment.background_mode = Environment.BG_COLOR
	environment.background_color = StudioLook.NIGHT
	environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	environment.ambient_light_color = Color("a9a4e8")
	environment.ambient_light_energy = 0.75
	node.environment = environment
	return node


# One lamp without shadows: soft spots under the feet stand in for them, which costs far less.
static func sun() -> DirectionalLight3D:
	var lamp := DirectionalLight3D.new()
	lamp.rotation_degrees = Vector3(-42, 24, 0)
	lamp.light_color = Color("fff1d6")
	lamp.light_energy = 1.0
	return lamp
