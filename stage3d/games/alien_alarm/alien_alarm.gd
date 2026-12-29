class_name AlienAlarmBoard
extends FieldBoard
## Alien-Alarm: a station on the moon with its reactor, and the aliens that come from all sides.

const CRATERS := [
	[70, 70, 26], [410, 62, 20], [394, 300, 28], [64, 290, 18],
	[150, 40, 12], [330, 330, 12], [452, 190, 14], [24, 180, 12],
]
const CRYSTALS := [
	[120, 122, "3ad0ff"], [366, 132, "c060ff"], [136, 316, "c060ff"],
	[338, 56, "3ad0ff"], [438, 254, "3ad0ff"], [40, 234, "c060ff"],
]
const MOON := Color("2c2c5c")
const MOON_DARK := Color("222249")
const MOON_LIGHT := Color("3d3d78")
const METAL := Color("8a80a8")
const METAL_DARK := Color("3a3464")
const FLOOR := Color("4c4682")
const FLOOR_LINE := Color("38325e")
const HALF_STATION := Vector2(92, 68)
const CORNER := 34.0
const CORE_HIGH := 40.0
const FIGURE_HIGH := 40.0
const NAME_ABOVE := 46.0
const NAME_PIXELS := 16.0
const GUN_LONG := 24.0
const SPARK := Color("ffd23f")

var _size := Vector2(480, 360)
var _middle := Vector2(240, 184)
var _wide := 1.0
var _sides: Array = []
var _bodies := {}
var _shadows: FieldSwarm
var _light: FieldSwarm
var _beams: FieldSwarm
var _sparks: FieldSwarm
var _bars: FieldSwarm
var _gates: FieldSwarm
var _gems: FieldSwarm
var _gun: FieldSwarm
var _core: MeshInstance3D
var _wave: MeshInstance3D
var _figures: FieldFigures
var _signs: FieldSigns
var _arrived := 0


func game() -> String:
	return "alienAlarm"


func tilt() -> float:
	return 52.0


func build_scenery(scenery: Dictionary) -> void:
	_size = Vector2(scenery.width, scenery.height)
	_wide = scenery.spread
	_middle = Vector2(scenery.middle.x, scenery.middle.y)
	_sides = scenery.sides
	_bodies.clear()
	var mesh := FieldMesh.new(space)
	_build_moon(mesh)
	_build_station(mesh)
	for side: Dictionary in _sides:
		for i in range(0, side.lamps.size(), 2):
			_build_lamp(mesh, side.lamps[i], side.lamps[i + 1], side)
	space.add_child(mesh.node())
	_shadows = swarm(Shapes.rod(1.0, 1.0, 0.1), true)
	_light = swarm(Shapes.rod(1.0, 1.0, 0.1), true)
	_beams = swarm(Shapes.rod(1.0, 1.0, 1.0), true)
	_sparks = swarm(FieldMesh.round_mesh())
	_bars = swarm(Shapes.box(Vector3.ONE), true)
	_gates = swarm(_torus(10.0, 14.0))
	_gems = swarm(FieldMesh.new().rod_at(Vector3(0, 2, 0), 3.0, 4.0, Color.WHITE, Vector3.ZERO, 0.2).rod_at(Vector3(0, -2, 0), 0.2, 4.0, Color.WHITE, Vector3.ZERO, 3.0).made())
	_gun = swarm(_gun_mesh())
	_core = Shapes.node(Shapes.rod(9.0, 9.0, 1.0), Look.lit(Color.WHITE).duplicate())
	space.add_child(_core)
	_wave = Shapes.node(_torus(0.96, 1.0), Look.lit(Color("3fffb0", 0.99)).duplicate())
	space.add_child(_wave)
	_figures = FieldFigures.new(self, FIGURE_HIGH)
	space.add_child(_figures)
	_signs = FieldSigns.new(space)
	space.add_child(_signs)


