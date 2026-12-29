class_name TapRaceBoard
extends SkillBoard
## The tap race (Tipp-Rennen): everybody runs along a lane to the finish.

const HINT := "Tippen, so schnell du kannst · Ziel bei %d Tipps"
const ENDS := ["heatResult", "finalResult", "over"]

var _lanes: Array[Dictionary] = []
var _count: Words
var _relay: Words
var _own_line: Words


func scene_key() -> String:
	if view.phase in ENDS:
		return "%s %d" % [view.phase, view.heat]
	return "race %d %d" % [view.heat, view.lanes.size()]


func build() -> void:
	_lanes.clear()
	_count = null
	headline("Lauf %d von %d" % [view.heat, view.heats], HINT % view.distance)
	if view.phase in ENDS:
		_build_board()
		return
	var track := part(0.02, 0.09, 0.96, 0.82)
	var height: float = track.size.y / view.lanes.size()
	for index in view.lanes.size():
		_lanes.append(_lane(view.lanes[index], Rect2(track.position.x, track.end.y - (index + 1) * height, track.size.x, height)))
	_finish(track)
	_relay = write("", part(0.02, 0.92, 0.96, 0.07), Look.SOFT)
	_count = write("", part(0.3, 0.2, 0.4, 0.6), Look.GOLD, CENTRE, 1, 0.45)


func refresh(fresh: bool) -> void:
	if not _count:
		return
	for index in _lanes.size():
		_show_lane(_lanes[index], view.lanes[index], fresh)
	var count := "" if view.countdown == null else str(int(view.countdown))
	if count != _count.text:
		_count.say(count)
		if count:
			pop(_count)
	_relay.say(relay_line(view) if view.mode == "relay" else _own_words())


func play(effect: Dictionary) -> void:
	match effect.type:
		"finished":
			for lane in _lanes:
				if lane.owner == effect.owner:
					act(lane.runner, "cheer")
					burst(Vector3(area.x * 0.4, lane.floor + area.y * 0.08, 0.4), [Look.GOLD, Look.WHITE, Look.TEAM[effect.team]], 24, 0.15)
		"heatOver", "raceOver":
			if effect.winners:
				burst(Vector3(0, area.y * 0.3, 0.4), [Look.GOLD, Look.WHITE] + effect.winners.map(func(team: String) -> Color: return Look.TEAM[team]))


func _process(delta: float) -> void:
	for lane in _lanes:
		var way: float = lane.goal - lane.runner.position.x
		if absf(way) < 0.002:
			continue
		# The reports come five times a second; in between everybody keeps running.
		lane.runner.position.x += way * minf(1.0, delta * (60.0 if still else 7.0))


func _lane(lane: Dictionary, place: Rect2) -> Dictionary:
	var colour: Color = Look.TEAM[lane.team]
	var ledge := minf(place.size.y * 0.16, area.y * 0.03)
	var name_width := place.size.x * 0.17
	var way := Rect2(place.position.x + name_width, place.position.y, place.size.x - name_width, ledge)
	plate(way, Look.PANEL_QUIET, 0.42)
	var done := Shapes.node(Shapes.box(Vector3(1, ledge * 0.5, 0.01)), Look.lit(colour), Vector3(way.position.x, way.get_center().y, 0.43))
	solid.add_child(done)
	var name_of_lane: String = Look.TEAM_NAMES[lane.team] if view.mode == "relay" else lane.owner
	var letters := minf(place.size.y * 0.55, area.y * 0.08)
	write(name_of_lane, Rect2(place.position.x, place.position.y + ledge * 0.5, name_width * 0.94, letters), Look.TEAM_SOFT[lane.team], LEFT)
	for end: float in lane.legEnds.slice(0, -1):
		plate(Rect2(way.position.x + way.size.x * _share(end) - 0.015, way.end.y, 0.03, place.size.y * 0.6), Look.GOLD, 0.03, 0.05)
	return {
		"owner": lane.owner, "team": lane.team, "way": way, "floor": way.end.y, "done": done, "goal": 0.0, "runner": null,
		"who": "", "tall": minf(place.size.y * 0.72, area.y * 0.26), "running": false, "taps": -1,
	}


func _finish(track: Rect2) -> void:
	var squares := Swarm.of(Shapes.box(Vector3.ONE))
	var size := area.x * 0.011
	var rows := floori(track.size.y / size)
	for row in rows:
		for column in 2:
			squares.add(Vector3(track.end.x - size * (column + 0.5), track.position.y + size * (row + 0.5), 0.03), Vector3(size, size, 0.05), Look.WHITE if (row + column) % 2 else Look.INK)
	squares.done()
	solid.add_child(squares)


