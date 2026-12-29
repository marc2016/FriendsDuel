class_name MusicQuizBoard
extends QuestionBoard
## Musikquiz: bars dance while the snippet plays; at the reveal the record slides out of its cover.

const STAGE_SECONDS := [2, 5, 10, 20]
const STAGE_POINTS := [40, 30, 20, 10]
const BARS := 16
const FAILED := "Der Ausschnitt kann gerade nicht geladen werden."

var _bars: Array[Node3D] = []
var _bar_height := 1.0
var _record: Node3D
var _cover_url := ""
var _cover: Texture2D
var _request: HTTPRequest


func step_of(of: Dictionary) -> Variant:
	return [of.songNumber, "reveal" if of.reveal else "stage"]


func play(effect: Dictionary) -> void:
	match effect.type:
		"wrongAnswer":
			pop("wrong %d" % (view.get("wrongAnswers", []).size() - 1))
		"buzzed":
			pop("headline")


func live(seconds: float) -> void:
	for i in _bars.size():
		if is_instance_valid(_bars[i]):
			_bars[i].scale.y = maxf(0.06, _height_of(i, seconds))
	if is_instance_valid(_record):
		_record.rotation.z = -seconds * 1.6


func build() -> void:
	_bars.clear()
	_record = null
	if view.phase == "unavailable" or view.songCount == 0:
		only(str(view.notice) if view.notice != null else "Die Runde ist vorbei.")
		return
	_controls()
	var head := "Lied %d von %d" % [view.songNumber, view.songCount]
	if view.stage > 0:
		head += " · Stufe %d · %d Punkte" % [view.stage, view.points]
	caption(head, Look.SOFT if view.reveal else Look.GOLD)
	if view.reveal:
		_reveal(view.reveal)
	else:
		_stage()
	write("Punkte dieser Runde: %s" % points_of_both(view.roundPoints), part_of_area(0.03, 0.93, 0.6, 0.06), open_area.size.y * 0.045, Look.WHITE, HORIZONTAL_ALIGNMENT_LEFT)


# The page plays the sound, so its switches are here; the picture takes the room beside them.
func _controls() -> void:
	var top := 0.0
	var bottom := area.y
	var unlock := control("sound-unlock")
	if unlock.has_area():
		_button(unlock, "Tippe hier, um den Ton einzuschalten", Look.GOLD, Look.INK)
		top = unlock.end.y
	var sound := control("sound-switch")
	if sound.has_area():
		_button(sound, "Ton auf diesem Gerät: %s" % ("an" if detail.get("soundOn") else "aus"), Look.PANEL)
		bottom = minf(bottom, sound.position.y)
	var wrong: Array = view.get("wrongAnswers", [])
	for i in wrong.size():
		var accept := control("accept-%d" % i)
		if accept.has_area():
			_button(accept, "„%s“ von %s anerkennen (%d P)" % [wrong[i].text, wrong[i].player, wrong[i].points], Look.PANEL)
			bottom = minf(bottom, accept.position.y)
	open_area = Rect2(0, top, area.x, bottom - top)


func _button(place: Rect2, text: String, colour: Color, ink := Look.WHITE) -> void:
	var button := holder(place)
	plate(button, place.size, colour)
	label(button, text, place.size * Vector2(0.92, 0.8), place.size.y * 0.5, Vector2.ZERO, ink)


func _stage() -> void:
	var place := part_of_area(0.12, 0.1, 0.76, 0.3)
	_bar_height = place.size.y
	var step := place.size.x / BARS
	for i in BARS:
		var bar := Node3D.new()
		bar.position = Vector3(middle(place).x + (i - (BARS - 1) / 2.0) * step, middle(place).y - place.size.y / 2.0, 0.1)
		var colour: Color = [Look.GOLD, Look.BLUE, Look.RED][i % 3]
		bar.add_child(Shapes.node(Shapes.box(Vector3(step * 0.7, _bar_height, 0.2)), Look.matte(colour), Vector3(0, _bar_height / 2.0, 0)))
		bar.scale.y = _height_of(i, 0.0)
		solid.add_child(bar)
		_bars.append(bar)
	var headline := write(headline_of(view), part_of_area(0.04, 0.42, 0.92, 0.15), open_area.size.y * 0.13, Look.GOLD if view.phase == "playing" else Look.WHITE)
	jumps(headline, "headline")
	if detail.get("snippetFailed") and view.phase != "answering":
		write(FAILED, part_of_area(0.05, 0.57, 0.9, 0.055), open_area.size.y * 0.045, Look.RED_SOFT)
	var places := grid(part_of_area(0.12, 0.63, 0.76, 0.12), 4, 4, area.x * 0.012)
	for i in 4:
		var current: bool = i + 1 == view.stage
		var past: bool = i + 1 < view.stage
		var size := places[i].size
		var card := holder(places[i], 0.16 if current else PLATE / 2.0)
		plate(card, size, Look.GOLD if current else Look.NIGHT if past else Look.PANEL)
		label(card, "%d s · %d P" % [STAGE_SECONDS[i], STAGE_POINTS[i]], size * Vector2(0.9, 0.8), size.y * 0.5, Vector2.ZERO, Look.INK if current else Look.SOFT if past else Look.WHITE)
	_wrong_answers(part_of_area(0.03, 0.765, 0.94, 0.1), null)
	write("Es zählt der Titel." if view.answers == "TITLE" else "Es zählt der Titel oder der Interpret.", part_of_area(0.05, 0.87, 0.9, 0.055), open_area.size.y * 0.042, Look.SOFT)


