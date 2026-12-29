class_name FinaleStage
extends Node3D
## The standings between two games and the ceremony at the end of the evening. It stands in the
## studio, in front of the LED wall, and draws nothing but itself: no floor, wall or host.
##
## [method show_state] takes the whole state at once and moves from the present one to the new one,
## so that the page never has to say what changed:
## [codeblock]
## {
##   "scene": "standings" | "ceremony",
##   "teams": [{"id": "RED", "name": "Rot", "points": 12, "players": [{"nickname": "Mia", …}]}],
##   "winner": "RED" | "BLUE" | null,   # only in the ceremony; null is a tie
##   "trophyAt": 0,                     # place of the winner who has it, -1 while the host has it
##   "still": false                     # the person wants no movement
## }
## [/codeblock]

const TEAM_SIDES := {"RED": -1.0, "BLUE": 1.0}
const PLATFORM_X := 4.1
const LOSER_X := 4.75
const LOSER_WIDTH := 3.6
const GOLDEN_STAGE_STEPS := [Vector2(2.65, 0.22), Vector2(2.4, 0.44), Vector2(2.15, 0.66)]
const SMALL_STAGE_STEPS := [Vector2(0.95, 0.22), Vector2(0.7, 0.44)]
## Where the hands of a figure are that lifts something, see figures/README.md.
const LIFTED := Vector3(0, 1.76, 0.1)
const TROPHY_IN_HANDS := 0.8
const TROPHY_ON_STAGE := 1.9

var font: Font
## The place of the trophy in the hands of the host, in the space of this stage.
var host_hands := Vector3(-3.1, 1.25, 1.2)
var share_of_pieces := 1.0

var _scene := ""
var _signature := ""
var _winner := ""
var _platforms := {}
var _figures := {}
var _trophy: FinaleTrophy
var _holder: Figure
var _confetti := FinaleConfetti.new()
var _bursts := {}
var _beams: Array[Node3D] = []
var _set := Node3D.new()


func _init() -> void:
	add_child(_set)
	add_child(_confetti)
	for team: String in TEAM_SIDES:
		var burst := FinaleConfetti.new()
		_bursts[team] = burst
		add_child(burst)


func show_state(state: Dictionary) -> void:
	var scene: String = state.get("scene", "")
	if scene.is_empty():
		clear()
		return
	var teams: Array = state.get("teams", [])
	var still: bool = state.get("still", false)
	var named: Variant = state.get("winner")
	var winner: String = named if named is String else ""
	# Points change on the platforms that already stand there; anything else builds the set anew.
	var signature := str([scene, winner, teams.map(func(team: Dictionary) -> Array:
		return [team["id"], team["name"], team.get("players", [])])])
	var fresh := signature != _signature
	if fresh:
		clear()
		_signature = signature
		_scene = scene
		_winner = winner
		if scene == "ceremony":
			_build_ceremony(teams)
		else:
			_build_standings(teams)
	if scene == "ceremony":
		_hand_trophy(int(state.get("trophyAt", -1)), fresh, still)
	else:
		_raise_platforms(teams, still)


func clear() -> void:
	_signature = ""
	_scene = ""
	_winner = ""
	_platforms.clear()
	_figures.clear()
	_beams.clear()
	_trophy = null
	_holder = null
	_confetti.stop()
	for child in _set.get_children():
		_set.remove_child(child)
		child.queue_free()


## Rains confetti: called once, at the moment the winners lift the trophy.
func celebrate(still := false) -> void:
	if still:
		return
	_confetti.share = share_of_pieces
	_confetti.rain(["RED", "BLUE"] if _winner.is_empty() else [_winner])


## A burst in the colour of a team, for points or a right answer in any scene.
func burst(team: String, place: Vector3) -> void:
	var pieces: FinaleConfetti = _bursts.get(team)
	if pieces:
		pieces.position = place
		pieces.share = share_of_pieces
		pieces.fountain(team)


func platform(team: String) -> FinalePlatform:
	return _platforms.get(team)


func trophy() -> FinaleTrophy:
	return _trophy


func confetti() -> FinaleConfetti:
	return _confetti


