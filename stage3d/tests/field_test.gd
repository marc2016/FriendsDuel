extends StageTest
## The playing fields: everything is seen exactly where the flat picture of the rules has it.


func _seen(space: FieldSpace, place: Vector3) -> Vector2:
	var turned := space.facing().inverse() * place
	return Vector2(turned.x, -turned.y)


func test_shows_every_place_where_the_rules_have_it() -> void:
	for degrees: float in [0.0, 37.7, 58.0]:
		var space := FieldSpace.new(degrees)
		check(_seen(space, space.at(120, 80)).is_equal_approx(Vector2(120, 80)), "on the ground at %s" % degrees)
		check(_seen(space, space.in_front(120, 80)).is_equal_approx(Vector2(120, 80)), "in front at %s" % degrees)
		if degrees > 0.0:
			check(_seen(space, space.at(120, 80, 30)).is_equal_approx(Vector2(120, 50)), "above the ground at %s" % degrees)
			var way := space.heading(0.7) * Vector3.RIGHT
			check(is_equal_approx(_seen(space, way).angle(), 0.7), "a heading at %s" % degrees)
		space.free()


func test_names_never_cover_each_other() -> void:
	var names: Array[Dictionary] = []
	for y: float in [100.0, 104.0, 98.0, 300.0]:
		names.append({"x": 50.0, "y": y, "width": 40.0, "height": 14.0})
	var lifts := FieldSigns.lifted_names(names)
	# The same example as in web/src/rounds/moving/names.ts would give it.
	equal(lifts, [10.0, 0.0, 22.0, 0.0] as Array[float], "lifts")


func test_a_swarm_grows() -> void:
	var swarm := FieldSwarm.of(FieldMesh.round_mesh())
	swarm.begin()
	for i in FieldSwarm.FIRST_ROOM + 3:
		swarm.ball(Vector3(i, 0, 0), 1.0, Color.RED)
	swarm.done()
	equal(swarm.multimesh.visible_instance_count, FieldSwarm.FIRST_ROOM + 3, "how many are seen")
	swarm.free()


func test_places_windows_with_a_shifted_lens() -> void:
	await tree.process_frame
	var camera := Camera3D.new()
	tree.root.add_child(camera)
	camera.make_current()
	camera.projection = Camera3D.PROJECTION_FRUSTUM
	camera.near = 0.5
	camera.size = 0.25
	camera.frustum_offset = Vector2(0.02, 0.05)
	var board := FieldBoard.new()
	board.position = Vector3(0, 0, -10)
	tree.root.add_child(board)
	var canvas := tree.root.get_visible_rect().size
	var from := camera.unproject_position(board.to_global(Vector3(-1, 2, FieldBoard.DEPTH))) / canvas
	var to := camera.unproject_position(board.to_global(Vector3(1, 1, FieldBoard.DEPTH))) / canvas
	var place := board.on_the_wall([from.x, from.y, to.x - from.x, to.y - from.y])
	check(place.is_equal_approx(Rect2(-1, 1, 2, 1)), "lies where it is seen: %s" % place)
	board.free()
	camera.free()


## The studio moves its camera when the page makes the wall larger, after the words were sent.
func test_words_follow_the_camera() -> void:
	await tree.process_frame
	var camera := Camera3D.new()
	tree.root.add_child(camera)
	camera.make_current()
	var board := FieldBoard.new()
	board.position = Vector3(0, 0, -10)
	tree.root.add_child(board)
	var place := [0.4, 0.1, 0.2, 0.05]
	Page.writing_shown.emit({"type": "writing", "parts": [
		{"kind": "text", "place": place, "text": "Unentschieden!", "colour": "#ffffffff", "size": 0.8, "lines": 1},
	]})
	camera.position = Vector3(0, 1, 0)
	board._process(0.0)
	var middle: Vector2 = board.on_the_wall(place).get_center()
	var words: Node3D = board.writing.get_child(-1)
	check(Vector2(words.position.x, words.position.y).is_equal_approx(middle), "words at %s, seen at %s" % [words.position, middle])
	board.free()
	camera.free()


## Every field game draws what the page sends in its demo, and forgets it again.
func test_draws_the_demos() -> void:
	await tree.process_frame
	var demos := {
		"alienAlarm": "alien_alarm", "hideAndSeek": "hide_and_seek", "museumNight": "museum_night",
		"pixelRace": "pixel_race", "pixelSnakes": "pixel_snakes", "snowballFight": "snowball_fight",
		"sockHunt": "sock_hunt",
	}
	for game: String in demos:
		var board: FieldBoard = Games.BOARDS[game].new()
		equal(board.game(), game, "name")
		tree.root.add_child(board)
		var messages: Array = JSON.parse_string(FileAccess.get_file_as_string("res://demo/%s.json" % demos[game]))
		board.show_view({}, messages[0].state.room)
		for message: Dictionary in messages:
			if message.type == "field":
				Page.picture_shown.emit(message)
			elif message.type == "writing":
				Page.writing_shown.emit(message)
		check(board.windows.has("main"), "%s has a window" % game)
		check(board.space.get_child_count() > 1, "%s has a field" % game)
		Page.picture_shown.emit({"type": "field", "game": game, "part": "main", "picture": null})
		check(board.windows.has("main"), "%s keeps its window for a moment" % game)
		board._process(FieldBoard.STAYS / 1000.0)
		check(not board.windows.has("main"), "%s takes its window away" % game)
		board.free()