func _height_of(bar: int, seconds: float) -> float:
	if view.get("phase") != "playing":
		return 0.06
	if still:
		return 0.35 + 0.3 * sin(bar * 1.7)
	return 0.42 + 0.27 * sin(seconds * (5.0 + bar % 5) + bar * 1.9) + 0.25 * sin(seconds * (2.3 + bar % 3) + bar)


static func headline_of(of: Dictionary) -> String:
	match of.phase:
		"loading":
			return "Gleich geht es los" if of.firstSong else "Gleich kommt der Ausschnitt"
		"playing":
			return "Wer erkennt das Lied?"
		"answering":
			return "%s antwortet …" % of.answering
	return ""


# The wrong answers of this song; an empty one means that the time ran out.
func _wrong_answers(place: Rect2, accepted: Variant) -> void:
	var wrong: Array = view.wrongAnswers
	if wrong.is_empty():
		return
	var places := grid(place if wrong.size() > 1 else place.grow_individual(-area.x * 0.25, 0, -area.x * 0.25, 0), wrong.size(), 3 if wrong.size() <= 6 else 4, open_area.size.y * 0.012, open_area.size.y * 0.08)
	for i in wrong.size():
		var answer: Dictionary = wrong[i]
		var size := places[i].size
		var card := holder(places[i])
		plate(card, size, Look.TEAM[answer.team].darkened(0.55))
		var says := "Zeit abgelaufen" if answer.text == null else "„%s“ – %s" % [answer.text, "anerkannt" if accepted == i else "falsch"]
		label(card, "%s: %s" % [answer.player, says], size * Vector2(0.92, 0.86), size.y * 0.5, Vector2.ZERO, Look.TEAM_SOFT[answer.team])
		jumps(card, "wrong %d" % i)


