class_name DeskTeam
extends Node3D
## The figures of one team behind their desk, with the free seats of the lobby, the soft shadows
## below them and the light on whoever has the turn.

const WALK_IN_SECONDS := 1.6

var team := "RED"

var _figures := {}
var _notes := {}
var _order: Array = []
var _free := 0
var _spotlit: Array = []
var _new: Array = []
var _shadows := MultiMeshInstance3D.new()
var _spots := MultiMeshInstance3D.new()
var _riser := MeshInstance3D.new()
var _riser_for := Vector3.ZERO
var _waiting := MultiMeshInstance3D.new()


func _init(for_team := "RED") -> void:
	team = for_team
	name = "Team" + team.capitalize()
	_flat(_shadows, 1.1, preload("shadow.gdshader"))
	_flat(_spots, 1.5, preload("spot.gdshader"))
	_waiting.multimesh = MultiMesh.new()
	_waiting.multimesh.transform_format = MultiMesh.TRANSFORM_3D
	_waiting.multimesh.mesh = _silhouette()
	var glass := ShaderMaterial.new()
	glass.shader = preload("free_seat.gdshader")
	glass.set_shader_parameter("colour", StudioLook.TEAM[team])
	_waiting.material_override = glass
	_riser.material_override = StudioMesh.matte()
	for part: Node3D in [_shadows, _spots, _waiting, _riser]:
		add_child(part)


func show_players(players: Array, free: int, spotlit: Array) -> void:
	_free = free
	_spotlit = spotlit
	var first := _figures.is_empty()
	_order = players.map(func(player: Dictionary) -> String: return player["nickname"])
	for nickname: String in _figures.keys():
		if not _order.has(nickname):
			_figures[nickname].queue_free()
			_figures.erase(nickname)
			_notes.erase(nickname)
	for player: Dictionary in players:
		var nickname: String = player["nickname"]
		var avatar: Dictionary = player.get("avatar", {})
		if not _figures.has(nickname):
			var figure := Figure.of_avatar(avatar, team)
			figure.set_meta("avatar", avatar)
			add_child(figure)
			figure.play("stand")
			_figures[nickname] = figure
			if not first:
				_new.append(nickname)
		elif _figures[nickname].get_meta("avatar") != avatar:
			_figures[nickname].dress(avatar, team)
			_figures[nickname].set_meta("avatar", avatar)


func seat(layout: StudioLayout, still: bool) -> void:
	var seats := _order.size() + _free
	var places: Array[Transform3D] = []
	for i in seats:
		places.append(layout.seat(team, i, seats))
	for i in _order.size():
		_send(_order[i], places[i], still)
	_new.clear()
	_waiting.multimesh.instance_count = _free
	for i in _free:
		_waiting.multimesh.set_instance_transform(i, places[_order.size() + i])
	_shadows.multimesh.instance_count = _order.size()
	var lit: Array[Transform3D] = []
	for i in _order.size():
		_shadows.multimesh.set_instance_transform(i, places[i].translated(Vector3.UP * 0.015))
		if _spotlit.has(_order[i]):
			lit.append(places[i].translated(Vector3.UP * 0.02))
	_spots.multimesh.instance_count = lit.size()
	for i in lit.size():
		_spots.multimesh.set_instance_transform(i, lit[i])
	_build_riser(layout, seats)


## The page works out who is happy, shocked or sad, as in the other looks.
func show_moods(moods: Dictionary, still: bool) -> void:
	for nickname: String in _figures:
		var mood: String = moods.get(nickname, "idle")
		var figure: Figure = _figures[nickname]
		if figure.get_meta("mood", "idle") == mood:
			continue
		figure.set_meta("mood", mood)
		figure.mood = mood
		if not still and mood != "idle":
			figure.play_once({"happy": "cheer", "shocked": "shocked", "sad": "sad"}.get(mood, "cheer"))


