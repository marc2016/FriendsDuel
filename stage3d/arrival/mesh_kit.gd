class_name MeshKit
extends RefCounted
## Builds the soft, rounded models of the arrival from outlines, so that the project needs no model
## files for them.

static var _materials := {}


## One material per look, shared, so that bake() can join everything that looks the same.
static func paint(
	colour: Color, roughness := 0.7, metallic := 0.0, glow := 0.0
) -> StandardMaterial3D:
	var key := [colour, roughness, metallic, glow]
	if not _materials.has(key):
		var material := StandardMaterial3D.new()
		material.albedo_color = colour
		material.roughness = roughness
		material.metallic = metallic
		if glow > 0.0:
			material.emission_enabled = true
			material.emission = colour
			material.emission_energy_multiplier = glow
		_materials[key] = material
	return _materials[key]


static func add(
	parent: Node3D, mesh: Mesh, material: Material, at := Vector3.ZERO, turn := Vector3.ZERO
) -> MeshInstance3D:
	var node := MeshInstance3D.new()
	node.mesh = mesh
	node.material_override = material
	node.position = at
	node.rotation = turn
	parent.add_child(node)
	return node


## Rounds the corners of an outline. Every point is Vector3(x, y, radius).
static func rounded(corners: Array[Vector3], steps := 6) -> PackedVector2Array:
	var outline := PackedVector2Array()
	for index in corners.size():
		var here := corners[index]
		var corner := Vector2(here.x, here.y)
		if here.z <= 0.0:
			outline.append(corner)
			continue
		var before := corners[(index - 1 + corners.size()) % corners.size()]
		var after := corners[(index + 1) % corners.size()]
		var from := (Vector2(before.x, before.y) - corner).normalized() * here.z
		var to := (Vector2(after.x, after.y) - corner).normalized() * here.z
		for step in steps + 1:
			var p := float(step) / steps
			outline.append(corner + from * (1 - p) * (1 - p) + to * p * p)
	return outline


## Pulls an outline in the plane x/y out along z, with softly rounded edges.
static func extrude(
	outline: PackedVector2Array, half_width: float, bevel := 0.05, steps := 4
) -> ArrayMesh:
	if Geometry2D.is_polygon_clockwise(outline):
		outline = outline.duplicate()
		outline.reverse()
	var count := outline.size()
	var normals := PackedVector2Array()
	for index in count:
		var before := (outline[index] - outline[(index - 1 + count) % count]).normalized()
		var after := (outline[(index + 1) % count] - outline[index]).normalized()
		var along := (before + after).normalized()
		normals.append(Vector2(along.y, -along.x))

	var rings: Array[Dictionary] = []
	for side: float in [-1.0, 1.0]:
		for step in steps + 1:
			var angle := PI / 2 * (step if side > 0 else steps - step) / steps
			var points := PackedVector3Array()
			var facing := PackedVector3Array()
			for index in count:
				var flat := outline[index] - normals[index] * bevel * (1 - cos(angle))
				var z := side * (half_width - bevel + bevel * sin(angle))
				points.append(Vector3(flat.x, flat.y, z))
				var n := normals[index] * cos(angle)
				facing.append(Vector3(n.x, n.y, side * sin(angle)))
			rings.append({"points": points, "normals": facing})

	var tool := SurfaceTool.new()
	tool.begin(Mesh.PRIMITIVE_TRIANGLES)
	for ring in rings.size() - 1:
		_band(tool, rings[ring], rings[ring + 1], true)
	# The caps have the corners of the outline, so its triangles fit even where a bevel closes a corner.
	var triangles := Geometry2D.triangulate_polygon(outline)
	for cap: Dictionary in [rings[0], rings[-1]]:
		var facing := Vector3(0, 0, signf(cap.points[0].z))
		for index in range(0, triangles.size(), 3):
			_triangle(
				tool,
				[cap.points[triangles[index]], cap.points[triangles[index + 1]], cap.points[triangles[index + 2]]],
				[facing, facing, facing]
			)
	tool.index()
	return tool.commit()


## A box with rounded edges, its middle at the origin.
static func soft_box(size: Vector3, radius := 0.06) -> ArrayMesh:
	var x := size.x / 2
	var y := size.y / 2
	var r := minf(radius, minf(x, y))
	var outline := rounded([Vector3(-x, -y, r), Vector3(x, -y, r), Vector3(x, y, r), Vector3(-x, y, r)], 4)
	return extrude(outline, size.z / 2, minf(radius, size.z / 2 - 0.001), 3)


