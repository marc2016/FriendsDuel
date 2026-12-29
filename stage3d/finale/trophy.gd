class_name FinaleTrophy
extends Node3D
## The trophy of the evening: a golden cup with a star, on a base in the colour of the winners. After
## a tie the base has both colours. It stands on its origin and is about 0.62 m high.

const HEIGHT := 0.62
const SEGMENTS := 40
const FLIGHT_SECONDS := 0.6
const FLIGHT_RISE := 0.7

# Radius and height of the outline that is turned around the axis: foot, stem, bowl, rim, inside.
const OUTLINE: Array[Vector2] = [
	Vector2(0.0, 0.12), Vector2(0.115, 0.12), Vector2(0.12, 0.14), Vector2(0.09, 0.165),
	Vector2(0.045, 0.19), Vector2(0.032, 0.225), Vector2(0.05, 0.245), Vector2(0.032, 0.265),
	Vector2(0.07, 0.295), Vector2(0.13, 0.345), Vector2(0.165, 0.42), Vector2(0.18, 0.51),
	Vector2(0.185, 0.585), Vector2(0.205, 0.6), Vector2(0.205, 0.618), Vector2(0.18, 0.62),
	Vector2(0.165, 0.585), Vector2(0.15, 0.45), Vector2(0.09, 0.36), Vector2(0.0, 0.34),
]

## A team, or an empty text for both.
var team := "":
	set(value):
		team = value
		_paint_base()

var _halves: Array[MeshInstance3D] = []
var _flight: Tween


func _init() -> void:
	var gold := FinaleLook.gold()
	add_child(FinaleLook.mesh(turned(OUTLINE, SEGMENTS), gold))
	for side in [-1.0, 1.0]:
		add_child(_handle(side, gold))
		var half := FinaleLook.mesh(_half_base(side), null)
		_halves.append(half)
		add_child(half)
	for front in [1.0, -1.0]:
		var star := FinaleLook.mesh(star_shape(0.085, 0.04, 0.02), FinaleLook.paint(Color.WHITE, 0.3, 0.5))
		star.position = Vector3(0, 0.475, 0.172 * front)
		star.rotation = Vector3(-0.16, 0 if front > 0 else PI, 0)
		add_child(star)
	_paint_base()


## Flies in a bow to a new place, both in the space of the parent. Calls
## [param landed] when it is there, unless another flight replaces this one.
func fly_to(target: Vector3, still: bool, landed: Callable) -> void:
	if _flight:
		_flight.kill()
	if still or not is_inside_tree():
		position = target
		landed.call()
		return
	var start := position
	_flight = create_tween()
	_flight.tween_method(
		func(way: float) -> void: position = bow(start, target, way), 0.0, 1.0, FLIGHT_SECONDS
	).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	_flight.tween_callback(landed)


static func bow(start: Vector3, target: Vector3, way: float) -> Vector3:
	return start.lerp(target, way) + Vector3.UP * 4.0 * way * (1.0 - way) * FLIGHT_RISE


func _paint_base() -> void:
	var colours := ["RED", "BLUE"] if team.is_empty() else [team, team]
	for index in _halves.size():
		_halves[index].material_override = FinaleLook.paint(
			FinaleLook.team_colour(colours[index]), 0.35, 0.25
		)


func _handle(side: float, material: Material) -> MeshInstance3D:
	var way := Curve3D.new()
	way.add_point(Vector3(0.165 * side, 0.55, 0), Vector3.ZERO, Vector3(0.14 * side, 0.05, 0))
	way.add_point(Vector3(0.13 * side, 0.365, 0), Vector3(0.17 * side, 0.0, 0), Vector3.ZERO)
	return FinaleLook.mesh(tube(way.tessellate(4, 3), 0.017, 10), material)


# Half a round slab, so that both halves can have their own colour.
func _half_base(side: float) -> ArrayMesh:
	var from := PI / 2.0 if side < 0 else -PI / 2.0
	return turned(
		[Vector2(0, 0), Vector2(0.15, 0), Vector2(0.16, 0.012), Vector2(0.16, 0.108),
		Vector2(0.15, 0.12), Vector2(0, 0.12)], SEGMENTS / 2, from, PI
	)


## Turns an outline from the bottom up around the axis.
static func turned(outline: Array, segments: int, from := 0.0, angle := TAU) -> ArrayMesh:
	var tool := SurfaceTool.new()
	tool.begin(Mesh.PRIMITIVE_TRIANGLES)
	for segment in segments + 1:
		var turn := from + angle * segment / segments
		for point: Vector2 in outline:
			tool.add_vertex(Vector3(cos(turn) * point.x, point.y, sin(turn) * point.x))
	var size := outline.size()
	for segment in segments:
		for step in size - 1:
			var low := segment * size + step
			for corner in [low, low + size, low + 1, low + 1, low + size, low + size + 1]:
				tool.add_index(corner)
	tool.generate_normals()
	return tool.commit()


## A round tube along points that lie in the plane z = 0.
static func tube(points: PackedVector3Array, radius: float, corners: int) -> ArrayMesh:
	var tool := SurfaceTool.new()
	tool.begin(Mesh.PRIMITIVE_TRIANGLES)
	for index in points.size():
		var along := points[mini(index + 1, points.size() - 1)] - points[maxi(index - 1, 0)]
		var across := along.normalized().cross(Vector3.BACK)
		for corner in corners:
			var turn := TAU * corner / corners
			var outward := across * cos(turn) + Vector3.BACK * sin(turn)
			tool.set_normal(outward)
			tool.add_vertex(points[index] + outward * radius)
	for index in points.size() - 1:
		for corner in corners:
			var here := index * corners + corner
			var beside := index * corners + (corner + 1) % corners
			for point in [here, here + corners, beside, beside, here + corners, beside + corners]:
				tool.add_index(point)
	return tool.commit()


## A plump star that looks along +z.
static func star_shape(outer: float, inner: float, depth: float) -> ArrayMesh:
	var tool := SurfaceTool.new()
	tool.begin(Mesh.PRIMITIVE_TRIANGLES)
	tool.set_smooth_group(-1)
	var corners: Array[Vector3] = []
	for corner in 10:
		var radius := outer if corner % 2 == 0 else inner
		var turn := PI / 2.0 - TAU * corner / 10.0
		corners.append(Vector3(cos(turn) * radius, sin(turn) * radius, 0))
	for corner in 10:
		tool.add_vertex(Vector3(0, 0, depth))
		tool.add_vertex(corners[corner])
		tool.add_vertex(corners[(corner + 1) % 10])
	tool.generate_normals()
	return tool.commit()