func _torus(inner: float, outer: float) -> Mesh:
	var ring := TorusMesh.new()
	ring.inner_radius = inner
	ring.outer_radius = outer
	ring.rings = 32
	ring.ring_segments = 8
	return ring


func _across(x: float) -> float:
	return _size.x / 2.0 + (x - _size.x / 2.0) * _wide


func _build_moon(mesh: FieldMesh) -> void:
	mesh.block(_size.x / 2.0, _size.y + 300.0, _size.x * 4.0, _size.y + 600.0, 1.0, MOON, -1.0)
	var chance := RandomNumberGenerator.new()
	chance.seed = 31
	var left := _across(0.0)
	var across := _across(_size.x) - left
	for i in roundi(46 * _wide):
		var at := Vector2(left + chance.randf() * across, chance.randf() * _size.y)
		mesh.spot(at.x, at.y, chance.randf_range(8, 26), chance.randf_range(4, 11), MOON_DARK if i % 3 else MOON_LIGHT.lerp(MOON, 0.6), 1)
	for i in roundi(70 * _wide):
		var at := Vector2(left + chance.randf() * across, chance.randf() * _size.y)
		if absf(at.x - _middle.x) < HALF_STATION.x * _wide and absf(at.y - _middle.y) < HALF_STATION.y + 8.0:
			continue
		mesh.ball(at.x, at.y, chance.randf_range(1.2, 3.2), MOON_LIGHT if i % 2 else MOON_DARK, 0.6)
	for i in CRATERS.size():
		var x := _across(CRATERS[i][0])
		var y: float = CRATERS[i][1]
		var radius: float = CRATERS[i][2]
		for stone in 18:
			var way := Vector2.from_angle(stone * TAU / 18.0)
			mesh.ball(x + way.x * (radius + 2.0), y + way.y * (radius * 0.62 + 2.0), radius * 0.2, MOON_LIGHT, 0.8, Vector3(1.2, 0.8, 1.2))
		mesh.spot(x, y, radius + 1.0, radius * 0.62 + 1.0, Color("12122b"), 3)
		if i % 3 == 0:
			mesh.spot(x, y + 2.0, radius - 6.0, radius * 0.62 - 5.0, Color("0f5a4a"), 4)
			mesh.spot(x - 2.0, y + 2.0, radius - 12.0, radius * 0.62 - 8.0, FieldMesh.glow(Color("1fae7a")), 5)
	for crystal: Array in CRYSTALS:
		var x := _across(crystal[0])
		var colour := Color(crystal[2])
		for part: Array in [[-7, 14, 3.2], [0, 24, 4.4], [7, 11, 2.8]]:
			mesh.rod(x + part[0], crystal[1], part[2], part[1], FieldMesh.glow(colour.darkened(0.12)), 0.0, part[2] * 0.7)
			mesh.rod(x + part[0], crystal[1], part[2] * 0.7, 5.0, FieldMesh.glow(colour.lightened(0.3)), part[1], 0.2)
	# A small rocket that has come down long ago.
	var wreck := space.at(_across(218.0), 50.0, 6.0)
	mesh.rod_at(wreck, 7.0, 34.0, Color("8a8ab0"), Vector3(0, 0, PI / 2.0 - 0.15))
	mesh.rod_at(wreck + Vector3(22, 3.4, 0), 7.0, 12.0, Color("c23a50"), Vector3(0, 0, -PI / 2.0 - 0.15), 0.6)
	mesh.ball_at(wreck + Vector3(6, 5, 5), Vector3(4, 4, 3), FieldMesh.glow(Color("4fb4dc")))
	for side: int in [-1, 1]:
		mesh.box_at(wreck + Vector3(-15, 3 * side, 7 * side), Vector3(10, 2, 9), Color("c23a50"), Vector3(0.6 * side, 0, 0))


