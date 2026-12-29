class_name WhisperCard
extends Node3D
## One step of a chain: a card in the colour of its player's team with the sentence or the drawing.

const EDGE := 0.05

var _edge: MeshInstance3D
var _badge: Node3D
var _size := Vector2.ONE
var _votes: Variant = null
# From the lower right corner to where no words and no drawing are.
var _votes_away := Vector3.ZERO
var _mark := ""
var _mark_sign: Node3D


## With two rows or fewer the letters are larger, and the name stands above a drawing. `button` keeps
## room for the button of the page to vote.
func build(step: Dictionary, number: int, size: Vector2, roomy: bool, letters: float, button: float) -> void:
	_size = size
	_edge = Shapes.node(Shapes.plate(Vector3(size.x, size.y, 0.12), 0.12, 0.03), Look.matte(Look.TEAM[step.team]))
	add_child(_edge)
	var inner := size - Vector2.ONE * EDGE * 2.0
	var drawn: bool = step.strokes != null
	var face := Shapes.plate(Vector3(inner.x, inner.y, 0.04), 0.09, 0.01)
	add_child(Shapes.node(face, Look.lit(DrawnSheet.PAPER) if drawn else Look.matte(Look.PANEL_QUIET), Vector3(0, 0, 0.06)))
	var sign_size := _sign_size(letters)
	if drawn and not roomy:
		_votes_away.x = -(size.x - sign_size.x - 0.16)
	else:
		_votes_away.y = size.y - sign_size.y - 0.16
	var caption := caption_of(step, number)
	if not drawn:
		# On the left, so that a long name leaves room for the votes.
		var line := Vector2(inner.x * 0.95 - sign_size.x, letters)
		_say(caption, Vector2((line.x - inner.x * 0.93) / 2.0, inner.y / 2.0 - letters * 0.75), line, Look.TEAM_SOFT[step.team], HORIZONTAL_ALIGNMENT_LEFT)
		var room := Vector2(inner.x * 0.92, (inner.y - letters * 1.6 - button) * 0.86)
		var sentence := Words.make(room, letters * (1.7 if roomy else 1.3), Look.WHITE, 3)
		sentence.position = Vector3(0, -letters * 0.55 + button / 2.0, 0.1)
		sentence.say(str(step.sentence))
		add_child(sentence)
		return
	var name_size := Vector2(inner.x * (0.5 if roomy else 0.3), letters * (1.35 if roomy else 2.3))
	var name_at := Vector2(-inner.x / 2.0 + name_size.x / 2.0 + 0.05, inner.y / 2.0 - name_size.y / 2.0 - 0.05)
	add_child(Shapes.node(Shapes.plate(Vector3(name_size.x, name_size.y, 0.04), 0.08, 0.01), Look.matte(Look.INK), Vector3(name_at.x, name_at.y, 0.09)))
	var words := Words.make(name_size * Vector2(0.9, 0.86), letters, Look.TEAM_SOFT[step.team], 1 if roomy else 2)
	words.position = Vector3(name_at.x, name_at.y, 0.125)
	words.say(caption)
	add_child(words)
	var free := Rect2(-inner / 2.0, inner)
	if roomy:
		free.size.y -= name_size.y + 0.08
	else:
		free.position.x += name_size.x + 0.08
		free.size.x -= name_size.x + 0.08
	var wide := minf(free.size.x, free.size.y * 4.0 / 3.0) * 0.98
	var sheet := DrawnSheet.new()
	sheet.build(Vector2(wide, wide * 0.75), 900, 1.8)
	sheet.position = Vector3(free.get_center().x, free.get_center().y, 0.085)
	sheet.show_pieces(step.strokes)
	add_child(sheet)


## The votes appear on a golden sign; the edge of a card with the most turns golden too.
func show_votes(votes: Variant, winner: bool, team: String, letters: float) -> bool:
	_edge.material_override = Look.matte(Look.GOLD if winner else Look.TEAM[team])
	_edge.scale = Vector3(1.0 + 0.09 / _size.x, 1.0 + 0.09 / _size.y, 1.0) if winner else Vector3.ONE
	if votes == _votes:
		return false
	_votes = votes
	if _badge:
		_badge.queue_free()
		_badge = null
	if votes == null or int(votes) == 0:
		return false
	_badge = _sign("1 Stimme" if int(votes) == 1 else "%d Stimmen" % votes, Look.GOLD, Look.INK, letters)
	_badge.position += _votes_away
	return true


## "Deine Wahl" or "Dein Schritt" on the own screen, or nothing.
func show_mark(mark: String, letters: float) -> void:
	if mark == _mark:
		return
	_mark = mark
	if _mark_sign:
		_mark_sign.queue_free()
		_mark_sign = null
	if mark:
		_mark_sign = _sign(mark, Look.GOLD if mark == "Deine Wahl" else Look.INK, Look.INK if mark == "Deine Wahl" else Look.SOFT, letters)


# In the lower right corner, where the page has its button.
func _sign(said: String, colour: Color, ink: Color, letters: float) -> Node3D:
	var made := Node3D.new()
	var size := _sign_size(letters)
	made.position = Vector3(_size.x / 2.0 - size.x / 2.0 - 0.08, -_size.y / 2.0 + size.y / 2.0 + 0.08, 0.16)
	made.add_child(Shapes.node(Shapes.plate(Vector3(size.x, size.y, 0.08), 0.12, 0.02), Look.matte(colour)))
	var words := Words.make(size * 0.88, letters * 1.1, ink)
	words.position.z = 0.055
	words.say(said)
	made.add_child(words)
	add_child(made)
	return made


func _say(words: String, at: Vector2, size: Vector2, colour: Color, alignment: HorizontalAlignment, z := 0.1) -> void:
	var label := Words.make(size, size.y, colour)
	label.horizontal_alignment = alignment
	label.position = Vector3(at.x, at.y, z)
	label.say(words)
	add_child(label)


static func _sign_size(letters: float) -> Vector2:
	return Vector2(letters * 4.6, letters * 1.4)


static func caption_of(step: Dictionary, number: int) -> String:
	if number == 1:
		return "%s beginnt mit" % step.player
	return step.player if step.strokes != null else "%s schreibt" % step.player
