class_name QualityKeeper
extends Node
## Measures how fast the show is drawn and lowers its quality until the device keeps up. If even the
## lowest level is too slow, it says so, and the page changes to Trickfilm.
##
## A scene that can save something listens to [signal level_changed] or reads [method share_of_pieces].

signal level_changed(level: int)
signal too_slow

const LOW := 0
const MIDDLE := 1
const HIGH := 2
const NAMES := ["low", "middle", "high"]
## The group of lamps whose shadows are only drawn on the high level.
const SHADOW_LAMPS := "shadow_lamps"
## The group of things that the low level leaves out, such as light beams and people far back.
const EXTRAS := "quality_extras"

const RENDER_SCALE := [0.6, 0.8, 1.0]
const SMOOTHING := [Viewport.MSAA_DISABLED, Viewport.MSAA_2X, Viewport.MSAA_4X]
const PIECES := [0.25, 0.6, 1.0]

var _judge := PaceJudge.new(HIGH)
var _last_micros := 0


## [param first] is what the page remembers of this device, or HIGH.
func begin(first: int) -> void:
	_judge = PaceJudge.new(clampi(first, LOW, HIGH))
	_last_micros = 0
	set_process(true)
	apply()


func level() -> int:
	return _judge.level


func share_of_pieces() -> float:
	return PIECES[_judge.level]


## To be called when another scene appears: loading it is slow on every device.
func scene_changed() -> void:
	_judge.settle()
	apply()


func _process(_delta: float) -> void:
	# The engine shortens long frames in its own delta, so the clock is read directly.
	var now := Time.get_ticks_usec()
	var seconds := (now - _last_micros) / 1_000_000.0
	var first := _last_micros == 0
	_last_micros = now
	if first:
		return
	match _judge.frame(seconds):
		PaceJudge.Verdict.LOWER:
			apply()
			level_changed.emit(_judge.level)
		PaceJudge.Verdict.GIVE_UP:
			set_process(false)
			too_slow.emit()


## Sets the picture and everything in the two groups to the present level.
func apply() -> void:
	if not is_inside_tree():
		return
	var viewport := get_viewport()
	viewport.scaling_3d_scale = RENDER_SCALE[_judge.level]
	viewport.msaa_3d = SMOOTHING[_judge.level]
	for lamp in get_tree().get_nodes_in_group(SHADOW_LAMPS):
		(lamp as Light3D).shadow_enabled = _judge.level == HIGH
	for extra in get_tree().get_nodes_in_group(EXTRAS):
		(extra as Node3D).visible = _judge.level > LOW
	var world := viewport.find_world_3d()
	var environment := world.environment if world else null
	if environment:
		environment.glow_enabled = _judge.level == HIGH
