class_name FinaleConfetti
extends MultiMeshInstance3D
## Confetti in gold and the colours of the winners. The graphics card moves the pieces, so that a
## slow processor has nothing to do for them.

const SHADER := preload("confetti.gdshader")
const FALL_SECONDS := 4.6
const FOUNTAIN_SECONDS := 1.8
const FULL_PIECES := 700
const GOLDEN_RATIO := 0.618_033_988_7
const PLASTIC_RATIO := 0.754_877_666_2

## The share of the pieces that a weaker device draws, 0 to 1.
var share := 1.0

var _shader := ShaderMaterial.new()
var _clock := INF
var _length := 0.0


func _init() -> void:
	_shader.shader = SHADER
	var piece := QuadMesh.new()
	piece.size = Vector2(0.09, 0.055)
	multimesh = MultiMesh.new()
	multimesh.transform_format = MultiMesh.TRANSFORM_3D
	multimesh.use_colors = true
	multimesh.use_custom_data = true
	multimesh.mesh = piece
	material_override = _shader
	cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	visible = false
	set_process(false)


## Rain from the ceiling over the whole stage.
func rain(teams: Array, area := Vector3(11, 6.5, 5)) -> void:
	_scatter(teams, FULL_PIECES, area)
	_start(false, area, FALL_SECONDS)


## A small burst from one place, such as the desk of a team that scored.
func fountain(team: String, height := 1.6) -> void:
	var area := Vector3(1.5, height, 1.0)
	_scatter([team], 90, area)
	_start(true, area, FOUNTAIN_SECONDS)


func stop() -> void:
	_clock = INF
	visible = false
	set_process(false)


func _process(delta: float) -> void:
	_clock += delta
	if _clock > _length:
		stop()
	else:
		_shader.set_shader_parameter("clock", _clock)


func _start(upward: bool, area: Vector3, length: float) -> void:
	_shader.set_shader_parameter("upward", upward)
	_shader.set_shader_parameter("area", area)
	_shader.set_shader_parameter("clock", 0.0)
	custom_aabb = AABB(Vector3(-area.x, -0.5, -area.z), Vector3(area.x * 2, area.y + 1.5, area.z * 2))
	_clock = 0.0
	_length = length
	visible = true
	set_process(true)


# Evenly but irregularly spread, always the same, so no dice are needed.
func _scatter(teams: Array, pieces: int, _area: Vector3) -> void:
	var colours: Array[Color] = [FinaleLook.GOLD]
	for team: String in teams:
		colours.append(FinaleLook.team_colour(team))
		colours.append(FinaleLook.team_colour(team).lightened(0.45))
	var count := maxi(int(pieces * clampf(share, 0.0, 1.0)), 1)
	multimesh.instance_count = count
	for piece in count:
		multimesh.set_instance_transform(piece, Transform3D.IDENTITY)
		multimesh.set_instance_color(piece, colours[piece % colours.size()])
		multimesh.set_instance_custom_data(
			piece,
			Color(
				fmod(piece * GOLDEN_RATIO, 1.0),
				fmod(piece * PLASTIC_RATIO, 1.0),
				fmod(piece * 0.569_840_290_9, 1.0),
				fmod(piece * 0.438_579_021, 1.0)
			)
		)