func _octagon(grow: float) -> PackedVector2Array:
	var half := Vector2(HALF_STATION.x * _wide, HALF_STATION.y) + Vector2.ONE * grow
	var cut := CORNER
	var corners := PackedVector2Array()
	for corner: Vector2 in [
		Vector2(-half.x + cut, -half.y), Vector2(half.x - cut, -half.y), Vector2(half.x, -half.y + cut), Vector2(half.x, half.y - cut),
		Vector2(half.x - cut, half.y), Vector2(-half.x + cut, half.y), Vector2(-half.x, half.y - cut), Vector2(-half.x, -half.y + cut),
	]:
		corners.append(_middle + corner)
	return corners


func _build_station(mesh: FieldMesh) -> void:
	# The top of the plate lies on the ground of the rules, so its edge goes down around it.
	var half := HALF_STATION.x * _wide
	for side: int in [-1, 1]:
		for end: int in [-1, 1]:
			var foot := _middle + Vector2(side * (half - 6.0), end * 48.0 + 4.0)
			mesh.rod(foot.x, foot.y, 8.0, 5.0, METAL, 0.0, 6.0)
			mesh.ball(foot.x, foot.y, 3.0, FieldMesh.glow(Color("ff4d5e") if side == end else Color("3fffb0")), 7.0)
	var lower := PackedVector2Array()
	for corner in _octagon(1.0):
		lower.append(corner + Vector2(0, 7))
	mesh.ground(lower, Color("1c1838"), 0.8)
	mesh.ground(_octagon(0.0), METAL, 1.1)
	mesh.ground(_octagon(-4.0), METAL_DARK, 1.3)
	mesh.ground(_octagon(-8.0), FLOOR, 1.5)
	var lines := floori((half - 14.0) / 24.0)
	for line in range(-lines, lines + 1):
		var room := HALF_STATION.y - 10.0 - maxf(0.0, absf(line * 24.0) - (half - CORNER))
		mesh.block(_middle.x + line * 24.0, _middle.y + room, 1.6, room * 2.0, 0.1, FLOOR_LINE, 1.6)
	for line in range(-1, 2):
		mesh.block(_middle.x, _middle.y + line * 30.0 + 1.0, (half - 11.0) * 2.0, 2.0, 0.1, FLOOR_LINE, 1.6)
	# The reactor: a foot and a lid; the glass between them shows what is left.
	var foot := _middle + Vector2(0, 2)
	mesh.rod(foot.x, foot.y, 17.0, 7.0, METAL, 0.0, 14.0)
	mesh.rod(foot.x, foot.y, 12.0, 4.0, Color("d8d3f0"), 7.0 + CORE_HIGH, 9.0)
	for side: int in [-1, 1]:
		mesh.rod(foot.x + side * 11.5, foot.y, 1.6, CORE_HIGH + 2.0, METAL, 6.0)


# The edge from which an attacker sends the aliens, as a row of lamps.
func _build_lamp(mesh: FieldMesh, x: float, y: float, side: Dictionary) -> void:
	var high := 9.0 if side.mine else 5.0
	var upright := y > 0.0 and y < _size.y
	var inwards := Vector2(0, 3) if y <= 0.0 else Vector2(0, -3)
	if upright:
		inwards = Vector2(3 if x < _middle.x else -3, 0)
	var at := Vector2(x, y) + inwards
	var size := Vector2(6, 6) if upright else Vector2(6.0 * _wide, 6)
	mesh.block(at.x, at.y + size.y / 2.0, size.x, size.y, high * 0.6, FieldMesh.glow(Color(side.lampColour)))


func _gun_mesh() -> ArrayMesh:
	var mesh := FieldMesh.new()
	mesh.box_at(Vector3(4, 0, 0), Vector3(18, 6, 5), Color("8f86c4"))
	mesh.box_at(Vector3(4, 3.4, 0), Vector3(12, 1.4, 3), Color("d8d3f0"))
	mesh.rod_at(Vector3(18, 0, 0), 2.2, 14.0, Color("b9b2e0"), Vector3(0, 0, -PI / 2.0), 1.7)
	mesh.box_at(Vector3(-6, -1, 0), Vector3(5, 5, 4), Color("a8324a"))
	mesh.rod_at(Vector3(24, 0, 0), 2.8, 3.0, FieldMesh.glow(Color.WHITE), Vector3(0, 0, -PI / 2.0))
	return mesh.made()


