class_name DeskFront
extends Control
## What stands on the front of a desk, or on the sign with the points above a team.

const MOST_NAMES_IN_A_ROW := 7

var team := "RED"
var title := ""
var points: Variant = null
var players: Array = []
var spotlit: Array = []
var only_points := false
## The points hang on the sign, so the desk leaves them out.
var points_elsewhere := false


func _draw() -> void:
	var plate := StyleBoxFlat.new()
	plate.bg_color = StudioLook.TEAM_DEEP[team]
	plate.set_corner_radius_all(int(size.y * 0.12))
	if only_points:
		plate.set_border_width_all(5)
		plate.border_color = StudioLook.GOLD
	draw_style_box(plate, Rect2(Vector2.ZERO, size))
	if only_points:
		_line(title.to_upper(), Rect2(0, size.y * 0.06, size.x, size.y * 0.3), size.y * 0.24, StudioLook.GOLD, StudioLook.title_font())
		_line(str(points if points != null else 0), Rect2(0, size.y * 0.34, size.x, size.y * 0.6), size.y * 0.56, Color.WHITE, StudioLook.title_font())
		return
	var with_points: bool = points != null and not points_elsewhere
	var many := players.size() > 2 * _columns() or (size.x <= 420 and players.size() == 3)
	var names_from := size.y * (0.56 if with_points else 0.24 if many else 0.34)
	if with_points:
		_line(title.to_upper(), Rect2(size.x * 0.03, 0, size.x * 0.42, names_from), size.y * 0.3, StudioLook.GOLD, StudioLook.title_font())
		_line(str(points), Rect2(size.x * 0.5, 0, size.x * 0.47, names_from), size.y * 0.5, Color.WHITE, StudioLook.title_font())
	else:
		_line(title.to_upper(), Rect2(0, 0, size.x, names_from), names_from * 0.8, StudioLook.GOLD, StudioLook.title_font())
	_names(Rect2(0, names_from, size.x, size.y - names_from))


func _names(area: Rect2) -> void:
	if players.is_empty():
		_line("Noch keine Spieler", area, area.size.y * 0.3, Color.WHITE, StudioLook.text_font())
		return
	# On the narrow desk of the close shot three names stand below each other, so that long ones stay readable.
	var columns := 1 if size.x <= 420 and players.size() <= 3 else mini(players.size(), _columns())
	var rows := ceili(players.size() / float(columns))
	var cell := Vector2(area.size.x / columns, area.size.y / rows)
	for i in players.size():
		var row := i / columns
		var in_row := mini(columns, players.size() - row * columns)
		var left := area.position.x + (area.size.x - in_row * cell.x) / 2
		_name_of(players[i], Rect2(Vector2(left + (i % columns) * cell.x, area.position.y + row * cell.y), cell).grow(-2))


func _columns() -> int:
	return clampi(int(size.x / 112.0), 1, MOST_NAMES_IN_A_ROW) if size.x > 420 else 2


func _name_of(player: Dictionary, place: Rect2) -> void:
	var nickname: String = player.get("nickname", "")
	var lit := spotlit.has(nickname)
	var pill := StyleBoxFlat.new()
	pill.bg_color = StudioLook.GOLD if lit else Color(0, 0, 0, 0.35)
	var height := minf(place.size.y, 46.0)
	pill.set_corner_radius_all(int(height / 2))
	var strip := Rect2(place.position.x, place.get_center().y - height / 2, place.size.x, height)
	if player.get("own", false):
		pill.set_border_width_all(3)
		pill.border_color = Color.WHITE
	draw_style_box(pill, strip)
	var text := strip.grow_individual(-height * 0.25, 0, -height * 0.25, 0)
	var lamp: Variant = player.get("lamp")
	if lamp != null:
		var bulb := Vector2(strip.position.x + height * 0.48, strip.get_center().y)
		draw_circle(bulb, height * 0.27, Color("5cff8a") if lamp else Color(0, 0, 0, 0.6), true, -1, true)
		draw_circle(bulb, height * 0.27, Color.WHITE if lamp else Color(1, 1, 1, 0.55), false, 2.0, true)
		text = text.grow_individual(-height * 0.55, 0, 0, 0)
	if player.get("admin", false):
		_crown(Vector2(strip.end.x - height * 0.5, strip.get_center().y), height * 0.3, StudioLook.INK if lit else StudioLook.GOLD)
		text = text.grow_individual(0, 0, -height * 0.55, 0)
	var colour := StudioLook.INK if lit else Color.WHITE
	if not player.get("connected", true) or player.get("free", false):
		colour.a = 0.6
	_line(nickname, text, height * 0.62, colour, StudioLook.text_font())


# The sign of the room admin, as on the page.
func _crown(centre: Vector2, reach: float, colour: Color) -> void:
	var points := PackedVector2Array()
	for corner: Vector2 in [Vector2(-1, -0.6), Vector2(-0.45, 0), Vector2(0, -0.9), Vector2(0.45, 0), Vector2(1, -0.6), Vector2(0.8, 0.8), Vector2(-0.8, 0.8)]:
		points.append(centre + corner * reach)
	draw_colored_polygon(points, colour)


# One line in the middle of `place`, as large as `most` allows and no wider than the place.
func _line(text: String, place: Rect2, most: float, colour: Color, font: Font) -> void:
	var letters := maxi(8, int(most))
	var wide := font.get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, letters).x
	if wide > place.size.x:
		letters = maxi(13, int(letters * place.size.x / wide))
	var shown := text
	while shown.length() > 2 and font.get_string_size(shown, HORIZONTAL_ALIGNMENT_LEFT, -1, letters).x > place.size.x:
		shown = shown.trim_suffix("…").left(-1) + "…"
		if shown.length() <= 2:
			break
	var used := font.get_string_size(shown, HORIZONTAL_ALIGNMENT_LEFT, -1, letters).x
	var base := place.get_center().y + (font.get_ascent(letters) - font.get_descent(letters)) / 2
	draw_string(font, Vector2(place.get_center().x - used / 2, base), shown, HORIZONTAL_ALIGNMENT_LEFT, -1, letters, colour)
