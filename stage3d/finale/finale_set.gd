class_name FinaleSet
extends StageSet
## The standings right after a game and the finale of the evening, in the same studio.
##
## Standings: both teams on platforms that rise as high as their points; the page shows the next game
## on the wall. Finale: the winners on a golden stage in the middle, the other team at its side
## and the host opposite, who has the trophy first. Then every winner lifts it once. After a tie it
## stands between the teams.
##
## As in the studio, the camera looks straight ahead and everything stands where the page has it.
## In the finale the page adds these props: `trophyAt` (the place of the winner who has the
## trophy, -1 for the host), `celebrates` (a tie was just announced) and `lines` (the writing on
## the wall: [small, large, small]).

const WALL_DISTANCE := 12.0
const LEAST_WALL := 0.36
const STAGE_DISTANCE := 8.8
const HOST_DISTANCE := 9.0
const STEPS := [0.22, 0.44, 0.66]
const PLAQUE_HEIGHT := 0.46
const TROPHY_IN_HANDS := 0.85
const TROPHY_ON_STAGE := 2.0
## Where the hands of a figure are that lifts something, see figures/README.md.
const LIFTED := Vector3(0, 1.76, 0.1)

var _camera := Camera3D.new()
var _room := StudioRoom.new()
var _wall := StudioWall.new()
var _host := Figure.host()
var _set := Node3D.new()
var _confetti := FinaleConfetti.new()
var _platforms := {}
var _winners: FinaleRows
var _trophy: FinaleTrophy
var _holder: Figure
var _built := []
var _winner := ""
var _floor_line := -2.5
var _canvas := Vector2(1920, 1080)


func _init() -> void:
	_camera.fov = Studio.CAMERA_ANGLE
	_camera.near = 0.5
	_camera.far = 60.0
	for part: Node in [_camera, _room, _wall, _host, _set, _confetti]:
		add_child(part)


func camera() -> Camera3D:
	return _camera


func show_state(state: Dictionary) -> void:
	var match_now: Variant = state.room.get("match")
	if not match_now:
		return
	var still: bool = state.get("still", false)
	var finale: bool = state.scene == "finale"
	var props: Dictionary = state.get("props", {})
	var named: Variant = match_now.get("winner")
	_winner = named if finale and named is String else ""
	_room.still = still
	var points := {}
	for score: Dictionary in match_now.scores:
		points[score.team] = int(score.points)
	var teams: Array = state.room.teams
	# New points only move the platforms; everything else builds the set anew.
	var wanted := [state.scene, state.layout, _winner, props.get("lines"), teams.map(_who)]
	var fresh := wanted != _built
	if fresh:
		_built = wanted.duplicate(true)
		_clear()
		_arrange(state.layout, finale)
		if finale:
			_build_finale(teams, points, state.layout, props.get("lines", []))
		else:
			_build_standings(teams, state.layout)
	if finale:
		_hand_trophy(int(props.get("trophyAt", -1)), fresh, still)
		if _winner.is_empty() and props.get("celebrates", false):
			_celebrate(still)
	else:
		var shares := shares_of(points)
		for team: String in _platforms:
			_platforms[team].rise(shares[team], points.get(team, 0), still)


## What the audience does, as in the studio.
func react(reaction: String) -> void:
	_room.reaction = reaction


func platform(team: String) -> FinalePlatform:
	return _platforms.get(team)


func trophy() -> FinaleTrophy:
	return _trophy


func confetti() -> FinaleConfetti:
	return _confetti


## How high each platform stands, from 0 to 1, as in the other looks: the leading team at the top,
## nobody below the floor.
static func shares_of(points: Dictionary) -> Dictionary:
	var most := maxi(points.values().max(), 1)
	var shares := {}
	for team: String in points:
		shares[team] = maxi(points[team], 0) / float(most)
	return shares


static func _who(team: Dictionary) -> Array:
	return [team.id, team.name, team.players.map(func(player):
		return [player.nickname, player.avatar, player.get("connected", true)])]