func draw(_part: String, picture: Dictionary) -> void:
	var swarms: Array[FieldSwarm] = [_shadows, _light, _beams, _sparks, _bars, _gates, _gems, _gun]
	swarms.append_array(_bodies.values())
	for each in swarms:
		each.begin()
	_signs.begin()
	_figures.begin()
	_draw_reactor(picture)
	_draw_gates(picture.gates)
	for defender: Dictionary in picture.defenders:
		_draw_defender(defender, picture)
	for alien: Dictionary in picture.aliens:
		_draw_alien(alien)
	_draw_bursts(picture.bursts)
	_draw_wave(picture.wave)
	_write_sides(picture)
	for each in swarms:
		each.done()
	for body: FieldSwarm in _bodies.values():
		body.done()
	_figures.done()
	_signs.done()


func _shadow(x: float, y: float, radius: float) -> void:
	_shadows.put(Transform3D(Basis.from_scale(Vector3(radius, 1.0, radius)), space.at(x, y, 2.2)), Color(0.01, 0.0, 0.05, 0.3))


func _glow_on_ground(x: float, y: float, radius: float, colour: Color, strength: float) -> void:
	for ring in 3:
		var size := radius * (1.0 - ring * 0.28)
		_light.put(Transform3D(Basis.from_scale(Vector3(size, 1.0, size * 0.8)), space.at(x, y, 2.0 + ring * 0.1)), Color(colour, strength))


func _draw_reactor(picture: Dictionary) -> void:
	var high := maxf(0.4, CORE_HIGH * picture.left / 100.0)
	var colour := Color(picture.energyColour)
	var beat := 0.0 if still else sin(time / (300.0 if picture.left > 25 else 110.0)) * 0.5 + 0.5
	(_core.material_override as StandardMaterial3D).albedo_color = colour.lightened(beat * 0.3)
	_core.transform = Transform3D(Basis.from_scale(Vector3(1.0, high * space.rise, 1.0)), space.at(_middle.x, _middle.y + 2.0, 7.0 + high / 2.0))
	_glow_on_ground(_middle.x, _middle.y + 4.0, 44.0, colour, 0.07 + beat * 0.03)
	_shadow(_middle.x, _middle.y + 5.0, 20.0)


func _draw_gates(gates: Array) -> void:
	for gate: Dictionary in gates:
		var x := clampf(gate.x, _across(0.0) + 16.0, _across(_size.x) - 16.0)
		var y := clampf(gate.y, 20.0, _size.y - 16.0)
		var turn := 0.0 if still else time / 260.0
		var beat := 1.0 if still else 1.0 + sin(time / 120.0) * 0.1
		var place := Basis(space.facing().z.cross(Vector3.UP).normalized(), 0.0) * space.facing() * Basis(Vector3.BACK, turn) * Basis(Vector3.RIGHT, PI / 2.0)
		_gates.put(Transform3D(place.scaled(Vector3.ONE * beat), space.at(x, y, 12.0)), Color(gate.colour, 0.0))
		_glow_on_ground(x, y, 24.0, Color(gate.colour), 0.16)


