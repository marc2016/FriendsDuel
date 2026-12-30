class_name FieldWriting
extends Node3D
## The words around a field: headline, points and results. The page lays them out for this screen,
## marks them with data-stage-text, data-stage-panel and data-stage-figure (see
## web/src/looks/stage3d/writing.ts) and sends their places; here they become solid.

const FRONT := 0.07
const STEP := 0.004
const PANEL_DEPTH := 0.05

var _parts: Array[Node3D] = []
var _known: Array[String] = []
var _board: Node3D


func _init(board: Node3D) -> void:
	_board = board


func show_parts(parts: Array, room: Dictionary) -> void:
	while _parts.size() > parts.size():
		_parts.pop_back().queue_free()
		_known.pop_back()
	for i in parts.size():
		var part: Dictionary = parts[i]
		var place: Rect2 = _board.on_the_wall(part.place)
		# A word that only changes stays what it is; everything else is built anew.
		var kind := "%s %s %s" % [part.kind, place, part.get("colour", part.get("nickname", ""))]
		if i >= _parts.size() or _known[i] != kind:
			var node := _made(part, place, room)
			node.position += Vector3(place.get_center().x, place.get_center().y, FRONT + i * STEP)
			add_child(node)
			if i < _parts.size():
				_parts[i].queue_free()
				_parts[i] = node
				_known[i] = kind
			else:
				_parts.append(node)
				_known.append(kind)
		if part.kind == "text":
			(_parts[i] as Words).say(part.text)


func _made(part: Dictionary, place: Rect2, room: Dictionary) -> Node3D:
	match part.kind:
		"text":
			var high: float = part.size * place.size.y
			# The page breaks long lines itself, so the place says how many there are.
			var words := Words.make(place.size * Vector2(1.04, 1.1), high, Color(part.colour), maxi(1, int(part.get("lines", 1))))
			words.position.z = PANEL_DEPTH / 2.0
			words.render_priority = 2
			return words
		"figure":
			return _figure(part, place, room)
	var colour := Color(part.colour)
	var corner: float = clampf(part.get("round", 0.0), 0.0, 0.5) * minf(place.size.x, place.size.y)
	var plate := Shapes.plate(Vector3(place.size.x, place.size.y, PANEL_DEPTH), maxf(corner, 0.01), 0.01)
	return Shapes.node(plate, Look.matte(Color(colour, 1.0)) if colour.a > 0.6 else Look.lit(colour))


func _figure(part: Dictionary, place: Rect2, room: Dictionary) -> Node3D:
	var holder := Node3D.new()
	for team: Dictionary in room.get("teams", []):
		for player: Dictionary in team.players:
			if player.nickname == part.nickname:
				var figure := Figure.of_avatar(player.avatar, team.id)
				figure.scale = Vector3.ONE * place.size.y / 1.9
				figure.position.y = -place.size.y / 2.0
				holder.add_child(figure)
	return holder
