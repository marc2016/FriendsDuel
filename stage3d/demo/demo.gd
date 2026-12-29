extends Node
## Shows a scene without the page: `godot --path stage3d -- demo/survey_board.json [picture.png]`.
## The file holds a list of messages as the page sends them; {"type": "pause", "seconds": 1} waits.
## A state may lack what the first one said. With a picture, Godot saves the last view and ends;
## {"type": "picture", "name": "start"} saves one on the way, here as picture-start.png.

var _picture := ""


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
	var last := {}
	for message: Dictionary in messages:
		match message.type:
			"pause":
				await get_tree().create_timer(message.seconds).timeout
			"picture":
				if _picture:
					await _save(_picture.replace(".png", "-%s.png" % message.name))
			"state":
				last.merge(message.state, true)
				Page.receive({"type": "state", "state": last.duplicate()})
			_:
				Page.receive(message)
	if _picture:
		await get_tree().create_timer(0.5).timeout
		await _save(_picture)
		get_tree().quit()


func _save(file: String) -> void:
	RenderingServer.render_loop_enabled = true
	for frame in 4:
		await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png(file)
	print("%s, draw calls: %d" % [file, Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)])
	RenderingServer.render_loop_enabled = false
