extends Node
## The line to the page around the canvas (web/src/looks/stage3d/engine.ts). Autoload `Page`.
##
## The page sends the state of the show and its moments, always as JSON; the scenes tell the page
## what it needs to know with `tell`.

signal state_changed(state: Dictionary)
signal moment_played(moment: Dictionary)
## Where everything on a playing field is, for every picture on the screen (games/field/).
signal picture_shown(message: Dictionary)
## The words that the page has around a playing field.
signal writing_shown(message: Dictionary)

## The difference between the clock of the server and of this device, in milliseconds.
var clock_offset := 0.0
## The state the page sent last.
var state := {}

var _stage: JavaScriptObject
# Held here, because the page loses a callback that nobody in Godot keeps.
var _listener: JavaScriptObject


func _ready() -> void:
	if not OS.has_feature("web"):
		return
	_stage = JavaScriptBridge.get_interface("friendsduelStage")
	if _stage:
		_listener = JavaScriptBridge.create_callback(_on_message)
		_stage.listen(_listener)


## The time of the server in milliseconds, the same on every device of the room.
func server_now() -> float:
	return Time.get_unix_time_from_system() * 1000.0 + clock_offset


## Sends a message to the page; React receives it with `onStage3d(type, handler)`.
func tell(type: String, data: Dictionary = {}) -> void:
	if _stage:
		_stage.tell(type, JSON.stringify(data))


## Ends the 3D show on this device: the page shows Trickfilm until it is loaded again.
func give_up(reason: String) -> void:
	tell("gaveUp", {"reason": reason})


func _on_message(arguments: Array) -> void:
	var message: Variant = JSON.parse_string(str(arguments[0]))
	if message is Dictionary:
		receive(message)


func receive(message: Dictionary) -> void:
	match message.get("type"):
		"state":
			clock_offset = float(message.state.get("serverClockOffset", 0.0))
			state = message.state
			state_changed.emit(state)
		"moment":
			moment_played.emit(message.moment)
		"picture":
			picture_shown.emit(message)
		"writing":
			writing_shown.emit(message)
		"sleep":
			_set_awake(false)
		"wake":
			_set_awake(true)


# Nobody sees the canvas, so it costs nothing.
func _set_awake(awake: bool) -> void:
	get_tree().paused = not awake
	RenderingServer.render_loop_enabled = awake
	Engine.max_fps = 0 if awake else 5
