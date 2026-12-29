class_name WhoAmIBoard
extends WordBoard
## Wer bin ich?: who asks, with the note on the forehead, the question in a speech bubble, what was
## asked before, and how far everyone is.

const VOTES := {"YES": "Ja", "NO": "Nein", "DONT_KNOW": "Weiß nicht"}
const COUNTS := {"YES": "yes", "NO": "no", "DONT_KNOW": "dontKnow"}


func build() -> void:
	var w := area.x
	var h := area.y
	if view.reveal:
		_build_reveal(Rect2(w * 0.03, h * 0.04, w * 0.94, h * 0.92))
		return
	var left := Rect2(w * 0.03, h * 0.04, w * 0.56, h * 0.92)
	_build_standings(Rect2(w * 0.62, h * 0.04, w * 0.35, h * 0.92))
	if view.turn:
		_build_turn(left)


func play(effect: Dictionary) -> void:
	match effect.type:
		"asked":
			pop("question")
		"voted":
			pop("voter %s" % effect.player)
		"answered":
			pop("result")
		"missed":
			pop("result")
		"guessed":
			pop("standing %s" % effect.player)
			announce("%s hat es erraten: %s!" % [effect.player, effect.term], _team_colour(effect.player))
		"revealed":
			for i in view.reveal.terms.size() if view.reveal else 0:
				turn_up("term %d" % i, i * 0.15)


func _build_turn(place: Rect2) -> void:
	var h := area.y
	var turn: Dictionary = view.turn
	var asking: Dictionary = _player(turn.player)
	var top := place.position.y
	# The note that sticks on the forehead of whoever asks.
	var note_size := h * 0.17
	var note_place := Rect2(place.position.x, top, note_size * 1.5, note_size)
	var note := group("note", note_place)
	plate(note_place, PAPER, note, 0.0, 0.03)
	var term: Variant = asking.get("term")
	write(str(term) if term != null else "???", note_place.grow(-note_size * 0.1), note_size * 0.6, PAPER_INK, note, HORIZONTAL_ALIGNMENT_CENTER, 2)
	note.rotation.z = 0.06
	write(turn.player, Rect2(note_place.end.x + h * 0.04, top, place.end.x - note_place.end.x - h * 0.04, h * 0.17), h * 0.15, Look.TEAM_SOFT.get(asking.get("team"), Look.WHITE), null, HORIZONTAL_ALIGNMENT_LEFT)
	top += h * 0.2
	if turn.phase == "VOTING":
		top = _build_question(turn, top, place)
	elif turn.player == me and may("ANSWER"):
		var left := int(asking.questionsLeft)
		write("Letzter Tipp: Schreib deinen Tipp in das Feld." if left == 0 else "Du bist dran: noch %d Fragen" % left, Rect2(place.position.x, top, place.size.x, h * 0.08), h * 0.07, Look.GOLD)
		top += h * 0.1
	var result: Variant = view.lastResult
	if result:
		var line := Rect2(place.position.x, top, place.size.x, h * 0.085)
		var part := group("result", line)
		plate(line, Look.PANEL, part)
		write("%s: %s" % [result.player, entry_text(result.entry)], line.grow_individual(-h * 0.02, 0, -h * 0.02, 0), h * 0.055, Look.GOLD, part)
		top += h * 0.105
	var rest := Rect2(place.position.x, top, place.size.x, place.end.y - top)
	var own: Array = view.histories.get(me, []) if me and me != turn.player else []
	var others: Array = view.histories.get(turn.player, [])
	if own and others:
		var half := rest.size.y / 2.0
		_build_history("Frageverlauf von %s" % turn.player, others, Rect2(rest.position, Vector2(rest.size.x, half)))
		_build_history("Dein Frageverlauf", own, Rect2(rest.position + Vector2(0, half), Vector2(rest.size.x, half)))
	elif own:
		_build_history("Dein Frageverlauf", own, rest)
	else:
		_build_history("Frageverlauf von %s" % turn.player, others, rest)


