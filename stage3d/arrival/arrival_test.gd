extends SceneTree
## Checks the arrival without a screen. Run in stage3d/, after `godot --headless --import`:
##   godot --headless --script res://arrival/arrival_test.gd

const AVATAR := {
	"build": "MEDIUM", "skin": "TAN", "hair": "SHORT", "hairColour": "BLOND",
	"top": "TEE", "topColour": "TEAL", "extras": []
}

var _failures := 0


func _initialize() -> void:
	_every_guest_has_four_seconds()
	_the_last_frame_stays()
	_the_guest_leaves_a_standing_car()
	_nothing_jumps_within_a_shot()
	_a_shot_covers_every_moment()
	_still_cameras_only_cut()
	# Loaded late, so that the autoloads it needs are there.
	var scene: Node3D = load("res://arrival/arrival.gd").new()
	root.add_child(scene)
	scene.set_process(false)
	_a_reload_shows_the_same_picture(scene)
	_reduced_motion_has_no_flashes(scene)
	print("Arrival: %s" % ("all checks passed" if _failures == 0 else "%d failed" % _failures))
	quit(1 if _failures else 0)


func _check(right: bool, what: String) -> void:
	if not right:
		_failures += 1
		printerr("FAILED: " + what)


func _every_guest_has_four_seconds() -> void:
	var expected := {
		-50.0: ["opening", -1, 0.0], 2999.0: ["opening", -1, 2999.0], 3000.0: ["arrival", 0, 0.0],
		6999.0: ["arrival", 0, 3999.0], 7000.0: ["arrival", 1, 0.0], 11000.0: ["closing", -1, 0.0],
	}
	for elapsed: float in expected:
		var moment := ArrivalTimeline.moment_at(elapsed, 2)
		_check([moment.part, moment.index, moment.at] == expected[elapsed], "the moment at %d ms" % elapsed)
	_check(ArrivalTimeline.moment_at(3000, 0).part == "closing", "an evening without guests")


func _the_last_frame_stays() -> void:
	_check(ArrivalTimeline.moment_at(60000, 1) == ArrivalTimeline.moment_at(90000, 1), "the last frame")


func _the_guest_leaves_a_standing_car() -> void:
	for t in range(int(ArrivalTimeline.CUT_TO_CARPET) + 50, int(ArrivalTimeline.STEP_OUT.y), 10):
		_check(is_equal_approx(ArrivalTimeline.limousine_x(t), -ArrivalTimeline.LIMO_DOOR_X), "the car stands at %d ms" % t)
		_check(ArrivalTimeline.car_door(t) > 0.9, "the car door is open at %d ms" % t)
	_check(ArrivalTimeline.car_door(ArrivalTimeline.DRIVE_OFF.x) == 0.0, "the door is shut before driving off")


func _nothing_jumps_within_a_shot() -> void:
	for t in range(0, 3990, 10):
		_check(absf(ArrivalTimeline.limousine_x(t + 10) - ArrivalTimeline.limousine_x(t)) < 1.2, "the car at %d ms" % t)
		if t + 10 != int(ArrivalTimeline.GO_IN.x):
			_check(absf(ArrivalTimeline.guest_z(t + 10) - ArrivalTimeline.guest_z(t)) < 0.05, "the guest at %d ms" % t)


func _a_shot_covers_every_moment() -> void:
	for elapsed in range(0, 3000 + 4000 + 2500, 10):
		var moment := ArrivalTimeline.moment_at(elapsed, 1)
		var shot: Array = ArrivalCamera.SHOTS[ArrivalCamera.shot_at(moment)]
		_check(shot[0] == moment.part and ArrivalTimeline.within(moment.at, shot[1]), "a shot at %d ms" % elapsed)


func _still_cameras_only_cut() -> void:
	var views := {}
	for elapsed in range(0, 3000 + 4000 + 2500, 10):
		views[ArrivalCamera.view_at(ArrivalTimeline.moment_at(elapsed, 1), true)] = true
	_check(views.size() == ArrivalCamera.SHOTS.size(), "one still view per shot")


func _state(still: bool) -> Dictionary:
	var guests := [{"avatar": AVATAR, "team": "RED"}, {"avatar": AVATAR, "team": "BLUE"}]
	return {"still": still, "props": {"since": 1.0, "arrivals": guests}}


# The place of everything that has one, without the figures' own bones.
func _picture(scene: Node3D) -> Array:
	var places := [scene.camera().transform]
	for child in scene.get_children():
		if child is Node3D and child.visible:
			places.append(child.transform)
	return places


func _a_reload_shows_the_same_picture(scene: Node3D) -> void:
	scene.show_state(_state(false))
	for elapsed in range(0, 8600, 40):
		scene.show_at(elapsed)
	var watched := _picture(scene)
	scene.show_state({"props": {}})
	scene.show_state(_state(false))
	scene.show_at(8560)
	_check(watched == _picture(scene), "a reload joins at the right place")


func _flashes(scene: Node3D) -> int:
	var seen := 0
	for elapsed in range(0, 7000, 40):
		scene.show_at(elapsed)
		for photographer: Node in scene.find_children("*", "OmniLight3D", true, false):
			if photographer.get_parent() is Photographer and photographer.visible:
				seen += 1
	return seen


func _reduced_motion_has_no_flashes(scene: Node3D) -> void:
	scene.show_state(_state(false))
	_check(_flashes(scene) > 0, "the photographers take pictures")
	scene.show_state(_state(true))
	_check(_flashes(scene) == 0, "no flashes with reduced motion")
