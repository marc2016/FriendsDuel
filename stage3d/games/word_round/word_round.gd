class_name WordRoundBoard
extends QuestionBoard
## Stadt, Land, Fluss: the letter as a block while everybody writes, then the table whose rows turn
## over one after the other.

const MOST_PLAYERS_WITH_LIKELY := 4

var _block: Node3D


func step_of(of: Dictionary) -> Variant:
	return [of.turnNumber, "writing" if of.phase == "writing" else "table"]


func play(effect: Dictionary) -> void:
	match effect.type:
		"filled":
			pop(effect.player)
		"stopped":
			banner("Stopp! %s" % effect.player, Look.RED, Look.WHITE)
		"challenged", "decided":
			pop("cell %d" % effect.cell)
		"scored":
			pop("points")


func live(seconds: float) -> void:
	if is_instance_valid(_block):
		_block.rotation = Vector3(sin(seconds * 0.7) * 0.12, sin(seconds * 0.9) * 0.35, 0)


func build() -> void:
	_block = null
	# The page keeps its text fields and the many small buttons of the check.
	if detail.get("onPage"):
		return
	if view.turnCount == 0:
		only("Der Katalog hatte nichts für diese Runde.")
	elif view.phase == "writing":
		_writing()
	else:
		_table()


func _writing() -> void:
	caption("Durchgang %d von %d · Alle Wörter beginnen mit %s" % [view.turnNumber, view.turnCount, view.letter])
	var size := open_area.size.y * 0.29
	_block = holder(Rect2(area.x / 2.0 - size / 2.0, area.y * 0.115, size, size), 0.2)
	_block.add_child(Shapes.node(Shapes.plate(Vector3(size, size, size * 0.5), size * 0.14, 0.04), Look.matte(Look.GOLD)))
	var letter := words_for(Vector2.ONE * size * 0.9, size * 0.86, Look.INK)
	letter.position.z = size * 0.25 + 0.01
	letter.say(view.letter)
	_block.add_child(letter)
	pop_in(_block)
	var categories: Array = view.categories
	var columns := categories.size() if categories.size() <= 4 else ceili(categories.size() / 2.0)
	var places := grid(part_of_area(0.03, 0.44, 0.94, 0.24), categories.size(), columns, open_area.size.y * 0.02, open_area.size.y * 0.12)
	for i in categories.size():
		var card := holder(places[i])
		plate(card, places[i].size, Look.PANEL)
		label(card, categories[i], places[i].size * Vector2(0.92, 0.84), places[i].size.y * 0.46, Vector2.ZERO, Look.WHITE, HORIZONTAL_ALIGNMENT_CENTER, 2)
		turn_in(card, 0.2 + i * 0.08)
	if view.stoppedBy != null:
		write("Stopp! %s" % view.stoppedBy, part_of_area(0.64, 0.16, 0.33, 0.17), open_area.size.y * 0.09, Look.RED_SOFT, HORIZONTAL_ALIGNMENT_CENTER, 2)
	var players: Array = view.players
	var rows := grid(part_of_area(0.03, 0.72, 0.94, 0.26), players.size(), 4 if players.size() <= 8 else 5, open_area.size.y * 0.02, open_area.size.y * 0.115)
	for i in players.size():
		_progress(players[i], rows[i], categories.size())


