extends StageTest

const AVATAR := {
	"build": "MEDIUM", "skin": "TAN", "hair": "SHORT", "hairColour": "BROWN", "top": "TEE",
	"topColour": "TEAL", "extras": [],
}
const THERE := [{"at": 0.0, "share": 0.0}, {"at": 4000.0, "share": 1.0}]


func _teams(red: int, blue: int) -> Array:
	var teams := []
	for team: Array in [["RED", red], ["BLUE", blue]]:
		var players := []
		for place: int in team[1]:
			players.append({"nickname": "%s %d" % [team[0], place], "avatar": AVATAR})
		teams.append({"id": team[0], "players": players})
	return teams


func _people(red: int, blue: int) -> CornerPeople:
	var people := CornerPeople.new(CornerLayout.new(maxi(red, blue)))
	tree.root.add_child(people)
	people.invite(_teams(red, blue))
	return people


func test_counts_the_way_like_the_page() -> void:
	var turns := [
		{"at": 0.0, "share": 0.0}, {"at": 2000.0, "share": 0.5}, {"at": 3500.0, "share": 0.0}
	]
	equal(CornerTiming.share_at([], 5.0), 1.0, "without a way everyone sits")
	equal(CornerTiming.share_at(THERE, -100.0), 0.0, "before the way")
	equal(CornerTiming.share_at(THERE, 1000.0), 0.25, "on the way")
	equal(CornerTiming.share_at(THERE, 9000.0), 1.0, "after the way")
	equal(CornerTiming.share_at(turns, 2750.0), 0.25, "turned around halfway")
	equal(CornerTiming.direction_at(turns, 1000.0), 1, "to the sofas")
	equal(CornerTiming.direction_at(turns, 3000.0), -1, "back to the desks")
	equal(CornerTiming.direction_at(turns, 4000.0), 0, "at rest")


func test_has_a_seat_for_everyone() -> void:
	for guests in range(1, 13):
		var layout := CornerLayout.new(guests)
		var inside := layout.seats * CornerLayout.SEAT_WIDTH / 2.0
		for team: String in ["RED", "BLUE"]:
			var last := -INF
			for place in guests:
				var seat := layout.sofa(team).affine_inverse() * layout.seat(team, place, guests).origin
				check(absf(seat.x) < inside, "%d guests fit on the sofa" % guests)
				check(seat.x > last, "%d guests sit from left to right" % guests)
				last = seat.x


func test_everyone_ends_on_the_own_seat() -> void:
	var people := _people(4, 2)
	people.place_all({"way": THERE}, {}, 0.0, 0.0)
	check(people._guests["RED 0"].figure.position.x > 9.0, "comes from the right")
	people.place_all({"way": THERE}, {}, 4000.0, 0.0)
	for nickname: String in people.names():
		var figure: Figure = people._guests[nickname].figure
		check(figure.position.is_equal_approx(people.seat_of(nickname).origin), nickname + " sits")
	people.free()


func test_host_goes_from_guest_to_guest_around_the_table() -> void:
	var people := _people(3, 3)
	var walk := {"host": {"from": "RED 0", "to": "BLUE 2", "startedAt": 0.0, "millis": 2000.0}}
	people.place_all(walk, {}, 0.0, 0.0)
	check(people.host_place().is_equal_approx(people.host_spot("RED 0")), "begins at the first")
	var nearest := INF
	for step in 41:
		people.place_all(walk, {}, step * 50.0, 0.0)
		nearest = minf(nearest, people.host_place().distance_to(Vector3(0.0, 0.0, 1.35)))
	check(nearest > 0.75, "keeps clear of the table")
	check(people.host_place().is_equal_approx(people.host_spot("BLUE 2")), "ends at the second")
	people.place_all({"host": {"to": "Nobody"}}, {}, 0.0, 0.0)
	check(people.host_place().is_equal_approx(CornerLayout.HOST_WAITS), "waits in the middle")
	people.free()


func test_guests_come_and_go() -> void:
	var people := _people(2, 1)
	people.invite(_teams(1, 1))
	equal(people.names(), ["RED 0", "BLUE 0"], "who is still there")
	people.free()


func test_less_motion_shows_everyone_seated() -> void:
	var corner := SofaCorner.new()
	tree.root.add_child(corner)
	corner.show_state({
		"room": {"teams": _teams(2, 2)}, "still": true, "moods": {},
		"props": {"way": THERE, "shot": {"to": {"name": "game"}}},
	})
	check(corner._people._guests["RED 0"].figure.position.x < 0.0, "sits on the red sofa")
	check(absf(corner.camera().position.x) < 0.01, "the camera shows both sofas")
	corner.free()
