class_name ReactionRoundBoard
extends SkillBoard
## The reaction round (Reaktionsrunde): a panel that lights up at the signal, then the podium.
##
## A player measures from the moment the page showed the signal, so the panel follows the clock by
## itself, by the same rule and in the same frame as useSignal.ts, and not a message of the page.

## A frame that begins this little before the signal shows it already, as on the page.
const HALF_A_FRAME_MILLIS := 8.0
# Second, first and third from left to right; the height of a step as a part of the wall.
const STEPS := [{"x": 0.0, "height": 0.28}, {"x": -1.0, "height": 0.19}, {"x": 1.0, "height": 0.12}]

var _panel: Node3D
var _word: Words
var _dark: MeshInstance3D
var _bright: MeshInstance3D
var _lit := false
## The heat whose signal was seen; it stays on after a pause.
var _seen_heat := 0
var _podium: Array[Node3D] = []
var _rows: Array[Node3D] = []


func scene_key() -> String:
	return "%s %d" % [view.phase, view.heatNumber]


func build() -> void:
	_panel = null
	_podium.clear()
	_rows.clear()
	headline("Durchgang %d von %d" % [view.heatNumber, view.heatCount], "Runde: " + both_points(view.roundPoints))
	if view.phase == "waiting":
		_build_panel()
	elif view.get("result"):
		_build_result(view.result)
	else:
		write("Die Reaktionsrunde ist vorbei.", part(0.05, 0.4, 0.9, 0.16))


func refresh(_fresh: bool) -> void:
	_show_signal()


func play(effect: Dictionary) -> void:
	if effect.type != "scored" or still:
		return
	for place in _podium.size():
		pop(_podium[place], (_podium.size() - place) * 0.18)
	for place in _rows.size():
		pop(_rows[place], 0.6 + place * 0.1)
	if _podium and view.result.ranking[0].winner:
		burst(_podium[0].position + Vector3(0, area.y * 0.3, 0.3), Look.TEAM.values() + [Look.GOLD, Look.WHITE])


func _process(_delta: float) -> void:
	_show_signal()


func _build_panel() -> void:
	var alone := viewer() == ""
	var place := spot("signal") if spot("signal").has_area() else part(0.03, 0.1, 0.94, 0.78 if alone else 0.87)
	if alone:
		write("Das Signal kommt auch auf eurem Handy – schaut am besten dorthin.", part(0.03, 0.9, 0.94, 0.08), Look.SOFT)
	_panel = Node3D.new()
	_panel.position = Vector3(place.get_center().x, place.get_center().y, 0)
	solid.add_child(_panel)
	var here := Rect2(-place.size / 2.0, place.size)
	plate(here, Look.INK, 0.08, 0.0, _panel)
	_dark = plate(here.grow(-area.y * 0.025), Look.PANEL_QUIET, 0.1, 0.04, _panel)
	_bright = plate(here.grow(-area.y * 0.025), Look.GOLD, 0.1, 0.04, _panel)
	_bright.material_override = Look.lit(Look.GOLD)
	var words := Rect2(-place.size.x * 0.44, -area.y * 0.17, place.size.x * 0.88, area.y * 0.34)
	_word = write("", words, Look.WHITE, CENTRE, 1, 0.17, _panel)
	_lit = false


func _show_signal() -> void:
	if not _panel:
		return
	var due: Variant = signal_at()
	if due != null and Page.server_now() + HALF_A_FRAME_MILLIS >= due:
		_seen_heat = int(view.heatNumber)
	var signal_on: bool = due != null and _seen_heat == int(view.heatNumber)
	# What the button of the page says about the own press.
	var pressed := str(detail.get("press", ""))
	var lit := signal_on and not pressed
	_bright.visible = lit
	_dark.visible = not lit
	_dark.material_override = Look.matte(Look.RED if detail.get("tooEarly") else Look.PANEL_QUIET)
	_word.modulate = Look.INK if lit else Look.WHITE
	_word.say(pressed if pressed else "Angehalten" if due == null else "JETZT!" if signal_on else "Warten …")
	if lit and not _lit and not still and is_inside_tree():
		_panel.scale = Vector3.ONE
		var knock := _panel.create_tween()
		knock.tween_property(_panel, "position:z", 0.3, 0.08)
		knock.tween_property(_panel, "position:z", 0.05, 0.3)
	_lit = lit