func _clear() -> void:
	_host.hold(null)
	_host.play("stand", 0.0)
	_platforms.clear()
	_winners = null
	_holder = null
	if _trophy and not _trophy.get_parent():
		_trophy.free()
	_trophy = null
	for part in _set.get_children():
		part.free()


func _arrange(layout: Dictionary, finale: bool) -> void:
	_canvas = Vector2(layout.get("width", 1920.0), layout.get("height", 1080.0))
	var place := _in_the_studio(layout.get("wall"), WALL_DISTANCE)
	if not place.has_area():
		place = _in_the_studio([0.17, 0.02, 0.66, 0.5], WALL_DISTANCE)
	# On small screens the teams leave the page little room for the result; here the wall can go on
	# behind them.
	var least := _in_the_studio([0, 0, 1, LEAST_WALL], WALL_DISTANCE).size.y
	if finale and place.size.y < least:
		place = Rect2(place.position.x, place.end.y - least, place.size.x, least)
	_wall.position = Vector3(place.get_center().x, place.get_center().y, -WALL_DISTANCE)
	_wall.build(place.size)
	_wall.show_head({}, null)
	# In the standings the page lays its own wall over this one.
	_wall.visible = finale
	var teams: Dictionary = layout.get("teams", {})
	_floor_line = INF
	for team: String in ["RED", "BLUE"]:
		var room := _in_the_studio(teams.get(team), STAGE_DISTANCE)
		if room.has_area():
			_floor_line = minf(_floor_line, room.position.y)
	if _floor_line == INF:
		_floor_line = _in_the_studio([0, 0, 1, 0.95], STAGE_DISTANCE).position.y
	_room.build(_floor_line, place)
	var host_place := _in_the_studio(layout.get("host"), HOST_DISTANCE)
	_host.visible = host_place.has_area()
	if _host.visible:
		_host.position = Vector3(host_place.get_center().x, _floor_line, -HOST_DISTANCE)
		_host.scale = Vector3.ONE * clampf(host_place.size.y / 1.9, 0.5, 1.2)


# A place on the screen, [left, top, width, height] as parts of the canvas, in metres at a distance.
func _in_the_studio(part: Variant, distance: float) -> Rect2:
	if not part is Array:
		return Rect2()
	var height := 2.0 * distance * tan(deg_to_rad(Studio.CAMERA_ANGLE / 2.0))
	var seen := Vector2(height * _canvas.x / _canvas.y, height)
	return Rect2(
		(part[0] - 0.5) * seen.x,
		(0.5 - part[1] - part[3]) * seen.y,
		part[2] * seen.x,
		part[3] * seen.y
	)


func _build_standings(teams: Array, layout: Dictionary) -> void:
	for team: Dictionary in teams:
		_add_platform(team, layout, "stand", true)


func _add_platform(team: Dictionary, layout: Dictionary, movement: String, rises: bool) -> void:
	var room := _in_the_studio(layout.get("teams", {}).get(team.id), STAGE_DISTANCE)
	if not room.has_area():
		return
	var here := FinalePlatform.new(team, room.size, movement, rises)
	here.position = Vector3(room.get_center().x, _floor_line, -STAGE_DISTANCE - here.front())
	_set.add_child(here)
	_platforms[team.id] = here


func _build_finale(teams: Array, points: Dictionary, layout: Dictionary, lines: Array) -> void:
	_write(lines)
	_trophy = FinaleTrophy.new()
	_trophy.team = _winner
	for team: Dictionary in teams:
		if team.id == _winner:
			_add_golden_stage(team, points[team.id], layout)
		else:
			_add_platform(team, layout, "cheer" if _winner.is_empty() else "stand", false)
			if platform(team.id):
				platform(team.id).rise(0.0, points[team.id], true)
	if _winner.is_empty():
		_add_trophy_stage(layout)
	_add_beams()