## Turns an outline of (radius, height), from bottom to top, around the y axis. A flat top runs
## inwards.
static func lathe(outline: Array[Vector2], segments := 20) -> ArrayMesh:
	var rings: Array[Dictionary] = []
	for segment in segments + 1:
		var angle := TAU * segment / segments
		var points := PackedVector3Array()
		var facing := PackedVector3Array()
		for index in outline.size():
			var along := outline[mini(index + 1, outline.size() - 1)] - outline[maxi(index - 1, 0)]
			var n := Vector2(along.y, -along.x).normalized()
			points.append(Vector3(outline[index].x * cos(angle), outline[index].y, outline[index].x * sin(angle)))
			facing.append(Vector3(n.x * cos(angle), n.y, n.x * sin(angle)))
		rings.append({"points": points, "normals": facing})
	var tool := SurfaceTool.new()
	tool.begin(Mesh.PRIMITIVE_TRIANGLES)
	for ring in rings.size() - 1:
		_band(tool, rings[ring], rings[ring + 1], false)
	tool.index()
	return tool.commit()


## A round cord along a path.
static func tube(path: Array[Vector3], radius: float, sides := 8) -> ArrayMesh:
	var rings: Array[Dictionary] = []
	var aside := Vector3.ZERO
	for index in path.size():
		var along := (path[mini(index + 1, path.size() - 1)] - path[maxi(index - 1, 0)]).normalized()
		# Each ring turns on from the one before, so the cord never twists.
		if aside == Vector3.ZERO:
			aside = along.cross(Vector3.UP if absf(along.y) < 0.9 else Vector3.RIGHT)
		aside = (aside - along * aside.dot(along)).normalized()
		var up := aside.cross(along)
		var points := PackedVector3Array()
		var facing := PackedVector3Array()
		for side in sides:
			var n := aside * cos(TAU * side / sides) + up * sin(TAU * side / sides)
			points.append(path[index] + n * radius)
			facing.append(n)
		rings.append({"points": points, "normals": facing})
	var tool := SurfaceTool.new()
	tool.begin(Mesh.PRIMITIVE_TRIANGLES)
	for ring in rings.size() - 1:
		_band(tool, rings[ring], rings[ring + 1], true)
	tool.index()
	return tool.commit()


## Joins all models below a node that never move against each other into one mesh with one surface
## per material. Every part needs an index, or SurfaceTool drops it beside one that has it. A television then draws a handful of surfaces instead of hundreds of parts.
static func bake(root: Node3D) -> void:
	var tools := {}
	var parts: Array[MeshInstance3D] = []
	_collect(root, Transform3D.IDENTITY, tools, parts)
	var joined := ArrayMesh.new()
	for material: Material in tools:
		tools[material].commit(joined)
		joined.surface_set_material(joined.get_surface_count() - 1, material)
	for child in root.get_children():
		root.remove_child(child)
		child.free()
	var node := MeshInstance3D.new()
	node.mesh = joined
	root.add_child(node)


static func _collect(node: Node3D, place: Transform3D, tools: Dictionary, parts: Array[MeshInstance3D]) -> void:
	for child: Node3D in node.get_children():
		var here := place * child.transform
		if child is MeshInstance3D:
			var material: Material = child.material_override
			if not tools.has(material):
				tools[material] = SurfaceTool.new()
				tools[material].begin(Mesh.PRIMITIVE_TRIANGLES)
			for surface in child.mesh.get_surface_count():
				tools[material].append_from(child.mesh, surface, here)
			parts.append(child)
		_collect(child, here, tools, parts)


static func _band(tool: SurfaceTool, a: Dictionary, b: Dictionary, closed: bool) -> void:
	var count: int = a.points.size()
	for index in count if closed else count - 1:
		var next := (index + 1) % count
		_triangle(
			tool,
			[a.points[index], a.points[next], b.points[next]],
			[a.normals[index], a.normals[next], b.normals[next]]
		)
		_triangle(
			tool,
			[a.points[index], b.points[next], b.points[index]],
			[a.normals[index], b.normals[next], b.normals[index]]
		)


## Adds a triangle that is seen from the side its normals point to.
static func _triangle(tool: SurfaceTool, points: Array, normals: Array) -> void:
	var across: Vector3 = (points[1] - points[0]).cross(points[2] - points[0])
	if across.length_squared() < 1e-14:
		return
	var facing: Vector3 = normals[0] + normals[1] + normals[2]
	for index: int in [0, 2, 1] if across.dot(facing) > 0 else [0, 1, 2]:
		tool.set_normal(normals[index])
		tool.set_uv(Vector2.ZERO)
		tool.add_vertex(points[index])
