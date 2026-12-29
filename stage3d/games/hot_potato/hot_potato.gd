class_name HotPotatoBoard
extends SkillBoard
## The hot potato (Heiße Kartoffel): all players in a row, the potato hops from one to the next.

const HOP_SECONDS := 0.6
const SKIN := Color("b8742f")
const GLOW := Color("ff7a2a")

var _guests := {}
var _potato: Node3D
var _skin: MeshInstance3D
var _steam: Swarm
var _above := 0.0
var _holder := ""
var _hop: Tween
var _time := 0.0
var _title: Words
var _line: Words
var _bar: Node3D
var _news := ""
var _ways: Array[Dictionary] = []


func scene_key() -> String:
	return "%s %s %s" % [_present().map(func(each: Dictionary) -> String: return each.nickname), _holds(), view.phase == "over"]


func build() -> void:
	_guests.clear()
	_ways.clear()
	_holder = ""
	headline("Durchgang %d von %d" % [view.pass, view.passes], "Platzer: Rot %d · Blau %d" % [view.redPops, view.bluePops])
	var row := spot("picture") if _holds() and spot("picture").has_area() else part(0.02, 0.09, 0.96, 0.62)
	var players := _present()
	var ledge := Rect2(row.position.x, row.position.y + row.size.y * 0.16, row.size.x, row.size.y * 0.05)
	plate(ledge, Look.PANEL, 0.45)
	var width := row.size.x / maxi(1, players.size())
	var tall := minf(row.size.y * 0.47, width * 1.7)
	for index in players.size():
		var player: Dictionary = players[index]
		var guest := figure(player.nickname, player.team, tall)
		guest.position = Vector3(row.position.x + width * (index + 0.5), ledge.end.y, 0.24)
		solid.add_child(guest)
		_guests[player.nickname] = guest
		var below := Rect2(row.position.x + width * (index + 0.03), row.position.y, width * 0.94, row.size.y * 0.14)
		write(player.nickname, below, Look.TEAM_SOFT[player.team], CENTRE, 2 if player.nickname.contains("-") or player.nickname.contains(" ") else 1, 0.1)
	_above = tall * 1.42
	_build_potato(tall * 0.42)
	_bar = null
	if _holds():
		_build_ways(row.position.y)
	else:
		_title = write("", part(0.03, 0.74, 0.94, 0.11), Look.GOLD)
		_line = write("", part(0.03, 0.86, 0.94, 0.12), Look.SOFT, CENTRE, 2)


func refresh(fresh: bool) -> void:
	_show_words()
	var holder: String = view.holder if view.phase == "holding" and view.holder != null else ""
	if holder != _holder or fresh:
		var from := _holder
		_holder = holder
		if holder:
			_give_to(holder, fresh or not from)
	_potato.visible = _holder != ""
	var victim: String = view.lastPop.holder if view.phase == "popped" and view.lastPop else ""
	for nickname: String in _guests:
		act(_guests[nickname], "shocked" if nickname == victim else "stand")
	for way in _ways:
		var cool: bool = view.taps >= view.tapsNeeded
		way.body.material_override = Look.matte(Look.PANEL if cool else Look.PANEL_QUIET)
		way.words.modulate = Look.WHITE if cool else Look.SOFT


func play(effect: Dictionary) -> void:
	_news = "Zu heiß! Sie springt von selbst." if effect.type == "jumped" else ""
	if _title:
		_show_words()
	if effect.type == "popped" and _guests.has(effect.holder):
		var at: Vector3 = _guests[effect.holder].position + Vector3(0, _above, 0.2)
		burst(at, [Color("f4e3b0"), Color("fff6dc"), GLOW, Look.WHITE], 50, 0.2)


func _process(delta: float) -> void:
	if not _potato or not _potato.visible:
		return
	_time += delta
	var beat := 0.0 if still else sin(_time * 9.0) * 0.5 + 0.5
	_skin.scale = Vector3(1.25, 0.9, 0.9) * (1.0 + beat * 0.06)
	_steam.clear()
	for puff in 9:
		var age := fmod((0.35 if still else _time * 0.7) + puff / 9.0, 1.0)
		var size := (0.12 + age * 0.22) * (1.0 - age * 0.6)
		var at := Vector3(sin(puff * 2.4) * 0.6 + sin(age * 6.0 + puff) * 0.12, 0.7 + age * 1.5, 0)
		_steam.add(at, Vector3.ONE * size, Look.WHITE.lerp(Look.SOFT, age))
	_steam.done()


