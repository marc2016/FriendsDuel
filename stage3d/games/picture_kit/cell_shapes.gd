class_name CellShapes
## Turns shapes made of cells, such as countries, into round outlines, pictures and solid relief.


## The closed outlines around all set cells, holes too, with round corners. In cells, y downwards.
static func outlines(cells: PackedByteArray, columns: int, rows: int) -> Array[PackedVector2Array]:
	# Every side of a cell without a neighbour is a step that keeps the shape on its right.
	var steps := {}
	var across := columns + 1
	for at in cells.size():
		if cells[at] == 0:
			continue
		var x := at % columns
		var y := at / columns
		var corner := y * across + x
		if y == 0 or cells[at - columns] == 0:
			_add(steps, corner, corner + 1)
		if x == columns - 1 or cells[at + 1] == 0:
			_add(steps, corner + 1, corner + 1 + across)
		if y == rows - 1 or cells[at + columns] == 0:
			_add(steps, corner + 1 + across, corner + across)
		if x == 0 or cells[at - 1] == 0:
			_add(steps, corner + across, corner)
	var found: Array[PackedVector2Array] = []
	while not steps.is_empty():
		var first: int = steps.keys()[0]
		var here := first
		var came := 0
		var middles := PackedVector2Array()
		while true:
			var next := _take(steps, here, came)
			came = next - here
			middles.append((_point(here, across) + _point(next, across)) / 2.0)
			here = next
			if here == first:
				break
		found.append(_rounded(middles))
	return found


static func _add(steps: Dictionary, from: int, to: int) -> void:
	if steps.has(from):
		steps[from].append(to)
	else:
		steps[from] = [to]


# Where two shapes touch at a corner, the way turns, so that they stay apart.
static func _take(steps: Dictionary, from: int, came: int) -> int:
	var ways: Array = steps[from]
	var chosen := 0
	if ways.size() > 1 and ways[0] - from == came:
		chosen = 1
	var to: int = ways[chosen]
	ways.remove_at(chosen)
	if ways.is_empty():
		steps.erase(from)
	return to


static func _point(corner: int, across: int) -> Vector2:
	return Vector2(corner % across, corner / across)


# The middles of the sides already cut the corners; each corner that is left is cut once more.
static func _rounded(points: PackedVector2Array) -> PackedVector2Array:
	var bends := PackedVector2Array()
	for i in points.size():
		var before := points[i - 1]
		var after := points[(i + 1) % points.size()]
		if absf((points[i] - before).cross(after - points[i])) > 0.001:
			bends.append(points[i])
	var cut := PackedVector2Array()
	for i in bends.size():
		var after := bends[(i + 1) % bends.size()]
		cut.append(bends[i].lerp(after, 0.25))
		cut.append(bends[i].lerp(after, 0.75))
	return cut


## The outlines as the path of an SVG picture.
static func path(shapes: Array[PackedVector2Array]) -> String:
	var parts := PackedStringArray()
	for shape in shapes:
		for i in shape.size():
			parts.append("%s%.2f %.2f" % ["M" if i == 0 else "L", shape[i].x, shape[i].y])
		parts.append("Z")
	return "".join(parts)


static func svg_path(shapes: Array[PackedVector2Array], looks: String) -> String:
	return '<path fill-rule="evenodd" stroke-linejoin="round" d="%s" %s/>' % [path(shapes), looks]


## Draws SVG elements, `fineness` points for each cell.
static func picture(elements: String, columns: int, rows: int, fineness: float) -> Texture2D:
	var svg := '<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d">%s</svg>' % [columns, rows, columns, rows, elements]
	var image := Image.new()
	if image.load_svg_from_string(svg, fineness) != OK:
		return null
	image.generate_mipmaps()
	return ImageTexture.create_from_image(image)


## A flat picture on a rectangle of this size, in front of its origin.
static func sheet(texture: Texture2D, size: Vector2, see_through: bool) -> MeshInstance3D:
	var quad := QuadMesh.new()
	quad.size = size
	var material := StandardMaterial3D.new()
	material.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	material.albedo_texture = texture
	material.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	if see_through:
		material.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		# Lies below words and other clear things in front of it.
		material.render_priority = -1
	return Shapes.node(quad, material)


## The walls below raised shapes, from z = 0 to `height`; the map has this size around its middle.
static func walls(shapes: Array[PackedVector2Array], columns: int, rows: int, size: Vector2, height: float) -> Mesh:
	var tool := SurfaceTool.new()
	tool.begin(Mesh.PRIMITIVE_TRIANGLES)
	var cell := Vector2(size.x / columns, -size.y / rows)
	var corner := Vector2(-size.x, size.y) / 2.0
	for shape in shapes:
		for i in shape.size():
			var from := corner + shape[i] * cell
			var to := corner + shape[(i + 1) % shape.size()] * cell
			var along := (to - from).normalized()
			tool.set_normal(Vector3(-along.y, along.x, 0))
			var low_from := Vector3(from.x, from.y, 0)
			var low_to := Vector3(to.x, to.y, 0)
			var up := Vector3(0, 0, height)
			for point: Vector3 in [low_from, low_from + up, low_to + up, low_from, low_to + up, low_to]:
				tool.add_vertex(point)
	return tool.commit()
