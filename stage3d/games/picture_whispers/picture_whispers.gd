class_name PictureWhispers
extends DrawnBoard
## Stille Post: who is done while all draw and write, then every chain step by step.

var _view := {}
var _shown := Node3D.new()
var _cards: Array[WhisperCard] = []
var _chain_shown := ""
var _done_shown := []
var _sheet: DrawnSheet


func _init() -> void:
	super()
	add_child(_shown)


func arrange() -> void:
	_chain_shown = ""
	_drop_cards()
	if _view:
		_show(false)


func show_view(view: Dictionary, _room: Dictionary) -> void:
	if view == _view:
		return
	var before := _view
	_view = view
	_show(not before.is_empty())


func play(effect: Dictionary) -> void:
	if effect.type != "votesShown" or not _view.get("chain"):
		return
	var steps: Array = _view.chain.steps
	for i in mini(steps.size(), _cards.size()):
		if steps[i].player in effect.winners:
			confetti(_cards[i].position + Vector3(0, 0, 0.4), [Look.GOLD, Look.WHITE, Look.TEAM[steps[i].team]], 50, 1.0)


func _drop_cards() -> void:
	for part in _shown.get_children():
		_shown.remove_child(part)
		part.queue_free()
	_cards.clear()


func _show(live: bool) -> void:
	clear()
	_sheet = null
	if _view.chain:
		_show_chain(live)
		return
	_drop_cards()
	_chain_shown = ""
	if field.has_area():
		_show_own_sheet()
	else:
		_show_progress(live)


# On the own screen: the drawing to describe, or the one this player has passed on.
func _show_own_sheet() -> void:
	var task: Variant = _view.task
	if not task:
		return
	var at := Vector3(field.get_center().x, field.get_center().y, 0.1)
	var frame := Shapes.plate(Vector3(field.size.x + 0.12, field.size.y + 0.12, 0.1), 0.08, 0.03)
	_solid.add_child(Shapes.node(frame, Look.matte(DrawingGuess.WOOD), at - Vector3(0, 0, 0.06)))
	_sheet = DrawnSheet.new()
	_sheet.build(field.size)
	_sheet.position = at
	_sheet.show_pieces(task.strokes if task.strokes != null else task.ownStrokes)
	_solid.add_child(_sheet)


func _show_progress(live: bool) -> void:
	var h := area.y
	if _view.phase == "PASSING":
		text("Durchgang %d von %d" % [_view.passNumber, _view.passCount], Vector3(0, h * 0.43, 0.03), Vector2(area.x * 0.8, h * 0.05), Look.SOFT)
	var over: bool = _view.phase == "OVER"
	var line := 0.0 if over else h * 0.31
	plate(Vector3(0, line, 0.05), Vector2(area.x * 0.92, h * 0.15), Look.PANEL, 0.12)
	text(headline_of(_view), Vector3(0, line, 0.14), Vector2(area.x * 0.86, h * 0.085), Look.WHITE)
	if over:
		return
	var players: Array = _view.players
	var columns := clampi(ceili(sqrt(players.size() * 1.2)), 1, 4)
	var rows := ceili(float(players.size()) / columns)
	var room := Vector2(area.x * 0.92, h * 0.64)
	var cell := Vector2(room.x / columns, minf(room.y / rows, h * 0.17))
	for i in players.size():
		var player: Dictionary = players[i]
		var row := i / columns
		var in_row := mini(columns, players.size() - row * columns)
		var tile := Node3D.new()
		tile.position = Vector3((i % columns - (in_row - 1) / 2.0) * cell.x, -h * 0.13 + ((rows - 1) / 2.0 - row) * cell.y, 0.05)
		_solid.add_child(tile)
		_show_player(tile, player, cell * Vector2(0.92, 0.8), player.nickname in _view.done)
		if live and player.nickname in _view.done and player.nickname not in _done_shown:
			pop(tile, 0.6)
	_done_shown = _view.done


func _show_player(tile: Node3D, player: Dictionary, size: Vector2, done: bool) -> void:
	plate(Vector3.ZERO, size, Look.TEAM[player.team] if done else Look.PANEL_QUIET, 0.12, tile)
	var room := size.x * 0.88 - (size.y if done else 0.0)
	var name_at := Vector3(-size.y * 0.42 if done else 0.0, 0, 0.09)
	var words := Words.make(Vector2(room, size.y * 0.78), size.y * 0.55, Look.WHITE if done else Look.TEAM_SOFT[player.team], 2)
	words.position = name_at
	words.say(player.nickname)
	tile.add_child(words)
	if not done:
		return
	# The font has no tick.
	var tick := Solid.new()
	var thick := size.y * 0.12
	tick.add(Shapes.plate(Vector3(size.y * 0.28, thick, 0.06), thick / 2.0, 0.015), Transform3D(Basis(Vector3.BACK, -PI / 4.0), Vector3(-size.y * 0.16, -size.y * 0.05, 0)), Look.GOLD)
	tick.add(Shapes.plate(Vector3(size.y * 0.52, thick, 0.06), thick / 2.0, 0.015), Transform3D(Basis(Vector3.BACK, PI / 4.0), Vector3(size.y * 0.09, size.y * 0.04, 0)), Look.GOLD)
	tile.add_child(tick.node(Vector3(size.x / 2.0 - size.y * 0.55, 0, 0.09)))


## The place of the cards, two beside each other.
func chain_place() -> Rect2:
	if field.has_area():
		return field
	return Rect2(-area.x * 0.485, -area.y * 0.485, area.x * 0.97, area.y * 0.87)