## How high each platform stands, from 0 to 1, as on the other looks: the leader at the top, nobody
## below the floor.
static func shares(teams: Array) -> Dictionary:
	var most := 1
	for team: Dictionary in teams:
		most = maxi(most, int(team["points"]))
	var result := {}
	for team: Dictionary in teams:
		result[team["id"]] = maxi(int(team["points"]), 0) / float(most)
	return result


func _build_standings(teams: Array) -> void:
	for team: Dictionary in teams:
		_add_platform(team, Vector3(TEAM_SIDES[team["id"]] * PLATFORM_X, 0, 0))


func _raise_platforms(teams: Array, still: bool) -> void:
	var heights := shares(teams)
	for team: Dictionary in teams:
		var here := platform(team["id"])
		if here.has_meta("points") and here.get_meta("points") == int(team["points"]):
			if here.get_meta("share") == heights[team["id"]]:
				continue
		here.set_meta("points", int(team["points"]))
		here.set_meta("share", heights[team["id"]])
		here.rise(heights[team["id"]], int(team["points"]), still)


func _build_ceremony(teams: Array) -> void:
	_trophy = FinaleTrophy.new()
	_trophy.team = _winner
	for team: Dictionary in teams:
		var id: String = team["id"]
		if id == _winner:
			_add_golden_stage(GOLDEN_STAGE_STEPS)
			_add_beams(id)
			_add_figures(team, _set, 0.66, 3.9, "cheer")
		else:
			var side := Vector3(TEAM_SIDES[id] * LOSER_X, 0, -0.1)
			var here := _add_platform(team, side, "cheer" if _winner.is_empty() else "sad", LOSER_WIDTH)
			# The points are known by now, so nothing counts up here.
			here.rise(0.0, int(team["points"]), true)
	if _winner.is_empty():
		_add_golden_stage(SMALL_STAGE_STEPS)
		_add_beams("")
	_set.add_child(_trophy)


func _hand_trophy(place: int, fresh: bool, still: bool) -> void:
	if _winner.is_empty():
		# Nobody wins alone, so the trophy stands between the teams.
		_trophy.position = Vector3(0, SMALL_STAGE_STEPS[-1].y, 0)
		_trophy.scale = Vector3.ONE * TROPHY_ON_STAGE
		return
	var winners: Array = _figures.get(_winner, [])
	var next: Figure = winners[place] if place >= 0 and place < winners.size() else null
	if next == _holder and not fresh:
		return
	_take_trophy_back()
	_holder = next
	_trophy.scale = Vector3.ONE * TROPHY_IN_HANDS
	if not next:
		_trophy.position = host_hands
		return
	next.play("lift")
	_trophy.fly_to(next.position + LIFTED, still or fresh, _put_into_hands.bind(next))


func _put_into_hands(winner: Figure) -> void:
	winner.hold(_trophy)
	_trophy.scale = Vector3.ONE * TROPHY_IN_HANDS


func _take_trophy_back() -> void:
	if not _holder:
		return
	if _trophy.get_parent() != _set:
		var here := _set.to_local(_trophy.global_position)
		_holder.hold(null)
		_set.add_child(_trophy)
		_trophy.transform = Transform3D(Basis.IDENTITY, here)
	_holder.play("cheer")


func _add_platform(
	team: Dictionary, place: Vector3, pose := "stand", width := FinalePlatform.FULL_WIDTH
) -> FinalePlatform:
	var here := FinalePlatform.new(team["id"], width)
	if font:
		here.set_font(font)
	here.label(team["name"])
	here.position = place
	_platforms[team["id"]] = here
	_set.add_child(here)
	_add_figures(team, here.top(), 0.0, width, pose)
	return here


