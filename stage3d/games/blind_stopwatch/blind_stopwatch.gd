class_name BlindStopwatchBoard
extends SkillBoard
## The blind stopwatch (Blind-Stoppuhr): a clock that covers its face after three seconds, then
## everybody on the time line where they stopped.

const VISIBLE_MILLIS := 3000.0
const TICKS := 60

var _digits: Words
var _hint: Words
var _hand: Node3D
var _cover: Node3D
var _covered := false
var _guests: Array[Node3D] = []
var _rows: Array[Node3D] = []


func scene_key() -> String:
	return "%s %d" % [view.phase, view.roundNumber]


func build() -> void:
	_digits = null
	_guests.clear()
	_rows.clear()
	headline("Durchgang %d von %d" % [view.roundNumber, view.roundCount], "Runde: " + both_points(view.roundPoints))
	if view.phase == "running":
		_build_clock()
	elif view.get("result"):
		_build_result(view.result)
	else:
		write("Die Blind-Stoppuhr ist vorbei.", part(0.05, 0.4, 0.9, 0.16))


func refresh(fresh: bool) -> void:
	if _digits:
		_show_time(fresh)


func play(effect: Dictionary) -> void:
	if effect.type != "revealed" or still:
		return
	for index in _guests.size():
		pop(_guests[index], index * 0.12)
	for index in _rows.size():
		pop(_rows[index], 0.3 + index * 0.1)


func _process(_delta: float) -> void:
	if _digits:
		_show_time(false)


func _build_clock() -> void:
	var radius := minf(area.y * 0.37, area.x * 0.23)
	var clock := Node3D.new()
	clock.position = Vector3(-area.x * 0.24, -area.y * 0.07, 0)
	solid.add_child(clock)
	for ring: Array in [[1.0, 0.24, Look.GOLD], [0.9, 0.27, Look.WHITE]]:
		disc(radius * ring[0], ring[1], ring[2], Vector3.ZERO, clock)
	clock.add_child(Shapes.node(Shapes.rod(radius * 0.09, radius * 0.09, radius * 0.2), Look.matte(Look.GOLD_DEEP), Vector3(0, radius * 1.08, 0.12)))
	clock.add_child(Shapes.node(Shapes.rod(radius * 0.17, radius * 0.17, radius * 0.12), Look.matte(Look.RED), Vector3(0, radius * 1.22, 0.12)))
	var ticks := Swarm.of(Shapes.box(Vector3.ONE))
	for tick in TICKS:
		var angle := TAU * tick / TICKS
		var long := tick % 5 == 0
		var size := Vector3(radius * (0.035 if long else 0.015), radius * (0.13 if long else 0.06), 0.02)
		ticks.add(Vector3(sin(angle), cos(angle), 0) * radius * 0.78 + Vector3(0, 0, 0.28), size, Look.INK, Basis(Vector3.BACK, -angle))
	ticks.done()
	clock.add_child(ticks)
	_hand = Node3D.new()
	_hand.position.z = 0.31
	_hand.add_child(Shapes.node(Shapes.plate(Vector3(radius * 0.05, radius * 0.72, 0.02), 0.02, 0.005), Look.matte(Look.RED), Vector3(0, radius * 0.28, 0)))
	clock.add_child(_hand)
	_cover = Node3D.new()
	disc(radius * 0.91, 0.06, Look.PANEL_QUIET, Vector3(0, 0, 0.33), _cover)
	write("?", Rect2(-radius * 0.5, -radius * 0.55, radius, radius * 1.1), Look.GOLD, CENTRE, 1, 0.42, _cover)
	clock.add_child(_cover)
	_covered = false
	plate(part(0.52, 0.12, 0.45, 0.13), Look.PANEL)
	write("Ziel %d,00 s" % view.target, part(0.54, 0.13, 0.41, 0.11), Look.GOLD, CENTRE, 1, 0.1)
	plate(part(0.52, 0.29, 0.45, 0.3), Look.INK, 0.12)
	_digits = write("", part(0.54, 0.31, 0.41, 0.26), Look.WHITE, CENTRE, 1, 0.14)
	_hint = write("", part(0.51, 0.62, 0.47, 0.08), Look.SOFT)
	write(
		"Die Uhr läuft 3 Sekunden sichtbar, dann blind. Drücke STOPP genau bei %d,00 Sekunden." % view.target,
		part(0.53, 0.73, 0.43, 0.22), Look.SOFT, CENTRE, 3
	)


