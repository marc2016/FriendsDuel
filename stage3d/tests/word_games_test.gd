extends StageTest
## Tabu, Undercover, Wer bin ich? and Gleiche Welle. The views are those of the demos.


func _states(file: String) -> Array:
	var messages: Array = JSON.parse_string(FileAccess.get_file_as_string("res://demo/%s.json" % file))
	return messages.filter(func(each): return each.type == "state").map(func(each): return each.state.room)


func _view_in(room: Dictionary) -> Dictionary:
	return room.match.round.content


func _shown(board: GameBoard, room: Dictionary, changes := {}) -> GameBoard:
	var view := _view_in(room).duplicate(true)
	view.merge(changes, true)
	if not board.is_inside_tree():
		tree.root.add_child(board)
		board.arrange()
	board.show_view(view, room)
	return board


func _texts(node: Node) -> Array:
	var found := []
	if node is Words:
		found.append(node.text)
	for child in node.get_children():
		if not child.is_queued_for_deletion():
			found.append_array(_texts(child))
	return found


func _room_of(room: Dictionary, nickname: String, actions := []) -> Dictionary:
	var own := room.duplicate(true)
	own.match.round.allowedActions = actions
	for team: Dictionary in own.teams:
		for player: Dictionary in team.players:
			player.self = player.nickname == nickname
	return own


func test_draws_every_view_of_the_demos_on_every_wall() -> void:
	for game: Array in [["taboo", TabooBoard], ["undercover", UndercoverBoard], ["who_am_i", WhoAmIBoard], ["same_wavelength", SameWavelengthBoard]]:
		for size: Vector2 in [Vector2(9, 4), Vector2(7, 6), Vector2(14, 7)]:
			var board: GameBoard = game[1].new()
			board.area = size
			for room: Dictionary in _states(game[0]):
				_shown(board, room)
				check(_texts(board).size() > 3, "%s says something on %s" % [game[0], size])
				check(_inside(board, size), "%s stays on the wall of %s" % [game[0], size])
			board.free()


func _inside(board: WordBoard, size: Vector2) -> bool:
	for words: Words in board.find_children("*", "Label3D", true, false):
		var at := board.to_local(words.global_position)
		if absf(at.x) + words.room.x / 2.0 > size.x / 2.0 + 0.01 or absf(at.y) + words.room.y / 2.0 > size.y / 2.0 + 0.01:
			printerr("outside: ", words.text)
			return false
	return true


func test_signs_that_the_font_has() -> void:
	for sign in "„“‚‘–·…?!+ßäöüÄÖÜ":
		check(Words.font_of_the_show().has_char(sign.unicode_at(0)), "the font has " + sign)


func test_taboo_shows_the_term_only_to_those_who_get_it() -> void:
	var room: Dictionary = _states("taboo")[1]
	var board := _shown(TabooBoard.new(), room)
	check("Strand" not in _texts(board), "no term on a television")
	check("?" in _texts(board), "the card from behind")
	_shown(board, _room_of(room, "Anna"), {"role": "EXPLAINER", "card": {"term": "Strand", "forbidden": ["Sand", "Meer"]}})
	var texts := _texts(board)
	check("Strand" in texts and "Sand" in texts and "Meer" in texts, "the card of the explainer")
	check("Du erklärst für Team Rot" in texts, "the explainer is told so")
	_shown(board, room)
	check("Strand" not in _texts(board), "nothing stays behind")
	board.free()


func test_taboo_names_outcomes() -> void:
	equal(TabooBoard.outcome_text({"outcome": "VIOLATION", "by": "Ben"}), "Verstoß, gemeldet von Ben", "reported")
	equal(TabooBoard.outcome_text({"outcome": "VIOLATION", "by": null}), "Verstoß", "admitted")
	equal(TabooBoard.outcome_text({"outcome": "GUESSED", "by": "Ben"}), "erraten von Ben", "typed")
	equal(TabooBoard.outcome_text({"outcome": "TIME_UP", "by": null}), "Zeit abgelaufen", "time")
	var view := {"phase": "CLOSING", "previousTurn": {"explainer": "Anna", "team": "RED", "points": -1}}
	equal(TabooBoard.previous_text(view), "Letzter Zug: Anna für Team Rot – -1 Punkt", "one point")


func test_undercover_uncovers_the_votes_one_by_one() -> void:
	var room: Dictionary = _states("undercover")[2]
	var board := _shown(UndercoverBoard.new(), room) as UndercoverBoard
	var open := func(): return _texts(board).filter(func(text): return text == "für Ben").size()
	equal(open.call(), 1, "the first vote")
	board._uncover_next()
	equal(open.call(), 2, "the second vote")
	# Another player's change must not begin anew.
	_shown(board, _room_of(room, "", ["SUGGEST"]))
	equal(open.call(), 2, "still the second vote")
	board.free()