func _build_result(result: Dictionary) -> void:
	plate(part(0.03, 0.08, 0.94, 0.11), Look.PANEL)
	write(winners_text(result), part(0.05, 0.09, 0.9, 0.09), Look.GOLD, CENTRE, 1, 0.1)
	var fastest: Array = result.ranking.filter(func(each: Dictionary) -> bool: return each.outcome == "TIME").slice(0, 3)
	var others: Array = result.ranking.slice(fastest.size())
	var stage := part(0.03, 0.22, 0.52 if others else 0.94, 0.76)
	if not fastest:
		_rows = ranking(_entries(others, 0, result), part(0.15, 0.24, 0.7, 0.74))
		return
	var step := minf(stage.size.x / 3.0, area.y * 0.42)
	for place in fastest.size():
		_podium.append(_podium_place(fastest[place], place, stage, step, result))
	_rows = ranking(_entries(others, fastest.size(), result), part(0.58, 0.24, 0.39, 0.74), 9)


func _podium_place(ranked: Dictionary, place: int, stage: Rect2, step: float, result: Dictionary) -> Node3D:
	var column := Node3D.new()
	column.position = Vector3(stage.get_center().x + STEPS[place].x * step, stage.position.y, 0)
	solid.add_child(column)
	var height: float = STEPS[place].height * area.y
	var depth := 0.34
	column.add_child(Shapes.node(Shapes.plate(Vector3(step * 0.97, height, depth), 0.06, 0.03), Look.matte(Look.GOLD if place == 0 else Look.PANEL), Vector3(0, height / 2.0, depth / 2.0)))
	write("%d." % (place + 1), Rect2(-step * 0.45, height * 0.05, step * 0.9, height * 0.9), Look.INK if place == 0 else Look.WHITE, CENTRE, 1, depth + 0.02, column)
	var tall := area.y * 0.27
	var guest := figure(ranked.nickname, ranked.team, tall)
	guest.position = Vector3(0, height, depth * 0.45)
	column.add_child(guest)
	act(guest, "cheer" if ranked.winner else "stand")
	var top := height + tall * 1.18
	var line := area.y * 0.062
	write(ranked.nickname, Rect2(-step * 0.48, top + line, step * 0.96, line), Look.TEAM_SOFT[ranked.team], CENTRE, 1, 0.2, column)
	var time := "%d ms" % ranked.millis
	if ranked.winner:
		time += " · +%d" % result.points.get(ranked.team, 0)
	write(time, Rect2(-step * 0.48, top, step * 0.96, line), Look.WHITE, CENTRE, 1, 0.2, column)
	return column


static func _entries(ranked: Array, from: int, result: Dictionary) -> Array:
	var entries := []
	for index in ranked.size():
		var each: Dictionary = ranked[index]
		var timed: bool = each.outcome == "TIME"
		entries.append({
			"place": "%d." % (from + index + 1) if timed else "–", "name": each.nickname, "team": each.team, "lit": each.winner,
			"text": "%d ms" % each.millis if timed else "zu früh" if each.outcome == "FALSE_START" else "keine Zeit",
			"extra": "+%d" % result.points.get(each.team, 0) if each.winner else "",
		})
	return entries


static func winners_text(result: Dictionary) -> String:
	if not result.winners:
		return "Keine gültige Zeit – keine Punkte."
	var fastest := []
	for ranked: Dictionary in result.ranking:
		if ranked.winner:
			fastest.append(ranked.nickname)
	var teams: Array = result.winners.map(func(team: String) -> String: return "Team " + Look.TEAM_NAMES[team])
	return "Am schnellsten: %s · Punkte für %s" % [" und ".join(fastest), " und ".join(teams)]
