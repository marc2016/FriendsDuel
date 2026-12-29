extends StageTest

const BUILDS := ["SLIM", "MEDIUM", "STURDY", "ROUND"]
const HAIRS := [
	"BALD", "SHORT", "CURLY", "LONG", "BUN", "AFRO", "MOHAWK", "CAP", "BEANIE", "TOP_HAT",
	"CROWN", "HEADPHONES"
]
const TOPS := ["TEE", "HOODIE", "STRIPES", "DUNGAREES", "JACKET", "SWEATER"]
const EXTRAS := ["GLASSES", "SUNGLASSES", "BEARD", "FRECKLES"]

func _avatar(changes := {}) -> Dictionary:
	var avatar := {
		"build": "MEDIUM", "skin": "TAN", "hair": "SHORT", "hairColour": "BLOND",
		"top": "TEE", "topColour": "TEAL", "extras": []
	}
	return avatar.merged(changes, true)


func _sets_of_extras() -> Array:
	var sets := []
	for bits in 1 << EXTRAS.size():
		var chosen := EXTRAS.filter(func(extra: String) -> bool:
			return bits & (1 << EXTRAS.find(extra)))
		if chosen.size() <= 3 and not ("GLASSES" in chosen and "SUNGLASSES" in chosen):
			sets.append(chosen)
	return sets


func test_every_saved_figure_has_all_its_parts() -> void:
	for build: String in BUILDS:
		for top: String in TOPS:
			for hair: String in HAIRS:
				for extras: Array in _sets_of_extras():
					var names := FigureKit.part_names(
						_avatar({"build": build, "top": top, "hair": hair, "extras": extras})
					)
					var wanted := ["hips_" + build, "top_%s_%s" % [top, build], "arms_" + top]
					if hair != "BALD":
						wanted.append("hair_" + hair)
					for extra: String in extras:
						wanted.append("extra_" + extra)
					for name: String in wanted:
						check(name in names and FigureKit.has_part(name), "%s is missing" % name)


func test_every_model_can_be_drawn() -> void:
	for i in 48:
		var avatar := _avatar({
			"build": BUILDS[i % 4], "top": TOPS[i % 6], "hair": HAIRS[i % 12],
			"extras": [EXTRAS[i % 4]]
		})
		var mesh := FigureKit.avatar_mesh(avatar, "RED")
		var size := mesh.get_aabb().size
		check(mesh.get_surface_count() in [1, 2, 3], "surfaces of %s" % avatar)
		check(size.y > 1.55 and size.y < 2.0, "height of %s is %s" % [avatar, size.y])
	for face: String in Figure.MOODS + ["blink"]:
		for robot: bool in [false, true]:
			check(FigureKit.face_mesh(face, robot).get_surface_count() > 0, "face " + face)
	check(FigureKit.avatar_mesh({"build": "ROBOT"}, "BLUE").get_surface_count() > 0, "robot")
	check(FigureKit.host_mesh().get_surface_count() > 0, "host")


func test_colours_follow_the_avatar() -> void:
	var colours := FigureKit.colours_of(_avatar(), "BLUE")
	check(colours["skin"] == "#c98b5e", "skin colour")
	check(colours["hair"] == "#f1d27a", "hair colour")
	check(colours["top"] == "#2ec4a0" and colours["cap"] == "#2ec4a0", "top colour")
	check(colours["scarf"] != FigureKit.colours_of(_avatar(), "RED")["scarf"], "team scarf")
	var white := FigureKit.colours_of(_avatar({"topColour": "WHITE"}), "")
	check(white["cap"] != white["top"], "a white top has a coloured cap")


func test_unknown_parts_are_left_out() -> void:
	var figure := Figure.of_avatar({"build": "HUGE", "hair": "WIG", "extras": ["WINGS"]}, "GREEN")
	check(figure != null, "a figure with unknown parts")
	figure.free()


func _on_stage(avatar: Dictionary) -> Figure:
	var figure := Figure.of_avatar(avatar, "RED")
	tree.root.add_child(figure)
	return figure