func test_undercover_shows_the_own_word_and_no_other() -> void:
	var room: Dictionary = _states("undercover")[1]
	var board := _shown(UndercoverBoard.new(), room)
	check("Dein Wort" not in _texts(board), "no word on a television")
	_shown(board, _room_of(room, "Anna"), {"ownWord": "Kaffee", "ownNumber": 0})
	check("Kaffee" in _texts(board), "the own word")
	board.free()


func test_undercover_tells_the_outcome() -> void:
	var reveal: Dictionary = _view_in(_states("undercover")[4]).reveal
	equal(UndercoverBoard.outcome_of(reveal), "Ben wurde entlarvt. Tipp: Kakao (falsch)", "wrong guess")
	equal(UndercoverBoard.votes_of(reveal), "Ben: 4 Stimmen · Anna: 1 Stimme", "votes")
	var escaped := reveal.duplicate()
	escaped.unmasked = false
	equal(UndercoverBoard.outcome_of(escaped), "Ben wurde nicht entlarvt.", "not unmasked")


func test_who_am_i_words_the_entries() -> void:
	var entry := {"kind": "TYPED_QUESTION", "text": "Bin ich alt?", "answer": "NO", "counts": {"yes": 1, "no": 2, "dontKnow": 0}, "correct": null}
	equal(WhoAmIBoard.entry_text(entry), "Bin ich alt? – Nein (2)", "answer")
	entry.answer = "UNCLEAR"
	equal(WhoAmIBoard.entry_text(entry), "Bin ich alt? – unklar (Ja 1 · Nein 2 · Weiß nicht 0)", "unclear")
	entry.merge({"answer": null, "counts": null, "kind": "SPOKEN_QUESTION"}, true)
	equal(WhoAmIBoard.entry_text(entry), "gesprochene Frage – ohne Antwort", "no answer")
	entry.merge({"kind": "GUESS", "text": "Heidi", "correct": true}, true)
	equal(WhoAmIBoard.entry_text(entry), "Tipp: Heidi – richtig", "guess")
	equal(WhoAmIBoard.question_text({"kind": "GUESS", "text": "Heidi"}), "Ist es ‚Heidi‘?", "question")


func test_who_am_i_hides_the_unknown_term() -> void:
	var room: Dictionary = _states("who_am_i")[1]
	var board := _shown(WhoAmIBoard.new(), room)
	# The note and the standing of whoever asks, and three more players.
	equal(_texts(board).count("???"), 5, "unknown terms")
	board.free()


func test_wavelength_follows_the_pointers() -> void:
	var room: Dictionary = _states("same_wavelength")[1]
	var board := _shown(SameWavelengthBoard.new(), room) as SameWavelengthBoard
	board.still = true
	equal(board._dial._needle_at, 71.0, "the middle of 62 and 80")
	board.play({"type": "pointerMoved", "turn": 2, "player": "Dora", "position": 20})
	equal(board._dial._needle_at, 41.0, "after a move")
	board.play({"type": "pointerMoved", "turn": 1, "player": "Dora", "position": 90})
	equal(board._dial._needle_at, 41.0, "a late move of the turn before")
	# The state comes again with every change of the room and must not undo the move.
	_shown(board, room)
	equal(board._dial._needle_at, 41.0, "the same view again")
	_shown(board, _room_of(room, "Dora"), {"role": "GUESSER"})
	equal(board._dial._needle_at, 80.0, "who sets a pointer has it as the needle")
	equal(board._dial._dots_at.keys(), ["Christian"], "the others as balls")
	board.free()


func test_wavelength_hides_the_target_until_it_comes() -> void:
	var rooms := _states("same_wavelength")
	var board := _shown(SameWavelengthBoard.new(), rooms[1]) as SameWavelengthBoard
	check(not board._dial._zones.visible, "no target while they set the pointers")
	_shown(board, rooms[2])
	check(board._dial._zones.visible, "the target at the end")
	board.free()


func test_wavelength_rounds_as_the_server() -> void:
	equal(SameWavelengthBoard.middle_of([{"position": 1}, {"position": 2}]), 2.0, "halves go up")
	equal(SameWavelengthBoard.middle_of([]), null, "nobody")


func test_nothing_moves_with_reduced_motion() -> void:
	var board := _shown(TabooBoard.new(), _states("taboo")[1]) as TabooBoard
	board.still = true
	board.play({"type": "cardDone", "team": "RED", "explainer": "Anna", "term": "Wecker", "outcome": "VIOLATION", "by": null, "turnPoints": 1})
	check(board.part_named("points").scale == Vector3.ONE, "no jump")
	equal(board._banner, null, "no stamp")
	board.free()
