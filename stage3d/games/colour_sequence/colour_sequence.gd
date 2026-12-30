class_name ColourSequenceBoard
extends SkillBoard
## The colour sequence (Farbfolge): four big keys that light up, and who is still in.

const PADS := ["RED", "BLUE", "GREEN", "YELLOW"]
const BASE := {"RED": Color("c42a40"), "BLUE": Color("1f6fc8"), "GREEN": Color("1f9a5a"), "YELLOW": Color("c99400")}
const BRIGHT := {"RED": Color("ff8a8e"), "BLUE": Color("9fd4ff"), "GREEN": Color("a6ffc8"), "YELLOW": Color("fff3a6")}
const RULE := "Alle tippen die Folge nach. Wer sich vertippt oder zu langsam ist, ist raus. Das Team des letzten Spielers gewinnt."
const TAP_SECONDS := 0.22

var _pads := {}
var _taps := 0
var _tapped := ""
var _tapped_until := 0.0
var _headline: Words
var _rows: Node3D
var _row_signs: Node3D


func scene_key() -> String:
	var ended: bool = view.phase in ["result", "over"]
	return "%s %d" % ["end" if ended else "watch the television" if _looks_elsewhere() else "game", _shown().size()]


func build() -> void:
	_pads.clear()
	_taps = 0
	_headline = write("", part(0.02, 0.01, 0.96, 0.08), Look.WHITE)
	_rows = Node3D.new()
	solid.add_child(_rows)
	_row_signs = Node3D.new()
	solid.add_child(_row_signs)
	if _looks_elsewhere():
		plate(part(0.05, 0.35, 0.52, 0.3), Look.PANEL)
		write("Schau auf den Fernseher", part(0.07, 0.4, 0.48, 0.2), Look.WHITE, CENTRE, 1, 0.1)
	else:
		for index in PADS.size():
			_pads[PADS[index]] = _pad(PADS[index], _place_of(index))
	if viewer() == "":
		write(RULE, part(0.62, 0.78, 0.36, 0.21), Look.SOFT, CENTRE, 4)
	if view.phase in ["result", "over"]:
		pop(banner(winners_line(view.winners, "Gleichstand")))


func refresh(fresh: bool) -> void:
	_headline.say(headline_of(view, _own()))
	_show_players()
	var taps := _own_taps()
	if taps.size() > _taps and not fresh:
		_tapped = taps[-1]
		_tapped_until = Time.get_ticks_msec() / 1000.0 + TAP_SECONDS
	_taps = taps.size()
	_show_taps(taps)
	_light(fresh)


func play(effect: Dictionary) -> void:
	if effect.type == "result" and effect.winners:
		burst(Vector3(0, area.y * 0.1, 0.5), BRIGHT.values(), 60)


func _process(_delta: float) -> void:
	if _pads:
		_light(false)


func _light(at_once: bool) -> void:
	var lit := ""
	if view.phase == "watching" and view.lit != null:
		lit = view.lit
	elif Time.get_ticks_msec() / 1000.0 < _tapped_until:
		lit = _tapped
	for pad: String in _pads:
		var key: Dictionary = _pads[pad]
		var on := pad == lit
		if key.on == on and not at_once:
			continue
		key.on = on
		key.body.material_override = Look.lit(BRIGHT[pad]) if on else Look.matte(BASE[pad])
		key.glow.visible = on
		var z := 0.0 if on and not view.phase == "watching" else 0.2 if on else 0.08
		if still or at_once or not is_inside_tree():
			key.node.position.z = z
		else:
			key.node.create_tween().tween_property(key.node, "position:z", z, 0.09)


# The page has the keys of a player; on a television they fill the height of the wall.
func _place_of(index: int) -> Rect2:
	var marked := spot("pad-" + PADS[index])
	if marked.has_area():
		return marked
	var size := minf(area.y * 0.86, area.x * 0.56)
	var gap := size * 0.04
	var square := Rect2(part(0.03, 0.12, 0.56, 0.86).get_center() - Vector2.ONE * size / 2.0, Vector2.ONE * size)
	var each := (size - gap) / 2.0
	return Rect2(square.position + Vector2((index % 2) * (each + gap), (1 - index / 2) * (each + gap)), Vector2.ONE * each)


func _pad(pad: String, place: Rect2) -> Dictionary:
	var node := Node3D.new()
	node.position = Vector3(place.get_center().x, place.get_center().y, 0.08)
	solid.add_child(node)
	var size := minf(place.size.x, place.size.y)
	plate(place.grow(size * 0.03), Look.INK, 0.1)
	var glow := Shapes.node(Shapes.plate(Vector3(place.size.x, place.size.y, 0.02) * Vector3(1.09, 1.09, 1), size * 0.22, 0.01), Look.lit(Look.WHITE), Vector3(0, 0, 0.05))
	glow.visible = false
	node.add_child(glow)
	var body := Shapes.node(Shapes.plate(Vector3(place.size.x * 0.95, place.size.y * 0.95, 0.2), size * 0.18, 0.05), Look.matte(BASE[pad]), Vector3(0, 0, 0.1))
	node.add_child(body)
	var sign := sign_of(pad, size * 0.42, Look.matte(Look.INK))
	sign.position.z = 0.21
	node.add_child(sign)
	return {"node": node, "body": body, "glow": glow, "on": false}


