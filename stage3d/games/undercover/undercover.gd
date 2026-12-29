class_name UndercoverBoard
extends WordBoard
## Undercover: everyone's clues on cards, the vote uncovered one by one, and the spy at the end.

const TOO_FEW := "Undercover braucht mindestens 4 Spieler und Wortpaare im Katalog."

var _uncovered := 0
var _timer := Timer.new()


func _init() -> void:
	super()
	add_child(_timer)
	_timer.timeout.connect(_uncover_next)


func changed(before: Dictionary) -> void:
	var suspense: Variant = view.suspense
	if suspense == null:
		_timer.stop()
	elif before.get("suspense") != suspense:
		_uncovered = 1
		_timer.wait_time = maxf(suspense.millisPerAnswer / 1000.0, 0.05)
		if is_inside_tree():
			_timer.start()


func _ready() -> void:
	if view and view.suspense:
		_timer.start()


func build() -> void:
	var w := area.x
	var h := area.y
	if view.passCount == 0:
		write(TOO_FEW, Rect2(w * 0.08, h * 0.3, w * 0.84, h * 0.4), h * 0.12, Look.WHITE, null, HORIZONTAL_ALIGNMENT_CENTER, 3)
		return
	# On the own screen the secret word stands beside the headline; a television never gets it.
	var own: bool = view.ownWord != null and not view.reveal
	var left := w * (0.33 if own else 0.04)
	var caption := caption_of(view)
	if view.ownVote != null and view.phase == "voting":
		caption = "Du hast für %s gestimmt." % view.ownVote
	write(caption, Rect2(left, h * 0.02, w * 0.96 - left, h * 0.06), h * 0.055, Look.SOFT)
	if view.reveal:
		_build_reveal(Rect2(w * 0.03, h * 0.1, w * 0.94, h * 0.87))
		return
	if own:
		_build_own_word(Rect2(w * 0.03, h * 0.03, w * 0.28, h * 0.22))
	var place := Rect2(left, h * 0.1, w * 0.96 - left, h * 0.15)
	var headline := group("headline", place)
	if view.phase == "guessing":
		plate(place, Look.RED, headline)
	write(headline_of(view, me, may("SUGGEST")), place.grow(-h * 0.01), h * 0.1, Look.WHITE, headline, HORIZONTAL_ALIGNMENT_CENTER, 2)
	var body := Rect2(w * 0.03, h * 0.28, w * 0.94, h * 0.69)
	if view.suspense:
		_build_votes(body)
	else:
		if view.phase == "reading":
			var size := minf(body.size.y, body.size.x * 0.24)
			var spy := group("spy", Rect2(body.position, Vector2(size, body.size.y)), 0.15)
			spy.add_child(WordSigns.spy(size))
			body = body.grow_individual(-size - w * 0.03, 0, 0, 0)
		_build_players(body)


func play(effect: Dictionary) -> void:
	match effect.type:
		"clueGiven", "voted":
			pop("player %s" % effect.player)
		"unmasked":
			pop("headline")
			pop("player %s" % effect.spy)
		"revealed":
			pop("spy")
			turn_up("civilian", 0.5)
			turn_up("undercover", 1.0)
			pop("points")
		"guessAccepted":
			pop("points")


func _build_own_word(place: Rect2) -> void:
	var card := group("word", place)
	plate(place, PAPER, card)
	var height := place.size.y
	write("Dein Wort", Rect2(place.position + Vector2(0, height * 0.1), Vector2(place.size.x, height * 0.2)), height * 0.2, PAPER_INK, card)
	write(str(view.ownWord), Rect2(place.position + Vector2(height * 0.1, height * 0.33), Vector2(place.size.x - height * 0.2, height * 0.6)), height * 0.42, PAPER_INK, card, HORIZONTAL_ALIGNMENT_CENTER, 2)