func _show_lane(shown: Dictionary, lane: Dictionary, fresh: bool) -> void:
	var who: String = lane.runner if lane.runner != null else "" if view.mode == "relay" else lane.owner
	var taps := int(lane.taps)
	if view.get("me") != null and lane.runner == view.me:
		taps = maxi(taps, int(detail.get("taps", 0)))
	var way: Rect2 = shown.way
	shown.goal = way.position.x + way.size.x * _share(taps)
	if shown.runner == null or shown.who != who:
		var at: float = shown.goal if fresh or shown.runner == null else shown.runner.position.x
		if shown.runner:
			shown.runner.queue_free()
		shown.who = who
		shown.runner = figure(who, lane.team, shown.tall)
		shown.runner.position = Vector3(at, shown.floor, 0.24)
		shown.runner.rotation.y = PI * 0.36
		solid.add_child(shown.runner)
		shown.running = false
	var length := maxf(0.001, way.size.x * _share(taps))
	shown.done.scale.x = length
	shown.done.position.x = way.position.x + length / 2.0
	var running: bool = view.phase == "running" and lane.runner != null and not lane.finished and taps > 0
	if running != shown.running:
		shown.running = running
		act(shown.runner, "walk" if running else "cheer" if lane.finished else "stand")
		var actor: Node = shown.runner.get_child(0)
		if running and "pace" in actor:
			actor.pace = 2.5
	if lane.finished:
		shown.runner.rotation.y = PI * 0.1


# The lane begins and ends with half a figure of room.
func _share(taps: float) -> float:
	return minf(1.0, taps / view.distance) * 0.92 + 0.04


func _own_words() -> String:
	for lane: Dictionary in view.lanes:
		if view.get("me") != null and lane.owner == view.me:
			if lane.finished:
				return "Im Ziel! Platz %d." % lane.place
			return "Tipps %d/%d · Platz %d." % [maxi(int(lane.taps), int(detail.get("taps", 0))), view.distance, lane.place]
	return ""


func _build_board() -> void:
	var final: bool = view.phase != "heatResult"
	var title := winners_line(view.winners, "Unentschieden: beide Teams gewinnen") if final else "Ergebnis Lauf %d" % view.heat
	plate(part(0.03, 0.1, 0.94, 0.14), Look.PANEL)
	write(title, part(0.05, 0.115, 0.9, 0.11), Look.GOLD, CENTRE, 1, 0.1)
	var standing := part(0.03, 0.89, 0.94, 0.09)
	if view.mode == "solo":
		write("Schnitt: Rot %s · Blau %s" % [average_of(view, "RED"), average_of(view, "BLUE")], standing, Look.SOFT)
	else:
		var wins: Array = view.standings.map(func(each: Dictionary) -> String: return "%s %d" % [Look.TEAM_NAMES[each.team], each.points])
		write("Gewonnene Läufe: " + " · ".join(wins), standing, Look.SOFT)
	if not final and view.mode == "solo":
		var entries: Array = view.places.map(func(each: Dictionary) -> Dictionary: return {
			"place": "%d." % each.place, "name": each.owner, "team": each.team, "lit": each.place == 1, "text": "+%d" % each.racePoints,
		})
		for row in ranking(entries, part(0.1, 0.28, 0.8, 0.59)):
			pop(row)
		return
	var winners: Array = view.winners if final else view.heatWinners
	if not final:
		write(winners_line(winners, "Unentschieden: beide Teams gewinnen").replace("gewinnt", "gewinnt den Lauf"), part(0.05, 0.26, 0.9, 0.09))
	_celebrate(winners)


# The winners stand on a stage and cheer.
func _celebrate(winners: Array) -> void:
	var guests := []
	for team: Dictionary in room.get("teams", []):
		if team.id in winners:
			guests.append_array(team.players.map(func(player: Dictionary) -> Array: return [player.nickname, team.id]))
	var stage := part(0.08, 0.8, 0.84, 0.05)
	plate(stage, Look.GOLD, 0.4)
	for index in guests.size():
		var guest := figure(guests[index][0], guests[index][1], area.y * 0.36)
		guest.position = Vector3(stage.position.x + stage.size.x * (index + 0.5) / guests.size(), stage.end.y, 0.22)
		solid.add_child(guest)
		act(guest, "cheer")


static func average_of(view: Dictionary, team: String) -> String:
	var points: Array = view.standings.filter(func(each: Dictionary) -> bool: return each.team == team).map(func(each: Dictionary) -> float: return each.points)
	if not points:
		return "–"
	var average: float = points.reduce(func(sum: float, each: float) -> float: return sum + each, 0.0) / points.size()
	return ("%.1f" % average).replace(".0", "").replace(".", ",")


static func relay_line(view: Dictionary) -> String:
	var lines := []
	for lane: Dictionary in view.lanes:
		var team: String = Look.TEAM_NAMES[lane.team]
		if lane.finished:
			lines.append("%s: im Ziel" % team)
		elif lane.runner == null:
			lines.append("%s: niemand mehr da" % team)
		else:
			lines.append("%s: jetzt %s%s" % [team, lane.runner, ", dann " + lane.nextRunner if lane.nextRunner != null else ""])
	return "   ·   ".join(lines)
