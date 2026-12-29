extends StageTest
## Zeichnen & Raten, Stille Post, Kartengolf and Insel-Duell, with the messages of demo/.

const GAMES := {
	"card_golf": "cardGolf", "island_duel": "islandDuel",
	"drawing_guess": "drawingGuess", "picture_whispers": "pictureWhispers",
}


func _messages(game: String) -> Array:
	return JSON.parse_string(FileAccess.get_file_as_string("res://demo/%s.json" % game))


func _views(game: String) -> Array:
	return _messages(game).filter(func(each): return each.type == "state").map(func(each): return each.state.room.match.round.content)


func _board(game: String, view: Dictionary) -> DrawnBoard:
	var board: DrawnBoard = Games.BOARDS[GAMES[game]].new()
	board.still = true
	board.area = Vector2(9, 6)
	tree.root.add_child(board)
	board.arrange()
	board.show_view(view, {})
	return board


func _words_in(node: Node) -> Array:
	var found := []
	for part in node.get_children():
		if part.is_queued_for_deletion():
			continue
		if part is Words:
			found.append(part.text)
		found.append_array(_words_in(part))
	return found


func test_shows_every_view_and_effect_with_and_without_motion() -> void:
	for game: String in GAMES:
		var board := _board(game, _views(game)[0])
		for still in [true, false]:
			board.still = still
			for message: Dictionary in _messages(game):
				if message.type == "state":
					board.show_view(message.state.room.match.round.content, {})
				elif message.type == "moment":
					board.play(message.moment.effect)
				await tree.process_frame
		check(not _words_in(board).is_empty(), "%s says something" % game)
		board.free()


func test_golf_balls_lie_on_their_fields() -> void:
	var views := _views("card_golf")
	var board: CardGolf = _board("card_golf", views[0])
	board.show_view(views[1], {})
	var anna := GolfCourse.place(5, 7)
	check(Vector2(board._balls.Anna.position.x, board._balls.Anna.position.y).is_equal_approx(Vector2(anna.x, anna.y)), "Anna's ball")
	board.show_view(views[2], {})
	check(not board._balls.Anna.visible, "a ball in the cup is gone")
	check("Blau gewinnt das Loch: 10 Punkte" in _words_in(board), "result")
	board.free()


func test_golf_names_one_ball_of_a_field() -> void:
	var anna := {"nickname": "Anna"}
	var ben := {"nickname": "Ben"}
	equal(CardGolf.name_of(anna, [anna, ben], ""), "Anna +1", "first")
	equal(CardGolf.name_of(ben, [anna, ben], ""), "", "second")
	equal(CardGolf.name_of(ben, [anna, ben], "Ben"), "Du +1", "own")
	equal(CardGolf.score_name({"state": "HOLED", "strokes": 1.0}, 3), "Ass", "ace")
	equal(CardGolf.averages_text({"averages": {"RED": 3.5, "BLUE": 3.0}}), "Rot 3,5 · Blau 3 Schläge im Schnitt", "averages")


func test_a_die_shows_its_number() -> void:
	for number in range(1, 7):
		var side := IslandParts.side_of(number)
		check((side.inverse() * (side * Vector3.BACK)).is_equal_approx(Vector3.BACK), "number %d in front" % number)
	var ways := range(1, 7).map(func(number): return (IslandParts.side_of(number) * Vector3.BACK).round())
	for way in [Vector3.UP, Vector3.DOWN, Vector3.LEFT, Vector3.RIGHT, Vector3.BACK, Vector3.FORWARD]:
		check(way in ways, "a number on the side %s" % way)


func test_the_corners_of_a_field_have_the_numbers_of_the_server() -> void:
	var corners := IslandParts.corners_of({"x": 1.0, "y": 5.0})
	corners.sort()
	equal(corners, [31, 40, 42, 60, 62, 71], "corners")


func test_reads_strokes_like_the_page() -> void:
	var piece := DrawnSheet.read("3:e:0a0brsks")
	equal(piece.id, 3, "id")
	equal(piece.tool, "e", "tool")
	equal(piece.points, PackedVector2Array([Vector2(10, 11), Vector2(1000, 748)]), "points")
	for text in ["", "1:0:", "1:9:0a0b", "1:0:0a0", "x:0:0a0b"]:
		check(DrawnSheet.read(text).is_empty(), "no piece: %s" % text)


func test_live_strokes_survive_the_same_view() -> void:
	var view: Dictionary = _views("drawing_guess")[1]
	var board: DrawingGuess = _board("drawing_guess", view)
	board.play({"type": "stroke", "picture": view.pictureNumber, "piece": "40:1:0a0b0c0d"})
	equal(board._sheet.stroke_count(), 4, "live stroke")
	board.show_view(view.duplicate(true), {})
	equal(board._sheet.stroke_count(), 4, "after the same view")
	board.play({"type": "stroke", "picture": 99, "piece": "41:1:0a0b0c0d"})
	equal(board._sheet.stroke_count(), 4, "stroke of another picture")
	board.play({"type": "cleared"})
	equal(board._sheet.stroke_count(), 0, "cleared")
	board.free()


func test_a_chain_goes_round_in_a_zigzag() -> void:
	equal(PictureWhispers.place_of(3, 5), Vector2(1, 1), "third of five")
	equal(PictureWhispers.place_of(4, 5), Vector2(-1, 1), "fourth of five")
	equal(PictureWhispers.place_of(5, 5), Vector2(0, 2), "last alone")
	equal(PictureWhispers.place_of(3, 3), Vector2(0, 1), "last of three")
	var vote := {"phase": "VOTING", "chain": {"ownVote": 2.0, "ownStep": 3.0}}
	equal([1, 2, 3].map(func(number): return PictureWhispers.mark_of(vote, number)), ["", "Deine Wahl", "Dein Schritt"], "marks")
