class_name ConfettiBombBoard
extends SkillBoard
## The confetti bomb (Konfetti-Bombe): its back for everybody, its front only for the player at it.
##
## What this device may not know never reaches it: the server sends the front to the operator alone
## and the pages of the manual to their readers.

const FALLING_SECONDS := 6.0
const PIECES := 120

var _clock: Words
var _news: Words
var _news_text := ""
var _news_colour := Look.WHITE
var _faults: Words
var _drawing: BombDrawing


func scene_key() -> String:
	var front: Variant = view.get("front")
	return "%s %s %s %s" % [view.phase, view.module, view.solved, front.kind if front else ""]


func build() -> void:
	_clock = null
	_news = null
	_faults = null
	_drawing = BombDrawing.new(self)
	if view.get("review"):
		_build_review(view.review)
	elif view.phase == "defusing":
		_build_defusing()
	elif view.phase == "over" and view.solved == 0 and view.faults == 0:
		write("Die Konfetti-Bombe braucht mindestens zwei Spieler.", part(0.05, 0.4, 0.9, 0.2), Look.WHITE, CENTRE, 2)


func refresh(_fresh: bool) -> void:
	if _faults:
		_faults.say("Fehler: %d von %d" % [view.faults, view.faultsToPop])
		_faults.modulate = Look.WHITE if view.faults == 0 else BombDrawing.COLOURS.RED
	if view.phase == "defusing":
		if view.get("front"):
			_drawing.show_front(view.front)
		elif view.pages:
			_drawing.show_page(_page_open())
	_show_news()
	_show_clock()


func play(effect: Dictionary) -> void:
	match effect.type:
		"faultMade":
			_news_text = "Falsch! %d Sekunden weniger." % effect.seconds
			_news_colour = BombDrawing.COLOURS.RED
		"moduleSolved":
			_news_text = "Modul %d entschärft!" % effect.module
			_news_colour = BombDrawing.COLOURS.GREEN
			burst(Vector3(0, 0, 0.5), BombDrawing.COLOURS.values(), 24, 0.18)
		"bombDefused":
			burst(Vector3(0, area.y * 0.1, 0.5), [Look.GOLD, Look.WHITE, BombDrawing.COLOURS.GREEN], 60)
		"bombWentOff":
			if not still and is_inside_tree():
				var paper := Confetti.new()
				add_child(paper)
				paper.rain(BombDrawing.COLOURS.values(), PIECES, area, FALLING_SECONDS)
	_show_news()
	if _news and _news_text:
		pop(_news)


func _process(_delta: float) -> void:
	_show_clock()
	if _drawing:
		_drawing.blink()


func _build_defusing() -> void:
	headline("Modul %d von %d: %s" % [view.module, view.modules, BombDrawing.KIND_NAMES[view.kind]])
	_faults = write("", part(0.02, 0.92, 0.3, 0.07), Look.WHITE, LEFT)
	_news = write("", part(0.33, 0.915, 0.65, 0.08), Look.WHITE, RIGHT)
	if viewer() == "":
		write("%s sieht die Vorderseite. Alle anderen haben die Anleitung." % view.operator, part(0.02, 0.07, 0.96, 0.08), Look.WHITE)
		_build_back(part(0.12, 0.17, 0.76, 0.72))
		return
	_clock = write("", part(0.8, 0.005, 0.18, 0.09), BombDrawing.COLOURS.RED, RIGHT)
	if view.get("front"):
		write("Beschreib, was du siehst!", part(0.2, 0.07, 0.6, 0.075), Look.GOLD)
	elif view.pages:
		write("Frag %s aus! Diese Einträge hast nur du." % view.operator, part(0.12, 0.07, 0.68, 0.075), Look.GOLD)
	else:
		write("%s steht an der Bombe. Du spielst ab der nächsten Runde mit." % view.operator, part(0.05, 0.4, 0.9, 0.2), Look.WHITE, CENTRE, 2)