func _draw_defender(defender: Dictionary, picture: Dictionary) -> void:
	var angle: float = defender.angle
	_figures.show_figure(defender.name, defender.x, defender.y, angle)
	_shadow(defender.x, defender.y, 10.0)
	var up: float = picture.laserHeight
	var tone := Color.WHITE
	if defender.jammed:
		tone = Color("4a4668")
	elif defender.hot:
		tone = Color("ff7a86")
	var turn := space.heading(angle)
	var hand := space.at(defender.x, defender.y, up)
	_gun.put(Transform3D(turn, hand + turn * Vector3(4, 0, 6)), tone)
	_signs.write("Du" if defender.mine else defender.name, defender.x, defender.y - NAME_ABOVE, NAME_PIXELS * maxf(picture.pixel, 0.8), SPARK if defender.mine else Color("f4f0ff"), true)
	if defender.laser:
		var way := Vector2.from_angle(angle) * GUN_LONG
		_draw_laser(space.at(defender.x + way.x, defender.y + way.y, up), space.at(defender.laser[0], defender.laser[1] + up, up), Color(picture.laserColour), defender.hits)
	if defender.jammed:
		var step := floori(time / 90.0)
		for i in 6:
			var spark := (i * 2 + step % 2) * PI / 6.0
			var far := 14.0 + (i + step) % 3 * 3.0
			_sparks.ball(hand + space.facing() * Vector3(cos(spark) * far, sin(spark) * far, 6.0), 2.2, Color(SPARK if i % 2 else Color.WHITE, 0.0))


func _draw_laser(from: Vector3, to: Vector3, colour: Color, hits: bool) -> void:
	var long := from.distance_to(to)
	if long < 0.5:
		return
	var way := (to - from) / long
	var side := way.cross(Vector3.UP).normalized()
	var turn := Basis(side, way, side.cross(way))
	var flicker := floori(time / 50.0) % 2
	var middle := (from + to) / 2.0
	for part: Array in [[4.2, Color(colour, 0.28 + flicker * 0.1)], [2.0, Color(colour, 0.9)], [0.9, Color.WHITE]]:
		_beams.put(Transform3D(turn * Basis.from_scale(Vector3(part[0], long, part[0])), middle), part[1])
	if hits:
		for i in 8:
			var spark := i * PI / 4.0 + flicker * 0.3
			var far := 7.0 + flicker * 3.0
			_sparks.ball(to + space.facing() * Vector3(cos(spark) * far, sin(spark) * far, 8.0), 1.7, Color(SPARK, 0.0))
		_sparks.ball(to + space.facing().z * 8.0, 3.6, Color(1, 1, 1, 0))


func _body(kind: String, colour: String, solid: bool) -> FieldSwarm:
	var key := "%s %s %s" % [kind, colour, solid]
	if not _bodies.has(key):
		_bodies[key] = swarm(AlarmAliens.made(kind, Color(colour)), not solid)
		_bodies[key].begin()
	return _bodies[key]


func _draw_alien(alien: Dictionary) -> void:
	var x: float = alien.x
	var y: float = alien.y
	var beat := 0.0 if still else time / 95.0 + float(alien.id) * 1.7
	var way := _middle - Vector2(x, y)
	# They look where they go, but always a little to the camera.
	var turn := space.heading(way.angle()) * Basis(Vector3.UP, PI / 2.0)
	turn = turn.slerp(Basis.IDENTITY, 0.45)
	var up := 1.0
	var size := Vector3.ONE
	match alien.kind:
		"GLIBBER", "TROPFEN":
			var squash := sin(beat) * 0.12
			size = Vector3(1.0 + squash, 1.0 - squash, 1.0 + squash)
		"FLITZER":
			up += 3.0 + sin(beat) * 2.0
			turn *= Basis(Vector3.BACK, sin(beat * 1.4) * 0.25)
		"GEIST":
			up += 4.0 + sin(beat * 0.6) * 3.0
		"BROCKEN", "KOENIGIN":
			turn *= Basis(Vector3.BACK, sin(beat * 0.6) * 0.09)
			up += absf(sin(beat * 0.6)) * 1.2
		_:
			turn *= Basis(Vector3.BACK, sin(beat) * 0.16)
			up += absf(sin(beat)) * 1.6
	var flash: bool = alien.hit and floori(time / 60.0) % 2 == 0
	var solid: bool = alien.seen >= 1.0
	var tone := Color.WHITE if solid else Color(1, 1, 1, alien.seen)
	if flash:
		tone = Color(1.7, 1.7, 1.7)
	_body(alien.kind, alien.colour, solid).put(Transform3D(turn.scaled_local(size), space.at(x, y, up)), tone)
	if not solid:
		return
	var colour := Color(alien.colour)
	_shadow(x, y, 9.0)
	_glow_on_ground(x, y, 19.0, colour, 0.1)
	if alien.fast:
		var back := -way.normalized()
		for stripe in 3:
			var far := 16.0 + stripe * 7.0 + (0.0 if still else fmod(time / 50.0 + alien.id, 4.0))
			_sparks.ball(space.at(x + back.x * far, y + back.y * far, 8.0), 2.4 - stripe * 0.5, Color(Color.WHITE if stripe % 2 else colour, 0.0))
	if alien.health < 100:
		var top: float = y - AlarmAliens.HIGH[alien.kind] * 0.8 - 6.0
		_bar(x, top, 24.0, 5.0, Color("05030c"), 500.0)
		var long: float = 22.0 * alien.health / 100.0
		_bar(x - 11.0 + long / 2.0, top, long, 3.0, Color(alien.healthColour), 502.0)