# One unit is the radius of the potato.
func _build_potato(size: float) -> void:
	_potato = Node3D.new()
	_potato.scale = Vector3.ONE * size / 2.0
	solid.add_child(_potato)
	_skin = Shapes.node(Shapes.ball(1.0), Look.matte(SKIN))
	_potato.add_child(_skin)
	var spots := Swarm.of(Shapes.ball(1.0))
	for eye: Vector2 in [Vector2(-0.7, 0.35), Vector2(0.75, 0.2), Vector2(0.3, 0.58), Vector2(-0.3, -0.6), Vector2(0.65, -0.4)]:
		spots.add(Vector3(eye.x * 1.05, eye.y, 0.62), Vector3(0.1, 0.06, 0.1), SKIN.darkened(0.4))
	for side in [-1, 1]:
		spots.add(Vector3(side * 0.32, 0.12, 0.86), Vector3(0.13, 0.18, 0.08), Look.INK)
		spots.add(Vector3(side * 0.62, -0.12, 0.76), Vector3(0.14, 0.09, 0.06), GLOW)
	spots.add(Vector3(0, -0.26, 0.88), Vector3(0.12, 0.14, 0.06), Look.INK)
	spots.done()
	_potato.add_child(spots)
	_steam = Swarm.of(Shapes.ball(1.0), true)
	_potato.add_child(_steam)


func _give_to(holder: String, at_once: bool) -> void:
	if not _guests.has(holder):
		return
	var to: Vector3 = _guests[holder].position + Vector3(0, _above, 0.1)
	if _hop:
		_hop.kill()
	_potato.rotation.z = 0.0
	if at_once or still or not is_inside_tree():
		_potato.position = to
		return
	var from := _potato.position
	var potato := _potato
	_hop = potato.create_tween()
	_hop.tween_method(func(way: float) -> void:
		var height := sin(way * PI)
		potato.position = from.lerp(to, way) + Vector3(0, height * area.y * 0.07, height * 0.15)
		potato.rotation.z = -signf(to.x - from.x) * way * TAU, 0.0, 1.0, HOP_SECONDS)


# What the holder sees below the row: how cool it is, and at whom it can be thrown.
func _build_ways(row_bottom: float) -> void:
	var bottom := -area.y / 2.0
	for name_of_spot: String in spots_named("throw-"):
		var place := spot(name_of_spot)
		bottom = maxf(bottom, place.end.y)
		var body := plate(place, Look.PANEL_QUIET, 0.1)
		var inner := place.grow_individual(-place.size.x * 0.06, -place.size.y * 0.2, -place.size.x * 0.06, -place.size.y * 0.2)
		_ways.append({"body": body, "words": write("An %s" % name_of_spot.trim_prefix("throw-"), inner, Look.SOFT, CENTRE, 1, 0.13)})
	var free := Rect2(-area.x * 0.45, bottom, area.x * 0.9, maxf(area.y * 0.1, row_bottom - bottom))
	_title = write("", Rect2(free.position.x, free.position.y + free.size.y * 0.55, free.size.x, free.size.y * 0.4), Look.GOLD)
	_line = write("", Rect2(free.position.x, free.position.y + free.size.y * 0.28, free.size.x, free.size.y * 0.24), Look.WHITE)
	var groove := Rect2(free.position.x, free.position.y + free.size.y * 0.1, free.size.x, free.size.y * 0.14)
	plate(groove, Look.INK, 0.05)
	_bar = Node3D.new()
	_bar.position = Vector3(groove.position.x, groove.get_center().y, 0.08)
	_bar.add_child(Shapes.node(Shapes.box(Vector3(groove.size.x, groove.size.y * 0.7, 0.05)), Look.lit(Look.GOLD), Vector3(groove.size.x / 2.0, 0, 0)))
	solid.add_child(_bar)


func _show_words() -> void:
	if _bar:
		_title.say("Du hast die Kartoffel!")
		_line.say("Abgekühlt – jetzt werfen!" if view.taps >= view.tapsNeeded else "Erst abkühlen: %d× tippen" % view.tapsNeeded)
		_bar.scale.x = clampf(float(view.taps) / view.tapsNeeded, 0.001, 1.0)
	elif view.phase == "popped" and view.lastPop:
		_title.say("Geplatzt bei %s! +%d für %s" % [view.lastPop.holder, view.lastPop.points, "Blau" if view.lastPop.team == "RED" else "Rot"])
		_line.say("Die Zündschnur ist geheim: zwischen 20 und 45 Sekunden")
	elif view.phase == "holding" and view.holder != null:
		_title.say("%s: %d von %d" % [view.holder, view.taps, view.tapsNeeded])
		var rule := "%d× tippen, dann weiterwerfen. Wer sie hält, wenn sie platzt, gibt dem anderen Team %d Punkte."
		_line.say(_news if _news else rule % [view.tapsNeeded, view.points])
	else:
		_title.say("")
		_line.say("")


func _holds() -> bool:
	return view.phase == "holding" and view.get("me") != null and view.holder == view.me


func _present() -> Array:
	return view.players.filter(func(each: Dictionary) -> bool: return not each.removed)
