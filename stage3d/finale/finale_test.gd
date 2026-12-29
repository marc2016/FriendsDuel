extends StageTest
## The standings and the finale.

const LAYOUT := {
	"width": 1920.0, "height": 1080.0, "wall": [0.2, 0.03, 0.6, 0.4],
	"teams": {"RED": [0.02, 0.3, 0.3, 0.65], "BLUE": [0.68, 0.3, 0.3, 0.65]},
	"host": [0.45, 0.6, 0.1, 0.35],
}


func _player(nickname: String) -> Dictionary:
	return {"nickname": nickname, "avatar": {}, "connected": true}


func _state(scene: String, red: int, blue: int, more := {}) -> Dictionary:
	var state := {
		"scene": scene, "layout": LAYOUT, "still": true,
		"room": {
			"teams": [
				{"id": "RED", "name": "Rot", "players": [_player("Mia"), _player("Ben"), _player("Jo")]},
				{"id": "BLUE", "name": "Blau", "players": [_player("Kai")]},
			],
			"match": {
				"winner": null if red == blue else ("RED" if red > blue else "BLUE"),
				"scores": [{"team": "RED", "points": red}, {"team": "BLUE", "points": blue}],
			},
		},
		"props": {"trophyAt": -1, "lines": ["Gewinner des Abends", "Rot gewinnt", "Rot 8"]},
	}
	state.merge(more, true)
	return state


func _finale(trophy_at: int, still := true) -> Dictionary:
	return _state("finale", 8, 4, {"still": still, "props": {"trophyAt": trophy_at, "lines": []}})


func test_shares() -> void:
	equal(FinaleSet.shares_of({"RED": 10, "BLUE": 5}), {"RED": 1.0, "BLUE": 0.5}, "the leader is at the top")
	equal(FinaleSet.shares_of({"RED": -3, "BLUE": 0}), {"RED": 0.0, "BLUE": 0.0}, "nobody is below the floor")


func test_every_team_fits() -> void:
	for count in range(0, 13):
		var team := {"id": "RED", "players": range(count).map(func(i): return _player(str(i)))}
		for space in [Vector2(3, 5), Vector2(6, 2.6), Vector2(1.5, 2)]:
			var rows := FinaleRows.new(team, space, 0.66)
			check(rows.wide() * rows.fitting <= space.x, "%d players fit across %s" % [count, space])
			check((rows.tall() + 0.66) * rows.fitting <= space.y + 0.01, "%d players fit below %s" % [count, space])
			var places := []
			for place in count:
				check(rows.place_of(place) not in places, "everyone has an own place")
				places.append(rows.place_of(place))


func test_platforms() -> void:
	await tree.process_frame
	var stage := FinaleSet.new()
	tree.root.add_child(stage)
	stage.show_state(_state("standings", 8, 4))
	var red := stage.platform("RED")
	equal(red.shown_points(), 8, "points on the platform")
	check(red.height > stage.platform("BLUE").height, "the leading team stands higher")
	stage.show_state(_state("standings", 8, 16))
	check(stage.platform("RED") == red, "new points move the same platform")
	equal(stage.platform("BLUE").height, FinalePlatform.LOWEST + stage.platform("BLUE").reach, "and the new leader is at the top")
	stage.free()


func test_trophy_goes_round() -> void:
	await tree.process_frame
	var stage := FinaleSet.new()
	tree.root.add_child(stage)
	stage.show_state(_finale(-1, false))
	check(stage.trophy().get_parent() is BoneAttachment3D, "the host brings the trophy")
	check(not stage.confetti().visible, "no confetti before the winners have it")
	stage.show_state(_finale(1, false))
	check(stage.confetti().visible, "confetti when they get it")
	# Somebody else is next while it still flies.
	stage.show_state(_finale(2, false))
	await tree.create_timer(FinaleTrophy.FLIGHT_SECONDS + 0.2).timeout
	check(stage.trophy().get_parent() is BoneAttachment3D, "it lands in the hands")
	stage.show_state(_finale(0, true))
	check(stage.trophy().get_parent() is BoneAttachment3D, "without movement it is there at once")
	stage.free()


func test_tie() -> void:
	await tree.process_frame
	var stage := FinaleSet.new()
	tree.root.add_child(stage)
	stage.show_state(_state("finale", 5, 5, {"still": false, "props": {"celebrates": true, "lines": []}}))
	equal(stage.trophy().team, "", "the trophy has both colours")
	check(stage.confetti().visible, "a tie is celebrated at once")
	stage.free()


func test_confetti_at_the_desk() -> void:
	await tree.process_frame
	var studio := Studio.new()
	tree.root.add_child(studio)
	studio.show_state(_state("studio", 4, 4, {"still": false}))
	var burst: FinaleConfetti = studio.find_children("*", "FinaleConfetti", true, false)[0]
	studio.play({"type": "scoreChanged", "team": "RED", "points": 3})
	check(not burst.visible, "no confetti for lost points")
	studio.play({"type": "scoreChanged", "team": "RED", "points": 6})
	check(burst.visible, "confetti at the desk of the team that scored")
	studio.free()
