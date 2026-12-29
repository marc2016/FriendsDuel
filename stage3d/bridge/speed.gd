extends Node
## Tells the page once a second how fast the pictures come and what they cost.

var _seconds := 0.0
var _frames := 0
var _longest := 0.0


func _process(delta: float) -> void:
	_seconds += delta
	_frames += 1
	_longest = maxf(_longest, delta)
	if _seconds < 1.0:
		return
	(
		Page
		. tell(
			"speed",
			{
				"framesPerSecond": _frames / _seconds,
				"longestMillis": _longest * 1000.0,
				"drawCalls":
				Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME),
				"triangles":
				Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME),
			}
		)
	)
	_seconds = 0.0
	_frames = 0
	_longest = 0.0
