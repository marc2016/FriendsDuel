class_name PictureZoom
extends BuzzerPictureGame
## Picture zoom (Bildzoom): a tiny part of a photo that slowly zooms out.


func _usual_ratio() -> float:
	return 4.0 / 3.0


func _unavailable_notice() -> String:
	return "Gerade können keine Bilder geladen werden."


func _over_notice() -> String:
	return "Alle Bilder gespielt"


func _caption() -> String:
	return "Bild %d von %d" % [_view.pictureNumber, _view.pictureCount]


func _source() -> String:
	return "Bilder: Wikimedia Commons"


func _show_picture() -> void:
	if not _view.imageUrl:
		return
	_frame.show_picture(_view.imageUrl, true)
	var next: Variant = _view.nextImageUrl
	if next and _view.phase == "zooming" and _view.zoomFrom != null and not still:
		_frame.zoom_to(next, _view.zoomFrom, _view.stageSeconds)
	else:
		_frame.stop_zoom()
		if next:
			_frame.prepare(next)


func _badge_of() -> Array:
	match _view.phase:
		"countdown":
			return ["Gleich geht’s los", null, true]
		"zooming":
			return ["Buzzer frei!", null, false]
		"overtime":
			return ["Nachspielzeit", null, false]
		"answering":
			return ["%s antwortet" % _view.answering, _view.answeringTeam, false]
	var solved: bool = _view.solution != null and _view.solution.solvedBy != null
	return ["Erkannt!" if solved else "Nicht erkannt", null, not solved]


func _solution_parts(parent: Node3D) -> Array:
	var solution: Dictionary = _view.solution
	var line := _winner_line("Niemand hat das Bild erkannt.")
	return [
		[unit * 0.26, func(at, size): write(parent, at, size, solution.answer, Look.GOLD, HORIZONTAL_ALIGNMENT_CENTER, 3)],
		[unit * 0.12, func(at, size): write(parent, at, size, line[0], line[1], HORIZONTAL_ALIGNMENT_CENTER, 2)],
		[unit * 0.09, func(at, size): write(parent, at, size, credit_of(solution), Look.SOFT, HORIZONTAL_ALIGNMENT_CENTER, 2)],
	]


## Author and licence, as CC BY and CC BY-SA ask for.
static func credit_of(solution: Dictionary) -> String:
	var author: Variant = solution.author
	return "Bild: %s · %s · Ausschnitt · Wikimedia Commons" % [author if author else "unbekannt", solution.licence]


func _wrong_answers() -> Array:
	return _view.wrongAnswers.map(func(wrong): return "%s: „%s“ – %s" % [wrong.player, wrong.text, "zu allgemein" if wrong.tooGeneral else "falsch"])
