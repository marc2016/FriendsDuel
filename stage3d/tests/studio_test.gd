extends StageTest
## Everything in the studio stands where the page measured it.

const WIDE := {"wall": [0.16, 0.05, 0.68, 0.48], "teams": {"RED": [0.03, 0.56, 0.38, 0.36], "BLUE": [0.59, 0.56, 0.38, 0.36]}}
const CLOSE := {"wall": [0.22, 0.06, 0.56, 0.76], "teams": {"RED": [0.01, 0.1, 0.2, 0.86], "BLUE": [0.79, 0.1, 0.2, 0.86]}}
const FULL := {"wall": [0.01, 0.02, 0.98, 0.96]}
const SCREENS: Array[float] = [16.0 / 9.0, 16.0 / 10.0, 4.0 / 3.0, 21.0 / 9.0]

func test_shots() -> void:
	check(StudioLayout.from_page(WIDE, 1.78).shot == "wide", "teams below the wall make the wide shot")
	check(StudioLayout.from_page(CLOSE, 1.78).shot == "close", "teams beside the wall make the close shot")
	check(StudioLayout.from_page(FULL, 1.78).shot == "full", "without teams only the wall is seen")
	check(StudioLayout.from_page({}, 1.78).wall_size.x > 1.0, "a page that measured nothing yet still gets a studio")


func test_wall() -> void:
	for aspect in SCREENS:
		for page: Dictionary in [WIDE, CLOSE, FULL]:
			var layout := StudioLayout.from_page(page, aspect)
			var half := Vector3(layout.wall_size.x, -layout.wall_size.y, 0) / 2
			var wanted: Array = page["wall"]
			var top_left := layout.on_screen(layout.wall_centre - half)
			var end := layout.on_screen(layout.wall_centre + half)
			check(top_left.distance_to(Vector2(wanted[0], wanted[1])) < 0.001
				and end.distance_to(Vector2(wanted[0] + wanted[2], wanted[1] + wanted[3])) < 0.001, "%s: the wall lies under the one of the page at %.2f" % [layout.shot, aspect])


func test_desks() -> void:
	for page: Dictionary in [WIDE, CLOSE]:
		var layout := StudioLayout.from_page(page, 16.0 / 9.0)
		for team in StudioLayout.TEAMS:
			var place: Array = page["teams"][team]
			var foot := layout.on_screen(Vector3(layout.desk_x[team], 0, layout.desk_z))
			check(foot.distance_to(Vector2(place[0] + place[2] / 2, place[1] + place[3])) < 0.001, "%s: the desk of %s stands at the foot of its place" % [layout.shot, team])


func test_seats() -> void:
	for page: Dictionary in [WIDE, CLOSE]:
		var layout := StudioLayout.from_page(page, 16.0 / 9.0)
		for count in range(1, 12):
			var taken: Array[Vector3] = []
			for i in count:
				var feet := layout.seat("RED", i, count).origin
				check(taken.all(func(other: Vector3) -> bool: return other.distance_to(feet) > 0.4), "%s: seat %d of %d is one of its own" % [layout.shot, i, count])
				taken.append(feet)
				check(layout.on_screen(feet).x > 0.0, "%s: seat %d of %d is on the screen" % [layout.shot, i, count])
				if layout.shot == "close":
					var wall_from: float = page["wall"][0]
					check(layout.on_screen(feet).x < wall_from, "close: the face at seat %d of %d leaves the wall free" % [i, count])


func test_slide() -> void:
	var from := StudioLayout.from_page(WIDE, 1.78)
	var to := StudioLayout.from_page(CLOSE, 1.78)
	check(StudioLayout.between(from, to, 0.0).eye.is_equal_approx(from.eye), "the slide begins where the camera was")
	check(StudioLayout.between(from, to, 1.0) == to, "and ends at the new shot")


func _state(changes := {}) -> Dictionary:
	var player := {"nickname": "Anna", "avatar": {}, "connected": true}
	var state := {
		"scene": "lobby", "still": true, "wall": "page", "free": {"RED": 1, "BLUE": 2},
		"layout": {"wall": WIDE.wall, "teams": WIDE.teams, "width": 1920, "height": 1080, "host": [0.45, 0.6, 0.1, 0.3]},
		"spotlit": [], "finished": {"Anna": true}, "notes": {}, "moods": {}, "props": {},
		"room": {"match": null, "teams": [
			{"id": "RED", "name": "Rot", "players": [player]}, {"id": "BLUE", "name": "Blau", "players": []}]},
	}
	state.merge(changes, true)
	return state


func test_lobby_shows_free_seats_and_host() -> void:
	var studio := Studio.new()
	tree.root.add_child(studio)
	studio.show_state(_state())
	equal(studio.shot(), "wide", "shot")
	check(studio._host.visible, "the host stands where the page keeps a place")
	equal(studio._teams["BLUE"]._waiting.multimesh.instance_count, 2, "free seats")
	check(studio._teams["RED"].figure_of("Anna") != null, "Anna stands at her desk")
	studio.show_state(_state({"layout": FULL}))
	equal(studio.shot(), "full", "shot in full screen")
	check(not studio._desks["RED"].visible, "full screen shows the wall alone")
	studio.free()


func test_signs_of_the_games_are_in_the_fonts() -> void:
	for sign in "✓✗◀▶·–…":
		check(Words.font_of_the_show().has_char(sign.unicode_at(0)), "the fonts of the show have %s" % sign)
