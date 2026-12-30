class_name BombDrawing
extends RefCounted
## Draws the front of a module and the pages of the manual onto a board. Where the page has a button
## for a part, the part is drawn over that button; otherwise it finds its place in `place`.

const COLOURS := {
	"RED": Color("ff7a80"), "BLUE": Color("7cc4ff"), "YELLOW": Color("ffd45c"),
	"GREEN": Color("6fe39a"), "WHITE": Color("fbf8ff"), "PURPLE": Color("cdb0ff"),
}
const COLOUR_NAMES := {"RED": "Rot", "BLUE": "Blau", "YELLOW": "Gelb", "GREEN": "Grün", "WHITE": "Weiß", "PURPLE": "Lila"}
const KIND_NAMES := {"WIRES": "Drähte", "SYMBOLS": "Zeichen", "BUTTON": "Knopf", "LIGHTS": "Lichtfolge"}
const HOW_TO := {
	"WIRES": "Nur ein Draht ist richtig. Stimmen mehrere Regeln, gilt die mit der kleinsten Nummer.",
	"SYMBOLS": "Vier Zeichen, von der kleinsten zur größten Zahl drücken.",
	"BUTTON": "Knopf gedrückt halten. Zahl der Lampe plus Zahl des Worts: Loslassen, wenn die Uhr auf diese Ziffer endet.",
	"LIGHTS": "Für jedes Licht eine andere Farbe drücken. Es kommt auf seine Stelle an.",
}
const PAPER := Color("fff3d9")
const PAPER_INK := Color("33251a")
const PAPER_ACCENT := Color("a3243a")
const LIT_MILLIS := 900
const STEP_MILLIS := 1200
const LEFT := HORIZONTAL_ALIGNMENT_LEFT
const RIGHT := HORIZONTAL_ALIGNMENT_RIGHT
const CENTRE := HORIZONTAL_ALIGNMENT_CENTER
## The 9 x 9 signs, the same as in BombGlyphSign.tsx; a web test compares them.
static var signs: Dictionary = preload("res://games/confetti_bomb/signs.json").data

var place: Rect2
## The right wire, once everybody may see it.
var cut_wire := -1

var _board: SkillBoard
var _drawn := ""
var _front_node: Node3D
var _blinking: Array = []
var _light: MeshInstance3D
var _light_name: Words
var _light_line: Words
var _since := 0


func _init(board: SkillBoard) -> void:
	_board = board
	place = board.part(0.14, 0.16, 0.72, 0.74)


## Draws the front anew if anything on it has changed.
func show_front(front: Dictionary) -> void:
	var state := "%s %s" % [front, _board.detail]
	if _front_node and state == _drawn:
		return
	_drawn = state
	if _front_node:
		_front_node.free()
	_light = null
	_front_node = Node3D.new()
	_board.solid.add_child(_front_node)
	var panel := _spot("front", place)
	_board.plate(panel, Look.PANEL_QUIET, 0.08, 0.0, _front_node)
	match front.kind:
		"WIRES":
			_draw_wires(front, panel)
		"SYMBOLS":
			_draw_symbols(front, panel)
		"BUTTON":
			_draw_button(front, panel)
		"LIGHTS":
			_draw_lights(front, panel)


## Shows which light is on right now.
func blink() -> void:
	if not _light:
		return
	var time := Time.get_ticks_msec() - _since
	var step := (time / STEP_MILLIS) % (_blinking.size() + 1)
	var lit := step < _blinking.size() and time % STEP_MILLIS < LIT_MILLIS
	_light.material_override = Look.lit(COLOURS[_blinking[step]]) if lit else Look.matte(Look.INK)
	_light_name.say(COLOUR_NAMES[_blinking[step]] if lit else "")
	_light_line.say("Licht %d von %d" % [step + 1, _blinking.size()] if step < _blinking.size() else "Und von vorn …")