func _show_chain(live: bool) -> void:
	var chain: Dictionary = _view.chain
	var h := area.y
	if not field.has_area():
		text("Kette %d von %d" % [chain.number, chain.count], Vector3(-area.x * 0.36, h * 0.44, 0.03), Vector2(area.x * 0.24, h * 0.042), Look.SOFT, HORIZONTAL_ALIGNMENT_LEFT)
		text(headline_of(_view), Vector3(0, h * 0.44, 0.03), Vector2(area.x * 0.48, h * 0.065), Look.GOLD)
		if _view.phase == "VOTING":
			text("%d von %d sind fertig" % [_view.done.size(), _view.players.size()], Vector3(area.x * 0.365, h * 0.44, 0.03), Vector2(area.x * 0.23, h * 0.042), Look.SOFT, HORIZONTAL_ALIGNMENT_RIGHT)
	var key := "%s %s" % [chain.number, chain.stepCount]
	if key != _chain_shown:
		_chain_shown = key
		_drop_cards()
	var place := chain_place()
	var rows := ceili(chain.stepCount / 2.0)
	var gap := minf(place.size.x, place.size.y) * (0.045 if field.has_area() else 0.05)
	var size := Vector2((place.size.x - gap) / 2.0, (place.size.y - gap * (rows - 1)) / rows)
	var letters := h * (0.048 if rows < 3 else 0.042)
	var most := most_votes(chain)
	var steps: Array = chain.steps
	for i in range(_cards.size(), steps.size()):
		var card := WhisperCard.new()
		card.build(steps[i], i + 1, size, rows < 3, letters, letters * 1.6 if field.has_area() else 0.0)
		var spot := place_of(i + 1, int(chain.stepCount))
		card.position = Vector3(place.get_center().x + spot.x * (size.x + gap) / 2.0, place.end.y - size.y / 2.0 - spot.y * (size.y + gap), 0.08)
		_shown.add_child(card)
		_cards.append(card)
		if i > 0:
			var before := place_of(i, int(chain.stepCount))
			_shown.add_child(_arrow(before, spot, card.position, size, gap))
		if live:
			_deal(card)
	for i in steps.size():
		_cards[i].show_mark(mark_of(_view, i + 1), letters)
		var winner: bool = steps[i].votes != null and int(steps[i].votes) > 0 and int(steps[i].votes) == most
		if _cards[i].show_votes(steps[i].votes, winner, steps[i].team, letters) and winner and live:
			pop(_cards[i], 0.9, 0.5)


# A new card falls from the front onto the wall.
func _deal(card: WhisperCard) -> void:
	if not moves():
		return
	var rest := card.position
	card.position = rest + Vector3(0, -0.6, 2.2)
	card.rotation = Vector3(-0.7, 0, 0.12)
	var fall := card.create_tween().set_parallel().set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	fall.tween_property(card, "position", rest, 0.55)
	fall.tween_property(card, "rotation", Vector3.ZERO, 0.55)


# Stands in the gap before a card and points to it. A last card in the middle is reached from the
# side of the one before.
func _arrow(before: Vector2, spot: Vector2, at: Vector3, size: Vector2, gap: float) -> Node3D:
	var wide := gap * 0.62
	var shape := PackedVector2Array([Vector2(-wide / 2.0, -wide), Vector2(wide / 2.0, 0), Vector2(-wide / 2.0, wide)])
	var node := Solid.new().slab(shape, -0.05, 0.05, Look.GOLD, 0.02).node()
	var aside := before - spot
	if aside.y == 0:
		node.position = at + Vector3(signf(aside.x) * (size.x + gap) / 2.0, 0, 0)
		node.rotation.z = PI if aside.x > 0 else 0.0
	else:
		node.position = at + Vector3(aside.x * (size.x + gap) / 4.0, (size.y + gap) / 2.0, 0)
		node.rotation.z = -PI / 2.0
	return node


## The steps go round in a zigzag; the last one stands in the middle of a row of its own. As
## (side, row), with the side from -1 to 1.
static func place_of(number: int, step_count: int) -> Vector2:
	if number == step_count and number % 2 == 1:
		return Vector2(0, (number - 1) / 2)
	return [Vector2(-1, 0), Vector2(1, 0), Vector2(1, 1), Vector2(-1, 1), Vector2(-1, 2), Vector2(1, 2)][mini(number - 1, 5)]


## What the vote means for a step on the own screen; a television knows of neither.
static func mark_of(view: Dictionary, number: int) -> String:
	if view.phase != "VOTING":
		return ""
	if number == int(_or(view.chain.get("ownVote"), 0)):
		return "Deine Wahl"
	return "Dein Schritt" if number == int(_or(view.chain.get("ownStep"), 0)) else ""


static func _or(value: Variant, other: int) -> Variant:
	return other if value == null else value


static func most_votes(chain: Dictionary) -> int:
	var most := 0
	for step: Dictionary in chain.steps:
		if step.votes != null:
			most = maxi(most, int(step.votes))
	return most


static func headline_of(view: Dictionary) -> String:
	match view.phase:
		"CHOOSING":
			return "Sucht euch einen Satz aus!"
		"PASSING":
			return "Zeichnen und beschreiben!"
		"SHOWING":
			return "So hat sich der Satz verändert"
		"VOTING":
			return "Welcher Schritt ist am lustigsten?"
		"RESULT":
			return "Das war am lustigsten!" if view.chain and most_votes(view.chain) > 0 else "Keine Stimmen für diese Kette"
	return "Die Stille Post ist angekommen."
