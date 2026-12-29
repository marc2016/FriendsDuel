class_name SkillBoard
extends GameBoard
## What the boards of the reaction and skill games share: they are built anew when the scene of the
## game changes (`scene_key`) and only told the news in between (`refresh`).

const LEFT := HORIZONTAL_ALIGNMENT_LEFT
const RIGHT := HORIZONTAL_ALIGNMENT_RIGHT
const CENTRE := HORIZONTAL_ALIGNMENT_CENTER
const FIGURE_HEIGHT := 1.75

var view := {}
var room := {}
## Everything the current scene consists of.
var solid := Node3D.new()

var _key := ""


func _init() -> void:
	add_child(solid)


## Names the scene, such as the phase; a new name builds the board anew.
func scene_key() -> String:
	return str(view.get("phase"))


## Builds the scene in `solid`.
func build() -> void:
	pass


## Shows the view in the built scene. `fresh` right after `build`: nothing moves then.
func refresh(_fresh: bool) -> void:
	pass


func arrange() -> void:
	rebuild()


func place_spots() -> void:
	rebuild()


func show_view(new_view: Dictionary, new_room: Dictionary) -> void:
	view = new_view
	room = new_room
	if scene_key() != _key:
		rebuild()
	else:
		refresh(false)


func rebuild() -> void:
	if view.is_empty():
		return
	_key = scene_key()
	solid.free()
	solid = Node3D.new()
	add_child(solid)
	build()
	refresh(true)


## When the signal of the round is due, in the time of the server; null without one and in a pause.
func signal_at() -> Variant:
	var match_now: Variant = room.get("match")
	var round_now: Variant = match_now.get("round") if match_now is Dictionary else null
	return round_now.get("signalAt") if round_now is Dictionary else null


## The player of this device, "" on a television.
func viewer() -> String:
	for player: Dictionary in _players():
		if player.get("self"):
			return player.nickname
	return ""


## The place on the wall as a rectangle, from parts of the area counted from its upper left corner.
func part(left: float, top: float, width: float, height: float) -> Rect2:
	return Rect2((left - 0.5) * area.x, (0.5 - top - height) * area.y, width * area.x, height * area.y)


func write(text: String, place: Rect2, colour := Look.WHITE, alignment := CENTRE, lines := 1, z := 0.03, parent: Node3D = solid) -> Words:
	var words := Words.make(place.size, place.size.y / lines * 0.86, colour, lines)
	words.horizontal_alignment = alignment
	words.position = Vector3(place.get_center().x, place.get_center().y, z)
	words.say(text)
	parent.add_child(words)
	return words


func plate(place: Rect2, colour: Color, depth := 0.08, z := 0.0, parent: Node3D = solid) -> MeshInstance3D:
	# Large plates keep small corners; one that is drawn in a scale of its own has other metres.
	var most := area.y * 0.035 / parent.scale.y
	var radius := minf(minf(place.size.x, place.size.y) * 0.16, most)
	var middle := place.get_center()
	var body := Shapes.node(Shapes.plate(Vector3(place.size.x, place.size.y, depth), radius, 0.025), Look.matte(colour), Vector3(middle.x, middle.y, z + depth / 2.0))
	parent.add_child(body)
	return body


## A round slice that lies on the wall; smoother than `Shapes.rod`, for large ones.
func disc(radius: float, depth: float, colour: Color, at: Vector3, parent: Node3D = solid) -> MeshInstance3D:
	var round_mesh := CylinderMesh.new()
	round_mesh.top_radius = radius
	round_mesh.bottom_radius = radius
	round_mesh.height = depth
	round_mesh.radial_segments = 48
	round_mesh.rings = 0
	var slice := Shapes.node(round_mesh, Look.matte(colour), at + Vector3(0, 0, depth / 2.0))
	slice.rotation.x = PI / 2.0
	parent.add_child(slice)
	return slice


## The line above the game: where it stands, and the points.
func headline(left: String, right := "") -> void:
	write(left, part(0.02, 0.005, 0.5, 0.06), Look.SOFT, LEFT)
	write(right, part(0.5, 0.005, 0.48, 0.06), Look.SOFT, RIGHT)


## The figure of a player so tall, feet at its origin; a pawn for somebody who has left the room.
func figure(nickname: String, team: String, height: float) -> Node3D:
	var place := Node3D.new()
	place.scale = Vector3.ONE * height / FIGURE_HEIGHT
	for player: Dictionary in _players():
		if player.nickname == nickname:
			place.add_child(Figure.of_avatar(player.avatar, team))
			return place
	var colour := Look.matte(Look.TEAM.get(team, Look.GOLD))
	place.add_child(Shapes.node(Shapes.rod(0.16, 0.36, 1.1), colour, Vector3(0, 0.55, 0)))
	place.add_child(Shapes.node(Shapes.ball(0.28), colour, Vector3(0, 1.3, 0)))
	return place


