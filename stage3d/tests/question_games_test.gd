extends StageTest
## The question games: what each shows and hides, played through the lists in demo/.

const DEMOS := ["majority_game", "estimation_duel", "word_round", "quiz_cake", "music_quiz", "bluff_game"]


## A board as the studio makes it, after the states of a demo up to the one with this number.
func _board(demo: String, last := 0, still := true) -> QuestionBoard:
	var rounds := _rounds(demo)
	var board: QuestionBoard = Games.BOARDS[rounds[0].roundType].new()
	board.still = still
	tree.root.add_child(board)
	board.arrange()
	for i in last + 1:
		board.show_view(rounds[i].content, {})
	return board


func _rounds(demo: String) -> Array:
	var messages: Array = JSON.parse_string(FileAccess.get_file_as_string("res://demo/%s.json" % demo))
	return messages.filter(func(each): return each.type == "state").map(func(each): return each.state.room.match.round)


func _texts(board: Node) -> Array:
	return board.find_children("*", "Label3D", true, false).map(func(words): return words.text)


func _says(board: Node, part: String) -> bool:
	return _texts(board).any(func(text): return part in text)


func test_every_step_of_every_game_has_a_picture() -> void:
	for demo: String in DEMOS:
		var rounds := _rounds(demo)
		for still in [true, false]:
			var board := _board(demo, 0, still)
			for round_shown: Dictionary in rounds:
				board.show_view(round_shown.content, {})
				board._process(0.02)
				check(_texts(board).size() >= 3, "%s shows %s" % [demo, board.step_of(round_shown.content)])
			board.free()


func test_the_picture_stays_inside_the_wall() -> void:
	for demo: String in DEMOS:
		for i in _rounds(demo).size():
			var board := _board(demo, i)
			board._process(0.0)
			var edge := Rect2(-board.area / 2.0, board.area).grow(0.05)
			for words: Words in board.find_children("*", "Label3D", true, false):
				var at := words.global_position
				check(edge.has_point(Vector2(at.x, at.y)), "%s %d: '%s' at %s" % [demo, i, words.text, at])
			board.free()


func test_stands_at_once_after_a_reload_and_moves_with_a_new_step() -> void:
	var board := _board("quiz_cake", 0, false)
	equal(board._progress_of(board._moves_began, 1.0), 1.0, "nothing moves at the first look")
	board.show_view(_rounds("quiz_cake")[1].content, {})
	check(board._progress_of(board._moves_began, 1.0) < 1.0, "the next step moves in")
	board.still = true
	equal(board._progress_of(board._moves_began, 1.0), 1.0, "nothing moves with reduced motion")
	board.free()


func test_suspense_opens_one_answer_after_the_other() -> void:
	var view: Dictionary = _rounds("majority_game")[2].content
	view.suspense.millisPerAnswer = 100000
	var board := MajorityGameBoard.new()
	tree.root.add_child(board)
	board.show_view(view, {})
	equal(_texts(board).count("?"), view.suspense.answers.size() - 1, "covered answers")
	board._step_began -= 100.0
	board._process(0.0)
	equal(_texts(board).count("?"), view.suspense.answers.size() - 2, "one more is open")
	board.free()


func test_a_drawn_control_lies_under_the_one_of_the_page() -> void:
	var board := _board("quiz_cake", 1)
	for i in 4:
		board._spots["option-%d" % i] = Rect2(-2.0 + (i % 2) * 2.0, 0.2 - (i / 2) * 0.8, 1.9, 0.7)
	board.place_spots()
	var places := board.controls("option", range(4))
	equal(places.size(), 4, "controls")
	for i in 4:
		var middle := board.middle(places[i])
		check(board._spots["option-%d" % i].has_point(Vector2(middle.x, middle.y)), "place of option %d" % i)
	board._spots.erase("option-3")
	equal(board.controls("option", range(4)).size(), 0, "waits until all controls are there")
	board.free()


func test_the_estimate_line_makes_room_or_gives_way_to_a_list() -> void:
	equal(EstimationDuelBoard.lanes_of([800.0, 3000.0, 2500.0], 0.2).map(func(each): return each.lane), [0, 0, 0], "apart")
	check(EstimationDuelBoard.lanes_of([1000.0, 1010.0, 5000.0], 0.2)[1].lane == 1, "neighbours one below the other")
	equal(EstimationDuelBoard.lanes_of([1.0, 1.0, 1.0, 1.0, 9.0], 0.2), [], "too many at one place")
	check(EstimationDuelBoard.is_logarithmic([3.0, 4000.0]), "far apart")
	check(not EstimationDuelBoard.is_logarithmic([0.0, 80.0]), "zero does not count")
	equal(EstimationDuelBoard.with_unit(1989.0, "Jahr"), "1989", "a year")
	equal(EstimationDuelBoard.with_unit(12345.0, "km"), "12.345 km", "a length")


func test_the_words_stay_with_the_page_while_it_has_the_fields() -> void:
	Page.state = {"detail": {"onPage": true}}
	var board := _board("word_round")
	equal(_texts(board), [], "nothing over the fields")
	Page.state = {}
	board.show_view(board.view, {})
	check(_says(board, "Alle Wörter beginnen mit"), "a television shows the letter")
	board.free()


func test_the_music_quiz_does_not_name_the_song_before_the_reveal() -> void:
	var board := _board("music_quiz")
	check(not _says(board, "Billie Jean"), "still a secret")
	board.show_view(_rounds("music_quiz")[1].content, {})
	check(_says(board, "Billie Jean"), "named at the reveal")
	board.free()


func test_a_cover_is_only_taken_from_a_picture() -> void:
	equal(MusicQuizBoard.picture_in("<html>not found</html>".to_utf8_buffer()), null, "a page")
	equal(MusicQuizBoard.picture_in(PackedByteArray()), null, "nothing")
	var picture := Image.create_empty(4, 4, false, Image.FORMAT_RGB8)
	equal(MusicQuizBoard.picture_in(picture.save_png_to_buffer()).get_size(), Vector2i(4, 4), "a cover")


func test_the_bluff_quiz_marks_the_truth_last() -> void:
	var board := _board("bluff_game", 1)
	check(not _says(board, "Die Wahrheit"), "not while the players vote")
	board.show_view(_rounds("bluff_game")[2].content, {})
	check(_says(board, "Die Wahrheit"), "at the end")
	board.free()


func test_a_game_without_content_says_so() -> void:
	# The quiz cake always has questions.
	for demo: String in DEMOS.filter(func(each): return each != "quiz_cake"):
		var view: Dictionary = _rounds(demo)[0].content
		for count in ["questionCount", "turnCount", "songCount"]:
			if view.has(count):
				view[count] = 0
		var board: QuestionBoard = Games.BOARDS[_rounds(demo)[0].roundType].new()
		tree.root.add_child(board)
		board.show_view(view, {})
		equal(_texts(board).size(), 1, "%s without content" % demo)
		board.free()
