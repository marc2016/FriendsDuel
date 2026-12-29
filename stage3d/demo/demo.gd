extends Node
## Shows a scene without the page: `godot --path stage3d -- demo/survey_board.json [picture.png]`.
## The file holds a list of messages as the page sends them; {"type": "pause", "seconds": 1} waits.
## With a picture, Godot saves the last view and ends.


func _ready() -> void:
	var arguments := OS.get_cmdline_user_args()
	if arguments.is_empty():
		return
	var messages: Variant = JSON.parse_string(FileAccess.get_file_as_string(arguments[0]))
	if not messages is Array:
		push_error("No list of messages in %s" % arguments[0])
		get_tree().quit(1)
		return
	for message: Dictionary in messages:
		if message.type == "pause":
			await get_tree().create_timer(message.seconds).timeout
		else:
			Page.receive(message)
	if arguments.size() > 1:
		await get_tree().create_timer(0.5).timeout
		await RenderingServer.frame_post_draw
		get_viewport().get_texture().get_image().save_png(arguments[1])
		print(
			"Draw calls: ",
			Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)
		)
		get_tree().quit()