func _build_players(body: Rect2) -> void:
	var players: Array = view.players
	var gap := area.y * 0.02
	var columns := columns_for(players.size(), body.size)
	var clues: Array = view.clues
	var places := _in_the_middle(body, grid(body, players.size(), columns, gap, area.y * (0.2 + 0.14 * clues.size())))
	for i in players.size():
		var player: Dictionary = players[i]
		var at := places[i]
		var lit: bool = view.atClue == player.nickname
		var caught: bool = view.unmasked == player.nickname
		var card := group("player %s" % player.nickname, at, 0.12 if lit else 0.05)
		plate(at, Look.GOLD if lit else Look.RED if caught else Look.PANEL_QUIET, card)
		var row := at.size.y / (1.25 + clues.size())
		var pad := minf(at.size.x * 0.06, row * 0.3)
		var name_place := Rect2(at.position + Vector2(pad, row * 0.08), Vector2(at.size.x - pad * 2.0, row))
		if player.nickname in view.voted:
			var size := row * 0.62
			put(WordSigns.tick(size), Rect2(name_place.end.x - size, name_place.position.y, size, row), card, 0.07)
			name_place = name_place.grow_individual(-size * 1.15, 0, -size * 1.15, 0)
		write(player.nickname, name_place, row * (0.66 if clues else 0.42), Look.INK if lit else Look.WHITE if caught else Look.TEAM_SOFT[player.team], card, HORIZONTAL_ALIGNMENT_CENTER, 2)
		for turn in clues.size():
			var clue: Variant = clue_of(clues[turn], player.nickname)
			var line := Rect2(at.position + Vector2(pad, row * (1.12 + turn)), Vector2(at.size.x - pad * 2.0, row * 0.9))
			if clue:
				plate(line, PAPER, card, 0.045, 0.02)
			write(clue if clue else "…", line.grow(-row * 0.07), row * 0.6, PAPER_INK if clue else Look.INK if lit else Look.SOFT, card, HORIZONTAL_ALIGNMENT_CENTER, 1, 0.07)


func _build_votes(body: Rect2) -> void:
	var answers: Array = view.suspense.answers
	var many := answers.size() > 4
	var places := _in_the_middle(body, grid(body, answers.size(), 2 if many else 1, area.y * 0.02, area.y * 0.18))
	for i in answers.size():
		var vote: Dictionary = answers[i]
		var at := places[i]
		var open := i < _uncovered
		var part := group("vote %d" % i, at)
		plate(at, Look.PANEL if open else Look.PANEL_QUIET, part)
		var pad := at.size.y * 0.25
		write(vote.nickname, Rect2(at.position + Vector2(pad, 0), Vector2(at.size.x * 0.45 - pad, at.size.y * 0.9)), at.size.y * 0.5, Look.TEAM_SOFT[vote.team], part, HORIZONTAL_ALIGNMENT_LEFT, 2)
		write("für %s" % vote.text if open else "?", Rect2(at.position + Vector2(at.size.x * 0.48, 0), Vector2(at.size.x * 0.52 - pad, at.size.y)), at.size.y * 0.6, Look.GOLD if open else Look.SOFT, part, HORIZONTAL_ALIGNMENT_RIGHT)


func _uncover_next() -> void:
	if view.suspense == null or _uncovered >= view.suspense.answers.size():
		_timer.stop()
		return
	_uncovered += 1
	_build_anew()
	pop("vote %d" % (_uncovered - 1))


func _build_reveal(body: Rect2) -> void:
	var reveal: Dictionary = view.reveal
	var h := area.y
	var size := minf(body.size.y * 0.8, body.size.x * 0.24)
	group("spy", Rect2(body.position, Vector2(size, body.size.y)), 0.15).add_child(WordSigns.spy(size))
	var side := body.grow_individual(-size - area.x * 0.03, 0, 0, 0)
	var x := side.position.x
	var y := side.position.y
	var width := side.size.x
	write("%s war der Spion" % reveal.spy, Rect2(x, y, width, h * 0.15), h * 0.115, Look.TEAM_SOFT[reveal.spyTeam])
	var cards := grid(Rect2(x, y + h * 0.18, width, h * 0.3), 2, 2, area.x * 0.02)
	_build_word("civilian", "Wort der Mehrheit", str(reveal.civilianWord), cards[0], Look.PANEL_QUIET, Look.WHITE)
	_build_word("undercover", "Wort des Spions", str(reveal.undercoverWord), cards[1], Look.GOLD, Look.INK)
	write(outcome_of(reveal), Rect2(x, y + h * 0.5, width, h * 0.075), h * 0.065, Look.WHITE)
	write(votes_of(reveal), Rect2(x, y + h * 0.58, width, h * 0.12), h * 0.055, Look.SOFT, null, HORIZONTAL_ALIGNMENT_CENTER, 2)
	var teams := grid(Rect2(x, y + h * 0.72, width, h * 0.14), 2, 2, area.x * 0.02)
	var points := group("points", Rect2(x, y + h * 0.72, width, h * 0.14))
	for i in 2:
		var team: String = ["RED", "BLUE"][i]
		plate(teams[i], Look.TEAM[team], points)
		write("%s +%d" % [Look.TEAM_NAMES[team], points_of(reveal.points, team)], teams[i].grow(-h * 0.01), h * 0.095, Look.WHITE, points)


