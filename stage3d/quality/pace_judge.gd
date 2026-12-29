class_name PaceJudge
extends RefCounted
## Decides from the length of the frames whether a device keeps up. It only ever goes down: a picture
## that changes to and fro would disturb more than one that is a little plainer than possible.

enum Verdict { FINE, LOWER, GIVE_UP }

## Below this a lower level is tried. Televisions that show 30 pictures a second stay above it.
const LEAST_FPS := 26.0
## The lowest level may be slower before the device leaves the 3D show.
const LEAST_FPS_AT_THE_END := 18.0
## So long one measurement takes, and so long nothing counts after a change of the picture.
const WINDOW_SECONDS := 3.0
const SETTLE_SECONDS := 2.0
## The lowest level has to fail this often in a row before the device gives up.
const FAILURES_AT_THE_END := 3
## One single frame this long means that the page was hidden or loading, not that drawing is slow.
const PAUSE_SECONDS := 1.0

var level: int
var _settling := SETTLE_SECONDS
var _seconds := 0.0
var _frames := 0
var _failures := 0
var _paused := false


func _init(first_level := 2) -> void:
	level = first_level


## The scene changed, so shaders and models may still be loading.
func settle() -> void:
	_settling = SETTLE_SECONDS
	_seconds = 0.0
	_frames = 0


func frame(seconds: float) -> Verdict:
	var long := seconds >= PAUSE_SECONDS
	if long and not _paused:
		_paused = true
		settle()
		return Verdict.FINE
	_paused = long
	if _settling > 0.0:
		_settling -= seconds
		return Verdict.FINE
	_seconds += seconds
	_frames += 1
	if _seconds < WINDOW_SECONDS:
		return Verdict.FINE
	var fps := _frames / _seconds
	_seconds = 0.0
	_frames = 0
	if level > 0:
		if fps >= LEAST_FPS:
			return Verdict.FINE
		level -= 1
		settle()
		return Verdict.LOWER
	_failures = _failures + 1 if fps < LEAST_FPS_AT_THE_END else 0
	return Verdict.GIVE_UP if _failures >= FAILURES_AT_THE_END else Verdict.FINE
