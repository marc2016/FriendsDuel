class_name SameWavelengthBoard
extends WordBoard
## Gleiche Welle: the hint, the big dial with everyone's pointers, and the target at the end.

const TOO_FEW := "Gleiche Welle braucht mindestens 2 Spieler und Skalen im Katalog."
# As POINTER_COLOURS in web/src/looks/wavelengthPalette.ts, the same on every device.
const POINTER_COLOURS := ["c4f03a", "3fe0e8", "ff5fb0", "f2f0ff", "b77bff", "9ff5c8", "ffc59a", "5fb4ff"]
const LEFT := Color("8cc8ff")
const RIGHT := Color("ff9a9f")

var _dial: WavelengthDial
var _pointers := []
var _legend: Node3D
var _legend_place := Rect2()
var _radius := 0.0


func changed(before: Dictionary) -> void:
	_pointers = view.pointers.duplicate(true)
	# A new turn has a new scale, where nothing glides from the old one.
	if before.get("turnNumber") != view.turnNumber:
		_drop_dial()


func arrange() -> void:
	_drop_dial()
	super()


func build() -> void:
	var w := area.x
	var h := area.y
	if view.left == null or view.right == null:
		_drop_dial()
		write(TOO_FEW, Rect2(w * 0.08, h * 0.3, w * 0.84, h * 0.4), h * 0.12, Look.WHITE, null, HORIZONTAL_ALIGNMENT_CENTER, 3)
		return
	var stands := _dial_place()
	var radius := stands.z
	var hub := stands.y
	var over := hub - radius * WavelengthDial.RIM
	write(caption_of(view), Rect2(w * 0.04, over * 0.08, w * 0.92, over * 0.24), h * 0.045, Look.SOFT)
	var place := Rect2(w * 0.04, over * 0.36, w * 0.92, over * 0.54)
	var headline := group("headline", place)
	plate(place, Look.PANEL, headline)
	write(headline_of(view), place.grow(-over * 0.05), minf(h * 0.08, place.size.y * 0.7), Look.WHITE, headline)
	if not is_equal_approx(radius, _radius):
		_drop_dial()
	var fresh := _dial == null
	if fresh:
		_radius = radius
		_dial = WavelengthDial.new()
		_dial.still = still
		_dial.build(radius)
		add_child(_dial)
	_dial.position = Vector3(stands.x - w / 2.0, h / 2.0 - hub, 0.0)
	_dial.still = still
	_dial.show_target(view.target)
	var half := w * 0.44
	var line := hub + radius * (WavelengthDial.BAR + 0.02)
	var below := h * 0.985 - line
	write(str(view.left), Rect2(w * 0.04, line, half, below * 0.38), h * 0.075, LEFT, null, HORIZONTAL_ALIGNMENT_LEFT)
	write(str(view.right), Rect2(w * 0.96 - half, line, half, below * 0.38), h * 0.075, RIGHT, null, HORIZONTAL_ALIGNMENT_RIGHT)
	_build_foot(Rect2(w * 0.04, line + below * 0.4, w * 0.92, below * 0.6))
	_show_pointers(fresh)


func place_spots() -> void:
	if view:
		_build_anew()


func detail_changed() -> void:
	if view.left != null:
		_show_pointers(false)


func play(effect: Dictionary) -> void:
	match effect.type:
		"hintGiven":
			pop("headline")
		"pointerMoved":
			if view.phase == "ADJUSTING" and int(effect.turn) == int(view.turnNumber):
				_pointers = moved(_pointers, effect)
				_show_pointers(false)
				_build_legend()
		"revealed":
			if _dial and view.role != "GIVER":
				_dial.open_target()
			pop("result")


func _build_foot(place: Rect2) -> void:
	var half := place.size.y / 2.0
	var upper := Rect2(place.position, Vector2(place.size.x, half))
	var lower := Rect2(place.position + Vector2(0, half), Vector2(place.size.x, half))
	var result := result_of(view)
	if result:
		var side := side_of(view)
		var at := (upper if side else place).grow_individual(-place.size.x * 0.2, 0, -place.size.x * 0.2, 0)
		var sign := group("result", at)
		plate(at, Look.GOLD, sign)
		write(result, at.grow_individual(-half * 0.3, 0, -half * 0.3, 0), at.size.y * 0.75, Look.INK, sign)
		if side:
			write(side, lower, half * 0.8, Look.WHITE)
		return
	_legend_place = upper
	_build_legend()
	write(hint_line(view, _own_locked()), lower, half * 0.75, Look.SOFT)


# Whose ball has which colour, and a tick for a pointer that is locked.
func _build_legend() -> void:
	if _legend and is_instance_valid(_legend):
		_legend.free()
	_legend = null
	if result_of(view) or _pointers.is_empty():
		return
	_legend = group("legend", _legend_place)
	var size := _legend_place.size.y
	var columns := maxi(_pointers.size(), 4)
	var places := grid(_legend_place, _pointers.size(), columns, size * 0.3)
	for i in _pointers.size():
		var pointer: Dictionary = _pointers[i]
		var at := places[i]
		put(Shapes.node(Shapes.ball(size * 0.26), Look.matte(colour_of(i), 0.3)), Rect2(at.position, Vector2(size * 0.7, size)), _legend, 0.04)
		var name_place := at.grow_individual(-size * 0.75, 0, 0, 0)
		if pointer.locked:
			put(WordSigns.tick(size * 0.55), Rect2(name_place.position, Vector2(size * 0.6, size)), _legend, 0.05)
			name_place = name_place.grow_individual(-size * 0.75, 0, 0, 0)
		write(pointer.player, name_place, size * 0.7, Look.WHITE, _legend, HORIZONTAL_ALIGNMENT_LEFT)