func show_page(page: Dictionary, how_to := true) -> void:
	var state := "%s" % page
	if _front_node and state == _drawn:
		return
	if _front_node and how_to:
		_front_node.free()
	_drawn = state
	_front_node = Node3D.new()
	_board.solid.add_child(_front_node)
	var sheet := _spot("manual", place)
	_board.plate(sheet, PAPER, 0.08, 0.0, _front_node)
	_board.plate(Rect2(sheet.position, Vector2(sheet.size.x * 0.03, sheet.size.y)), PAPER_ACCENT, 0.1, 0.0, _front_node)
	var inner := Rect2(sheet.position.x + sheet.size.x * 0.06, sheet.position.y + sheet.size.y * 0.04, sheet.size.x * 0.9, sheet.size.y * 0.92)
	var head := inner.size.y * 0.13
	_write(KIND_NAMES[page.kind], _slice(inner, 0.0, head, 0.0, 0.6), PAPER_INK, LEFT)
	_write("Seite %d" % page.module, _slice(inner, 0.0, head, 0.6, 0.4), PAPER_ACCENT, RIGHT)
	var from := head * 1.15
	if how_to:
		var lines := 2 if HOW_TO[page.kind].length() < 100 else 3
		_write(HOW_TO[page.kind], _slice(inner, from, head * 0.65 * lines, 0.0, 1.0), PAPER_INK, LEFT, lines)
		from += head * 0.7 * lines
	var left := Rect2(inner.position, Vector2(inner.size.x, inner.size.y - from))
	match page.kind:
		"WIRES":
			_draw_rules(page.wireRules, left)
		"SYMBOLS":
			_draw_sign_numbers(page.symbols, left)
		"BUTTON":
			_draw_button_numbers(page, left)
		"LIGHTS":
			_draw_light_rules(page.lights, left)


func _draw_wires(front: Dictionary, panel: Rect2) -> void:
	var wires: Array = front.wires
	var head := panel.size.y * 0.13
	_write("Nummer %s" % front.serial, _spot("serial", _slice(panel, panel.size.y * 0.02, head, 0.4, 0.56)), Look.GOLD, RIGHT)
	var selected: float = _board.detail.get("wire", -1) if _board.detail.get("wire") != null else -1.0
	var row_height := (panel.size.y * 0.96 - head * 1.2) / wires.size()
	for index in wires.size():
		var row := _spot("wire-%d" % index, _slice(panel, head * 1.2 + index * row_height, row_height * 0.92, 0.03, 0.94))
		var cut := index == cut_wire
		if index == int(selected) or cut:
			_board.plate(row.grow(0.02), Look.GOLD, 0.02, 0.075, _front_node)
		_board.plate(row, Look.INK, 0.04, 0.08, _front_node)
		var letters := minf(row.size.y * 0.8, row.size.x * 0.09)
		_write(str(index + 1), _middle(row, 0.02, 0.07, letters), Look.SOFT, CENTRE, 1, 0.14)
		_write(COLOUR_NAMES[wires[index]], _middle(row, 0.83, 0.15, letters), Look.WHITE, LEFT, 1, 0.14)
		_draw_wire(wires[index], index, Rect2(row.position.x + row.size.x * 0.11, row.position.y, row.size.x * 0.69, row.size.y), cut)
	if _board.spot("cut").has_area():
		var button := _board.spot("cut")
		var ready := int(selected) >= 0 and int(selected) < wires.size()
		_board.plate(button, Look.PANEL if ready else Look.PANEL_QUIET, 0.12, 0.0, _front_node)
		var text := "Tippe auf einen Draht"
		if ready:
			text = "Draht %d (%s) durchschneiden" % [int(selected) + 1, COLOUR_NAMES[wires[int(selected)]]]
		_write(text, button.grow(-button.size.y * 0.18), Look.WHITE if ready else Look.SOFT, CENTRE, 1, 0.15)