# Three confetti cannons on a box with the clock and a lamp for each module; nothing of the front.
func _build_back(place: Rect2) -> void:
	var unit := minf(place.size.x / 160.0, place.size.y / 110.0)
	var bomb := Node3D.new()
	bomb.position = Vector3(place.get_center().x, place.position.y, 0)
	bomb.scale = Vector3(unit, unit, 1.0)
	solid.add_child(bomb)
	var paper := BombDrawing.COLOURS.values()
	var bits := Swarm.of(Shapes.box(Vector3.ONE))
	bomb.add_child(bits)
	for cannon in 3:
		var x := (cannon - 1) * 42.0
		var colour: Color = BombDrawing.COLOURS[["RED", "YELLOW", "BLUE"][cannon]]
		bomb.add_child(_upright(13.0, 26.0, 0.15, colour, Vector3(x, 82, 0.2)))
		bomb.add_child(_upright(16.0, 7.0, 0.19, colour.lightened(0.2), Vector3(x, 95, 0.2)))
		for piece in 12:
			var at := Vector3(x - 11 + piece * 2.0, 100 + (piece * 5 + cannon * 3) % 8, 0.15 + (piece % 3) * 0.06)
			bits.add(at, Vector3(3.4, 3.4, 0.03), paper[(piece + cannon) % paper.size()], Basis(Vector3.BACK, piece * 0.8))
	plate(Rect2(-66, 6, 132, 66), Look.PANEL, 0.36, 0.02, bomb)
	for y: float in [12.0, 58.0]:
		bomb.add_child(Shapes.node(Shapes.box(Vector3(132.6, 7, 0.02)), Look.matte(Look.INK), Vector3(0, y + 3.5, 0.385)))
		for stripe in 12:
			bits.add(Vector3(-60.5 + stripe * 11, y + 3.5, 0.395), Vector3(5, 7, 0.02), BombDrawing.COLOURS.YELLOW, Basis(Vector3(1, 0, 0), Vector3(-0.35, 1, 0), Vector3.BACK))
	bits.done()
	plate(Rect2(-37, 31, 74, 24), Look.INK, 0.05, 0.37, bomb)
	plate(Rect2(-78, 0, 156, 6), Look.GOLD_DEEP, 0.45, 0.0, bomb)
	var modules := int(view.modules)
	for module in modules:
		var colour: Color = BombDrawing.COLOURS.GREEN if module < view.solved else Look.GOLD if module == view.solved else Look.INK
		var lamp := Shapes.node(Shapes.ball(1.0), Look.lit(colour) if module <= view.solved else Look.matte(colour), Vector3((module - (modules - 1) / 2.0) * 10.0, 25, 0.4))
		lamp.scale = Vector3(3.4, 3.4, 0.04)
		bomb.add_child(lamp)
	var face := Rect2(bomb.position.x - 34 * unit, bomb.position.y + 33 * unit, 68 * unit, 20 * unit)
	_clock = write("", face, BombDrawing.COLOURS.RED, CENTRE, 1, 0.44)


func _upright(radius: float, height: float, depth: float, colour: Color, at: Vector3) -> MeshInstance3D:
	var tube := Shapes.node(Shapes.rod(1.0, 1.0, 1.0), Look.matte(colour), at)
	tube.scale = Vector3(radius, height, depth)
	return tube


# Front, manual and solution side by side, so that everybody sees where it got stuck.
func _build_review(review: Dictionary) -> void:
	write("Entschärft!" if review.outcome == "DEFUSED" else "Konfetti!", part(0.1, 0.01, 0.8, 0.12), Look.GOLD)
	write(outcome_line(view, review), part(0.05, 0.13, 0.9, 0.065), Look.WHITE)
	write(points_line(view), part(0.05, 0.195, 0.9, 0.06), Look.GOLD)
	_drawing.place = part(0.03, 0.28, 0.46, 0.6)
	_drawing.cut_wire = int(review.wire) if review.get("wire") != null else -1
	_drawing.show_front(review.front)
	_drawing.place = part(0.51, 0.28, 0.46, 0.6)
	_drawing.show_page(review.page, false)
	write("So ging Modul %d (%s): %s" % [review.module, BombDrawing.KIND_NAMES[review.front.kind], review.solution], part(0.03, 0.9, 0.94, 0.08), Look.WHITE, CENTRE, 1)


# A new module opens its page; the page says when its player leafs to another one.
func _page_open() -> Dictionary:
	var wanted: float = detail.get("page", view.module)
	for page: Dictionary in view.pages:
		if page.module == wanted:
			return page
	return view.pages[0]


func _show_news() -> void:
	if _news:
		_news.say(_news_text)
		_news.modulate = _news_colour


func _show_clock() -> void:
	if not _clock:
		return
	var end: Variant = signal_at()
	_clock.say("-:--" if end == null else clock_text(end - Page.server_now()))


static func clock_text(millis: float) -> String:
	var seconds := maxi(0, ceili(millis / 1000.0))
	return "%d:%02d" % [seconds / 60, seconds % 60]


static func solved_line(shown: Dictionary) -> String:
	return "%d %s entschärft" % [shown.solved, "Modul" if shown.solved == 1 else "Module"]


static func outcome_line(shown: Dictionary, review: Dictionary) -> String:
	var solved := "Kein Modul entschärft" if shown.solved == 0 else solved_line(shown)
	match review.outcome:
		"DEFUSED":
			return "Zusammen habt ihr %s geschafft." % ("das Modul" if shown.modules == 1 else "alle %d Module" % shown.modules)
		"FAULTS":
			return "Das war der %d. Fehler. %s." % [shown.faultsToPop, solved]
	return "Die Zeit ist um. %s." % solved


static func points_line(shown: Dictionary) -> String:
	var points := int(shown.solved * shown.points)
	return "Keine Punkte" if points == 0 else "+%d für beide Teams" % points
