extends Node
## Shows the scene that the page asks for.

## Every scene that Godot draws. The page keeps the Trickfilm drawing of all others.
const SCENES := {
	"arrival": preload("res://arrival/arrival.gd"),
	"sofas": preload("res://sofa_corner/sofa_corner.gd"),
	"lobby": preload("res://studio/studio.gd"),
	"vote": preload("res://studio/studio.gd"),
	"studio": preload("res://studio/studio.gd"),
	"standings": preload("res://finale/finale_set.gd"),
	"finale": preload("res://finale/finale_set.gd"),
}

var _name := ""
var _set: StageSet
var _quality := QualityKeeper.new()


func _ready() -> void:
	Page.state_changed.connect(_on_state)
	Page.moment_played.connect(_on_moment)
	Page.tell("ready", {"scenes": SCENES.keys(), "games": Games.BOARDS.keys()})
	add_child(preload("res://bridge/speed.gd").new())
	add_child(_quality)
	_quality.level_changed.connect(func(level): Page.tell("quality", {"level": level}))
	_quality.too_slow.connect(func(): Page.give_up("too slow"))
	_quality.begin(_level_of_the_page())
	# Tests on software graphics are slow, but they have to see the 3D show.
	if "quality=fixed" in OS.get_cmdline_user_args():
		_quality.set_process(false)
	if not OS.has_feature("web"):
		add_child(load("res://demo/demo.gd").new())


func _on_state(state: Dictionary) -> void:
	var wanted: String = state.get("scene", "")
	if wanted != _name:
		# Lobby, vote and games play in the same studio, which stays when only the scene changes.
		var same: bool = _set != null and SCENES.get(wanted) == SCENES.get(_name)
		_name = wanted
		if not same:
			if _set:
				_set.queue_free()
			_set = SCENES[wanted].new() if SCENES.has(wanted) else null
			if _set:
				add_child(_set)
			_quality.scene_changed()
	Figure.still = state.get("still", false)
	if _set:
		_set.show_state(state)
		# What the scene has just built follows the level, too.
		_quality.apply()
		var camera := _set.camera()
		if camera and not camera.current:
			camera.make_current()


func _on_moment(moment: Dictionary) -> void:
	if _set:
		_set.play(moment)


# The page remembers how much this device can show and starts Godot with `-- quality=1`.
func _level_of_the_page() -> int:
	for argument in OS.get_cmdline_user_args():
		if argument.begins_with("quality=") and argument != "quality=fixed":
			return argument.trim_prefix("quality=").to_int()
	return QualityKeeper.HIGH
