class_name PosterRound
extends BuzzerPictureGame
## Movie posters (Filmplakate): the poster gets sharper in its frame, titles help later on.


func _unavailable_notice() -> String:
	return "Gerade können keine Filmplakate geladen werden."


func _over_notice() -> String:
	return "Alle Plakate gespielt"


func _caption() -> String:
	return "Plakat %d von %d" % [_view.posterNumber, _view.posterCount]


# TMDB asks for these words wherever its pictures are shown.
func _source() -> String:
	if not _view.fromTmdb:
		return ""
	return "Diese Anwendung verwendet die TMDB-API, wird aber von TMDB weder unterstützt noch zertifiziert."


func _picture_share() -> float:
	return minf(0.48, area.y * 0.62 / area.x)


func _show_picture() -> void:
	if _view.imageUrl:
		_frame.show_picture(_view.imageUrl)


func _badge_of() -> Array:
	match _view.phase:
		"revealing":
			return ["Buzzer frei!", null, false]
		"answering":
			return ["%s antwortet" % _view.answering, _view.answeringTeam, false]
	var solved: bool = _view.solution != null and _view.solution.solvedBy != null
	return ["Gelöst!" if solved else "Nicht erkannt", null, not solved]


func _solution_parts(parent: Node3D) -> Array:
	var solution: Dictionary = _view.solution
	var solved: bool = solution.solvedBy != null and solution.team != null
	var line := _winner_line("Niemand hat das Plakat erkannt.")
	var parts := [[unit * 0.26, func(at, size): write(parent, at, size, solution.title, Look.GOLD if solved else Look.SOFT, HORIZONTAL_ALIGNMENT_CENTER, 3)]]
	if solution.originalTitle != solution.title:
		parts.append([unit * 0.06, func(at, size): write(parent, at, size, solution.originalTitle, Look.SOFT)])
	if solved:
		parts.append([unit * 0.22, func(at, size): counter(parent, at, Vector2(size.y * 1.7, size.y), "Für %s" % Look.TEAM_NAMES[solution.team], int(solution.points))])
	parts.append([unit * 0.11, func(at, size): write(parent, at, size, line[0], line[1], HORIZONTAL_ALIGNMENT_CENTER, 2)])
	return parts


func _wrong_answers() -> Array:
	return _view.wrongTitles.map(func(wrong): return "%s: „%s“ – falsch" % [wrong.player, wrong.text])


# The solved poster turns around once, like a letter board.
func _celebrate() -> void:
	_frame.rotation.y = -TAU
	create_tween().tween_property(_frame, "rotation:y", 0.0, 0.9).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