func _progress(player: Dictionary, place: Rect2, count: int) -> void:
	var size := place.size
	var card := holder(place)
	plate(card, size, Look.PANEL_QUIET)
	label(card, player.nickname, Vector2(size.x * 0.66, size.y * 0.5), size.y * 0.42, Vector2(-size.x * 0.13, size.y * 0.16), Look.TEAM_SOFT[player.team], HORIZONTAL_ALIGNMENT_LEFT)
	label(card, "%d/%d" % [player.filled, count], Vector2(size.x * 0.24, size.y * 0.5), size.y * 0.42, Vector2(size.x * 0.33, size.y * 0.16), Look.GOLD if player.filled == count else Look.WHITE, HORIZONTAL_ALIGNMENT_RIGHT)
	var long := size.x * 0.9
	var bar := size.y * 0.12
	card.add_child(Shapes.node(Shapes.box(Vector3(long, bar, 0.03)), Look.matte(Look.INK), Vector3(0, -size.y * 0.26, PLATE / 2.0)))
	var filled: float = long * player.filled / maxf(1.0, count)
	if filled > 0.0:
		var fill := Shapes.node(Shapes.box(Vector3(filled, bar, 0.06)), Look.matte(Look.TEAM[player.team]), Vector3((filled - long) / 2.0, -size.y * 0.26, PLATE / 2.0))
		card.add_child(fill)
	jumps(card, player.nickname)


# --- The table ---------------------------------------------------------------------------------


func _table() -> void:
	var players: Array = view.players
	var rows: Array = view.table
	var with_likely := players.size() <= MOST_PLAYERS_WITH_LIKELY
	var shares: Array[float] = [1.5]
	for player in players:
		shares.append(1.0 if players.size() > MOST_PLAYERS_WITH_LIKELY else 1.35)
	if with_likely:
		shares.append(1.5)
	var place := part_of_area(0.015, 0.015, 0.97, 0.9)
	var columns := _columns(place, shares)
	var head := place.size.y * 0.11
	var foot := place.size.y * 0.1
	var row_height := (place.size.y - head - foot) / maxi(1, rows.size())
	var letter_size := head * 0.94
	var tile := holder(Rect2(columns[0].x, place.position.y, letter_size, letter_size))
	plate(tile, Vector2.ONE * letter_size, Look.GOLD)
	label(tile, view.letter, Vector2.ONE * letter_size * 0.9, letter_size * 0.8, Vector2.ZERO, Look.INK)
	for i in players.size():
		var column := columns[i + 1]
		write(players[i].nickname, Rect2(column.x, place.position.y, column.y, head), head * 0.5, Look.TEAM_SOFT[players[i].team], HORIZONTAL_ALIGNMENT_CENTER, 2)
	if with_likely:
		var last: Vector2 = columns[-1]
		write("Auch möglich", Rect2(last.x, place.position.y, last.y, head), head * 0.34, Look.SOFT)
	for i in rows.size():
		_row(rows[i], i, Rect2(place.position.x, place.position.y + head + i * row_height, place.size.x, row_height), columns, with_likely)
	var bottom := place.end.y - foot
	write("Punkte", Rect2(columns[0].x, bottom, columns[0].y, foot), foot * 0.5, Look.GOLD, HORIZONTAL_ALIGNMENT_LEFT)
	for i in players.size():
		var column := columns[i + 1]
		var sum := holder(Rect2(column.x, bottom + foot * 0.08, column.y, foot * 0.84))
		plate(sum, Vector2(column.y, foot * 0.84), Look.GOLD)
		label(sum, "%d P" % players[i].points, Vector2(column.y * 0.9, foot * 0.7), foot * 0.56, Vector2.ZERO, Look.INK)
		jumps(sum, "points")
	write(_result_line(), part_of_area(0.03, 0.925, 0.94, 0.065), open_area.size.y * 0.05, Look.GOLD)


func _result_line() -> String:
	var parts := ["Punkte im Durchgang: %s" % points_of_both(view.turnPoints)]
	if view.stoppedBy != null:
		parts.push_front("Stopp! %s" % view.stoppedBy)
	return " · ".join(parts)


# Left edge and width of every column.
static func _columns(place: Rect2, shares: Array[float]) -> Array[Vector2]:
	var gap := 0.05
	var all := 0.0
	for share in shares:
		all += share
	var free := place.size.x - gap * (shares.size() - 1)
	var left := place.position.x
	var columns: Array[Vector2] = []
	for share in shares:
		var width := free * share / all
		columns.append(Vector2(left, width))
		left += width + gap
	return columns


