class_name ArrivalCamera
extends RefCounted
## The shots of the arrival. A shot moves from its first to its last view; with reduced motion the
## camera stands still in the middle of it, so that only cuts remain.

const FOV := 42.0

# Every shot: the part, its span in milliseconds, eye and target at the start and at the end.
static var SHOTS: Array[Array] = [
	["opening", Vector2(0, 3000), Vector3(-7.5, 7.5, 13.5), Vector3(0, 6.4, -6), Vector3(-3.6, 2.6, 9.0), Vector3(0, 3.1, -6)],
	# The limousine pulls up in front of the show building.
	["arrival", Vector2(0, ArrivalTimeline.CUT_TO_CARPET), Vector3(-6.4, 2.5, 8.2), Vector3(0.6, 1.6, -2), Vector3(-5.6, 2.2, 7.4), Vector3(0.6, 1.5, -2)],
	# From the entrance: the guest gets out, comes along the carpet and waves.
	["arrival", Vector2(ArrivalTimeline.CUT_TO_CARPET, ArrivalTimeline.GO_IN.x), Vector3(-0.95, 1.35, -3.7), Vector3(0.1, 0.98, 0.4), Vector3(-0.45, 1.45, -4.9), Vector3(0, 1.08, -2.2)],
	# From the street: the guest walks into the bright hall.
	["arrival", Vector2(ArrivalTimeline.GO_IN.x, 4000), Vector3(0.7, 1.0, 2.6), Vector3(0, 2.5, -6), Vector3(0.5, 1.1, 1.6), Vector3(0, 2.6, -6)],
	["closing", Vector2(0, 2500), Vector3(-1.2, 1.7, 5.2), Vector3(0, 3.0, -6), Vector3(0, 1.5, -3.6), Vector3(0, 1.6, -7)],
]


static func shot_at(moment: Dictionary) -> int:
	for index in SHOTS.size():
		if SHOTS[index][0] == moment.part and ArrivalTimeline.within(moment.at, SHOTS[index][1]):
			return index
	return SHOTS.size() - 1


## Eye and target of the camera at a moment.
static func view_at(moment: Dictionary, still: bool) -> Array[Vector3]:
	var shot := SHOTS[shot_at(moment)]
	var p := 0.5 if still else ArrivalTimeline.progress(moment.at, shot[1])
	if shot[0] != "arrival":
		p = ArrivalTimeline.smooth(p)
	return [shot[2].lerp(shot[4], p), shot[3].lerp(shot[5], p)]
