## The camera of the sofa corner: both sofas, or close to a guest whom the host talks to.
class_name CornerShots
extends RefCounted

const FOV := 30.0
const CLOSE_FOV := 26.0
const NARROWEST := 16.0 / 9.0


## Everyone on both sofas, however wide the window of the page is.
static func sofas(layout: CornerLayout, aspect: float) -> Dictionary:
	var half := CornerLayout.HALF_GAP + layout.sofa_width() * cos(CornerLayout.SOFA_TURN) + 0.35
	# The outer ends of the sofas stand closer to the camera.
	var nearest := layout.sofa("RED") * Vector3(-layout.sofa_width() / 2.0, 0.0, 0.5)
	var back := half / _half_width(FOV, aspect) + nearest.z
	return _looking(Vector3(0.0, 1.45 + back * 0.07, back), Vector3(0.0, 0.75 + back * 0.01, 0.0), FOV)


## The right end of the corner, where everyone comes in from the desks and leaves again. The studio
## is a scene of its own, so the camera begins and ends here.
static func entrance(layout: CornerLayout, aspect: float) -> Dictionary:
	var shot := sofas(layout, aspect)
	shot.transform.origin += Vector3(5.5, 0.0, 0.0)
	return shot


## The guest and the host, seen from the front of the sofa.
static func guest(seat: Transform3D, host: Vector3, aspect: float) -> Dictionary:
	var between := seat.origin.lerp(host, 0.42)
	# A little above the shoulders, so that the heads stay below the scores of the page.
	var middle := Vector3(between.x, 1.16, between.z)
	var from := (seat.basis.z * 0.5 + Vector3.BACK).normalized()
	var back := 1.75 / _half_width(CLOSE_FOV, aspect)
	return _looking(middle + from * back + Vector3.UP * 0.35, middle, CLOSE_FOV)


## On the way from one shot to another.
static func between(from: Dictionary, to: Dictionary, share: float) -> Dictionary:
	var a: Transform3D = from.transform
	var b: Transform3D = to.transform
	return {
		"transform": Transform3D(
			Basis(a.basis.get_rotation_quaternion().slerp(b.basis.get_rotation_quaternion(), share)),
			a.origin.lerp(b.origin, share)
		),
		"fov": lerpf(from.fov, to.fov, share),
	}


static func _half_width(fov: float, aspect: float) -> float:
	return tan(deg_to_rad(fov) / 2.0) * minf(aspect, NARROWEST)


static func _looking(from: Vector3, to: Vector3, fov: float) -> Dictionary:
	return {"transform": Transform3D(Basis.looking_at(to - from), from), "fov": fov}
