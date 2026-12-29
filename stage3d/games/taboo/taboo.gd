class_name TabooBoard
extends WordBoard
## Tabu: the running card (face up only for those who may see it), the points of the turn and the
## cards that are done.

const TOO_FEW := "Tabu braucht zwei Teams mit je mindestens 2 Spielern und Karten im Katalog."
const OUTCOMES := {
	"GUESSED": "erraten", "SKIPPED": "übersprungen", "VIOLATION": "Verstoß",
	"TIME_UP": "Zeit abgelaufen",
}
const MOST_LINES := 4

var _card_place := Rect2()


func build() -> void:
	var w := area.x
	var h := area.y
	if view.turnCount == 0:
		write(TOO_FEW, Rect2(w * 0.08, h * 0.3, w * 0.84, h * 0.4), h * 0.12, Look.WHITE, null, HORIZONTAL_ALIGNMENT_CENTER, 3)
		return
	write(caption_of(view, on_television()), Rect2(w * 0.04, h * 0.02, w * 0.92, h * 0.06), h * 0.055, Look.SOFT)
	var headline := headline_of(view)
	if headline:
		var place := Rect2(w * 0.05, h * 0.1, w * 0.9, h * 0.15)
		var sign := group("headline", place)
		plate(place, Look.TEAM.get(view.team, Look.PANEL), sign)
		write(headline, place.grow(-h * 0.015), h * 0.1, Look.WHITE, sign)
	var instruction := instruction_of(view)
	if instruction:
		write(instruction, Rect2(w * 0.05, h * 0.265, w * 0.9, h * 0.065), h * 0.055, Look.GOLD)
	var top := h * (0.345 if instruction else 0.285)
	var body := Rect2(w * 0.03, top, w * 0.94, h * 0.97 - top)
	match view.phase:
		"EXPLAINING":
			_build_turn(body)
		"READY", "CLOSING":
			if view.previousTurn:
				_build_previous(body)
			elif view.phase == "READY":
				_build_deck(Rect2(w * 0.36, body.position.y, w * 0.28, body.size.y))


func play(effect: Dictionary) -> void:
	match effect.type:
		"turnStarted":
			pop("headline")
			turn_up("card")
		"cardDone":
			fly_in("fresh", _card_place)
			pop("points")
			turn_up("card", 0.15)
			if effect.outcome == "VIOLATION" and not still:
				announce("TABU!", Look.RED, 1.3)
		"hinted", "missed":
			pop("line")


func _build_turn(body: Rect2) -> void:
	var face: bool = view.card != null
	var share := 0.5 if face else 0.27
	_card_place = Rect2(body.position, Vector2(body.size.x * share, body.size.y))
	if face:
		_build_face(_card_place)
	else:
		_build_deck(_card_place)
	var gap := area.x * 0.03
	var side := Rect2(_card_place.end.x + gap, body.position.y, body.size.x - _card_place.size.x - gap, body.size.y)
	var row := area.y * 0.16
	var box := Rect2(side.position, Vector2(row * 1.4, row))
	var points := group("points", box)
	plate(box, Look.GOLD, points)
	write(str(int(view.turnPoints)), box.grow(-row * 0.08), row * 0.8, Look.INK, points)
	write("Punkte in diesem Zug", Rect2(box.end.x + gap / 2.0, box.position.y, side.end.x - box.end.x - gap / 2.0, row), area.y * 0.065, Look.WHITE, null, HORIZONTAL_ALIGNMENT_LEFT)
	var rest := Rect2(side.position.x, box.end.y + area.y * 0.03, side.size.x, side.size.y - row - area.y * 0.03)
	if view.explaining == "TYPED" and view.lines:
		rest = _build_lines(rest)
	_build_done(view.doneCards, rest, 1 if face else 2, "fresh")


