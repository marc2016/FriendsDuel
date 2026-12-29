## Where everything in the sofa corner stands: seats, the places of the host and the ways to
## the desks. Only numbers, no nodes, in metres from the middle of the corner; the camera is at +z.
class_name CornerLayout
extends RefCounted

const FEWEST_SEATS := 3
const MOST_SEATS := 6
const SEAT_WIDTH := 0.95
const SEAT_HEIGHT := 0.45
const ARM_WIDTH := 0.28
const SOFA_DEPTH := 1.0
## How far each sofa is turned to the other one.
const SOFA_TURN := deg_to_rad(20.0)
## Half of the gap between the inner ends of the sofas, where the host waits.
const HALF_GAP := 0.75
## The feet of a guest who sits, in front of the middle of the sofa.
const FEET := 0.48
const HOST_BESIDE := 0.52
const HOST_IN_FRONT := 1.12
## Everyone comes from the desks, which are to the right, out of the picture: the first of each team
## and the host. Behind them the others follow.
const COMES_FROM := {"RED": 10.0, "BLUE": 11.5, "HOST": 9.5}
const FOLLOWS := 0.9
const HOST_WAITS := Vector3(0.0, 0.0, 0.1)
## The way along the front of the corner, between the table and the camera.
const AISLE := 2.5
## From here on the way leads up to the sofa: turn around and sit down.
const SITS_FROM := 0.9

var seats := FEWEST_SEATS

func _init(most_guests := 0) -> void:
	seats = clampi(most_guests, FEWEST_SEATS, MOST_SEATS)


func sofa_width() -> float:
	return seats * SEAT_WIDTH + 2.0 * ARM_WIDTH


## The sofa of a team: its middle on the floor, looking to the guests' front.
func sofa(team: String) -> Transform3D:
	var side := -1.0 if team == "RED" else 1.0
	var half := sofa_width() / 2.0
	var middle := Vector3(
		side * (HALF_GAP + half * cos(SOFA_TURN)), 0.0, half * sin(SOFA_TURN) - 0.75
	)
	return Transform3D(Basis(Vector3.UP, -side * SOFA_TURN), middle)


## The feet of the guest at `place`, counted from the left as the camera sees them.
func seat(team: String, place: int, count: int) -> Transform3D:
	return sofa(team) * Transform3D(Basis.IDENTITY, Vector3(_along(place, count), 0.0, FEET))


func _along(place: int, count: int) -> float:
	# More guests than cushions move closer together.
	var distance := minf(SEAT_WIDTH, (seats - 1) * SEAT_WIDTH / maxf(1.0, count - 1.0))
	return (place - (count - 1) / 2.0) * distance


## Where the host stands to talk to a guest: in front of the sofa, on the side of the middle.
func beside(team: String, place: int, count: int) -> Vector3:
	var inwards := 1.0 if team == "RED" else -1.0
	var along := _along(place, count) + inwards * HOST_BESIDE
	return sofa(team) * Vector3(along, 0.0, HOST_IN_FRONT)


## The way to a seat: along the aisle and in front of the sofa.
func way_to_seat(team: String, place: int, count: int) -> PackedVector3Array:
	var goal := seat(team, place, count)
	var in_front := goal * Vector3(0.0, 0.0, 0.35)
	var aisle := AISLE + 0.45 * (place % 2) + (0.0 if team == "RED" else 0.2)
	var from: float = COMES_FROM[team] + place * FOLLOWS
	return PackedVector3Array(
		[Vector3(from, 0.0, aisle), Vector3(in_front.x + 0.8, 0.0, aisle), in_front]
	)


## The host follows the red team on the side of the camera.
static func host_way_from_the_desks(goal: Vector3) -> PackedVector3Array:
	return PackedVector3Array(
		[
			Vector3(COMES_FROM.HOST, 0.0, AISLE + 0.9),
			Vector3(goal.x + 1.2, 0.0, AISLE),
			goal,
		]
	)


## The way of the host between two places in the corner; from one sofa to the other it leads around
## the table.
static func host_way(from: Vector3, to: Vector3) -> PackedVector3Array:
	if from.x * to.x < 0.0:
		return PackedVector3Array([from, HOST_WAITS, to])
	return PackedVector3Array([from, to])


## A place on a way of several points, looking ahead. `share` counts by length, 0 to 1.
static func along_way(points: PackedVector3Array, share: float) -> Transform3D:
	var length := 0.0
	for i in points.size() - 1:
		length += points[i].distance_to(points[i + 1])
	var left := clampf(share, 0.0, 1.0) * length
	for i in points.size() - 1:
		var part := points[i].distance_to(points[i + 1])
		if left <= part or i == points.size() - 2:
			var at := points[i].move_toward(points[i + 1], left)
			return Transform3D(facing(points[i + 1] - points[i]), at)
		left -= part
	return Transform3D(Basis.IDENTITY, points[0])


## Turned so that a figure, which looks to +z, looks to `direction`.
static func facing(direction: Vector3) -> Basis:
	if Vector2(direction.x, direction.z).length() < 0.001:
		return Basis.IDENTITY
	return Basis(Vector3.UP, atan2(direction.x, direction.z))
