class_name TeamDesk
extends Node3D
## The desk of a team: a lit front with name, points and the players with their lamps, and a big
## buzzer on top. Beside the wall the points hang above the team on a sign of their own.

const HEIGHT := 1.08
const PIXELS_PER_METRE := 170.0

var team := "RED"

var _body := MeshInstance3D.new()
var _front := MeshInstance3D.new()
var _sign := MeshInstance3D.new()
var _dome := MeshInstance3D.new()
var _dome_material: StandardMaterial3D
var _front_paper := SubViewport.new()
var _sign_paper := SubViewport.new()
var _front_drawing := DeskFront.new()
var _sign_drawing := DeskFront.new()
var _built := 0.0
var _with_sign := false
var _sharpness := 1.0
var _flash: Tween
var _confetti := FinaleConfetti.new()


func _init(for_team := "RED") -> void:
	team = for_team
	name = "Desk" + team.capitalize()
	_body.material_override = StudioMesh.matte()
	_dome_material = StandardMaterial3D.new()
	_dome_material.albedo_color = StudioLook.TEAM[team]
	_dome_material.roughness = 0.2
	_dome_material.emission_enabled = true
	_dome_material.emission = StudioLook.TEAM[team]
	_dome_material.emission_energy_multiplier = 0.25
	_dome.mesh = StudioMesh.new().ball(Vector3.ZERO, Vector3(0.52, 0.4, 0.52), Color.WHITE).mesh()
	_dome.material_override = _dome_material
	_dome.position = Vector3(0, HEIGHT + 0.13, 0.02)
	_set_paper(_front_paper, _front_drawing, _front)
	_set_paper(_sign_paper, _sign_drawing, _sign)
	_front_drawing.team = team
	_sign_drawing.team = team
	_sign_drawing.only_points = true
	_confetti.position.y = HEIGHT
	for part: Node3D in [_body, _front, _sign, _dome, _confetti]:
		add_child(part)


## `sign_at` is where the sign with the points hangs, seen from the desk; without a sign the points
## stand on the desk. `sharpness` is how many real pixels one pixel of the papers takes.
func fit(width: float, with_sign: bool, sign_at: Vector3, sharpness: float) -> void:
	_sharpness = sharpness
	_body.scale.x = width / _built if _built > 0.0 else 1.0
	_front.scale.x = _body.scale.x
	_with_sign = with_sign
	_sign.visible = _with_sign
	_sign.position = sign_at


## Builds body and front anew for the width the desk has now, once it stands.
func settle(width: float) -> void:
	_front_drawing.points_elsewhere = _with_sign
	if absf(_built - width) > 0.01:
		_built = width
		_build(width)
	_redraw()


## `players` as in the lobby and the games: nickname, connected, and `lamp` true, false or null.
func show_team(title: String, points: Variant, players: Array, spotlit: Array) -> void:
	for drawing in [_front_drawing, _sign_drawing]:
		drawing.title = title
		drawing.points = points
		drawing.players = players
		drawing.spotlit = spotlit
	_redraw()


## Small confetti in the colour of the team for new points.
func burst() -> void:
	if visible:
		_confetti.fountain(team)


## The buzzer lights up and the desk jumps a little.
func buzz(still := false) -> void:
	if _flash:
		_flash.kill()
	_dome_material.emission_energy_multiplier = 3.0
	_flash = create_tween()
	if still:
		_flash.tween_interval(0.9)
	else:
		_dome.scale = Vector3(1.15, 0.45, 1.15)
		_flash.tween_property(_dome, "scale", Vector3.ONE, 0.5).set_trans(Tween.TRANS_ELASTIC).set_ease(Tween.EASE_OUT)
	_flash.tween_property(_dome_material, "emission_energy_multiplier", 0.25, 1.2)


func _set_paper(paper: SubViewport, drawing: DeskFront, board: MeshInstance3D) -> void:
	paper.disable_3d = true
	paper.size_2d_override_stretch = true
	paper.transparent_bg = true
	paper.render_target_update_mode = SubViewport.UPDATE_DISABLED
	paper.add_child(drawing)
	add_child(paper)
	board.mesh = QuadMesh.new()
	var material := StandardMaterial3D.new()
	material.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	material.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR
	material.alpha_scissor_threshold = 0.5
	material.albedo_texture = paper.get_texture()
	board.material_override = material


func _build(width: float) -> void:
	_body.scale.x = 1.0
	_front.scale.x = 1.0
	var kit := StudioMesh.new()
	var plate: Color = StudioLook.TEAM_PLATE[team]
	kit.box(Vector3(0, HEIGHT / 2, 0), Vector3(width, HEIGHT, 0.55), plate, 0.14)
	kit.box(Vector3(0, HEIGHT + 0.01, 0.02), Vector3(width + 0.14, 0.1, 0.72), StudioLook.CREAM, 0.05)
	kit.box(Vector3(0, 0.06, 0.05), Vector3(width + 0.1, 0.12, 0.62), StudioLook.GOLD, 0.05)
	kit.round_shape(Vector3(0, HEIGHT + 0.05, 0.02), 0.08, 0.34, 0.31, StudioLook.INK, 24)
	_body.mesh = kit.mesh()
	var front := Vector2(width - 0.16, HEIGHT - 0.24)
	(_front.mesh as QuadMesh).size = front
	_front.position = Vector3(0, HEIGHT / 2 + 0.02, 0.281)
	_front_paper.size_2d_override = Vector2i(front * PIXELS_PER_METRE)
	var board := Vector2(minf(width, 2.3), 0.95)
	(_sign.mesh as QuadMesh).size = board
	_sign_paper.size_2d_override = Vector2i(board * PIXELS_PER_METRE)


func _redraw() -> void:
	if _built == 0.0:
		return
	for paper: SubViewport in [_front_paper, _sign_paper]:
		if paper == _sign_paper and not _with_sign:
			continue
		var drawing: DeskFront = paper.get_child(0)
		paper.size = Vector2i(Vector2(paper.size_2d_override) * _sharpness)
		drawing.size = paper.size_2d_override
		drawing.queue_redraw()
		paper.render_target_update_mode = SubViewport.UPDATE_ONCE