func _show_pointers(at_once: bool) -> void:
	if not _dial:
		return
	# Who sets a pointer has it as the big needle; everybody else sees the middle of all.
	var adjusting: bool = view.role == "GUESSER" and view.phase == "ADJUSTING"
	var dots := {}
	var needle: Variant = null if adjusting else middle_of(_pointers)
	for i in _pointers.size():
		if adjusting and _pointers[i].player == me:
			needle = float(_pointers[i].position)
		else:
			dots[_pointers[i].player] = [_pointers[i].position, colour_of(i)]
	# The own hand is faster than the answer of the server.
	var own: Variant = detail.get("pointer")
	if adjusting and own != null:
		needle = float(own)
	_dial.point(needle, dots, at_once)


# The hub in metres from the upper left corner, and the radius as z. Where the pointer can be dragged,
# the page has its own dial, unseen, and this one stands exactly there.
func _dial_place() -> Vector3:
	var own := spot("dial")
	if own.has_area():
		# As the drawing of the page: 240 by 126, the hub at 120, 118, the radius 108.
		return Vector3(area.x / 2.0 + own.get_center().x, area.y / 2.0 - own.end.y + own.size.y * 118.0 / 126.0, own.size.x * 108.0 / 240.0)
	var radius := minf(area.x * 0.42, area.y * 0.47)
	var hub := area.y * 0.225 + radius * WavelengthDial.RIM
	# On a tall wall the dial stands in the middle of its place.
	return Vector3(area.x / 2.0, hub + maxf(0.0, area.y * 0.72 - hub) / 2.0, radius)


func _own_locked() -> bool:
	return _pointers.any(func(pointer): return pointer.player == me and pointer.locked)


func _drop_dial() -> void:
	if _dial:
		_dial.free()
		_dial = null


static func colour_of(index: int) -> Color:
	return Color(POINTER_COLOURS[index % POINTER_COLOURS.size()])


## A player keeps their place in the list, and with it their colour.
static func moved(pointers: Array, move: Dictionary) -> Array:
	var all := pointers.duplicate(true)
	for pointer: Dictionary in all:
		if pointer.player == move.player:
			pointer.position = move.position
			pointer.locked = false
			return all
	all.append({"player": move.player, "position": move.position, "locked": false})
	return all


## The average, halves rounded up as on the server.
static func middle_of(pointers: Array) -> Variant:
	if pointers.is_empty():
		return null
	var sum := 0.0
	for pointer: Dictionary in pointers:
		sum += pointer.position
	return floorf(sum / pointers.size() + 0.5)


static func other_team(team: String) -> String:
	return "BLUE" if team == "RED" else "RED"


static func caption_of(view: Dictionary) -> String:
	return "Durchgang %d von %d · %s" % [view.turnNumber, view.turnCount, both_teams(view.roundPoints)]


static func headline_of(view: Dictionary) -> String:
	if view.phase == "HINTING":
		return "Gib einen Hinweis!" if view.role == "GIVER" else "%s überlegt sich einen Hinweis" % view.giver
	if view.hint == null:
		return "Kein Hinweis von %s" % view.giver
	return "Hinweis von %s: „%s“" % [view.giver, view.hint]


static func result_of(view: Dictionary) -> String:
	if not view.result:
		return ""
	if view.hint == null:
		return "Keine Punkte"
	if view.result.middle == null:
		return "Niemand hat den Zeiger gestellt"
	var who: String = "beide Teams" if view.team == null else Look.TEAM_NAMES[view.team]
	match int(view.result.points):
		4:
			return "Volltreffer: %s +4" % who
		3:
			return "Knapp daneben: %s +3" % who
		2:
			return "Am Rand: %s +2" % who
	return "Daneben: %s +0" % who


static func side_of(view: Dictionary) -> String:
	if not view.result or view.team == null or int(view.result.sidePoints) == 0:
		return ""
	return "%s +1 für „weiter %s“" % [Look.TEAM_NAMES[other_team(view.team)], "links" if view.result.side == "LEFT" else "rechts"]


## What happens now, or what the player at this screen has to do.
static func hint_line(view: Dictionary, locked: bool) -> String:
	var team: Variant = view.team
	match view.role:
		"GIVER":
			return "Das Ziel siehst nur du. Verboten sind Zahlen und die Wörter an den Enden." if view.phase == "HINTING" else "Jetzt nichts verraten!"
		"GUESSER":
			if view.phase == "HINTING":
				return "Gleich stellst du den Zeiger ein."
			return ("Eingeloggt." if locked or view.phase == "LAST_CALL" else "Schieb den Zeiger.") + " Gewertet wird die Mitte eurer Zeiger."
		"OPPONENT":
			if view.phase == "HINTING":
				return "Gleich stellt Team %s die Zeiger ein." % Look.TEAM_NAMES[team]
			if view.phase == "LAST_CALL":
				return "Der Zeiger steht. Liegt das Ziel weiter links oder rechts?"
			return "Liegt das Ziel links oder rechts vom Zeiger?" if view.tips.is_empty() else "Du kannst deinen Tipp noch ändern."
	if view.phase == "HINTING":
		return "Das Ziel sieht nur, wer den Hinweis gibt."
	if team == null:
		return "Gewertet wird die Mitte."
	var other: String = Look.TEAM_NAMES[other_team(team)]
	if view.phase == "LAST_CALL":
		return "Team %s: Liegt das Ziel weiter links oder rechts?" % other
	if view.tipped.is_empty():
		return "Team %s tippt: weiter links oder rechts?" % other
	return "Team %s hat %d-mal getippt" % [other, view.tipped.size()]