func _show_time(at_once: bool) -> void:
	var started: Variant = signal_at()
	var elapsed: float = Page.server_now() - started if started != null else 0.0
	var blind := started != null and elapsed >= VISIBLE_MILLIS
	if started == null:
		_say("Angehalten")
	elif elapsed < 0.0:
		_say(str(maxi(1, ceili(-elapsed / 1000.0))))
	elif blind:
		_say("??,??")
	else:
		_say(seconds_text(floori(elapsed / 10.0)))
	_digits.modulate = Look.SOFT if blind else Look.WHITE
	_hint.say("Die Uhr ist jetzt blind – zähl leise mit …" if blind else "")
	# The hand turns once in ten seconds, but never while the clock is blind.
	_hand.rotation.z = -TAU * clampf(elapsed, 0.0, VISIBLE_MILLIS) / 10000.0
	_cover_face(blind, at_once)


# Digits keep their size while they run.
func _say(text: String) -> void:
	if text == _digits.text:
		return
	_digits.say(text)


func _cover_face(on: bool, at_once: bool) -> void:
	if on == _covered and not at_once:
		return
	_covered = on
	_cover.visible = on
	if on and not at_once and not still and is_inside_tree():
		_cover.rotation.y = -PI / 2.0
		_cover.create_tween().tween_property(_cover, "rotation:y", 0.0, 0.3)


func _build_result(result: Dictionary) -> void:
	var line := part(0.08, 0.5, 0.84, 0.02)
	plate(line, Look.SOFT, 0.3)
	var reach := 50.0
	for ranked: Dictionary in result.ranking:
		if ranked.deviation != null:
			reach = maxf(reach, absf(ranked.deviation) * 1.12)
	plate(Rect2(-area.x * 0.004, line.position.y - area.y * 0.03, area.x * 0.008, area.y * 0.4), Look.GOLD, 0.05)
	plate(part(0.37, 0.08, 0.26, 0.09), Look.GOLD, 0.1)
	write("Ziel %d,00 s" % result.target, part(0.38, 0.085, 0.24, 0.08), Look.INK, CENTRE, 1, 0.12)
	var tall := area.y * 0.25
	for index in range(result.ranking.size() - 1, -1, -1):
		var ranked: Dictionary = result.ranking[index]
		if ranked.deviation == null:
			continue
		var guest := figure(ranked.nickname, ranked.team, tall)
		# Whoever is closer stands further in front.
		guest.position = Vector3(line.get_center().x + ranked.deviation / reach * line.size.x / 2.0, line.end.y, 0.26 - index * 0.018)
		solid.add_child(guest)
		act(guest, "cheer" if ranked.best else "stand")
		_guests.append(guest)
	write(best_line(result), part(0.03, 0.55, 0.94, 0.08), Look.GOLD)
	var entries := []
	for index in result.ranking.size():
		var ranked: Dictionary = result.ranking[index]
		var stopped: bool = ranked.hundredths != null
		entries.append({
			"place": "%d." % (index + 1) if stopped else "–", "name": ranked.nickname, "team": ranked.team, "lit": ranked.best,
			"text": deviation_text(int(ranked.deviation)) if stopped else "kein Stopp",
			"extra": seconds_text(int(ranked.hundredths)) if stopped else "",
		})
	_rows = ranking(entries, part(0.03, 0.65, 0.94, 0.34), 2 if entries.size() <= 4 else 4)


static func seconds_text(hundredths: int) -> String:
	return "%d,%02d" % [hundredths / 100, hundredths % 100]


static func deviation_text(deviation: int) -> String:
	return ("−" if deviation < 0 else "+") + seconds_text(absi(deviation))


static func best_line(result: Dictionary) -> String:
	var best: Array = result.ranking.filter(func(ranked: Dictionary) -> bool: return ranked.best)
	if not best:
		return "Niemand hat gestoppt – keine Punkte."
	var names := " und ".join(best.map(func(ranked: Dictionary) -> String: return ranked.nickname))
	var teams := " und ".join(result.winners.map(func(team: String) -> String:
		return "Team %s +%d" % [Look.TEAM_NAMES[team], result.points.get(team, 0)]))
	return "%s: %s · %s" % ["Bester" if best.size() == 1 else "Beste", names, teams]