func _bar(x: float, y: float, wide: float, high: float, colour: Color, near: float) -> void:
	_bars.put(Transform3D(space.facing().scaled_local(Vector3(wide, high, 0.1)), space.in_front(x, y, near)), colour)


func _draw_bursts(bursts: Array) -> void:
	var arrived := 0
	for burst: Dictionary in bursts:
		var part: float = burst.part
		if burst.arrived:
			arrived += 1
		for i in 10:
			var way := Vector2.from_angle(i * TAU / 10.0)
			var far := 5.0 + part * 24.0
			var up := 8.0 + sin(part * PI) * (6.0 + i % 3 * 7.0)
			var colour := Color.WHITE if i % 3 == 0 else Color(burst.colour)
			_sparks.ball(space.at(burst.x + way.x * far, burst.y + way.y * far, up), 4.6 * (1.0 - part) + 0.4, Color(colour, 0.0))
	if arrived > _arrived:
		shake(2.0, 120.0)
	_arrived = arrived


func _draw_wave(part: Variant) -> void:
	_wave.visible = part != null
	if part == null:
		return
	if part < 0.4:
		shake(3.0, 60.0)
	var across: float = (90.0 + part * 230.0) * _wide
	var deep: float = (65.0 + part * 170.0) * space.ground
	(_wave.material_override as StandardMaterial3D).albedo_color.a = 1.0 - part
	_wave.transform = Transform3D(Basis.from_scale(Vector3(across, 60.0, deep)), space.at(_middle.x, _middle.y, 6.0))


# The names at the edge with the crystals of each attacker, inside the field and never on the station.
func _write_sides(picture: Dictionary) -> void:
	var high: float = NAME_PIXELS * maxf(picture.pixel, 0.8)
	for i in _sides.size():
		var side: Dictionary = _sides[i]
		var text := "%s %d" % [side.name, picture.crystals[i]]
		var width := FieldSigns.width_of(text, high) + high
		var x := clampf(side.x, _across(0.0) + width / 2.0 + 12.0, _across(_size.x) - width / 2.0 - 12.0)
		var y := clampf(side.y, 18.0, _size.y - 18.0)
		if absf(x - _middle.x) < width / 2.0 + 96.0 * _wide and absf(y - _middle.y) < 76.0:
			y = _middle.y - 76.0
		_signs.write(text, x - high / 2.0, y + high / 2.0, high, Color(side.colour), true)
		var gem := space.facing().scaled_local(Vector3.ONE * high / 9.0)
		_gems.put(Transform3D(gem, space.in_front(x + width / 2.0 - high / 2.0, y)), Color(Color(side.colour).lightened(0.2), 0.0))
