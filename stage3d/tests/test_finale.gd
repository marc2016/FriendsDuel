extends SceneTree
## Tests of the quality levels and the finale:
## godot --headless --path stage3d --script res://tests/test_finale.gd

var _failures := 0


func _initialize() -> void:
	await process_frame
	_test_pace()
	_test_places()
	_test_shares()
	await _test_stage()
	print("finale: %s" % ("ok" if _failures == 0 else "%d failed" % _failures))
	quit(mini(_failures, 1))


func _check(what: String, is_so: bool) -> void:
	if not is_so:
		_failures += 1
		printerr("FAILED: " + what)


func _run(judge: PaceJudge, fps: float, seconds: float) -> Array:
	var verdicts := []
	for frame in int(seconds * fps):
		var verdict := judge.frame(1.0 / fps)
		if verdict != PaceJudge.Verdict.FINE:
			verdicts.append(verdict)
	return verdicts


func _test_pace() -> void:
	var fast := PaceJudge.new(2)
	_check("a fast device keeps its level", _run(fast, 60, 60).is_empty() and fast.level == 2)
	var television := PaceJudge.new(2)
	_check("30 pictures a second are enough", _run(television, 30, 60).is_empty())
	var middling := PaceJudge.new(2)
	_check("a slow device goes down", _run(middling, 20, 6) == [PaceJudge.Verdict.LOWER])
	_check("and stays when that helps", _run(middling, 40, 60).is_empty() and middling.level == 1)
	var hopeless := PaceJudge.new(2)
	_check("a hopeless device leaves the 3D show", _run(hopeless, 8, 40).slice(0, 3) == [
		PaceJudge.Verdict.LOWER, PaceJudge.Verdict.LOWER, PaceJudge.Verdict.GIVE_UP])
	var crawling := PaceJudge.new(0)
	_check("even below one picture a second", PaceJudge.Verdict.GIVE_UP in _run(crawling, 0.5, 60))
	var hidden := PaceJudge.new(2)
	_run(hidden, 60, 10)
	_check("a hidden page says nothing", hidden.frame(600.0) == PaceJudge.Verdict.FINE)
	_check("nor afterwards", _run(hidden, 60, 10).is_empty() and hidden.level == 2)


func _test_places() -> void:
	for players in range(1, 13):
		var places := []
		for place in players:
			var here := FinalePlatform.place_of(place, players)
			_check("%d players fit on the platform" % players, absf(here.x) < 1.8)
			_check("%d players have their own places" % players, here not in places)
			places.append(here)


func _test_shares() -> void:
	var shares := FinaleStage.shares([{"id": "RED", "points": 10}, {"id": "BLUE", "points": 5}])
	_check("the leader stands at the top", shares == {"RED": 1.0, "BLUE": 0.5})
	shares = FinaleStage.shares([{"id": "RED", "points": -3}, {"id": "BLUE", "points": 0}])
	_check("nobody stands below the floor", shares == {"RED": 0.0, "BLUE": 0.0})


func _teams(red: int, blue: int) -> Array:
	return [
		{"id": "RED", "name": "Rot", "points": red, "players": [{"nickname": "Mia"}, {"nickname": "Ben"}]},
		{"id": "BLUE", "name": "Blau", "points": blue, "players": []},
	]


func _test_stage() -> void:
	var stage := FinaleStage.new()
	root.add_child(stage)
	stage.show_state({"scene": "standings", "teams": _teams(8, 4), "still": true})
	var red := stage.platform("RED")
	_check("the platforms show the points", red.shown_points() == 8)
	_check("the leader is higher", red.height > stage.platform("BLUE").height)
	stage.show_state({"scene": "standings", "teams": _teams(8, 16), "still": true})
	_check("new points move the same platforms", stage.platform("RED") == red and red.height < 2.0)
	var state := {"scene": "ceremony", "winner": "RED", "teams": _teams(9, 4), "still": true}
	state["trophyAt"] = -1
	stage.show_state(state)
	_check("first the host has the trophy", stage.trophy().position == stage.host_hands)
	state["trophyAt"] = 1
	stage.show_state(state)
	_check("then the winners lift it", stage.trophy().get_parent() is BoneAttachment3D)
	state["trophyAt"] = 0
	stage.show_state(state)
	_check("one after the other", stage.trophy().get_parent() is BoneAttachment3D)
	stage.celebrate(true)
	_check("without movement no confetti falls", not stage.confetti().visible)
	stage.celebrate()
	_check("otherwise it does", stage.confetti().visible)
	state["winner"] = null
	stage.show_state(state)
	_check("after a tie the trophy has both colours", stage.trophy().team == "")
	stage.show_state({})
	_check("an empty state clears the stage", stage.trophy() == null)
	stage.free()
	await process_frame
