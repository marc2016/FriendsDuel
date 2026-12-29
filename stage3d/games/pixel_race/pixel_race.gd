class_name PixelRaceBoard
extends FieldBoard
## Pixel-Rennen: small racing cars on a track through the woods, the desert or the snow.

const KERB := 4.0
const ROAD := Color("4a4560")
const ROAD_LINE := Color("b9b0e8")
const KERB_RED := Color("ff3b4f")
const WHITE := Color("f4f0ff")
const INK := Color("14101f")
const BOX := Color("ffd23f")
const TILE := 40.0
const AROUND := 400.0
const NAME_PIXELS := 15.0
const NAME_AWAY := 13.0
const SPIN_TICKS := 20.0
const SMOKE_MILLIS := 380.0
const SMOKE_EVERY_MILLIS := 50.0

var _size := Vector2(480, 360)
var _cars := {}
var _traps := {}
var _smokes: Array[Dictionary] = []
var _smoked_at := 0.0
var _boxes: FieldSwarm
var _box_marks: FieldSwarm
var _shadows: FieldSwarm
var _dust: FieldSwarm
var _corners: FieldSwarm
var _signs: FieldSigns


func game() -> String:
	return "pixelRace"


func tilt() -> float:
	return 56.0


func build_scenery(track: Dictionary) -> void:
	_cars.clear()
	_traps.clear()
	_smokes.clear()
	_size = Vector2(track.width, track.height)
	var mesh := FieldMesh.new(space)
	_build_ground(mesh, track)
	_build_road(mesh, track)
	if track.lake:
		var lake: Dictionary = track.lake
		mesh.spot(lake.x, lake.y, lake.radius * 1.1 + 4.0, lake.radius + 4.0, Color("d8c48a"), 2)
		mesh.spot(lake.x, lake.y, lake.radius * 1.1, lake.radius, Color("2f8ac8"), 3)
		mesh.spot(lake.x - 5.0, lake.y - 5.0, lake.radius * 0.5, lake.radius * 0.18, Color("7cc4ee"), 4)
	for plant: Dictionary in track.plants:
		_build_plant(mesh, plant.x, plant.y, track)
	space.add_child(mesh.node())
	_shadows = swarm(Shapes.rod(1.0, 1.0, 0.1), true)
	_boxes = swarm(Shapes.plate(Vector3.ONE * 10.0, 2.0, 1.2))
	_box_marks = swarm(Shapes.box(Vector3.ONE))
	_dust = swarm(FieldMesh.round_mesh(), true)
	_corners = swarm(Shapes.box(Vector3.ONE), true)
	_signs = FieldSigns.new(space)
	space.add_child(_signs)


func _build_ground(mesh: FieldMesh, track: Dictionary) -> void:
	var plain := Color(track.ground.plain)
	var other := Color(track.ground.other)
	mesh.block(_size.x / 2.0, _size.y + AROUND, _size.x + AROUND * 2.0, _size.y + AROUND * 2.0, 1.0, plain, -1.0)
	for row in range(-5, ceili(_size.y / TILE) + 5):
		for column in range(-8, ceili(_size.x / TILE) + 8):
			if (row + column) % 2 == 0:
				mesh.patch((column + 0.5) * TILE, (row + 0.5) * TILE, TILE, TILE, other)