# Returns where the next line begins.
func _build_question(turn: Dictionary, top: float, place: Rect2) -> float:
	var h := area.y
	var bubble := Rect2(place.position.x, top + h * 0.02, place.size.x, h * (0.26 if _broad() else 0.21))
	var part := group("question", bubble)
	var tail := Shapes.node(Shapes.box(Vector3(h * 0.07, h * 0.07, 0.06)), Look.matte(Look.GOLD))
	tail.rotation.z = PI / 4.0
	put(tail, Rect2(bubble.position + Vector2(h * 0.32, -h * 0.035), Vector2.ONE * h * 0.07), part, 0.0)
	plate(bubble, Look.GOLD, part)
	write(question_text(turn), bubble.grow(-h * 0.02), h * 0.105, Look.INK, part, HORIZONTAL_ALIGNMENT_CENTER, 2)
	top = bubble.end.y + h * 0.025
	if view.ownVote != null:
		write("Deine Stimme: %s" % VOTES[view.ownVote], Rect2(place.position.x, top, place.size.x, h * 0.06), h * 0.055, Look.GOLD)
		top += h * 0.07
	# On a broad wall the lamps at the desks say who has voted, as on the page.
	if _broad():
		return top
	var voters: Array = view.players.filter(func(player): return player.nickname != turn.player)
	var columns := mini(4, voters.size())
	var height := h * 0.06
	var rows := ceili(voters.size() / float(maxi(columns, 1)))
	var places := grid(Rect2(place.position.x, top, place.size.x, rows * (height + h * 0.01)), voters.size(), maxi(columns, 1), h * 0.01, height)
	for i in voters.size():
		var voter: Dictionary = voters[i]
		var at := places[i]
		var chip := group("voter %s" % voter.nickname, at)
		plate(at, Look.PANEL_QUIET, chip, 0.0, 0.04)
		var name_place := at.grow_individual(-height * 0.3, 0, -height * 0.3, 0)
		if voter.nickname in turn.voted:
			put(WordSigns.tick(height * 0.6), Rect2(name_place.end.x - height * 0.6, at.position.y, height * 0.6, height), chip, 0.05)
			name_place = name_place.grow_individual(0, 0, -height * 0.7, 0)
		write(voter.nickname, name_place, height * 0.6, Look.TEAM_SOFT[voter.team], chip)
	return top + rows * (height + h * 0.01) + h * 0.015


# The newest questions, as many as there is room for.
func _build_history(title: String, entries: Array, place: Rect2) -> void:
	var h := area.y
	var row := h * 0.085
	var most := floori((place.size.y - h * 0.055) / row)
	if entries.is_empty() or most < 1:
		return
	write(title, Rect2(place.position, Vector2(place.size.x, h * 0.05)), h * 0.045, Look.SOFT, null, HORIZONTAL_ALIGNMENT_LEFT)
	var shown := entries.slice(-most)
	for i in shown.size():
		var at := Rect2(place.position + Vector2(0, h * 0.055 + i * row), Vector2(place.size.x, row * 0.9))
		plate(at, Look.PANEL_QUIET, null, 0.03, 0.04)
		write(entry_text(shown[i]), at.grow_individual(-h * 0.02, 0, -h * 0.02, 0), h * 0.055, Look.WHITE, null, HORIZONTAL_ALIGNMENT_LEFT, 1, 0.07)


func _build_standings(place: Rect2) -> void:
	var players: Array = view.players
	var places := grid(place, players.size(), 1, area.y * 0.012, area.y * 0.17)
	for i in players.size():
		var player: Dictionary = players[i]
		var at := places[i]
		var row := group("standing %s" % player.nickname, at)
		var turn_now: bool = view.turn != null and view.turn.player == player.nickname
		plate(at, Look.PANEL if turn_now else Look.PANEL_QUIET, row)
		var stripe := Rect2(at.position + Vector2(at.size.y * 0.08, at.size.y * 0.15), Vector2(at.size.y * 0.09, at.size.y * 0.7))
		plate(stripe, Look.TEAM[player.team], row, 0.045, 0.02)
		var inner := at.grow_individual(-at.size.y * 0.27, -at.size.y * 0.06, -at.size.y * 0.15, -at.size.y * 0.06)
		var upper := inner.size.y * 0.54
		var half := inner.size.x * 0.48
		var known: bool = player.term != null
		write(player.nickname, Rect2(inner.position, Vector2(half, upper)), upper * 0.8, Look.TEAM_SOFT[player.team], row, HORIZONTAL_ALIGNMENT_LEFT)
		write(str(player.term) if known else "???", Rect2(inner.position + Vector2(half * 1.05, 0), Vector2(inner.size.x - half * 1.05, upper)), upper * 0.8, Look.GOLD if known else Look.SOFT, row, HORIZONTAL_ALIGNMENT_RIGHT)
		write(standing_of(player), Rect2(inner.position + Vector2(0, upper), Vector2(inner.size.x, inner.size.y - upper)), inner.size.y * 0.34, Look.SOFT, row, HORIZONTAL_ALIGNMENT_LEFT)