## What stands above the heads, `{nickname: {says, out}}`. Whoever is out leaves the desk.
func show_notes(notes: Dictionary) -> void:
	for nickname: String in _figures:
		var note: Dictionary = notes[nickname] if notes.get(nickname) is Dictionary else {}
		var figure: Figure = _figures[nickname]
		figure.visible = not note.get("out", false)
		var says := str(note["says"]) if note.get("says") != null else ""
		if says and not _notes.has(nickname):
			var words := Words.make(Vector2(1.15, 0.5), 0.24, StudioLook.INK, 2)
			words.outline_size = 40
			words.outline_modulate = Color.WHITE
			words.position = Vector3(0, 2.1, 0.3)
			figure.add_child(words)
			_notes[nickname] = words
		if _notes.has(nickname):
			_notes[nickname].visible = says != ""
			_notes[nickname].say(says)


func cheer() -> void:
	for nickname: String in _figures:
		_figures[nickname].play_once("cheer")


func figure_of(nickname: String) -> Node3D:
	return _figures.get(nickname)


# Someone who just came walks in from the side of the team; everyone else moves over at once.
func _send(nickname: String, place: Transform3D, still: bool) -> void:
	var figure: Figure = _figures[nickname]
	if still or not _new.has(nickname):
		if not figure.has_meta("walks"):
			figure.transform = place
		elif figure.get_meta("goal") != place:
			(figure.get_meta("walks") as Tween).kill()
			figure.remove_meta("walks")
			figure.transform = place
			figure.play("stand")
		return
	var side := -1.0 if team == "RED" else 1.0
	figure.transform = Transform3D(Basis(Vector3.UP, -side * PI / 2), place.origin + Vector3(side * 5.0, 0, 0))
	figure.play("walk")
	var walk := create_tween()
	figure.set_meta("walks", walk)
	figure.set_meta("goal", place)
	walk.tween_property(figure, "position", place.origin, WALK_IN_SECONDS)
	walk.tween_property(figure, "rotation:y", 0.0, 0.25)
	walk.tween_callback(func() -> void:
		figure.remove_meta("walks")
		figure.play("stand")
		figure.play_once("wave"))


# Steps for the rows, built anew only when the number of rows or the width changes.
func _build_riser(layout: StudioLayout, seats: int) -> void:
	var columns := layout.columns_for(seats)
	var rows := maxi(1, ceili(seats / float(columns)))
	var wanted := Vector3(rows, layout.desk_width[team], layout.desk_z)
	var middle := layout.seat(team, 0, 1).origin
	if wanted != _riser_for:
		_riser_for = wanted
		var kit := StudioMesh.new()
		for row in rows:
			var top := layout.row_height(row)
			var x := layout.behind_desk(team, middle.z - row * 0.8).x
			kit.box(Vector3(x - middle.x, top / 2, -row * 0.8), Vector3(wanted.y - 0.5, top - 0.01, 0.78), StudioLook.TEAM_DEEP[team].lightened(0.06 * row), 0.04)
		_riser.mesh = kit.mesh()
	_riser.position = Vector3(middle.x, 0, middle.z)


func _flat(node: MultiMeshInstance3D, size: float, shader: Shader) -> void:
	var plane := PlaneMesh.new()
	plane.size = Vector2.ONE * size
	node.multimesh = MultiMesh.new()
	node.multimesh.transform_format = MultiMesh.TRANSFORM_3D
	node.multimesh.mesh = plane
	var material := ShaderMaterial.new()
	material.shader = shader
	node.material_override = material


func _silhouette() -> ArrayMesh:
	var kit := StudioMesh.new()
	kit.ball(Vector3(0, 1.32, 0), Vector3(0.52, 0.54, 0.46), Color.WHITE)
	kit.ball(Vector3(0, 0.72, 0), Vector3(0.6, 0.84, 0.4), Color.WHITE)
	return kit.mesh()