# The result on the wall. Its lower part stays free for the trophy above the heads.
func _write(lines: Array) -> void:
	var size := _wall.size - Vector2.ONE * Studio.FRAME * 2.0
	var free := 0.8 if _winner else 1.0
	var rows := [[0.12, 0.13, Look.SOFT], [0.42, 0.34, Look.GOLD], [0.74, 0.14, Look.WHITE]]
	for i in mini(lines.size(), rows.size()):
		var words := Words.make(
			Vector2(size.x * 0.9, size.y * rows[i][1] * 1.2 * free), size.y * rows[i][1] * free, rows[i][2]
		)
		words.position = _wall.position + Vector3(0, size.y * (0.5 - (rows[i][0] + 0.03) * free), 0.05)
		_set.add_child(words)
		words.say(lines[i])


func _add_golden_stage(team: Dictionary, points: int, layout: Dictionary) -> void:
	var room := _in_the_studio(layout.get("teams", {}).get(team.id), STAGE_DISTANCE)
	if not room.has_area():
		return
	var top: float = STEPS[-1]
	_winners = FinaleRows.new(team, room.size, top, 2.6)
	var stage := Node3D.new()
	var radius := _winners.wide() / 2.0 + 0.25
	# Broad and shallow, so that it stays behind the lower edge of the picture.
	var shallow := (_winners.deep() / 2.0 + 0.35) / radius
	# The front edge stands on the lower edge of the place, the rest behind it.
	stage.scale = Vector3.ONE * _winners.fitting
	stage.position = Vector3(room.get_center().x, _floor_line, -STAGE_DISTANCE - (radius + 0.5) * shallow * _winners.fitting)
	_set.add_child(stage)
	_add_steps(stage, radius, shallow)
	var upper := Node3D.new()
	upper.position.y = top
	stage.add_child(upper)
	var deep := _winners.deep()
	_winners.stand(upper, "cheer", -deep / 2.0, radius * shallow + 0.1, 0.06)
	var plaque := Vector3(minf(_winners.wide() * 0.7, 3.4), PLAQUE_HEIGHT, 0.08)
	var front := (radius + 0.5) * shallow + 0.12
	stage.add_child(Shapes.node(Shapes.plate(plaque, 0.12, 0.03), FinaleLook.gold(), Vector3(0, plaque.y / 2.0, front)))
	stage.add_child(Shapes.node(Shapes.plate(plaque - Vector3(0.09, 0.09, 0.04), 0.09, 0.01), Look.lit(Look.INK), Vector3(0, plaque.y / 2.0, front + 0.03)))
	var title := Words.make(Vector2(plaque.x * 0.52, 0.32), 0.27, Look.TEAM_SOFT[team.id])
	title.position = Vector3(-plaque.x * 0.2, plaque.y / 2.0, front + 0.07)
	var score := Words.make(Vector2(plaque.x * 0.34, 0.4), 0.38, Look.GOLD)
	score.position = Vector3(plaque.x * 0.29, plaque.y / 2.0, front + 0.07)
	stage.add_child(title)
	stage.add_child(score)
	title.say(team.name)
	score.say(str(points))


func _add_steps(stage: Node3D, radius: float, shallow: float) -> void:
	for i in STEPS.size():
		var round := Node3D.new()
		var wide: float = radius + 0.25 * (STEPS.size() - 1 - i)
		round.scale = Vector3(1, 1, shallow)
		var slab := CylinderMesh.new()
		slab.top_radius = wide
		slab.bottom_radius = wide
		slab.height = STEPS[0]
		slab.radial_segments = 48
		slab.rings = 1
		round.position.y = STEPS[i]
		round.add_child(Shapes.node(slab, Look.matte(FinaleLook.VELVET), Vector3(0, -STEPS[0] / 2.0, 0)))
		round.add_child(FinaleLook.ring(wide, 0.03, FinaleLook.gold()))
		var light := FinaleLook.ring(wide, 0.012, Look.lit(FinaleLook.GOLD_LIGHT))
		light.position.y = -0.12
		round.add_child(light)
		stage.add_child(round)