func _build_word(id: String, title: String, word: String, place: Rect2, colour: Color, ink: Color) -> void:
	var card := group(id, place, 0.08)
	plate(place, colour, card)
	write(title, Rect2(place.position + Vector2(0, place.size.y * 0.1), Vector2(place.size.x, place.size.y * 0.2)), place.size.y * 0.17, ink, card)
	write(word, Rect2(place.position + Vector2(place.size.x * 0.05, place.size.y * 0.34), Vector2(place.size.x * 0.9, place.size.y * 0.56)), place.size.y * 0.42, ink, card, HORIZONTAL_ALIGNMENT_CENTER, 2)


static func columns_for(players: int, size: Vector2) -> int:
	if players <= 4:
		return maxi(1, players) if size.x > size.y * 1.4 else 2
	return ceili(players / 2.0) if players <= 8 and size.x > size.y * 1.4 else 3 if players <= 9 else 4


## What the player said in this clue round: null while it is open, "kein Hinweis" for a missed turn.
static func clue_of(clue_round: Array, nickname: String) -> Variant:
	for clue: Dictionary in clue_round:
		if clue.nickname == nickname:
			return "kein Hinweis" if clue.text == null else str(clue.text)
	return null


static func caption_of(view: Dictionary) -> String:
	var text := "Wortpaar %d von %d" % [view.passNumber, view.passCount]
	return text if view.clueRound == null else text + " · Hinweisrunde %d von %d" % [view.clueRound, view.clueRounds]


static func headline_of(view: Dictionary, own: String, may_suggest: bool) -> String:
	var plays: bool = view.ownWord != null
	match view.phase:
		"reading":
			return "Merk dir dein Wort!" if plays else "Merkt euch euer Wort!"
		"clue":
			if plays and view.atClue == own:
				return "Du bist dran: Gib einen Hinweis zu deinem Wort."
			return "%s gibt einen Hinweis" % view.atClue
		"voting":
			return "Wer ist der Spion? Stimmt ab!"
		"suspense":
			return "Wen habt ihr im Verdacht?"
		"guessing":
			if plays and may_suggest:
				return "Du bist entlarvt! Welches Wort hatte die Mehrheit?"
			return "%s ist entlarvt! Errät der Spion das Wort der Mehrheit?" % view.unmasked
	return ""


static func outcome_of(reveal: Dictionary) -> String:
	var text := "%s wurde entlarvt." % reveal.spy
	if reveal.withoutPoints:
		text = "Der Durchgang endet ohne Punkte."
	elif not reveal.unmasked:
		text = "%s wurde nicht entlarvt." % reveal.spy
	if not reveal.unmasked:
		return text
	if reveal.guess == null:
		return text + " Kein Tipp abgegeben."
	return text + " Tipp: %s (%s)" % [reveal.guess, "anerkannt" if reveal.guessAccepted else "richtig" if reveal.guessRight else "falsch"]


## Who got how many votes, the most suspected first.
static func votes_of(reveal: Dictionary) -> String:
	var counts := {}
	for vote: Dictionary in reveal.votes:
		counts[vote.suspect] = counts.get(vote.suspect, 0) + 1
	var suspects := counts.keys()
	suspects.sort_custom(func(a, b): return counts[a] > counts[b])
	return " · ".join(suspects.map(func(each): return "%s: %d %s" % [each, counts[each], "Stimme" if counts[each] == 1 else "Stimmen"]))