func _height_of(figure: Figure, bone: String) -> float:
	var skeleton := figure._skeleton
	return skeleton.get_bone_global_pose(skeleton.find_bone(bone)).origin.y


func test_feet_stay_on_the_floor() -> void:
	var figure := _on_stage(_avatar())
	for movement in ["stand", "walk", "sit", "wave", "shocked", "sad", "lift"]:
		figure.play(movement, 0.0)
		for step in 8:
			figure._player.seek(figure._player.current_animation_length * step / 8.0, true)
			await tree.process_frame
			var lower := minf(_height_of(figure, "foot.L"), _height_of(figure, "foot.R"))
			check(absf(lower - 0.08) < 0.02, "%s: a foot stands on the floor (%s)" % [movement, lower])
	figure.free()


func test_movements_while_sitting() -> void:
	var figure := _on_stage(_avatar())
	figure.play("sit", 0.0)
	for movement in ["wave", "cheer", "shocked", "sad", "lift"]:
		figure.play(movement, 0.0)
		await tree.process_frame
		await tree.process_frame
		check(_height_of(figure, "hips") < 0.63, "%s is played sitting" % movement)
	figure.play("stand", 0.0)
	await tree.process_frame
	await tree.process_frame
	check(_height_of(figure, "hips") > 0.66, "stand gets up")
	figure.free()


func test_one_pass_goes_back() -> void:
	var figure := _on_stage(_avatar())
	var done: Array[String] = []
	figure.finished.connect(func(movement: String) -> void: done.append(movement))
	figure.play("sit", 0.0)
	figure.play_once("cheer")
	check(figure.mood == "happy", "a cheering figure looks happy")
	figure._process(5.0)
	check(done == ["cheer"], "one pass is reported once")
	check(figure._player.current_animation == "sit", "the figure sits again")
	check(figure.mood == "idle", "the face is calm again")
	figure.mood = "sad"
	figure.play_once("wave")
	figure._process(5.0)
	check(figure.mood == "sad", "a face that was set stays after one pass")
	figure.free()


func test_a_quick_figure_runs() -> void:
	var figure := _on_stage(_avatar())
	figure.play("walk", 0.0)
	figure.pace = 1.5
	check(figure._player.current_animation == "walk", "a pace of 1.5 is walked")
	check(is_equal_approx(figure._player.speed_scale, 1.5), "the walk is quicker")
	figure.pace = 5.0
	check(figure._player.current_animation == "run", "a pace of 5 is run")
	check(is_equal_approx(figure._player.speed_scale, 1.25), "the run is quicker")
	figure.play("stand", 0.0)
	check(is_equal_approx(figure._player.speed_scale, 1.0), "standing keeps its speed")
	figure.free()


func test_reduced_motion_keeps_the_pose() -> void:
	Figure.still = true
	var figure := _on_stage(_avatar())
	figure.play("cheer")
	await tree.process_frame
	var before := _height_of(figure, "hand.L")
	await tree.create_timer(0.2).timeout
	check(is_equal_approx(_height_of(figure, "hand.L"), before), "the figure keeps its pose")
	check(before > 1.2, "the arms are up without a movement (%s)" % before)
	figure.play_once("wave")
	figure._process(5.0)
	check(figure._player.current_animation == "cheer", "one pass ends without motion too")
	Figure.still = false
	figure.free()


func test_the_trophy_is_above_the_head() -> void:
	for figure: Figure in [_on_stage(_avatar({"build": "ROUND"})), Figure.host()]:
		if not figure.is_inside_tree():
			tree.root.add_child(figure)
		var trophy := Node3D.new()
		figure.hold(trophy)
		figure.play("lift", 0.0)
		for i in 3:
			await tree.process_frame
		check(trophy.global_position.y > 1.65, "the trophy is up (%s)" % trophy.global_position)
		check(figure.hold(null) == trophy, "the trophy comes back")
		trophy.free()
		figure.free()