# Marks on some wires, so that they differ without their colour too.
func _draw_wire(colour: String, index: int, free: Rect2, cut: bool) -> void:
	const PARTS := 40
	var links := Swarm.of(Shapes.ball(0.5))
	_front_node.add_child(links)
	var length := free.size.x / PARTS
	var thick := minf(free.size.y * 0.3, 0.13)
	for step in PARTS:
		if cut and absi(step - PARTS / 2) < 3:
			continue
		var swing := sin((step + 0.5) / PARTS * TAU + index * 1.7)
		var marked := (colour == "BLUE" and step % 5 == 2) or (colour == "YELLOW" and step % 4 < 2) or (colour == "GREEN" and step % 10 < 1)
		var shade: Color = COLOURS[colour]
		if marked:
			shade = Look.WHITE if colour == "BLUE" else shade.darkened(0.6)
		var at := Vector3(free.position.x + (step + 0.5) * length, free.get_center().y + swing * free.size.y * 0.16, 0.16)
		links.add(at, Vector3(length * 1.9, thick, thick), shade)
	links.done()


func _draw_symbols(front: Dictionary, panel: Rect2) -> void:
	var symbols: Array = front.symbols
	var size := minf(panel.size.x / 2.0, panel.size.y / 2.0) * 0.9
	for index in symbols.size():
		var symbol: Dictionary = symbols[index]
		var middle := panel.get_center() + Vector2((index % 2 - 0.5) * size * 1.06, (0.5 - index / 2) * size * 1.06)
		var button := _spot("symbol-%d" % index, Rect2(middle - Vector2.ONE * size / 2.0, Vector2.ONE * size))
		_board.plate(button, COLOURS.GREEN if symbol.pressed else Look.PANEL, 0.06 if symbol.pressed else 0.16, 0.06, _front_node)
		_draw_sign(symbol.glyph, button.grow(-minf(button.size.x, button.size.y) * 0.17), Look.INK if symbol.pressed else Look.WHITE, 0.13 if symbol.pressed else 0.23)


func _draw_button(front: Dictionary, panel: Rect2) -> void:
	var size := minf(panel.size.y * 0.62, panel.size.x * 0.5)
	var around := Vector2(panel.get_center().x - size / 2.0, panel.end.y - panel.size.y * 0.06 - size)
	var button := _spot("hold", Rect2(around, Vector2.ONE * size))
	var held: bool = _board.detail.get("held", false)
	var radius := minf(button.size.x, button.size.y) / 2.0
	var middle := Vector3(button.get_center().x, button.get_center().y, 0.08)
	_board.disc(radius, 0.05, Look.INK, middle, _front_node)
	_board.disc(radius * 0.9, 0.1 if held else 0.24, Look.RED.lightened(0.15) if held else Look.RED, middle, _front_node)
	_write(front.word, Rect2(button.get_center() - Vector2(radius * 0.72, radius * 0.3), Vector2(radius * 1.44, radius * 0.6)), Look.WHITE, CENTRE, 1, 0.2 if held else 0.34)
	# At the end of the round everybody sees the lamp, before only who holds the button.
	var lamp: Variant = front.lamp if held or cut_wire >= 0 or _board.view.get("review") else null
	var lamp_place := _spot("lamp", _slice(panel, panel.size.y * 0.74, panel.size.y * 0.18, 0.25, 0.5))
	_draw_lamp(lamp, lamp_place)
	if _board.spot("hold-line").has_area():
		_write("Festhalten! Welche Farbe hat die Lampe?" if held else "Knopf gedrückt halten", _board.spot("hold-line"), Look.SOFT, CENTRE, 1, 0.12)


func _draw_lamp(colour: Variant, here: Rect2) -> void:
	var body := _board.plate(here, Look.INK, 0.1, 0.06, _front_node)
	if colour != null:
		body.material_override = Look.lit(COLOURS[colour])
	_write(COLOUR_NAMES[colour] if colour != null else "Lampe aus", here.grow(-here.size.y * 0.15), Look.INK if colour != null else Look.SOFT, CENTRE, 1, 0.18)


