## The guests and the host of the sofa corner: who is where at a moment, and what they do there.
class_name CornerPeople
extends Node3D

const FASTEST_PACE := 7.0
## How quickly the steps follow the speed, so that they do not stutter with the frames.
const PACE_PER_SECOND := 8.0
const TURNS_PER_SECOND := 9.0

var _layout: CornerLayout
var _guests := {}
var _host: Figure
var _played := {}


func _init(layout: CornerLayout) -> void:
	_layout = layout
	_host = Figure.host()
	_host.name = "Host"
	add_child(_host)


## Fetches a figure for everyone who is new and dresses those who have changed.
func invite(teams: Array) -> void:
	var here := {}
	for team: Dictionary in teams:
		var players: Array = team.players
		for place in players.size():
			var player: Dictionary = players[place]
			var nickname: String = player.nickname
			here[nickname] = true
			var known: Dictionary = _guests.get(nickname, {})
			if known.is_empty() or known.avatar != player.avatar or known.team != team.id:
				_dismiss(nickname)
				known = {"figure": Figure.of_avatar(player.avatar, team.id), "avatar": player.avatar}
				add_child(known.figure)
			known.merge({"team": team.id, "place": place, "count": players.size()}, true)
			_guests[nickname] = known
	for nickname: String in _guests.keys():
		if not here.has(nickname):
			_dismiss(nickname)


func has_guest(nickname: Variant) -> bool:
	return nickname != null and _guests.has(nickname)


## Where the host stands to talk to `nickname`, or in the middle without such a guest.
func host_spot(nickname: Variant) -> Vector3:
	if not has_guest(nickname):
		return CornerLayout.HOST_WAITS
	var guest: Dictionary = _guests[nickname]
	return _layout.beside(guest.team, guest.place, guest.count)


## The feet of a guest on the sofa.
func seat_of(nickname: String) -> Transform3D:
	var guest: Dictionary = _guests[nickname]
	return _layout.seat(guest.team, guest.place, guest.count)


func names() -> Array:
	return _guests.keys()


func host_place() -> Vector3:
	return _host.position


## Puts everyone where they belong at `now`. `delta` softens turning; 0 turns at once.
func place_all(props: Dictionary, now: float, delta: float) -> void:
	var way: Array = props.get("way", [])
	var share := CornerTiming.share_at(way, now)
	var direction := CornerTiming.direction_at(way, now)
	var waving: Variant = props.get("waving")
	for nickname: String in _guests:
		_place_guest(nickname, share, direction, nickname == waving, delta)
	_place_host(props, share, direction, now, delta)


func _place_guest(nickname: String, share: float, direction: int, waves: bool, delta: float) -> void:
	var guest: Dictionary = _guests[nickname]
	var figure: Figure = guest.figure
	var seat := seat_of(nickname)
	var walked := _layout.way_to_seat(guest.team, guest.place, guest.count)
	if share >= CornerLayout.SITS_FROM:
		# Turn around in front of the sofa and sit down.
		var down := inverse_lerp(CornerLayout.SITS_FROM, 1.0, share)
		_move(figure, Transform3D(seat.basis, walked[-1].lerp(seat.origin, down)), delta)
		if _played.get(figure) not in ["sit", "wave"]:
			_play(figure, "sit")
		_play(figure, "wave" if waves and share >= 1.0 else "sit")
		return
	var at := CornerLayout.along_way(walked, share / CornerLayout.SITS_FROM)
	_walk(figure, at, direction, delta)


func _place_host(
	props: Dictionary, share: float, direction: int, now: float, delta: float
) -> void:
	var host: Dictionary = props.get("host", {})
	var goal := host_spot(host.get("to"))
	if share < 1.0:
		_walk(_host, CornerLayout.along_way(_layout.host_way_from_desk(goal), share), direction, delta)
		return
	var step := CornerTiming.progress(host.get("startedAt", 0.0), host.get("millis", 0.0), now)
	var from := host_spot(host.get("from"))
	if step < 1.0 and not from.is_equal_approx(goal):
		_walk(_host, CornerLayout.along_way(CornerLayout.host_way(from, goal), step), 1, delta)
		return
	var looks_to := Vector3.BACK
	if has_guest(host.get("to")):
		# A little to the guest and more to the audience, so that both see the face.
		looks_to = (seat_of(host.to).origin - goal).normalized() + Vector3.BACK * 1.2
	_move(_host, Transform3D(CornerLayout.facing(looks_to), goal), delta)
	_play(_host, "stand")


func _walk(figure: Figure, at: Transform3D, direction: int, delta: float) -> void:
	if delta > 0.0:
		var speed := figure.position.distance_to(at.origin) / delta
		var pace := clampf(speed / Figure.WALK_SPEED, 1.0, FASTEST_PACE)
		figure.pace = lerpf(figure.pace, pace, minf(1.0, PACE_PER_SECOND * delta))
	if direction < 0:
		at.basis = at.basis.rotated(Vector3.UP, PI)
	elif direction == 0:
		at.basis = Basis.IDENTITY
	_move(figure, at, delta)
	_play(figure, "stand" if direction == 0 else "walk")


func _move(figure: Figure, to: Transform3D, delta: float) -> void:
	figure.position = to.origin
	var turn := to.basis.get_euler().y
	var softly := 1.0 - exp(-TURNS_PER_SECOND * delta) if delta > 0.0 else 1.0
	figure.rotation.y = lerp_angle(figure.rotation.y, turn, softly)


# Only a change starts a movement, so that a loop goes on.
func _play(figure: Figure, movement: String) -> void:
	if _played.get(figure) == movement:
		return
	_played[figure] = movement
	figure.play(movement)


func _dismiss(nickname: String) -> void:
	if _guests.has(nickname):
		_played.erase(_guests[nickname].figure)
		_guests[nickname].figure.queue_free()
		_guests.erase(nickname)
