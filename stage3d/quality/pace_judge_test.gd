extends StageTest
## When a device lowers its quality or leaves the 3D show.

const LOWER := PaceJudge.Verdict.LOWER
const GIVE_UP := PaceJudge.Verdict.GIVE_UP


func _run(judge: PaceJudge, fps: float, seconds: float) -> Array:
	var verdicts := []
	for frame in int(seconds * fps):
		var verdict := judge.frame(1.0 / fps)
		if verdict != PaceJudge.Verdict.FINE:
			verdicts.append(verdict)
	return verdicts


func test_fast_enough() -> void:
	equal(_run(PaceJudge.new(2), 60, 60), [], "60 pictures a second")
	equal(_run(PaceJudge.new(2), 30, 60), [], "30 pictures a second, as some televisions show")


func test_slow() -> void:
	var judge := PaceJudge.new(2)
	equal(_run(judge, 20, 6), [LOWER], "a slow device goes down")
	equal(_run(judge, 40, 60), [], "and stays there when that helps")
	equal(judge.level, 1, "level")


func test_hopeless() -> void:
	equal(_run(PaceJudge.new(2), 8, 40).slice(0, 3), [LOWER, LOWER, GIVE_UP], "8 pictures a second")
	check(GIVE_UP in _run(PaceJudge.new(0), 0.5, 60), "less than one picture a second")
	equal(_run(PaceJudge.new(0), 20, 60), [], "20 are enough on the lowest level")


func test_hidden_page() -> void:
	var judge := PaceJudge.new(2)
	_run(judge, 60, 10)
	equal(judge.frame(600.0), PaceJudge.Verdict.FINE, "a hidden page says nothing")
	equal(_run(judge, 60, 10), [], "nor afterwards")