func _build_road(mesh: FieldMesh, track: Dictionary) -> void:
	var line := PackedVector2Array()
	for i in range(0, track.line.size(), 2):
		line.append(Vector2(track.line[i], track.line[i + 1]))
	var count := line.size()
	var beside := PackedVector2Array()
	for i in count:
		var way := (line[(i + 1) % count] - line[i - 1]).normalized()
		beside.append(Vector2(-way.y, way.x))
	var half: float = track.halfRoad
	var piece := func(i: int, from: float, to: float, colour: Color, up: float) -> void:
		var j := (i + 1) % count
		var corners := PackedVector2Array([
			line[i] + beside[i] * from, line[j] + beside[j] * from,
			line[j] + beside[j] * to, line[i] + beside[i] * to,
		])
		mesh.ground(corners, colour, up)
	for i in count:
		for side: int in [-1, 1]:
			piece.call(i, 0.0, side * (half + KERB + 3.0), Color(track.ground.edge), 0.5)
			piece.call(i, 0.0, side * (half + KERB), KERB_RED if i % 2 == 0 else WHITE, 0.8)
			piece.call(i, 0.0, side * half, ROAD, 1.1)
		if i % 4 < 2:
			piece.call(i, -1.2, 1.2, ROAD_LINE, 1.3)
	var way := (line[1] - line[0]).normalized()
	var across := Vector2(-way.y, way.x)
	var turn := space.heading(way.angle())
	for row in 2:
		for i in 12:
			var at := line[0] + way * (row * 4.0 - 2.0) + across * ((i + 0.5) * 4.0 - half)
			var corners := PackedVector2Array()
			for corner in [Vector2(-2, -2), Vector2(2, -2), Vector2(2, 2), Vector2(-2, 2)]:
				corners.append(at + way * corner.x + across * corner.y)
			mesh.ground(corners, WHITE if (row + i) % 2 == 0 else INK, 1.5)
	# A gate over the start: two posts, and the beam only at its ends, so that no car hides below.
	for side: int in [-1, 1]:
		var post := line[0] + across * side * (half + KERB + 5.0)
		mesh.rod(post.x, post.y, 2.2, 26.0, WHITE)
		mesh.ball(post.x, post.y, 3.6, FieldMesh.glow(Look.GOLD), 27.0)
		var flag := space.at(post.x, post.y, 20.0) + turn * Vector3(6.0, 0.0, 0.0)
		mesh.box_at(flag, Vector3(11.0, 9.0, 0.8), KERB_RED, turn.get_euler())


func _build_plant(mesh: FieldMesh, x: float, y: float, track: Dictionary) -> void:
	var bush := Color(track.ground.bush)
	var light := Color(track.ground.bushLight)
	var size := 0.85 + fmod(x * 7.0 + y * 3.0, 10.0) / 30.0
	mesh.spot(x + 2.0, y + 6.0, 9.0 * size, 7.0 * size, Color(track.ground.edge), 2)
	match track.track:
		"WUESTE":
			mesh.rod(x, y + 5.0, 3.4, 26.0 * size, bush)
			mesh.ball(x, y + 5.0, 3.4, light, 26.0 * size)
			for side: int in [-1, 1]:
				mesh.box_at(space.at(x + side * 5.0, y + 5.0, 11.0 + side * 2.0), Vector3(9.0, 4.0, 4.0), bush)
				mesh.rod(x + side * 8.5, y + 5.0, 2.3, 10.0, bush, 10.0 + side * 2.0)
				mesh.ball(x + side * 8.5, y + 5.0, 2.3, light, 20.0 + side * 2.0)
		"SCHNEE":
			mesh.rod(x, y + 5.0, 2.0, 6.0, Color("7a4a2a"))
			for i in 3:
				mesh.rod(x, y + 5.0, (11.0 - i * 2.8) * size, 12.0, bush, 5.0 + i * 8.0, 1.2)
				mesh.rod(x, y + 5.0, (7.0 - i * 2.0) * size, 6.0, light, 11.5 + i * 8.0, 0.6)
		_:
			mesh.rod(x, y + 5.0, 2.2, 9.0, Color("7a4a2a"))
			mesh.ball(x, y + 5.0, 10.0 * size, bush, 15.0)
			mesh.ball(x - 2.0, y + 4.0, 7.5 * size, bush.lerp(light, 0.55), 21.0)
			mesh.ball(x - 3.0, y + 4.5, 4.0 * size, light, 26.0)


func draw(_part: String, picture: Dictionary) -> void:
	var swarms: Array[FieldSwarm] = [_shadows, _boxes, _box_marks, _dust, _corners]
	for each in swarms:
		each.begin()
	_signs.begin()
	_draw_boxes(picture.boxes)
	_draw_traps(picture.traps)
	_draw_smoke(picture.cars)
	_draw_cars(picture.cars, picture.pixel)
	for each in swarms:
		each.done()
	_signs.done()