## Lets a figure from `figure` do something: "cheer", "shocked", ... A pawn stays as it is.
static func act(place: Node3D, movement: String, once := false) -> void:
	var actor := place.get_child(0) as Figure
	if not actor:
		return
	if once:
		actor.play_once(movement)
	else:
		actor.play(movement)


## Rows of a ranking in as many columns as they need. Entries: place, name, team, text, lit, extra.
func ranking(entries: Array, place: Rect2, most_rows := 6) -> Array[Node3D]:
	var rows: Array[Node3D] = []
	if entries.is_empty():
		return rows
	var columns := ceili(entries.size() / float(most_rows))
	var in_column := ceili(entries.size() / float(columns))
	var gap := area.y * 0.012
	var size := Vector2((place.size.x - gap * 2.0 * (columns - 1)) / columns, minf(place.size.y / in_column - gap, area.y * 0.1))
	for index in entries.size():
		var entry: Dictionary = entries[index]
		var row := Node3D.new()
		row.position = Vector3(
			place.position.x + (index / in_column) * (size.x + gap * 2.0) + size.x / 2.0,
			place.end.y - (index % in_column) * (size.y + gap) - size.y / 2.0, 0.0
		)
		solid.add_child(row)
		rows.append(row)
		var here := Rect2(-size / 2.0, size)
		plate(here, Look.PANEL if entry.get("lit") else Look.PANEL_QUIET, 0.08, 0.0, row)
		var letters := size.y * 0.7
		var inner := here.grow_individual(-size.y * 0.25, 0, -size.y * 0.25, 0)
		var x := inner.position.x
		var bottom := -letters / 2.0
		write(entry.get("place", ""), Rect2(x, bottom, size.y * 0.9, letters), Look.GOLD, LEFT, 1, 0.1, row)
		x += size.y * 0.95
		var text_width := inner.size.x * (0.42 if entry.get("extra") else 0.32)
		var name_width := inner.end.x - x - text_width
		write(entry.name, Rect2(x, bottom, name_width, letters), Look.TEAM_SOFT.get(entry.team, Look.WHITE), LEFT, 1, 0.1, row)
		var right := inner.end.x - text_width
		if entry.get("extra"):
			write(entry.extra, Rect2(right, bottom, text_width * 0.38, letters), Look.GOLD, RIGHT, 1, 0.1, row)
			right += text_width * 0.4
		write(entry.text, Rect2(right, bottom, inner.end.x - right, letters), Look.WHITE, RIGHT, 1, 0.1, row)
	return rows


## A message in front of everything, such as who has won; `more` may have several lines.
func banner(text: String, more := "") -> Node3D:
	var card := Node3D.new()
	card.position = Vector3(0, 0, 0.42)
	solid.add_child(card)
	var size := Vector2(area.x * 0.72, area.y * (0.34 if more else 0.22))
	var here := Rect2(-size / 2.0, size)
	plate(here, Look.GOLD, 0.06, -0.06, card)
	plate(here.grow(-area.y * 0.012), Look.PANEL, 0.06, -0.03, card)
	var inner := here.grow(-area.y * 0.035)
	if more:
		write(text, Rect2(inner.position + Vector2(0, inner.size.y * 0.42), inner.size * Vector2(1, 0.58)), Look.GOLD, CENTRE, 1, 0.05, card)
		var lines := more.split("\n")
		var height := inner.size.y * 0.4 / lines.size()
		for index in lines.size():
			var line := Rect2(inner.position + Vector2(0, height * (lines.size() - 1 - index)), Vector2(inner.size.x, height))
			write(lines[index], line, Look.WHITE, CENTRE, 1, 0.05, card)
	else:
		write(text, inner, Look.GOLD, CENTRE, 1, 0.05, card)
	return card


## Springs up from nothing.
func pop(node: Node3D, delay := 0.0) -> void:
	if still or not node.is_inside_tree():
		return
	var size := node.scale
	node.scale = size * 0.01
	var spring := node.create_tween()
	spring.tween_interval(maxf(delay, 0.001))
	spring.tween_property(node, "scale", size, 0.35).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)


## Bits of many colours that fly apart and fall.
func burst(at: Vector3, colours: Array, count := 40, reach := 0.35) -> void:
	if still or not is_inside_tree():
		return
	var bits := Confetti.new()
	bits.position = at
	add_child(bits)
	bits.fly(colours, count, area.y * reach)


static func both_points(points: Dictionary) -> String:
	return "Rot %d · Blau %d" % [points.get("RED", 0), points.get("BLUE", 0)]


static func winners_line(winners: Array, tie: String) -> String:
	match winners.size():
		0:
			return "Kein Team gewinnt"
		1:
			return "Team %s gewinnt" % Look.TEAM_NAMES[winners[0]]
	return tie


func _players() -> Array:
	var players := []
	for team: Dictionary in room.get("teams", []):
		players.append_array(team.players)
	return players
