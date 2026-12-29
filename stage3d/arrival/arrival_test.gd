extends StageTest
## The arrival on the red carpet: its times, its cameras and the same picture on every screen.

const AVATAR := {
	"build": "MEDIUM", "skin": "TAN", "hair": "SHORT", "hairColour": "BLOND",
	"top": "TEE", "topColour": "TEAL", "extras": []
}


func test_every_guest_has_four_seconds() -> void:
	var expected := {
		-50.0: ["opening", -1, 0.0], 2999.0: ["opening", -1, 2999.0], 3000.0: ["arrival", 0, 0.0],
		6999.0: ["arrival", 0, 3999.0], 7000.0: ["arrival", 1, 0.0], 11000.0: ["closing", -1, 0.0],
	}
	for elapsed: float in expected:
		var moment := ArrivalTimeline.moment_at(elapsed, 2)
		check([moment.part, moment.index, moment.at] == expected[elapsed], "the moment at %d ms" % elapsed)
	check(ArrivalTimeline.moment_at(3000, 0).part == "closing", "an evening without guests")


func test_the_last_frame_stays() -> void:
	check(ArrivalTimeline.moment_at(60000, 1) == ArrivalTimeline.moment_at(90000, 1), "the last frame")


func test_the_guest_leaves_a_standing_car() -> void:
	for t in range(int(ArrivalTimeline.CUT_TO_CARPET) + 50, int(ArrivalTimeline.STEP_OUT.y), 10):
		check(is_equal_approx(ArrivalTimeline.limousine_x(t), -ArrivalTimeline.LIMO_DOOR_X), "the car stands at %d ms" % t)
		check(ArrivalTimeline.car_door(t) > 0.9, "the car door is open at %d ms" % t)
	check(ArrivalTimeline.car_door(ArrivalTimeline.DRIVE_OFF.x) == 0.0, "the door is shut before driving off")


func test_nothing_jumps_within_a_shot() -> void:
	for t in range(0, 3990, 10):
		check(absf(ArrivalTimeline.limousine_x(t + 10) - ArrivalTimeline.limousine_x(t)) < 1.2, "the car at %d ms" % t)
		if t + 10 != int(ArrivalTimeline.GO_IN.x):
			check(absf(ArrivalTimeline.guest_z(t + 10) - ArrivalTimeline.guest_z(t)) < 0.05, "the guest at %d ms" % t)


func test_a_shot_covers_every_moment() -> void:
	for elapsed in range(0, 3000 + 4000 + 2500, 10):
		var moment := ArrivalTimeline.moment_at(elapsed, 1)
		var shot: Array = ArrivalCamera.SHOTS[ArrivalCamera.shot_at(moment)]
		check(shot[0] == moment.part and ArrivalTimeline.within(moment.at, shot[1]), "a shot at %d ms" % elapsed)


func test_still_cameras_only_cut() -> void:
	var views := {}
	for elapsed in range(0, 3000 + 4000 + 2500, 10):
		views[ArrivalCamera.view_at(ArrivalTimeline.moment_at(elapsed, 1), true)] = true
	check(views.size() == ArrivalCamera.SHOTS.size(), "one still view per shot")


func _scene() -> Arrival:
	var scene := Arrival.new()
	tree.root.add_child(scene)
	scene.set_process(false)
	return scene


func _state(still: bool) -> Dictionary:
	var guests := [{"avatar": AVATAR, "team": "RED"}, {"avatar": AVATAR, "team": "BLUE"}]
	return {"still": still, "props": {"since": 1.0, "arrivals": guests}}


# The place of everything that has one, without the figures' own bones.
func _picture(scene: Arrival) -> Array:
	var places := [scene.camera().transform]
	for child in scene.get_children():
		if child is Node3D and child.visible:
			places.append(child.transform)
	return places


func test_a_reload_shows_the_same_picture() -> void:
	var scene := _scene()
	scene.show_state(_state(false))
	for elapsed in range(0, 8600, 40):
		scene.show_at(elapsed)
	var watched := _picture(scene)
	scene.show_state({"props": {}})
	scene.show_state(_state(false))
	scene.show_at(8560)
	check(watched == _picture(scene), "a reload joins at the right place")
	scene.free()


func _flashes(scene: Arrival) -> int:
	var seen := 0
	for elapsed in range(0, 7000, 40):
		scene.show_at(elapsed)
		for photographer: Node in scene.find_children("*", "OmniLight3D", true, false):
			if photographer.get_parent() is Photographer and photographer.visible:
				seen += 1
	return seen


func test_guests_do_not_glide_with_reduced_motion() -> void:
	var scene := _scene()
	scene.show_state(_state(true))
	var places := {}
	for t in range(int(ArrivalTimeline.CUT_TO_CARPET), int(ArrivalTimeline.GO_IN.y), 50):
		scene.show_at(ArrivalTimeline.OPENING_MILLIS + t)
		places[scene._guests[0].transform] = true
	check(places.size() == 2, "the guest has one place per shot")
	scene.free()


func test_reduced_motion_has_no_flashes() -> void:
	var scene := _scene()
	scene.show_state(_state(false))
	check(_flashes(scene) > 0, "the photographers take pictures")
	scene.show_state(_state(true))
	check(_flashes(scene) == 0, "no flashes with reduced motion")
	scene.free()
