extends StageTest
## The picture and map games. Their views come from the message lists in demo/.

const GAMES := ["poster_round", "picture_zoom", "country_outlines", "map_pin", "timeline"]


func _views(game: String) -> Array:
	var messages: Array = JSON.parse_string(FileAccess.get_file_as_string("res://demo/%s.json" % game))
	return messages.filter(func(message): return message.type == "state").map(func(message): return message.state.room.match.round.content)


func _view(game: String, place: int, changes := {}) -> Dictionary:
	var view: Dictionary = _views(game)[place]
	view.merge(changes, true)
	return view


func _board(board: GameBoard, view: Dictionary) -> GameBoard:
	tree.root.add_child(board)
	board.arrange()
	board.show_view(view, {})
	return board


func _texts(node: Node) -> Array:
	var texts := []
	for words in node.find_children("*", "Label3D", true, false):
		texts.append(words.text.replace("\n", " "))
	return texts


func _says(board: GameBoard, text: String) -> bool:
	return _texts(board).any(func(each): return text in each)


func test_the_wall_knows_every_game() -> void:
	for game in ["posterRound", "pictureZoom", "countryOutlines", "mapPin", "timeline"]:
		check(Games.BOARDS.has(game), game)


func test_shows_what_the_view_says() -> void:
	var expected := {
		"poster_round": [["Plakat 2 von 5"], ["Findet Nemo"], ["Zurück in die Zukunft", "Back to the Future"]],
		"picture_zoom": [["Bild 2 von 5", "Wikimedia Commons"], ["Rotkehlchen", "Francis C. Franklin"]],
		"country_outlines": [["Umriss"], ["Zagreb"], []],
		"map_pin": [["Kassel"], ["Hessen", "32 km", "226 km"]],
		"timeline": [["Erste SMS"], ["klauen"], ["1992"]],
	}
	var boards := [PosterRound.new(), PictureZoom.new(), CountryOutlines.new(), MapPin.new(), Timeline.new()]
	for at in GAMES.size():
		var board: GameBoard = boards[at]
		var views := _views(GAMES[at])
		_board(board, views[0])
		for place in views.size():
			board.show_view(views[place], {})
			for text: String in expected[GAMES[at]][place]:
				check(_says(board, text), "%s, view %d says %s: %s" % [GAMES[at], place, text, _texts(board)])
		board.free()


func test_keeps_the_solution_hidden() -> void:
	var board := _board(Timeline.new(), _view("timeline", 0))
	check(not _says(board, "1992"), "the year of the open card")
	board.free()
	board = _board(MapPin.new(), _view("map_pin", 0))
	check(not _says(board, "Hessen") and not _says(board, "km"), "the place and the distances")
	board.free()


func test_plays_no_flash_with_reduced_motion() -> void:
	var board: PosterRound = _board(PosterRound.new(), _view("poster_round", 0))
	board.still = true
	board.play({"type": "wrongTitle", "player": "Anna", "text": "Der weiße Hai"})
	equal(board._flash, null, "flash")
	board.free()


# A slow television gets a picture only when the round is already at the next one.
func test_a_late_picture_shows_until_the_next_is_there() -> void:
	var frame := FramedPicture.new(PagePictures.new(), 1.0)
	frame.fit(Vector2.ONE)
	var first := PlaceholderTexture2D.new()
	first.size = Vector2.ONE
	var second: Texture2D = first.duplicate()
	frame._wanted = 3
	frame._on_picture("a", null, 1, false)
	check(not frame._failure.visible, "an old failure does not count")
	frame._on_picture("b", second, 2, false)
	check(frame._picture.visible, "the late picture shows")
	frame._on_picture("a", first, 1, false)
	equal(FramedPicture._material(frame._picture).get_shader_parameter("picture"), second, "an older one does not cover it")
	frame._on_picture("c", null, 3, false)
	check(frame._failure.visible, "says that the newest did not load")
	frame._pictures.free()
	frame.free()


func test_zooms_from_the_shown_part_to_the_whole() -> void:
	var from := {"left": 0.2, "top": 0.1, "size": 0.5}
	check(FramedPicture.part_at(0.0, from).is_equal_approx(Vector4(0.2, 0.1, 0.5, 0.5)), "start")
	check(FramedPicture.part_at(1.0, from).is_equal_approx(Vector4(0, 0, 1, 1)), "end")


func test_reads_the_cells_of_a_country() -> void:
	var cells := CountryMap3d.cells_of("2 3 1 1")
	equal(Array(cells.slice(0, 8)), [0, 0, 1, 1, 1, 0, 1, 0], "cells")
	equal(CountryMap3d.cells_of(null).count(1), 0, "nothing to show yet")


func test_finds_outlines_and_holes() -> void:
	equal(CellShapes.outlines(PackedByteArray([1, 1, 1, 1, 0, 1, 1, 1, 1]), 3, 3).size(), 2, "a ring has a hole")
	equal(CellShapes.outlines(PackedByteArray([1, 0, 0, 1]), 2, 2).size(), 2, "corners alone do not join")
	equal(CellShapes.outlines(PackedByteArray([0, 0, 0, 0]), 2, 2).size(), 0, "nothing")


func test_ranks_needles() -> void:
	var pins := [{"kilometres": 5}, {"kilometres": 5}, {"kilometres": 9}]
	equal(pins.map(func(pin): return MapPin.rank_of(pin, pins)), [1, 1, 3], "ranks")
	var reveal: Dictionary = _view("map_pin", 1).reveal
	equal(MapPin.result_text(reveal, ""), "Dirk ist am nächsten dran: 10 Punkte für Blau", "result")
	equal(MapPin.result_text(reveal, "Dirk"), "Du bist am nächsten dran: 10 Punkte für Blau", "own result")


func test_names_years_and_gaps() -> void:
	equal(Timeline.year_text({"year": -300, "about": true}), "um 300 v. Chr.", "before Christ")
	equal(Timeline.year_text({"year": 1992, "about": false}), "1992", "year")
	var line := [{"year": 1889, "about": false}, {"year": 1969, "about": false}]
	equal(range(3).map(func(gap): return Timeline.gap_in_words(line, gap)), ["vor 1889", "zwischen 1889 und 1969", "nach 1969"], "gaps")


func test_breaks_a_long_word_only_at_its_hyphen() -> void:
	var parent := Node3D.new()
	var place := Vector2(1.0, 0.8)
	var words := PictureGame.write(parent, Vector2.ZERO, place, "Guggenheim-Museum in New York", Look.WHITE, HORIZONTAL_ALIGNMENT_CENTER, 4)
	equal(words.text, "Guggenheim-\nMuseum in New York", "a word too wide for a line")
	words = PictureGame.write(parent, Vector2.ZERO, Vector2(3.0, 0.3), "Toy-Story hier", Look.WHITE, HORIZONTAL_ALIGNMENT_CENTER, 2)
	equal(words.text, "Toy-Story hier", "a word with room enough")
	parent.free()