## The sign of a field, so that it is known without its colour: triangle, square, plus or diamond.
static func sign_of(pad: String, size: float, material: Material) -> Node3D:
	var sign := Node3D.new()
	match pad:
		"RED":
			var prism := PrismMesh.new()
			prism.size = Vector3(size * 1.06, size * 0.92, 0.04)
			var triangle := Shapes.node(prism, material)
			sign.add_child(triangle)
		"BLUE":
			for side in [-1, 1]:
				sign.add_child(Shapes.node(Shapes.box(Vector3(size, size * 0.2, 0.04)), material, Vector3(0, side * size * 0.4, 0)))
				sign.add_child(Shapes.node(Shapes.box(Vector3(size * 0.2, size, 0.04)), material, Vector3(side * size * 0.4, 0, 0)))
		"GREEN":
			sign.add_child(Shapes.node(Shapes.box(Vector3(size, size * 0.26, 0.04)), material))
			sign.add_child(Shapes.node(Shapes.box(Vector3(size * 0.26, size, 0.04)), material))
		"YELLOW":
			var diamond := Shapes.node(Shapes.box(Vector3(size * 0.74, size * 0.74, 0.04)), material)
			diamond.rotation.z = PI / 4.0
			sign.add_child(diamond)
	return sign


# The row of the own taps under the headline.
func _show_taps(taps: Array) -> void:
	for sign in _row_signs.get_children():
		sign.free()
	var own: Variant = _own()
	if view.phase != "repeating" or own == null or own.outAt != null or own.done:
		return
	var count := int(view.length)
	var size := minf(area.y * 0.055, area.x * 0.5 / count)
	for index in count:
		var at := Vector2(-area.x * 0.2 + (index - (count - 1) / 2.0) * size * 1.2, area.y * 0.37)
		var here := Rect2(at - Vector2.ONE * size / 2.0, Vector2.ONE * size)
		var tapped := index < taps.size()
		plate(here, BASE[taps[index]] if tapped else Look.PANEL_QUIET, 0.05, 0.0, _row_signs)
		if tapped:
			var sign := sign_of(taps[index], size * 0.5, Look.matte(Look.WHITE))
			sign.position = Vector3(at.x, at.y, 0.06)
			_row_signs.add_child(sign)


func _show_players() -> void:
	for row in _rows.get_children():
		row.free()
	var players := _shown()
	var rows := Node3D.new()
	_rows.add_child(rows)
	var place := part(0.62, 0.12, 0.36, 0.64 if viewer() == "" else 0.8)
	# Beside the keys of the page, which stand in the middle.
	var keys := spot("pad-BLUE")
	if keys.has_area():
		var left := maxf(place.position.x, keys.end.x + area.x * 0.03)
		place = Rect2(left, place.position.y, place.end.x - left, place.size.y)
	if place.size.x < area.x * 0.15:
		return
	plate(place, Look.PANEL_QUIET, 0.05, 0.0, rows)
	var line := minf(place.size.y / (players.size() + 1.4), area.y * 0.085)
	var inner := place.grow(-line * 0.25)
	write("Noch dabei", Rect2(inner.position.x, inner.end.y - line, inner.size.x, line * 0.95), Look.GOLD, LEFT, 1, 0.07, rows)
	for index in players.size():
		var player: Dictionary = players[index]
		var out: bool = player.outAt != null
		var y := inner.end.y - line * (index + 2)
		var colour: Color = Look.TEAM_SOFT[player.team]
		write(player.nickname, Rect2(inner.position.x, y, inner.size.x * 0.6, line * 0.9), colour.darkened(0.4) if out else colour, LEFT, 1, 0.07, rows)
		var state := "Raus bei %d" % player.outAt if out else "%d fertig" % player.taps if player.done else str(int(player.taps))
		write(state, Rect2(inner.position.x + inner.size.x * 0.62, y, inner.size.x * 0.38, line * 0.9), Look.SOFT if out else Look.GREEN if player.done else Look.WHITE, RIGHT, 1, 0.07, rows)


func _shown() -> Array:
	var players: Array = view.players.filter(func(each: Dictionary) -> bool: return not each.removed or each.outAt != null)
	var still_in := players.filter(func(each: Dictionary) -> bool: return each.outAt == null)
	return still_in + players.filter(func(each: Dictionary) -> bool: return each.outAt != null)


func _own() -> Variant:
	for player: Dictionary in view.players:
		if view.get("me") != null and player.nickname == view.me:
			return player
	return null


# The page shows a tap at once, the server counts it a little later.
func _own_taps() -> Array:
	var sent: Variant = detail.get("taps")
	return sent if sent is Array and view.phase == "repeating" else view.get("myTaps", [])


func _looks_elsewhere() -> bool:
	return view.get("me") != null and view.phase == "watching" and not view.showOnPhones


static func headline_of(view: Dictionary, own: Variant) -> String:
	if own != null and own.outAt != null:
		return "Raus bei %d – schau zu" % own.outAt
	match view.phase:
		"watching":
			return "Gut zusehen …" if view.step == 0 else "Gut zusehen … Farbe %d von %d" % [view.step, view.length]
		"repeating":
			if own == null:
				return "%d Farben – alle tippen nach" % view.length
			return "Geschafft – warte auf die anderen" if own.done else "Tippe die Folge nach"
		"between":
			return "Gleich kommt eine Farbe dazu"
	return ""