func _add_trophy_stage(layout: Dictionary) -> void:
	var room := _in_the_studio(layout.get("spots", {}).get("trophy"), STAGE_DISTANCE)
	var at := room.get_center().x if room.has_area() else 0.0
	var size := clampf(room.size.y / 2.2, 0.5, 1.2) if room.has_area() else 0.8
	var stage := Node3D.new()
	stage.position = Vector3(at, _floor_line, -STAGE_DISTANCE - 0.9 * size)
	stage.scale = Vector3.ONE * size
	_set.add_child(stage)
	_add_steps(stage, 0.75, 0.7)
	_trophy.position.y = STEPS[-1]
	_trophy.scale = Vector3.ONE * TROPHY_ON_STAGE
	stage.add_child(_trophy)


func _hand_trophy(place: int, fresh: bool, still: bool) -> void:
	if _winner.is_empty() or not _winners:
		return
	var next := _winners.figures[place] if place >= 0 and place < _winners.figures.size() else _host
	if next == _holder:
		return
	var starts_the_round := _holder == _host and next != _host
	var from: Variant = _take_trophy()
	_holder = next
	next.play("lift")
	if fresh or still or not from:
		_put_into_hands(next)
	else:
		_set.add_child(_trophy)
		_trophy.transform = from
		var target := next.global_transform * LIFTED
		_trophy.fly_to(_set.to_local(target), _put_into_hands.bind(next))
	if starts_the_round:
		_celebrate(still)


# Gives the place in the set where the trophy was, or nothing if nobody had it yet.
func _take_trophy() -> Variant:
	if not _holder:
		return null
	var was := _set.global_transform.affine_inverse() * _trophy.global_transform
	if _trophy.get_parent() == _set:
		_set.remove_child(_trophy)
	else:
		_holder.hold(null)
	_holder.play("stand" if _holder == _host else "cheer")
	return Transform3D(Basis.from_scale(was.basis.get_scale()), was.origin)


func _put_into_hands(figure: Figure) -> void:
	figure.hold(_trophy)
	_trophy.scale = Vector3.ONE * TROPHY_IN_HANDS


func _celebrate(still: bool) -> void:
	if still or _confetti.visible:
		return
	var top := _in_the_studio([0, 0, 1, 1], STAGE_DISTANCE)
	_confetti.position = Vector3(0, _floor_line, -STAGE_DISTANCE)
	_confetti.rain(
		["RED", "BLUE"] if _winner.is_empty() else [_winner],
		Vector3(top.size.x * 1.05, top.end.y - _floor_line + 0.5, 5.0)
	)


# Beams from the ceiling onto the stage. The low quality level leaves them out.
func _add_beams() -> void:
	var colours: Array = [Look.GOLD, Look.TEAM_SOFT.get(_winner, Look.GOLD), Look.GOLD]
	if _winner.is_empty():
		colours = [Look.RED, Look.GOLD, Look.BLUE]
	var top := _in_the_studio([0, 0, 1, 1], STAGE_DISTANCE)
	var long := top.end.y - _floor_line + 1.0
	for i in 3:
		var cone := CylinderMesh.new()
		cone.top_radius = 0.08
		cone.bottom_radius = 1.2
		cone.height = long
		cone.radial_segments = 24
		cone.cap_top = false
		cone.cap_bottom = false
		var material := ShaderMaterial.new()
		material.shader = preload("res://finale/beam.gdshader")
		material.set_shader_parameter("colour", colours[i])
		var hinge := Node3D.new()
		hinge.position = Vector3((i - 1) * 3.6, top.end.y + 1.0, -STAGE_DISTANCE - 1.2)
		hinge.rotation.z = -(i - 1) * 0.42
		hinge.add_to_group(QualityKeeper.EXTRAS)
		hinge.add_child(Shapes.node(cone, material, Vector3(0, -long / 2.0, 0)))
		_set.add_child(hinge)
