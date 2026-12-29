## The talk show corner of the 3D-Show (#427): both teams on their sofas in front of the window to
## the city, and the host who goes from guest to guest. It shows the greeting, the break with its
## interviews and the walk over to the desks. The page decides who sits where and when a walk
## starts (web/src/looks/studioBreak/sofaPlan.ts); this scene only moves everyone in between.
class_name SofaCorner
extends StageSet

## In the hall, left of the game area.
const PLACE := Vector3(-18.0, 0.0, 0.0)
const PLACES_PER_SECOND := 10.0

## Shows the desks of the game, where the camera comes from and goes back to.
var game_shot := {
	"transform": Transform3D(Basis.IDENTITY, Vector3(18.0, 2.6, 16.0)), "fov": 40.0
}

var _layout: CornerLayout
var _set: CornerSet
var _people: CornerPeople
var _camera := Camera3D.new()
var _props := {}
var _still := false
var _told := ""
var _tells_in := 0.0


func _init() -> void:
	name = "SofaCorner"
	add_child(_camera)
	_furnish(CornerLayout.FEWEST_SEATS)


func show_state(state: Dictionary) -> void:
	var teams: Array = state.room.teams
	var most := 0
	for team: Dictionary in teams:
		most = maxi(most, team.players.size())
	if CornerLayout.new(most).seats != _layout.seats:
		_furnish(most)
	_people.invite(teams)
	_still = state.get("still", false)
	_props = state.get("props", {})
	if _still:
		# Whoever wants less motion sees everyone on the sofas and no walks.
		_props = _props.duplicate()
		_props.way = []
	# Everyone is in place before the first picture.
	_update(0.0)


func camera() -> Camera3D:
	return _camera


func _process(delta: float) -> void:
	if is_visible_in_tree() and not _props.is_empty():
		_update(delta)
		_tell_places(delta)


func _furnish(most_guests: int) -> void:
	for old: Node in [_set, _people]:
		if old:
			old.queue_free()
	_layout = CornerLayout.new(most_guests)
	_set = CornerSet.new(_layout)
	_people = CornerPeople.new(_layout)
	add_child(_set)
	add_child(_people)


func _update(delta: float) -> void:
	var now: float = INF if _still else Page.server_now()
	_people.place_all(_props, now, delta)
	var move: Dictionary = _props.get("shot", {})
	var share := CornerTiming.progress(move.get("startedAt", 0.0), move.get("millis", 0.0), now)
	var to := _shot(move.get("to", {}))
	var shot := to
	if share < 1.0:
		shot = CornerShots.between(_shot(move.get("from", {})), to, CornerTiming.eased(share))
	_camera.transform = shot.transform
	_camera.fov = shot.fov


func _shot(wanted: Dictionary) -> Dictionary:
	var size := get_viewport().get_visible_rect().size if is_inside_tree() else Vector2(16.0, 9.0)
	var aspect := size.x / maxf(size.y, 1.0)
	var guest: Variant = wanted.get("guest")
	if wanted.get("name") == "game" and not _still:
		return game_shot
	if _people.has_guest(guest):
		return CornerShots.guest(_people.seat_of(guest), _people.host_spot(guest), aspect)
	return CornerShots.sofas(_layout, aspect)


# The names and the speech bubble are text of the page, so it has to know where everyone is, as
# shares of the picture.
func _tell_places(delta: float) -> void:
	_tells_in -= delta
	if _tells_in > 0.0:
		return
	_tells_in = 1.0 / PLACES_PER_SECOND
	var names := {}
	for nickname in _people.names():
		names[nickname] = _on_screen(_people.seat_of(nickname) * Vector3(0.0, 0.1, 0.0))
	var places := {"names": names, "host": _on_screen(_people.host_place() + Vector3.UP * 1.75)}
	var told := JSON.stringify(places)
	if told != _told:
		_told = told
		Page.tell("sofaPlaces", places)


func _on_screen(place: Vector3) -> Array:
	var size := get_viewport().get_visible_rect().size
	var at := _camera.unproject_position(global_transform * place) / size
	return [snappedf(at.x, 0.001), snappedf(at.y, 0.001)]