# A row turns as a whole, so its plates are one mesh for each colour.
func _row(row: Dictionary, number: int, place: Rect2, columns: Array[Vector2], with_likely: bool) -> void:
	var line := holder(place)
	var middle_x := place.get_center().x
	var height := place.size.y
	var inside := func(column: Vector2) -> Vector2: return Vector2(column.x + column.y / 2.0 - middle_x, 0)
	label(line, row.category, Vector2(columns[0].y * 0.98, height * 0.86), minf(height * 0.4, open_area.size.y * 0.07), inside.call(columns[0]), Look.GOLD, HORIZONTAL_ALIGNMENT_LEFT, 2)
	for i in view.players.size():
		var column := columns[i + 1]
		var cells: Array = row.cells.filter(func(cell): return cell.nickname == view.players[i].nickname)
		if cells.is_empty():
			label(line, "–", Vector2(column.y, height * 0.5), height * 0.4, inside.call(column), Look.SOFT)
			continue
		_cell(line, cells[0], row, Vector2(column.y, height * 0.9), inside.call(column))
	if with_likely:
		var shown := likely_shown(row.likely)
		if shown:
			label(line, shown, Vector2(columns[-1].y, height * 0.86), minf(height * 0.28, open_area.size.y * 0.045), inside.call(columns[-1]), Look.SOFT, HORIZONTAL_ALIGNMENT_CENTER, 2)
	turn_in(line, number * 0.18)


func _cell(line: Node3D, cell: Dictionary, row: Dictionary, size: Vector2, at: Vector2) -> void:
	var card := Node3D.new()
	card.position = Vector3(at.x, at.y, 0)
	line.add_child(card)
	if same_answer_in(row, cell):
		ring(card, size - Vector2.ONE * 0.04)
	var refused: bool = cell.status == "REJECTED"
	plate(card, size - Vector2.ONE * 0.04, Look.NIGHT if refused else Look.RED.darkened(0.45) if cell.status == "CHALLENGED" else Look.PANEL_QUIET)
	label(card, cell.text, Vector2(size.x * 0.9, size.y * 0.56), minf(size.y * 0.44, open_area.size.y * 0.075), Vector2(0, size.y * 0.16), Look.SOFT if refused else Look.WHITE)
	if refused:
		var strike := Shapes.node(Shapes.box(Vector3(size.x * 0.8, size.y * 0.05, 0.02)), Look.matte(Look.RED), Vector3(0, size.y * 0.16, PLATE / 2.0 + 0.02))
		card.add_child(strike)
	var small := minf(size.y * 0.3, open_area.size.y * 0.05)
	var below := -size.y * 0.26
	label(card, "%d P" % cell.points, Vector2(size.x * 0.4, small * 1.2), small, Vector2(size.x * 0.25, below), Look.GOLD if cell.points > 0 else Look.SOFT, HORIZONTAL_ALIGNMENT_RIGHT)
	var left := -size.x * 0.38
	match cell.status:
		"LISTED", "ACCEPTED":
			tick(card, small * 0.85, Vector2(left, below))
		"REJECTED":
			var cross := Cross.make(small * 0.8)
			Cross.light(cross, true)
			cross.position = Vector3(left, below, PLATE / 2.0 + 0.02)
			card.add_child(cross)
		_:
			label(card, "?", Vector2.ONE * small * 1.3, small * 1.2, Vector2(left, below), Look.GOLD)
	if cell.valid + cell.invalid > 0:
		label(card, "%d:%d" % [cell.valid, cell.invalid], Vector2(size.x * 0.24, small * 1.2), small * 0.9, Vector2(-size.x * 0.13, below))
	jumps(card, "cell %d" % cell.number)


static func same_answer_in(row: Dictionary, cell: Dictionary) -> bool:
	return row.cells.any(func(other): return other.number != cell.number and other.group == cell.group)


## As many likely answers as two short lines hold.
static func likely_shown(likely: Array) -> String:
	var shown := ""
	for answer: String in likely:
		var more := answer if shown.is_empty() else shown + ", " + answer
		if more.length() <= 45:
			shown = more
	return shown