func _draw_lights(front: Dictionary, panel: Rect2) -> void:
	var lights: Array = front.lights
	if _board.view.get("review"):
		var width := panel.size.x * 0.94 / lights.size()
		var height := minf(panel.size.y * 0.3, width)
		for index in lights.size():
			var here := Rect2(panel.position.x + panel.size.x * 0.03 + index * width, panel.get_center().y - height / 2.0, width * 0.92, height)
			_board.plate(here, COLOURS[lights[index]], 0.12, 0.06, _front_node)
			_write(COLOUR_NAMES[lights[index]], here.grow(-height * 0.2), Look.INK, CENTRE, 1, 0.2)
		return
	if _blinking != lights:
		_blinking = lights
		_since = Time.get_ticks_msec()
	var lamp := _spot("light", _slice(panel, panel.size.y * 0.05, panel.size.y * 0.3, 0.25, 0.5))
	_light = _board.plate(lamp, Look.INK, 0.12, 0.06, _front_node)
	_light_name = _write("", lamp.grow(-lamp.size.y * 0.2), Look.INK, CENTRE, 1, 0.2)
	_light_line = _write("", _spot("light-line", _slice(panel, panel.size.y * 0.36, panel.size.y * 0.09, 0.2, 0.6)), Look.SOFT)
	var entered := "%d von %d richtig gedrückt" % [front.entered, lights.size()]
	_write(entered, _spot("entered", _slice(panel, panel.size.y * 0.46, panel.size.y * 0.09, 0.1, 0.8)), Look.WHITE)
	var names: Array = COLOURS.keys()
	for index in names.size():
		var fallback := _slice(panel, panel.size.y * (0.58 + 0.2 * (index / 3)), panel.size.y * 0.18, 0.03 + 0.32 * (index % 3), 0.3)
		var button := _spot("press-%s" % names[index], fallback)
		_board.plate(button, COLOURS[names[index]], 0.14, 0.06, _front_node)
		_write(COLOUR_NAMES[names[index]], button.grow(-button.size.y * 0.22), Look.INK, CENTRE, 1, 0.22)
	blink()


func _draw_rules(rules: Array, free: Rect2) -> void:
	var height := minf(free.size.y / maxi(1, rules.size()), _board.area.y * 0.16)
	for index in rules.size():
		var rule: Dictionary = rules[index]
		var from := index * height
		_write(str(int(rule.number)), _slice(free, from, height * 0.6, 0.0, 0.07), PAPER_INK, LEFT)
		_write(rule.when, _slice(free, from, height * 0.46, 0.09, 0.91), PAPER_ACCENT, LEFT)
		_write(rule.then, _slice(free, from + height * 0.46, height * 0.46, 0.09, 0.91), PAPER_INK, LEFT)


func _draw_sign_numbers(symbols: Array, free: Rect2) -> void:
	var columns := 4 if symbols.size() > 6 else 3 if symbols.size() > 2 else 2
	var rows := ceili(symbols.size() / float(columns))
	var cell := Vector2(free.size.x / columns, minf(free.size.y / rows, _board.area.y * 0.2))
	for index in symbols.size():
		var here := _slice(free, (index / columns) * cell.y, cell.y, float(index % columns) / columns, 1.0 / columns).grow(-cell.y * 0.08)
		var size := minf(here.size.y, here.size.x * 0.5)
		_draw_sign(symbols[index].glyph, Rect2(here.position.x, here.get_center().y - size / 2.0, size, size), PAPER_INK, 0.09)
		_write(str(int(symbols[index].number)), Rect2(here.position.x + size * 1.15, here.get_center().y - size * 0.3, here.size.x - size * 1.2, size * 0.6), PAPER_ACCENT, LEFT)