func _reveal(reveal: Dictionary) -> void:
	_load_cover(reveal.coverUrl)
	var size := minf(open_area.size.y * 0.66, area.x * 0.32)
	var record := holder(Rect2(area.x * 0.05, open_area.position.y + open_area.size.y * 0.14, size, size), 0.05)
	_record = Node3D.new()
	record.add_child(_record)
	var black := Shapes.node(Shapes.rod(size * 0.47, size * 0.47, 0.03), Look.matte(Color("17151f"), 0.25))
	black.rotation.x = PI / 2.0
	_record.add_child(black)
	var paper := Shapes.node(Shapes.rod(size * 0.16, size * 0.16, 0.036), Look.matte(Look.RED))
	paper.rotation.x = PI / 2.0
	_record.add_child(paper)
	# Without a mark nobody sees it turn.
	_record.add_child(Shapes.node(Shapes.box(Vector3(size * 0.2, size * 0.025, 0.04)), Look.matte(Look.GOLD)))
	var out := size * 0.42
	var rest := record.position
	move(func(part: float): record.position = rest + Vector3(out * ease(part, 0.4), 0, 0), 0.8, 0.5)
	var sleeve := holder(Rect2(area.x * 0.05, open_area.position.y + open_area.size.y * 0.14, size, size), 0.14)
	plate(sleeve, Vector2.ONE * (size + 0.08), Look.GOLD)
	var picture := Shapes.node(Shapes.box(Vector3(size, size, 0.02)), Look.matte(Look.PANEL_QUIET), Vector3(0, 0, PLATE / 2.0))
	if _cover:
		var material := StandardMaterial3D.new()
		material.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		material.albedo_texture = _cover
		var front := QuadMesh.new()
		front.size = Vector2.ONE * size
		picture = Shapes.node(front, material, Vector3(0, 0, PLATE / 2.0 + 0.012))
	else:
		label(sleeve, reveal.title, Vector2.ONE * size * 0.8, size * 0.14, Vector2.ZERO, Look.GOLD, HORIZONTAL_ALIGNMENT_CENTER, 4).position.z += 0.02
	sleeve.add_child(picture)
	turn_in(sleeve)
	var left := area.x * 0.05 + size * 1.47 + area.x * 0.025
	var wide := area.x * 0.97 - left
	var row: Callable = func(top: float, high: float) -> Rect2: return Rect2(left, open_area.position.y + top * open_area.size.y, wide, high * open_area.size.y)
	write(reveal.title, row.call(0.13, 0.25), open_area.size.y * 0.13, Look.GOLD, HORIZONTAL_ALIGNMENT_LEFT, 3)
	write(reveal.artist, row.call(0.39, 0.12), open_area.size.y * 0.085, Look.WHITE, HORIZONTAL_ALIGNMENT_LEFT, 2)
	write(str(int(reveal.year)), row.call(0.51, 0.06), open_area.size.y * 0.055, Look.SOFT, HORIZONTAL_ALIGNMENT_LEFT)
	var line: Rect2 = row.call(0.59, 0.12)
	var card := holder(line)
	plate(card, line.size, Look.TEAM[reveal.winnerTeam] if reveal.winnerTeam != null else Look.PANEL_QUIET)
	label(card, winner_line(view), line.size * Vector2(0.94, 0.86), line.size.y * 0.42, Vector2.ZERO, Look.WHITE, HORIZONTAL_ALIGNMENT_CENTER, 2)
	pop_in(card, 0.9)
	if reveal.confusions:
		write("Oft verwechselt mit: %s" % ", ".join(reveal.confusions), row.call(0.73, 0.08), open_area.size.y * 0.042, Look.SOFT, HORIZONTAL_ALIGNMENT_LEFT, 2)
	_wrong_answers(part_of_area(0.03, 0.825, 0.94, 0.1), reveal.accepted)
	write("Hörprobe: Deezer", part_of_area(0.65, 0.93, 0.32, 0.06), open_area.size.y * 0.042, Look.SOFT, HORIZONTAL_ALIGNMENT_RIGHT)


static func winner_line(of: Dictionary) -> String:
	var reveal: Dictionary = of.reveal
	if reveal.winner == null or reveal.winnerTeam == null:
		return "Niemand hat das Lied erkannt."
	var team := "Team %s" % Look.TEAM_NAMES[reveal.winnerTeam]
	if reveal.accepted != null:
		return "%ss Antwort „%s“ wurde anerkannt: %d Punkte für %s" % [reveal.winner, of.wrongAnswers[reveal.accepted].text, reveal.points, team]
	return "%s hat es erkannt: %d Punkte für %s" % [reveal.winner, reveal.points, team]


# The picture lies on our own server. Until it is there, and if it never comes, the title stands on
# the sleeve.
func _load_cover(url: String) -> void:
	if url == _cover_url:
		return
	_cover_url = url
	_cover = null
	if _request:
		_request.queue_free()
		_request = null
	if not OS.has_feature("web") or not is_inside_tree():
		return
	_request = HTTPRequest.new()
	add_child(_request)
	_request.request_completed.connect(_on_cover)
	var origin: String = JavaScriptBridge.get_interface("window").location.origin
	_request.request(origin + url)


func _on_cover(_result: int, code: int, _headers: PackedStringArray, body: PackedByteArray) -> void:
	var picture := picture_in(body) if code == 200 else null
	if picture:
		picture.generate_mipmaps()
		_cover = ImageTexture.create_from_image(picture)
		if view.get("reveal"):
			rebuild()


static func picture_in(body: PackedByteArray) -> Image:
	if body.size() < 12:
		return null
	var picture := Image.new()
	var problem := ERR_FILE_UNRECOGNIZED
	if body[0] == 0xFF and body[1] == 0xD8:
		problem = picture.load_jpg_from_buffer(body)
	elif body[0] == 0x89 and body[1] == 0x50:
		problem = picture.load_png_from_buffer(body)
	elif body.slice(8, 12).get_string_from_ascii() == "WEBP":
		problem = picture.load_webp_from_buffer(body)
	return picture if problem == OK else null