func _draw_boxes(places: Array) -> void:
	for i in range(0, places.size() - 1, 2):
		var x: float = places[i]
		var y: float = places[i + 1]
		var turn := 0.5 if still else time / 700.0 + x
		var up := 7.0 if still else 7.0 + sin(time / 250.0 + x) * 1.2
		_shadow(x, y + 2.0, 6.0)
		var place := Transform3D(Basis(Vector3.UP, turn), space.at(x, y + 3.0, up))
		_boxes.put(place, BOX)
		# A question mark would be too small to read, so a white band goes around the box.
		_box_marks.put(place * Transform3D(Basis.from_scale(Vector3(10.6, 2.2, 10.6)), Vector3.ZERO), WHITE)


func _shadow(x: float, y: float, radius: float) -> void:
	_shadows.put(Transform3D(Basis.from_scale(Vector3(radius, 1.0, radius)), space.at(x, y, 1.8)), Color(0.02, 0.01, 0.08, 0.38))


func _draw_traps(traps: Array) -> void:
	var there := {}
	for trap: Dictionary in traps:
		there[trap.id] = true
		if not _traps.has(trap.id):
			var mesh := FieldMesh.new()
			if trap.kind == "OEL":
				mesh.rod_at(Vector3.ZERO, 8.0, 0.6, INK).rod_at(Vector3(5, 0, 5), 4.5, 0.6, INK)
				mesh.ball_at(Vector3(-2, 0.2, -3), Vector3(3.5, 0.5, 1.6), Color("6b5ad0"))
				mesh.ball_at(Vector3(3, 0.2, 2), Vector3(2.0, 0.5, 1.0), Color("3fdc7a"))
			else:
				for i in 5:
					var angle := (i - 2) * 0.5
					mesh.ball_at(Vector3(sin(angle) * 7.0, 3.0, cos(angle) * 7.0 - 4.0), Vector3(2.6, 2.6, 2.6) * (1.0 - absf(angle) * 0.25), Color("ffe14a"))
				mesh.ball_at(Vector3(-6.5, 3.5, -1.2), Vector3.ONE * 1.3, Color("b0842a"))
			_traps[trap.id] = mesh.node()
			_traps[trap.id].position = space.at(trap.x, trap.y, 1.6)
			space.add_child(_traps[trap.id])
	for id in _traps.keys():
		if not there.has(id):
			_traps[id].queue_free()
			_traps.erase(id)


func _draw_smoke(cars: Array) -> void:
	if time - _smoked_at > SMOKE_EVERY_MILLIS:
		_smoked_at = time
		for car: Dictionary in cars:
			if car.turbo or car.slip or car.spin > 0:
				var back := Vector2(car.x, car.y) - Vector2.from_angle(car.heading) * 13.0
				_smokes.append({"at": time, "x": back.x, "y": back.y, "fire": car.turbo})
	while _smokes and time - _smokes[0].at > SMOKE_MILLIS:
		_smokes.pop_front()
	for smoke in _smokes:
		var part: float = (time - smoke.at) / SMOKE_MILLIS
		var colour := Color("cfc8e8")
		if smoke.fire:
			colour = Color("ffe14a").lerp(Color("ff6a2e"), minf(1.0, part * 2.0))
		_dust.ball(space.at(smoke.x, smoke.y, 4.0 + part * 7.0), 2.5 + part * 4.0, Color(colour, (1.0 - part) * 0.85))


func _draw_cars(cars: Array, pixel: float) -> void:
	var there := {}
	for car: Dictionary in cars:
		var number := int(car.number)
		there[number] = true
		if not _cars.has(number):
			_cars[number] = _new_car(Color(car.colour), number)
			space.add_child(_cars[number])
		var node: Node3D = _cars[number]
		var heading: float = car.heading
		if car.slip and not still:
			heading += sin(time / 45.0) * 0.35
		if car.spin > 0:
			heading += (SPIN_TICKS - car.spin) / SPIN_TICKS * TAU
		node.transform = Transform3D(space.heading(heading), space.at(car.x, car.y, 1.2))
		node.get_node("Bubble").visible = car.bubble
		_shadow(car.x + 1.0, car.y + 2.0, 9.5)
		_write_name(car, pixel)
		if car.mine:
			_draw_corners(car.x, car.y, pixel)
	for number in _cars.keys():
		if not there.has(number):
			_cars[number].queue_free()
			_cars.erase(number)