func _build_reveal(place: Rect2) -> void:
	var h := area.y
	var terms: Array = view.reveal.terms
	var list := place.grow_individual(0, 0, 0, -h * 0.13)
	var places := _in_the_middle(list, grid(list, terms.size(), 2 if terms.size() > 4 and _broad() else 1, h * 0.02, h * 0.2))
	for i in terms.size():
		var entry: Dictionary = terms[i]
		var at := places[i]
		var row := group("term %d" % i, at)
		plate(at, Look.PANEL_QUIET, row)
		var pad := at.size.y * 0.2
		var width := at.size.x - pad * 2.0
		write(entry.player, Rect2(at.position + Vector2(pad, 0), Vector2(width * 0.29, at.size.y * 0.9)), at.size.y * 0.36, Look.TEAM_SOFT[entry.team], row, HORIZONTAL_ALIGNMENT_LEFT, 2)
		write(str(entry.term), Rect2(at.position + Vector2(pad + width * 0.31, at.size.y * 0.07), Vector2(width * 0.47, at.size.y * 0.8)), at.size.y * 0.42, Look.GOLD, row, HORIZONTAL_ALIGNMENT_CENTER, 2)
		write("%d Punkte" % entry.points, Rect2(at.position + Vector2(pad + width * 0.8, 0), Vector2(width * 0.2, at.size.y)), at.size.y * 0.4, Look.WHITE, row, HORIZONTAL_ALIGNMENT_RIGHT)
	write("Punkte der Runde: %s" % both_teams(view.reveal.teamPoints), Rect2(place.position.x, place.end.y - h * 0.1, place.size.x, h * 0.1), h * 0.075, Look.WHITE)


func _broad() -> bool:
	return area.x > area.y * 1.6


func _player(nickname: String) -> Dictionary:
	for player: Dictionary in view.players:
		if player.nickname == nickname:
			return player
	return {}


func _team_colour(nickname: String) -> Color:
	return Look.TEAM.get(_player(nickname).get("team"), Look.PANEL)


static func standing_of(player: Dictionary) -> String:
	match player.status:
		"GUESSED":
			return "erraten · %d Punkte" % player.points
		"OUT":
			return "ausgeschieden"
	return "%d von %d Fragen" % [player.questionsUsed, player.questionsUsed + player.questionsLeft]


static func question_text(turn: Dictionary) -> String:
	match turn.kind:
		"SPOKEN_QUESTION":
			return "Gesprochene Frage"
		"GUESS":
			return "Ist es ‚%s‘?" % turn.text
	return "" if turn.text == null else str(turn.text)


static func entry_text(entry: Dictionary) -> String:
	if entry.kind == "TIME_UP":
		return "Zeit abgelaufen"
	if entry.kind == "GUESS":
		return "Tipp: %s – %s" % [entry.text, "ohne Antwort" if entry.correct == null else "richtig" if entry.correct else "falsch"]
	var asked := "gesprochene Frage" if entry.kind == "SPOKEN_QUESTION" else str(entry.text)
	return "%s – %s" % [asked, _answer_text(entry)]


static func _answer_text(entry: Dictionary) -> String:
	if entry.answer == null or entry.counts == null:
		return "ohne Antwort"
	if entry.answer == "UNCLEAR":
		return "unklar (%s)" % " · ".join(VOTES.keys().map(func(vote): return "%s %d" % [VOTES[vote], entry.counts[COUNTS[vote]]]))
	return "%s (%d)" % [VOTES[entry.answer], entry.counts[COUNTS[entry.answer]]]
