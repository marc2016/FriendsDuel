class_name StackingTowerBoard
extends SkillBoard
## The stacking tower (Stapelturm): two cranes swing bricks over two towers.
##
## The swing follows the same formula as swing.ts and Swing.java, because the place where a brick is
## drawn is the place where it falls.

const ROWS := 13
const DEPTH := 0.36
const RULE := "Ein Stein pendelt über dem Turm, ein Tipp lässt ihn fallen. Was übersteht, wird abgeschnitten."

var _sites := {}


func scene_key() -> String:
	return "end" if view.phase in ["result", "over"] else "game"


func build() -> void:
	_sites.clear()
	var ended := scene_key() == "end"
	var alone := viewer() != ""
	for tower: Dictionary in view.towers:
		_sites[tower.team] = _site(tower.team, part(0.02 if tower.team == "RED" else 0.51, 0.02, 0.47, 0.95 if ended or alone else 0.85))
	if ended:
		var results: Array = view.towers.map(func(tower: Dictionary) -> String: return result_of(tower, view.points))
		pop(banner(winners_line(view.winners, "Gleich hoch: beide Teams gewinnen"), "\n".join(results)))
	elif not alone:
		write(RULE, part(0.03, 0.89, 0.94, 0.1), Look.SOFT, CENTRE, 2)


func refresh(fresh: bool) -> void:
	for tower: Dictionary in view.towers:
		_show_tower(_sites[tower.team], tower, fresh)
	_swing()


func play(effect: Dictionary) -> void:
	if effect.type == "finished":
		if effect.winners:
			burst(Vector3(0, area.y * 0.2, 0.5), [Look.GOLD, Look.WHITE] + effect.winners.map(func(team: String) -> Color: return Look.TEAM[team]), 60)
		return
	if not _sites.has(effect.get("team")):
		return
	var site: Dictionary = _sites[effect.team]
	if effect.type == "expired":
		_call_out(site, "Zu spät", Look.RED_SOFT)
		return
	if effect.outcome == "perfect":
		_call_out(site, "Perfekt!", Look.GOLD)
	elif effect.outcome == "miss":
		_call_out(site, "Daneben", Look.RED_SOFT)
	if effect.cutWidth > 0 and not still and is_inside_tree():
		_let_fall(site, effect)


func _process(delta: float) -> void:
	for team: String in _sites:
		var site: Dictionary = _sites[team]
		# A higher tower sinks, so that its top and the crane stay in the picture.
		var from: float = site.stack.position.y
		site.stack.position.y = site.ground + site.sinks if still else lerpf(from, site.ground + site.sinks, minf(1.0, delta * 6.0))
	_swing()


func _site(team: String, place: Rect2) -> Dictionary:
	plate(place, Look.INK, 0.04)
	var head := Rect2(place.position.x + place.size.x * 0.04, place.end.y - area.y * 0.085, place.size.x * 0.92, area.y * 0.07)
	var title := write("", Rect2(head.position, Vector2(head.size.x * 0.63, head.size.y)), Look.TEAM_SOFT[team], LEFT, 1, 0.07)
	var turn := write("", Rect2(place.position.x + place.size.x * 0.03, place.position.y + area.y * 0.01, place.size.x * 0.94, area.y * 0.065), Look.WHITE, CENTRE, 1, 0.07)
	var ground := place.position.y + area.y * 0.1
	var row := (place.end.y - area.y * 0.1 - ground) / ROWS
	var field := Rect2(place.position.x + place.size.x * 0.03, ground, place.size.x * 0.94, row * ROWS)
	plate(Rect2(field.position.x, ground - row * 0.3, field.size.x, row * 0.3), Look.GOLD_DEEP, 0.42)
	# The rail of the crane.
	plate(Rect2(field.position.x, field.end.y - row * 0.25, field.size.x, row * 0.25), Look.SOFT, 0.1, 0.12)
	var stack := Node3D.new()
	stack.position = Vector3(field.position.x, ground, 0.05)
	solid.add_child(stack)
	var crane := Node3D.new()
	crane.position = stack.position
	solid.add_child(crane)
	var rope := Shapes.node(Shapes.box(Vector3(0.025, 1.0, 0.025)), Look.matte(Look.GOLD), Vector3(0, 0, DEPTH / 2.0))
	crane.add_child(rope)
	var trolley := Shapes.node(Shapes.plate(Vector3(row * 1.1, row * 0.4, 0.2), 0.03, 0.01), Look.matte(Look.GOLD_DEEP), Vector3(0, field.size.y - row * 0.1, DEPTH / 2.0))
	crane.add_child(trolley)
	return {
		"team": team, "title": title, "turn": turn, "stack": stack, "crane": crane, "rope": rope, "trolley": trolley, "row": row, "width": field.size.x,
		"ground": ground, "bricks": [], "sinks": 0.0, "brick": null, "brick_width": -1.0, "top": 0.0, "tower": {}, "x": null, "started": false, "call_out": null,
		"aside": Rect2(head.position.x + head.size.x * 0.67, head.position.y, head.size.x * 0.33, head.size.y),
	}


