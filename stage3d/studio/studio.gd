class_name Studio
extends StageSet
## The TV studio of lobby, announcement and games: LED wall, both teams at their desks, host,
## lights and audience. Where everything stands follows from the layout the page measured, see
## StudioLayout. How a game gets onto the wall is written in README.md.

const SLIDE_SECONDS := 1.4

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
var _host: Node3D
var _state := {}
var _still := false
var _audience_does: Variant = null
var _measured := {}
var _seen_canvas := Vector2.ZERO
var _from: StudioLayout
var _to: StudioLayout
var _now: StudioLayout
var _progress := 1.0


func _init() -> void:
	name = "Studio"
	add_child(_surroundings())
	add_child(_sun())
	add_child(_camera)
	add_child(_set)
	add_child(wall)
	add_child(_audience)
	for team in StudioLayout.TEAMS:
		add_child(_desks[team])
		add_child(_teams[team])
	_host = DeskTeam.make_host()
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
	wall.show_picture(state.get("wall") == "godot" and wall.viewport.get_child_count() > 0)
	_measure(state.get("layout") if state.get("layout") is Dictionary else {})
	_show_teams()
	_show_audience()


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
	var canvas := _canvas()
	if measured == _measured and canvas == _seen_canvas and _to:
		return
	var same_canvas := canvas == _seen_canvas
	_measured = measured
	_seen_canvas = canvas
	var next := StudioLayout.from_page(measured, canvas.x / maxf(canvas.y, 1.0))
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
		sign_at.y = layout.height_at(layout.wall_centre.y + layout.wall_size.y / 2 - 0.5, sign_z)
		_desks[team].fit(layout.desk_width[team], layout.shot == "close", sign_at - _desks[team].position, sharpness)
		_desks[team].visible = layout.shot != "full"
		_teams[team].visible = layout.shot != "full"
	_host.transform = layout.host()
	_host.visible = layout.shot == "wide"


func _settle() -> void:
	wall.settle()
	for team in StudioLayout.TEAMS:
		_desks[team].settle(_to.desk_width[team])
	_seat_teams()


func _seat_teams() -> void:
	for team in StudioLayout.TEAMS:
		_teams[team].seat(_to, _still)


func _show_teams() -> void:
	var room: Dictionary = _state.get("room") if _state.get("room") is Dictionary else {}
	var finished: Dictionary = _state.get("finished") if _state.get("finished") is Dictionary else {}
	var spotlit: Array = _state.get("spotlit") if _state.get("spotlit") is Array else []
	for team: Dictionary in room.get("teams", []):
		var id: String = team["id"]
		var players: Array = team.get("players", []).map(func(player: Dictionary) -> Dictionary:
			var shown := player.duplicate()
			shown["lamp"] = finished.get(player["nickname"])
			return shown)
		var free := int(_state.get("free", {}).get(id, 0)) if _state.get("free") is Dictionary else 0
		_desks[id].show_team(team.get("name", ""), _points_of(room, id), players, spotlit)
		_teams[id].show_players(players, free, spotlit)
		_teams[id].show_moods(_state.get("moods") if _state.get("moods") is Dictionary else {}, _still)
	_seat_teams()


# The page works out how the audience reacts, as in the other looks; each reaction plays once.
func _show_audience() -> void:
	var reaction: Variant = _state.get("audience")
	if reaction == _audience_does:
		return
	_audience_does = reaction
	if reaction != null:
		react("ooh" if reaction == "ooh" else "clap")


func _points_of(room: Dictionary, team: String) -> Variant:
	if not room.get("match") is Dictionary:
		return null
	for score: Dictionary in room["match"].get("scores", []):
		if score["team"] == team:
			return int(score["points"])
	return null


# How many pixels of the page the canvas is wide and high, and how many real ones each of them takes.
func _page_pixels() -> Vector2:
	return _canvas() / _sharpness()


func _sharpness() -> float:
	return maxf(DisplayServer.screen_get_scale(), 1.0) if OS.has_feature("web") else 1.0


func _surroundings() -> WorldEnvironment:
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
func _sun() -> DirectionalLight3D:
	var lamp := DirectionalLight3D.new()
	lamp.rotation_degrees = Vector3(-42, 24, 0)
	lamp.light_color = Color("fff1d6")
	lamp.light_energy = 1.0
	return lamp