func _draw_button_numbers(page: Dictionary, free: Rect2) -> void:
	var entries: Array = page.lamps + page.words
	var rows := ceili(entries.size() / 2.0)
	var height := minf(free.size.y / maxi(1, rows), _board.area.y * 0.12)
	for index in entries.size():
		var entry: Dictionary = entries[index]
		var column := 0.52 * (index % 2)
		var from := (index / 2) * height
		if entry.has("lamp"):
			_draw_chip(entry.lamp, _slice(free, from, height * 0.8, column, 0.28))
		else:
			_write("„%s“" % entry.word, _slice(free, from, height * 0.8, column, 0.32), PAPER_INK, LEFT)
		_write(("%d" if entry.has("lamp") else "+%d") % entry.number, _slice(free, from, height * 0.8, column + 0.34, 0.12), PAPER_ACCENT, RIGHT)


func _draw_light_rules(lights: Array, free: Rect2) -> void:
	var rows: Array = []
	for odd: bool in [true, false]:
		var rules := lights.filter(func(rule: Dictionary) -> bool: return rule.odd == odd)
		if rules:
			rows.append("Stelle 1, 3 und 5" if odd else "Stelle 2 und 4")
		for index in range(0, rules.size(), 2):
			rows.append(rules.slice(index, index + 2))
	var height := minf(free.size.y / maxi(1, rows.size()), _board.area.y * 0.1)
	for index in rows.size():
		if rows[index] is String:
			_write(rows[index], _slice(free, index * height, height * 0.85, 0.0, 1.0), PAPER_ACCENT, LEFT)
			continue
		for column in rows[index].size():
			var rule: Dictionary = rows[index][column]
			_draw_chip(rule.light, _slice(free, index * height, height * 0.8, column * 0.52, 0.19))
			_write("→", _slice(free, index * height, height * 0.8, column * 0.52 + 0.2, 0.07), PAPER_INK)
			_draw_chip(rule.press, _slice(free, index * height, height * 0.8, column * 0.52 + 0.28, 0.19))


func _draw_chip(colour: String, here: Rect2) -> void:
	_board.plate(here, COLOURS[colour].darkened(0.05), 0.03, 0.08, _front_node)
	_write(COLOUR_NAMES[colour], here.grow(-here.size.y * 0.1), Look.INK, CENTRE, 1, 0.12)


func _draw_sign(glyph: String, here: Rect2, colour: Color, z: float) -> void:
	var rows: Array = signs[glyph]
	var pixel := minf(here.size.x, here.size.y) / 9.0
	var pixels := Swarm.of(Shapes.box(Vector3.ONE))
	_front_node.add_child(pixels)
	for y in 9:
		for x in 9:
			if rows[y][x] == "#":
				pixels.add(Vector3(here.get_center().x + (x - 4) * pixel, here.get_center().y - (y - 4) * pixel, z), Vector3(pixel, pixel, 0.03), colour)
	pixels.done()


func _write(text: String, here: Rect2, colour := Look.WHITE, alignment := CENTRE, lines := 1, z := 0.1) -> Words:
	return _board.write(text, here, colour, alignment, lines, z, _front_node)


# A strip of a rectangle: metres from its top, parts of its width.
static func _slice(whole: Rect2, top: float, height: float, left: float, width: float) -> Rect2:
	return Rect2(whole.position.x + left * whole.size.x, whole.end.y - top - height, width * whole.size.x, height)


static func _middle(row: Rect2, left: float, width: float, height: float) -> Rect2:
	return Rect2(row.position.x + left * row.size.x, row.get_center().y - height / 2.0, width * row.size.x, height)


# At the end of the round front and manual stand side by side, wherever the page has them.
func _spot(spot_name: String, otherwise: Rect2) -> Rect2:
	if _board.view.get("review") or not _board.spot(spot_name).has_area():
		return otherwise
	return _board.spot(spot_name)
