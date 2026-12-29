class_name StudioLayout
extends RefCounted
## Turns the rectangles the page measured into places in the studio.
##
## The page decides where the wall and the teams are on the screen (fractions of the canvas). The
## camera never turns: it looks straight at the wall and shifts its lens, so the wall stays an
## upright rectangle and covers exactly the rectangle of the page, even while the camera slides.

## How far the desks stand in front of the wall, and the camera from where it looks, per shot.
const WIDE := {"desk": 5.0, "eye": Vector3(0, 3.0, 16.0)}
const CLOSE := {"desk": 2.0, "eye": Vector3(0, 2.3, 11.0)}
const FIGURE_HEIGHT := 2.1
const HOST_HEIGHT := 1.7
const NARROWEST := 12.0
const WIDEST := 19.0
const NEAR := 0.5
const TEAMS: Array[String] = ["RED", "BLUE"]

## "wide": the teams stand below the wall. "close": beside it. "full": only the wall is seen.
var shot := "wide"
var eye := Vector3.ZERO
## The part of the plane of the wall (z = 0) that the camera shows, y pointing up.
var frame := Rect2()
var wall_centre := Vector3.ZERO
var wall_size := Vector2.ZERO
var desk_z := 5.0
## Per team the middle and the width of its desk, on the floor.
var desk_x := {}
var desk_width := {}
## The middle and the size of the host, who only stands there when the page keeps a place.
var host_x := 0.0
var host_scale := 0.0


## With notes above the heads the teams need more height, so the camera stands a little further away.
static func from_page(layout: Dictionary, aspect: float, with_notes := false) -> StudioLayout:
	var result := StudioLayout.new()
	result._read(layout, maxf(aspect, 0.2), FIGURE_HEIGHT + (0.6 if with_notes else 0.0))
	return result


## Two layouts mixed, for the slide from one shot to the next.
static func between(from: StudioLayout, to: StudioLayout, progress: float) -> StudioLayout:
	if progress >= 1.0:
		return to
	var p := smoothstep(0.0, 1.0, progress)
	var mixed := StudioLayout.new()
	mixed.shot = to.shot
	mixed.eye = from.eye.lerp(to.eye, p)
	mixed.frame = Rect2(from.frame.position.lerp(to.frame.position, p), from.frame.size.lerp(to.frame.size, p))
	mixed.wall_centre = from.wall_centre.lerp(to.wall_centre, p)
	mixed.wall_size = from.wall_size.lerp(to.wall_size, p)
	mixed.desk_z = lerpf(from.desk_z, to.desk_z, p)
	for team in TEAMS:
		mixed.desk_x[team] = lerpf(from.desk_x[team], to.desk_x[team], p)
		mixed.desk_width[team] = lerpf(from.desk_width[team], to.desk_width[team], p)
	mixed.host_x = lerpf(from.host_x, to.host_x, p)
	mixed.host_scale = to.host_scale
	return mixed


func aim(camera: Camera3D) -> void:
	var middle := frame.get_center()
	camera.projection = Camera3D.PROJECTION_FRUSTUM
	camera.keep_aspect = Camera3D.KEEP_HEIGHT
	camera.near = NEAR
	camera.far = 80.0
	camera.size = frame.size.y * NEAR / eye.z
	camera.frustum_offset = Vector2(middle.x - eye.x, middle.y - eye.y) * NEAR / eye.z
	camera.position = eye
	camera.rotation = Vector3.ZERO


## Where a point of the studio is on the screen, as a fraction of the canvas.
func on_screen(point: Vector3) -> Vector2:
	var s := eye.z / (eye.z - point.z)
	var x := eye.x + (point.x - eye.x) * s
	var y := eye.y + (point.y - eye.y) * s
	return Vector2((x - frame.position.x) / frame.size.x, (frame.end.y - y) / frame.size.y)


## Feet of a player behind the desk of the team, looking at the camera.
func seat(team: String, index: int, count: int) -> Transform3D:
	var columns := columns_for(count)
	var row := index / columns
	var in_row := mini(columns, count - row * columns)
	var place := index % columns
	var pitch := minf(0.98, (desk_width[team] - 0.1) / columns)
	var z := desk_z - 0.75 - row * 0.8
	var x := behind_desk(team, z).x + (place - (in_row - 1) / 2.0) * pitch
	return Transform3D(Basis.IDENTITY, Vector3(x, row_height(row), z))


