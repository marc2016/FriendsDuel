extends Node
## Shows a scene without the page: `godot --path stage3d -- demo/survey_board.json [picture.png]`.
## The file holds a list of messages as the page sends them; {"type": "pause", "seconds": 1} waits.
## A state only needs to say what is new since the one before; {"signalIn": 1500} beside it sets the
## signal of the round so many milliseconds from then. With a picture, Godot saves the last view and ends;
## {"type": "picture", "name": "start"} saves one on the way, here as picture-start.png.

var _picture := ""
# Without a pause between the frames the time of the show runs ahead of the clock.
var _time := 0.0


func _ready() -> void:
	var arguments := OS.get_cmdline_user_args()
	if arguments.is_empty():
		return
	var messages: Variant = JSON.parse_string(FileAccess.get_file_as_string(arguments[0]))
	if not messages is Array:
		push_error("No list of messages in %s" % arguments[0])
		get_tree().quit(1)
		return
	if arguments.size() > 1:
		_picture = arguments[1]
		# Frames that nobody saves are not drawn, which makes pictures several times faster. That
		# needs --fixed-fps 60, and shader TIME stands still meanwhile.
		RenderingServer.render_loop_enabled = false
		_time = Page.server_now()
	var last := {}
	for message: Dictionary in messages:
		match message.type:
			"pause":
				await get_tree().create_timer(message.seconds).timeout
			"picture":
				if _picture:
					await _save(_picture.replace(".png", "-%s.png" % message.name))
			"state":
				_add(last, message.state)
				if message.has("signalIn"):
					last.room.match.round.signalAt = Page.server_now() + message.signalIn
				last.serverClockOffset = Page.clock_offset
				Page.receive({"type": "state", "state": last.duplicate(true)})
			_:
				Page.receive(message)
	if _picture:
		await get_tree().create_timer(0.5).timeout
		await _save(_picture)
		get_tree().quit()


func _process(delta: float) -> void:
	if _picture:
		_time += delta * 1000.0
		Page.clock_offset += _time - Page.server_now()


func _add(known: Dictionary, news: Dictionary) -> void:
	for key: String in news:
		if known.get(key) is Dictionary and news[key] is Dictionary:
			_add(known[key], news[key])
		else:
			known[key] = news[key]


func _save(file: String) -> void:
	RenderingServer.render_loop_enabled = true
	for frame in 4:
		await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png(file)
	print("%s, draw calls: %d" % [file, Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)])
	RenderingServer.render_loop_enabled = false
