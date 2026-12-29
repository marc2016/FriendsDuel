class_name StudioMesh
extends RefCounted
## Collects many coloured shapes into one mesh, so that a whole set costs a single draw call.
## Colours are written per vertex; use one of the shared materials below.

var _tool := SurfaceTool.new()


func _init() -> void:
	_tool.begin(Mesh.PRIMITIVE_TRIANGLES)


## A box around `centre` with rounded edges.
func box(centre: Vector3, size: Vector3, colour: Color, radius := 0.06, turn := Basis.IDENTITY) -> StudioMesh:
	var half := size / 2.0
	var r := minf(radius, minf(half.x, minf(half.y, half.z)) * 0.98)
	if r <= 0.005:
		_sides(centre, half, colour, 0.0, 1, turn)
	else:
		_sides(centre, half, colour, r, 3, turn)
	return self


## A cylinder or cone standing on `foot`.
func round_shape(foot: Vector3, height: float, low: float, high: float, colour: Color, sides := 20) -> StudioMesh:
	var slope := (low - high) / height
	for i in sides:
		var a := TAU * i / sides
		var b := TAU * (i + 1) / sides
		var da := Vector3(cos(a), 0, sin(a))
		var db := Vector3(cos(b), 0, sin(b))
		var top := Vector3.UP * height
		var na := (da + Vector3.UP * slope).normalized()
		var nb := (db + Vector3.UP * slope).normalized()
		_quad(
			[foot + db * low, foot + da * low, foot + da * high + top, foot + db * high + top],
			[nb, na, na, nb], colour)
		_triangle([foot + top, foot + da * high + top, foot + db * high + top], Vector3.UP, colour)
	return self


## A ball, or a part of one when squashed by `size`.
func ball(centre: Vector3, size: Vector3, colour: Color, rings := 8, sides := 14) -> StudioMesh:
	for ring in rings:
		var low := PI * ring / rings - PI / 2
		var high := PI * (ring + 1) / rings - PI / 2
		for i in sides:
			var a := TAU * i / sides
			var b := TAU * (i + 1) / sides
			var normals := [_on_ball(b, low), _on_ball(a, low), _on_ball(a, high), _on_ball(b, high)]
			_quad(normals.map(func(n: Vector3) -> Vector3: return centre + n * size / 2.0), normals, colour)
	return self


## A flat upright board that faces the camera.
func board(centre: Vector3, size: Vector2, colour: Color) -> StudioMesh:
	var x := Vector3(size.x / 2, 0, 0)
	var y := Vector3(0, size.y / 2, 0)
	var n := Vector3.BACK
	_quad([centre - x - y, centre + x - y, centre + x + y, centre - x + y], [n, n, n, n], colour)
	return self


func mesh() -> ArrayMesh:
	_tool.index()
	return _tool.commit()


func instance(material: Material) -> MeshInstance3D:
	var node := MeshInstance3D.new()
	node.mesh = mesh()
	node.material_override = material
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return node


## Lit by the lamps of the studio.
static func matte() -> StandardMaterial3D:
	var material := StandardMaterial3D.new()
	material.vertex_color_use_as_albedo = true
	material.vertex_color_is_srgb = true
	material.roughness = 0.6
	material.metallic_specular = 0.35
	return material


## Shines by itself, whatever the lamps do.
static func shining() -> StandardMaterial3D:
	var material := matte()
	material.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	return material


func _on_ball(turn: float, height: float) -> Vector3:
	return Vector3(cos(height) * cos(turn), sin(height), cos(height) * sin(turn))


# Each side is a grid; points in the outer cells are pulled onto a ball of the edge radius.
func _sides(centre: Vector3, half: Vector3, colour: Color, r: float, steps: int, turn: Basis) -> void:
	for axis in 3:
		for side in [-1.0, 1.0]:
			var u_axis := (axis + 1) % 3
			var v_axis := (axis + 2) % 3
			var us := _grid(half[u_axis], r, steps)
			var vs := _grid(half[v_axis], r, steps)
			for i in us.size() - 1:
				for j in vs.size() - 1:
					var corners := []
					var normals := []
					for pair: Vector2i in [Vector2i(i, j), Vector2i(i + 1, j), Vector2i(i + 1, j + 1), Vector2i(i, j + 1)]:
						var p := Vector3.ZERO
						p[axis] = half[axis] * side
						p[u_axis] = us[pair.x]
						p[v_axis] = vs[pair.y]
						var n := Vector3.ZERO
						n[axis] = side
						if r > 0.0:
							var core := p.clamp(-half + Vector3.ONE * r, half - Vector3.ONE * r)
							n = (p - core).normalized()
							p = core + n * r
						corners.append(centre + turn * p)
						normals.append(turn * n)
					if side < 0:
						corners.reverse()
						normals.reverse()
					_quad(corners, normals, colour)


func _grid(half: float, r: float, steps: int) -> Array[float]:
	var places: Array[float] = []
	if r == 0.0:
		return [-half, half]
	for i in steps:
		places.append(-half + r * (1.0 - tan(PI / 4 * (1.0 - float(i) / steps))))
	places.append(-half + r)
	places.append(half - r)
	for i in range(steps - 1, -1, -1):
		places.append(half - r * (1.0 - tan(PI / 4 * (1.0 - float(i) / steps))))
	return places


# Corners run counter-clockwise as seen from outside; Godot wants them the other way round.
func _quad(corners: Array, normals: Array, colour: Color) -> void:
	for i: int in [0, 2, 1, 0, 3, 2]:
		_tool.set_color(colour)
		_tool.set_normal(normals[i])
		_tool.add_vertex(corners[i])


func _triangle(corners: Array, normal: Vector3, colour: Color) -> void:
	for corner: Vector3 in corners:
		_tool.set_color(colour)
		_tool.set_normal(normal)
		_tool.add_vertex(corner)
