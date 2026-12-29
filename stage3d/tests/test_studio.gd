extends SceneTree
## Tests of the studio: everything stands where the page measured it.
## godot --headless --path stage3d --script res://tests/test_studio.gd

const WIDE := {"wall": [0.16, 0.05, 0.68, 0.48], "teams": {"RED": [0.03, 0.56, 0.38, 0.36], "BLUE": [0.59, 0.56, 0.38, 0.36]}}
const CLOSE := {"wall": [0.22, 0.06, 0.56, 0.76], "teams": {"RED": [0.01, 0.1, 0.2, 0.86], "BLUE": [0.79, 0.1, 0.2, 0.86]}}
const FULL := {"wall": [0.01, 0.02, 0.98, 0.96]}
const SCREENS: Array[float] = [16.0 / 9.0, 16.0 / 10.0, 4.0 / 3.0, 21.0 / 9.0]

var _failures := 0


func _initialize() -> void:
	_test_shots()
	_test_wall()
	_test_desks()
	_test_seats()
	_test_slide()
	print("studio: %s" % ("ok" if _failures == 0 else "%d failed" % _failures))
	quit(mini(_failures, 1))


func _check(what: String, is_so: bool) -> void:
	if not is_so:
		_failures += 1
		printerr("FAILED: " + what)


func _test_shots() -> void:
	_check("teams below the wall make the wide shot", StudioLayout.from_page(WIDE, 1.78).shot == "wide")
	_check("teams beside the wall make the close shot", StudioLayout.from_page(CLOSE, 1.78).shot == "close")
	_check("without teams only the wall is seen", StudioLayout.from_page(FULL, 1.78).shot == "full")
	_check("a page that measured nothing yet still gets a studio", StudioLayout.from_page({}, 1.78).wall_size.x > 1.0)


func _test_wall() -> void:
	for aspect in SCREENS:
		for page: Dictionary in [WIDE, CLOSE, FULL]:
			var layout := StudioLayout.from_page(page, aspect)
			var half := Vector3(layout.wall_size.x, -layout.wall_size.y, 0) / 2
			var wanted: Array = page["wall"]
			var top_left := layout.on_screen(layout.wall_centre - half)
			var end := layout.on_screen(layout.wall_centre + half)
			_check("%s: the wall lies under the one of the page at %.2f" % [layout.shot, aspect],
				top_left.distance_to(Vector2(wanted[0], wanted[1])) < 0.001
				and end.distance_to(Vector2(wanted[0] + wanted[2], wanted[1] + wanted[3])) < 0.001)


func _test_desks() -> void:
	for page: Dictionary in [WIDE, CLOSE]:
		var layout := StudioLayout.from_page(page, 16.0 / 9.0)
		for team in StudioLayout.TEAMS:
			var place: Array = page["teams"][team]
			var foot := layout.on_screen(Vector3(layout.desk_x[team], 0, layout.desk_z))
			_check("%s: the desk of %s stands at the foot of its place" % [layout.shot, team],
				foot.distance_to(Vector2(place[0] + place[2] / 2, place[1] + place[3])) < 0.001)


func _test_seats() -> void:
	for page: Dictionary in [WIDE, CLOSE]:
		var layout := StudioLayout.from_page(page, 16.0 / 9.0)
		for count in range(1, 12):
			var taken: Array[Vector3] = []
			for i in count:
				var feet := layout.seat("RED", i, count).origin
				_check("%s: seat %d of %d is one of its own" % [layout.shot, i, count],
					taken.all(func(other: Vector3) -> bool: return other.distance_to(feet) > 0.4))
				taken.append(feet)
				_check("%s: seat %d of %d is on the screen" % [layout.shot, i, count], layout.on_screen(feet).x > 0.0)
				if layout.shot == "close":
					var wall_from: float = page["wall"][0]
					_check("close: the face at seat %d of %d leaves the wall free" % [i, count],
						layout.on_screen(feet).x < wall_from)


func _test_slide() -> void:
	var from := StudioLayout.from_page(WIDE, 1.78)
	var to := StudioLayout.from_page(CLOSE, 1.78)
	_check("the slide begins where the camera was", StudioLayout.between(from, to, 0.0).eye.is_equal_approx(from.eye))
	_check("and ends at the new shot", StudioLayout.between(from, to, 1.0) == to)