func _add_figures(team: Dictionary, on: Node3D, floor_height: float, width: float, pose: String) -> void:
	var players: Array = team.get("players", [])
	var standing: Array[Figure] = []
	if FinalePlatform.has_back_row(players.size()):
		var bench := BoxMesh.new()
		bench.size = Vector3(width - 0.5, FinalePlatform.BACK_ROW_STEP, 0.7)
		var step := FinaleLook.mesh(
			bench, FinaleLook.paint(FinaleLook.team_colour(team["id"]).darkened(0.4))
		)
		step.position = Vector3(0, floor_height + FinalePlatform.BACK_ROW_STEP / 2.0, -0.45)
		on.add_child(step)
	for place in players.size():
		var figure := Figure.of_avatar(players[place].get("avatar", {}), team["id"])
		figure.position = (
			FinalePlatform.place_of(place, players.size(), width) + Vector3.UP * floor_height
		)
		on.add_child(figure)
		figure.play(pose, 0.0)
		standing.append(figure)
		_add_nickname(players[place], figure.position, place, players.size(), width, on)
	_figures[team["id"]] = standing


# The names of the front row stand below the feet, those of the back row above the heads.
func _add_nickname(
	player: Dictionary, feet: Vector3, place: int, players: int, width: float, on: Node3D
) -> void:
	var behind := FinalePlatform.has_back_row(players) and place >= ceili(players / 2.0)
	var in_row := ceili(players / 2.0) if FinalePlatform.has_back_row(players) else players
	var text := Label3D.new()
	text.text = player.get("nickname", "")
	text.font = font
	text.font_size = 40
	text.pixel_size = 0.005
	text.outline_size = 14
	text.outline_modulate = FinaleLook.NIGHT
	text.no_depth_test = true
	text.render_priority = 2
	text.outline_render_priority = 1
	var used_font := font if font else ThemeDB.fallback_font
	var needed := used_font.get_string_size(text.text, HORIZONTAL_ALIGNMENT_LEFT, -1, 40).x * 0.005
	var room := minf((width - 0.3) / maxi(in_row, 1), 1.6) - 0.05
	text.scale = Vector3.ONE * minf(1.0, room / maxf(needed, 0.01))
	if behind:
		text.position = feet + Vector3(0, 1.98, 0)
	else:
		# On the round stage the row stands farther behind the edge.
		text.position = Vector3(feet.x, feet.y - 0.12, 2.2 if on == _set else 1.15)
	on.add_child(text)


func _add_golden_stage(steps: Array) -> void:
	var gold := FinaleLook.gold()
	var velvet := FinaleLook.paint(Color("7a2350"), 0.7, 0.1)
	for step: Vector2 in steps:
		_set.add_child(FinaleLook.disc(step.x, 0.22, step.y, velvet))
		var rim := FinaleLook.ring(step.x, 0.035, gold)
		rim.position.y = step.y - 0.02
		_set.add_child(rim)
		var light := FinaleLook.ring(step.x + 0.005, 0.014, FinaleLook.neon(FinaleLook.GOLD_LIGHT))
		light.position.y = step.y - 0.13
		_set.add_child(light)


# Beams from the ceiling. They are drawn, not computed, so that they cost little; the low quality
# level leaves them out.
func _add_beams(team: String) -> void:
	var colours := [FinaleLook.GOLD_LIGHT, FinaleLook.team_colour(team), FinaleLook.GOLD_LIGHT]
	if team.is_empty():
		colours = [FinaleLook.team_colour("RED"), FinaleLook.GOLD_LIGHT, FinaleLook.team_colour("BLUE")]
	for index in 3:
		var cone := CylinderMesh.new()
		cone.top_radius = 0.08
		cone.bottom_radius = 1.25
		cone.height = 7.5
		cone.radial_segments = 24
		cone.cap_top = false
		cone.cap_bottom = false
		var material := ShaderMaterial.new()
		material.shader = preload("beam.gdshader")
		material.set_shader_parameter("colour", colours[index])
		var beam := FinaleLook.mesh(cone, material)
		beam.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		beam.position.y = -3.75
		var hinge := Node3D.new()
		hinge.position = Vector3((index - 1) * 3.4, 7.3, -1.6)
		hinge.rotation.z = -(index - 1) * 0.42
		hinge.rotation.x = -0.12
		hinge.add_to_group("quality_extras")
		hinge.add_child(beam)
		_set.add_child(hinge)
		_beams.append(hinge)