# The newest lines, and what they leave of the place.
func _build_lines(place: Rect2) -> Rect2:
	var height := area.y * 0.075
	var most := mini(MOST_LINES, floori(place.size.y * 0.62 / height))
	var lines: Array = view.lines.slice(-most)
	for i in lines.size():
		var line: Dictionary = lines[i]
		var at := Rect2(place.position.x, place.position.y + i * height, place.size.x, height * 0.9)
		var part := group("line" if i == lines.size() - 1 else "line %d" % i, at)
		if line.hint:
			plate(at, Look.PANEL_QUIET, part, 0.0, 0.04)
		write(line_text(line), at.grow_individual(-height * 0.25, 0, -height * 0.25, 0), height * 0.62, Look.WHITE if line.hint else Look.SOFT, part, HORIZONTAL_ALIGNMENT_LEFT)
	var used := lines.size() * height + area.y * 0.015
	return Rect2(place.position.x, place.position.y + used, place.size.x, place.size.y - used)


func _build_face(place: Rect2) -> void:
	var card := group("card", place, 0.08)
	plate(place, PAPER, card, 0.0, 0.1)
	var pad := place.size.y * 0.05
	var inner := place.grow(-pad)
	write("Begriff", Rect2(inner.position, Vector2(inner.size.x, inner.size.y * 0.09)), inner.size.y * 0.09, PAPER_INK, card)
	write(str(view.card.term), Rect2(inner.position + Vector2(0, inner.size.y * 0.09), Vector2(inner.size.x, inner.size.y * 0.23)), inner.size.y * 0.2, PAPER_INK, card)
	var red := Rect2(inner.position + Vector2(0, inner.size.y * 0.36), Vector2(inner.size.x, inner.size.y * 0.64))
	plate(red, Look.RED, card, 0.045, 0.04)
	write("Verboten", Rect2(red.position + Vector2(0, red.size.y * 0.03), Vector2(red.size.x, red.size.y * 0.14)), red.size.y * 0.12, Look.WHITE, card, HORIZONTAL_ALIGNMENT_CENTER, 1, 0.08)
	var words: Array = view.card.forbidden
	var list := Rect2(red.position + Vector2(pad, red.size.y * 0.19), Vector2(red.size.x - pad * 2.0, red.size.y * 0.74))
	var places := grid(list, words.size(), 2 if place.size.x > place.size.y * 1.1 else 1, pad * 0.5)
	for i in words.size():
		write(str(words[i]), places[i], places[i].size.y * 0.72, Look.WHITE, card, HORIZONTAL_ALIGNMENT_CENTER, 1, 0.08)


# The cards from behind: whoever guesses must not see the term.
func _build_deck(place: Rect2) -> void:
	var size := Vector2(minf(place.size.x, place.size.y * 0.72), place.size.y * 0.86)
	var front := Rect2(place.get_center() - Vector2(size.x / 2.0, place.size.y / 2.0), size)
	for behind in 2:
		var lower := plate(front, Look.PANEL_QUIET, null, 0.0, 0.05)
		lower.rotation.z = [0.09, -0.07][behind]
	var card := group("card", front, 0.09)
	plate(front, PAPER, card, 0.0, 0.06)
	plate(front.grow(-size.x * 0.07), Look.RED, card, 0.025, 0.03)
	write("?", Rect2(front.position + Vector2(0, size.y * 0.12), Vector2(size.x, size.y * 0.5)), size.y * 0.5, Look.WHITE, card)
	write("TABU", Rect2(front.position + Vector2(size.x * 0.12, size.y * 0.66), Vector2(size.x * 0.76, size.y * 0.2)), size.y * 0.17, Look.GOLD, card)
	write("noch %d Karten" % view.cardsLeft, Rect2(place.position.x, front.end.y + place.size.y * 0.03, place.size.x, place.size.y * 0.1), area.y * 0.05, Look.SOFT)


func _build_previous(body: Rect2) -> void:
	var turn: Dictionary = view.previousTurn
	var line := Rect2(body.position, Vector2(body.size.x, area.y * 0.08))
	write(previous_text(view), line, area.y * 0.065, Look.WHITE)
	var place := body.grow_individual(0, -area.y * 0.1, 0, 0)
	_build_done(turn.cards, place, 3 if turn.cards.size() > 4 else 2, "")