func _show_tower(site: Dictionary, tower: Dictionary, fresh: bool) -> void:
	site.tower = tower
	site.title.say("%s · %s" % [Look.TEAM_NAMES[site.team], height_line(tower)])
	site.turn.say(turn_line(tower, view) if scene_key() == "game" else "")
	var bricks: Array = tower.bricks
	if not site.started or bricks.size() < site.bricks.size():
		site.started = true
		for brick: Node in site.stack.get_children():
			brick.free()
		site.bricks = []
		site.stack.add_child(_brick(site, view.rules.basePosition, view.rules.baseWidth, 0, Look.SOFT))
	var team_colour: Color = Look.TEAM[site.team]
	for index in range(site.bricks.size(), bricks.size()):
		var brick: Dictionary = bricks[index]
		var colour := team_colour.lightened(0.35) if brick.perfect else team_colour.darkened(0.14 * (index % 2))
		var body := _brick(site, brick.position, brick.width, index + 1, colour)
		site.stack.add_child(body)
		site.bricks.append(body)
		if not fresh and not still and is_inside_tree():
			var at := body.position.y
			body.position.y = at + site.row * 1.4
			body.create_tween().tween_property(body, "position:y", at, 0.16).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_QUAD)
	# Room for the base, the gap and the swinging brick above the top one.
	var hidden: int = maxi(0, bricks.size() + 1 - (ROWS - 5))
	site.sinks = -hidden * site.row
	# What has sunk below the ground is not drawn.
	for index in site.stack.get_child_count():
		site.stack.get_child(index).visible = index >= hidden
	site.top = (bricks.size() + 1 - hidden + 1.2) * site.row
	if fresh:
		site.stack.position.y = site.ground + site.sinks


func _brick(site: Dictionary, from: float, width: float, index: int, colour: Color) -> MeshInstance3D:
	var unit: float = site.width / view.rules.field
	var row: float = site.row
	var body := Shapes.node(Shapes.plate(Vector3(maxf(0.02, width * unit), row * 0.96, DEPTH), row * 0.14, 0.02), Look.matte(colour))
	body.position = Vector3((from + width / 2.0) * unit, (index + 0.5) * row, DEPTH / 2.0)
	return body


func _swing() -> void:
	var signal_time: Variant = signal_at()
	for team: String in _sites:
		var site: Dictionary = _sites[team]
		var swing: Variant = site.tower.get("swing")
		site.crane.visible = swing != null and view.phase in ["countdown", "building", "closing"]
		if not site.crane.visible:
			continue
		if site.brick_width != swing.width:
			if site.brick:
				site.brick.queue_free()
			site.brick_width = swing.width
			site.brick = _brick(site, 0, swing.width, 0, Look.GOLD)
			site.brick.position.x = -1000.0
			site.crane.add_child(site.brick)
		# In a pause the brick stands where it was.
		if signal_time != null or site.x == null:
			var elapsed := 0.0
			if signal_time != null:
				elapsed = clampf(Page.server_now() - signal_time - swing.startMillis, 0.0, view.rules.thinkingMillis)
			site.x = (swing_at(elapsed, swing, view.rules) + swing.width / 2.0) * site.width / view.rules.field
		site.brick.position = Vector3(site.x, site.top + site.row * 0.5, DEPTH / 2.0)
		site.trolley.position.x = site.x
		var from: float = site.top + site.row
		var to: float = site.trolley.position.y
		site.rope.position = Vector3(site.x, (from + to) / 2.0, DEPTH / 2.0)
		site.rope.scale.y = maxf(0.01, to - from)


func _let_fall(site: Dictionary, effect: Dictionary) -> void:
	var piece := _brick(site, effect.cutPosition, effect.cutWidth, 0, Look.TEAM[site.team])
	piece.position += site.crane.position + Vector3(0, site.top - site.row, 0.1)
	solid.add_child(piece)
	var side := 1.0 if effect.cutPosition >= effect.get("position", 0.0) else -1.0
	var fall := piece.create_tween().set_parallel()
	fall.tween_property(piece, "position:y", site.ground, 0.9).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_QUAD)
	fall.tween_property(piece, "position:x", piece.position.x + side * site.row * 1.6, 0.9)
	fall.tween_property(piece, "rotation:z", -side * 2.6, 0.9)
	fall.tween_property(piece, "scale", Vector3.ONE * 0.05, 0.15).set_delay(0.75)
	fall.chain().tween_callback(piece.queue_free)


func _call_out(site: Dictionary, text: String, colour: Color) -> void:
	if not is_inside_tree():
		return
	# Beside the title, where it hides neither the brick nor the tower.
	var words := write(text, site.aside, colour, RIGHT, 1, 0.12)
	if is_instance_valid(site.call_out):
		site.call_out.queue_free()
	site.call_out = words
	pop(words)
	var stay := words.create_tween()
	stay.tween_interval(1.1)
	stay.tween_callback(words.queue_free)


## Where the left edge of the swinging brick is, in units of the field.
static func swing_at(elapsed: float, swing: Dictionary, rules: Dictionary) -> float:
	var free: float = rules.field - swing.width
	if free <= 0.0:
		return 0.0
	var speed := minf(rules.baseSpeed + rules.speedPerBrick * swing.height, rules.topSpeed)
	var way := fmod(speed * elapsed / 1000.0, 2.0 * free)
	var x := way if way <= free else 2.0 * free - way
	return free - x if int(swing.number) % 2 == 0 else x


static func height_line(tower: Dictionary) -> String:
	return "1 Stein" if tower.height == 1 else "%d Steine" % tower.height


static func turn_line(tower: Dictionary, shown: Dictionary) -> String:
	if shown.phase == "countdown":
		return "Gleich geht es los"
	if tower.atTurn == null:
		return "Kein Stein mehr"
	return "Du bist dran" if shown.get("me") == tower.atTurn else "am Zug: %s" % tower.atTurn


static func result_of(tower: Dictionary, points: Array) -> String:
	var index := 0 if tower.team == "RED" else 1
	var won := " · +%d" % points[index] if points.size() > index else ""
	return "%s: %s, %d perfekt%s" % [Look.TEAM_NAMES[tower.team], height_line(tower), tower.perfect, won]