# The name in the colour of the car, on a line in the colour of the team.
func _write_name(car: Dictionary, pixel: float) -> void:
	var high := maxf(NAME_PIXELS * pixel, 9.0)
	var width := FieldSigns.width_of(car.name, high)
	var x := clampf(car.x, width / 2.0 + 1.0, _size.x - width / 2.0 - 1.0)
	var above: float = car.y - NAME_AWAY
	var y: float = above if above - high > 0.0 else car.y + NAME_AWAY + high + 2.0
	_signs.write(car.name, x, y, high, Color(car.colour))
	_bar(x, y, width, maxf(1.5, 2.0 * pixel), Color(car.team))


func _draw_corners(x: float, y: float, pixel: float) -> void:
	var thick := maxf(1.6, 2.0 * pixel)
	for side_x: int in [-1, 1]:
		for side_y: int in [-1, 1]:
			var corner := Vector2(x + side_x * 16.0, y + side_y * 16.0)
			_bar(corner.x - side_x * 2.5, corner.y, 5.0 + thick, thick, BOX)
			_bar(corner.x, corner.y - side_y * 2.5, thick, 5.0 + thick, BOX)


func _bar(x: float, y: float, wide: float, high: float, colour: Color) -> void:
	_corners.put(Transform3D(space.facing().scaled_local(Vector3(wide, high, 0.1)), space.in_front(x, y)), colour)


func _new_car(colour: Color, number: int) -> Node3D:
	var car := Node3D.new()
	var mesh := FieldMesh.new()
	var dark := colour.darkened(0.35)
	mesh.box_at(Vector3(0, 4.2, 0), Vector3(20, 3.6, 8.4), colour)
	mesh.box_at(Vector3(8.4, 3.2, 0), Vector3(5, 2.0, 12.4), dark)
	mesh.box_at(Vector3(-1.5, 4.0, 0), Vector3(9, 3.0, 12.4), colour)
	mesh.box_at(Vector3(4.0, 6.05, 0), Vector3(11, 0.3, 2.6), WHITE)
	mesh.box_at(Vector3(-9.4, 9.4, 0), Vector3(3.2, 1.0, 13), dark)
	for side: int in [-1, 1]:
		mesh.box_at(Vector3(-9.0, 7.0, side * 4.0), Vector3(1.4, 4.4, 0.8), dark)
		mesh.box_at(Vector3(9.9, 4.6, side * 2.8), Vector3(0.9, 1.4, 1.8), FieldMesh.glow(Color("fff2b0")))
		mesh.box_at(Vector3(-10.1, 4.8, side * 2.8), Vector3(0.6, 1.4, 1.8), FieldMesh.glow(KERB_RED))
		for along: float in [-6.4, 6.0]:
			mesh.rod_at(Vector3(along, 3.0, side * 6.6), 3.0, 2.8, Color("1c1830"), Vector3(PI / 2.0, 0, 0))
			mesh.rod_at(Vector3(along, 3.0, side * 7.7), 1.4, 0.8, WHITE, Vector3(PI / 2.0, 0, 0))
	mesh.ball_at(Vector3(-2.4, 7.4, 0), Vector3.ONE * 3.5, WHITE)
	mesh.ball_at(Vector3(-0.9, 7.8, 0), Vector3(2.4, 1.6, 2.8), Color("2b6f98"))
	var body := mesh.node()
	body.name = "Body%d" % number
	car.add_child(body)
	var bubble := Shapes.node(Shapes.ball(14.5), Look.lit(Color("9ad8ff", 0.36)), Vector3(0, 5, 0))
	bubble.name = "Bubble"
	car.add_child(bubble)
	return car