## The floor behind the middle of a desk. Rows further back move outwards, so that nobody stands in
## front of the wall.
func behind_desk(team: String, z: float) -> Vector3:
	return Vector3(desk_x[team] * _scale(desk_z) / _scale(z), 0, z)


## How high a point at depth `z` is that the camera sees at `on_wall` in the plane of the wall.
func height_at(on_wall: float, z: float) -> float:
	return eye.y + (on_wall - eye.y) / _scale(z)


func columns_for(count: int) -> int:
	var fitting := maxi(1, int((_narrowest_desk() - 0.1) / 0.68))
	if count <= fitting:
		return maxi(count, 1)
	# Past three rows they stand closer together.
	return maxi(fitting, ceili(count / 3.0)) if count > fitting * 3 else mini(fitting, ceili(count / float(ceili(count / float(fitting)))))


func row_height(row: int) -> float:
	return 0.12 + row * (0.24 if shot == "wide" else 0.5)


func host() -> Transform3D:
	return Transform3D(Basis.IDENTITY.scaled(Vector3.ONE * maxf(host_scale, 0.1)), Vector3(host_x, 0, desk_z - 0.3))


func _narrowest_desk() -> float:
	return minf(desk_width["RED"], desk_width["BLUE"])


func _scale(z: float) -> float:
	return eye.z / (eye.z - z)


func _read(layout: Dictionary, aspect: float, figure_height: float) -> void:
	var wall := _rect(layout.get("wall"), Rect2(0.15, 0.05, 0.7, 0.47))
	var teams: Dictionary = layout.get("teams") if layout.get("teams") is Dictionary else {}
	var places := {}
	for team in TEAMS:
		if teams.get(team) is Array:
			places[team] = _rect(teams[team], Rect2())
	if places.size() < 2:
		shot = "full"
		places = {"RED": Rect2(-0.3, 0.2, 0.2, 0.8), "BLUE": Rect2(1.1, 0.2, 0.2, 0.8)}
	else:
		var beside: bool = places["RED"].get_center().y < wall.end.y or places["RED"].end.x <= wall.position.x + 0.01
		shot = "close" if beside else "wide"
	var set_up: Dictionary = WIDE if shot == "wide" else CLOSE
	eye = set_up["eye"]
	desk_z = set_up["desk"]
	var s := _scale(desk_z)
	var tallest := maxf(places["RED"].size.y, 0.05)
	var width := clampf(figure_height * s * aspect / tallest, NARROWEST, WIDEST) if shot == "wide" else 14.4
	var height := width / aspect
	# The floor under the desks lies at the lower edge of the rectangle of the teams.
	var bottom := maxf(places["RED"].end.y, places["BLUE"].end.y)
	var top := eye.y * (1.0 - s) + bottom * height
	frame = Rect2(-width / 2, top - height, width, height)
	wall_size = wall.size * frame.size
	wall_centre = Vector3((wall.get_center().x - 0.5) * width, top - wall.get_center().y * height, 0)
	for team in TEAMS:
		var place: Rect2 = places[team]
		desk_x[team] = (place.get_center().x - 0.5) * width / s
		desk_width[team] = clampf(place.size.x * width / s - 0.16, 1.2, 5.4)


	var host_place := _rect(layout.get("host"), Rect2())
	if host_place.has_area() and shot != "full":
		# He stands in the middle, not where the page saw him while he still walked in. He is a third
		# taller than on the page, where stage3d.css lifts his speech bubble by as much.
		host_x = (desk_x["RED"] + desk_x["BLUE"]) / 2
		host_scale = clampf(host_place.size.y * height / _scale(desk_z - 0.3) * 1.35 / HOST_HEIGHT, 0.5, 1.0)


static func _rect(value: Variant, fallback: Rect2) -> Rect2:
	if value is Array and value.size() == 4:
		return Rect2(value[0], value[1], value[2], value[3])
	return fallback
