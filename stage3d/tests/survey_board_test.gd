extends StageTest


func _view(changes := {}) -> Dictionary:
	var view := {
		"phase": "TEAM_TURN", "questionNumber": 1, "questionCount": 2, "question": "Nenne etwas.",
		"slots": [
			{"position": 1, "revealed": false, "scored": true, "text": null, "points": null},
			{"position": 2, "revealed": true, "scored": true, "text": "Käse", "points": 12},
			{"position": 3, "revealed": false, "scored": true, "text": null, "points": null},
		],
		"front": {"RED": "Anna", "BLUE": "Ben"}, "actor": "Anna", "pot": 12, "strikes": 1,
		"controlTeam": "RED", "stealingTeam": null, "potWinner": null, "lastResult": null,
		"rankToBeat": null, "roundPoints": {"RED": 0, "BLUE": 0}, "suggestions": [],
	}
	view.merge(changes, true)
	return view


func _board(view: Dictionary) -> SurveyBoard:
	var board := SurveyBoard.new()
	tree.root.add_child(board)
	board.arrange()
	board.show_view(view, {})
	return board


func test_shows_only_what_the_view_reveals() -> void:
	var board := _board(_view())
	equal(board._slots.map(func(slot): return slot.revealed), [false, true, false], "revealed")
	equal(board._slots[1]._answer.text, "Käse", "answer")
	equal(board._slots[0]._answer.text, "", "hidden answer")
	equal(board._pot.text, "Topf 12", "pot after a reload")
	board.free()


func test_turns_an_answer_over() -> void:
	var board := _board(_view())
	var slots: Array = _view().slots
	slots[0].merge({"revealed": true, "text": "Brot", "points": 30}, true)
	board.still = true
	board.show_view(_view({"slots": slots, "pot": 42}), {})
	check(is_equal_approx(board._slots[0].rotation.x, PI), "the slot has turned")
	equal(board._pot.text, "Topf 42", "pot")
	board.free()


func test_plays_no_strike_flash_with_reduced_motion() -> void:
	var board := _board(_view())
	board.still = true
	board.play({"type": "struck", "team": "RED", "count": 2})
	equal(board._flash, null, "flash")
	board.free()


func test_shows_a_round_without_questions() -> void:
	var board := _board(_view({"questionCount": 0, "question": null, "slots": [], "front": {}}))
	check(board._question.text.begins_with("Der Fragenkatalog"), "says why the board is empty")
	board.free()


func test_names_the_phase() -> void:
	equal(SurveyBoard.badge_of(_view()), ["Team Rot spielt", "RED"], "turn")
	var steal := _view({"phase": "STEALING", "stealingTeam": "BLUE"})
	equal(SurveyBoard.badge_of(steal), ["Team Blau klaut!", "BLUE"], "steal")
	equal(SurveyBoard.badge_of(_view({"phase": "DONE"})), ["", null], "end")


func test_words_fit_their_place() -> void:
	var words := Words.make(Vector2(1.0, 0.3), 0.3)
	words.say("Donaudampfschifffahrtsgesellschaft")
	var width := words.font.get_string_size(words.text, 0, -1, words.font_size).x
	check(width * words.pixel_size <= 1.0, "a long word stays inside")
	words.say("Anna 🎉")
	equal(words.text, "Anna", "leaves out signs the font lacks")
	words.free()