# The newest cards, as many as stay readable.
func _build_done(cards: Array, place: Rect2, columns: int, fresh: String) -> void:
	var gap := area.y * 0.015
	var rows := maxi(1, floori((place.size.y + gap) / (area.y * 0.115 + gap)))
	var shown: Array = cards.slice(-rows * columns)
	var places := grid(place, shown.size(), columns, gap, area.y * 0.15)
	for i in shown.size():
		var card: Dictionary = shown[i]
		var last := i == shown.size() - 1
		var at := places[i]
		var part := group(fresh if last and fresh else "done %d" % i, at)
		plate(at, Look.RED if card.outcome == "VIOLATION" else Look.PANEL if card.outcome == "GUESSED" else Look.PANEL_QUIET, part)
		var inner := at.grow_individual(-at.size.y * 0.15, -at.size.y * 0.05, -at.size.y * 0.15, -at.size.y * 0.05)
		write(str(card.term), Rect2(inner.position, Vector2(inner.size.x, inner.size.y * 0.58)), at.size.y * 0.46, Look.GOLD if card.outcome == "GUESSED" else Look.WHITE, part)
		write(outcome_text(card), Rect2(inner.position + Vector2(0, inner.size.y * 0.58), Vector2(inner.size.x, inner.size.y * 0.42)), at.size.y * 0.29, Look.WHITE if card.outcome == "VIOLATION" else Look.SOFT, part)


static func caption_of(view: Dictionary, television: bool) -> String:
	var text := "Zug %d von %d · Diese Runde: %s" % [view.turnNumber, view.turnCount, both_teams(view.roundPoints)]
	return text if television or view.phase != "EXPLAINING" else text + " · noch %d Karten" % view.cardsLeft


static func headline_of(view: Dictionary) -> String:
	match view.phase:
		"CLOSING":
			return "Alle Züge gespielt!"
		"READY":
			if view.role == "EXPLAINER":
				return "Du erklärst gleich für Team %s" % Look.TEAM_NAMES[view.team]
			return "Gleich erklärt %s für Team %s" % [view.explainer, Look.TEAM_NAMES[view.team]]
		"EXPLAINING":
			if view.role == "EXPLAINER":
				return "Du erklärst für Team %s" % Look.TEAM_NAMES[view.team]
			return "%s erklärt für Team %s" % [view.explainer, Look.TEAM_NAMES[view.team]]
	return ""


## What the player at this screen has to do; nothing on a television.
static func instruction_of(view: Dictionary) -> String:
	var ready: bool = view.phase == "READY"
	match view.role:
		"GUARDIAN":
			return "Ihr wacht: Ihr seht die Karten und buzzert bei einem Verstoß." if ready else "Verbotenes Wort oder Teil des Begriffs? Dann buzzern!"
		"GUESSER":
			if ready:
				return "Ihr ratet: Hört gut zu!"
			return "Tippt eure Tipps unten ein." if view.explaining == "TYPED" else "Ruft die Lösung laut!"
	return ""


static func outcome_text(card: Dictionary) -> String:
	if card.by != null:
		if card.outcome == "VIOLATION":
			return "Verstoß, gemeldet von %s" % card.by
		if card.outcome == "GUESSED":
			return "erraten von %s" % card.by
	return OUTCOMES[card.outcome]


static func line_text(line: Dictionary) -> String:
	return "%s: %s" % [line.player, line.text] if line.hint else "%s tippt „%s“ – daneben" % [line.player, line.text]


static func previous_text(view: Dictionary) -> String:
	var turn: Dictionary = view.previousTurn
	var points := int(turn.points)
	return "%s: %s für Team %s – %d %s" % [
		"Letzter Zug" if view.phase == "CLOSING" else "Voriger Zug",
		turn.explainer, Look.TEAM_NAMES[turn.team], points, "Punkt" if absi(points) == 1 else "Punkte",
	]
