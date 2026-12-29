class_name WordSigns
## Small solids of the word and role games.


## A tick; the fonts have none.
static func tick(size: float, colour := Look.GREEN) -> Node3D:
	var sign := Node3D.new()
	var short := Shapes.node(Shapes.box(Vector3(size * 0.45, size * 0.2, 0.04)), Look.lit(colour), Vector3(-size * 0.24, -size * 0.1, 0))
	short.rotation.z = -PI / 4.0
	var long := Shapes.node(Shapes.box(Vector3(size * 0.85, size * 0.2, 0.04)), Look.lit(colour), Vector3(size * 0.13, size * 0.04, 0))
	long.rotation.z = PI / 4.0
	sign.add_child(short)
	sign.add_child(long)
	return sign


## The spy: a coat with a turned-up collar, dark glasses and a hat. `size` is the height.
static func spy(size: float) -> Node3D:
	var figure := Node3D.new()
	var coat := Look.matte(Color("8a6a45"))
	var dark := Look.matte(Color("231c3d"))
	var hat := Look.matte(Color("5b4632"))
	var parts := [
		[Shapes.rod(size * 0.13, size * 0.3, size * 0.42), coat, Vector3(0, -size * 0.29, 0)],
		[Shapes.rod(size * 0.2, size * 0.13, size * 0.13), coat, Vector3(0, -size * 0.05, 0)],
		[Shapes.ball(size * 0.17), Look.matte(Color("e8b48c")), Vector3(0, size * 0.1, 0)],
		[Shapes.rod(size * 0.31, size * 0.31, size * 0.035), hat, Vector3(0, size * 0.21, 0)],
		[Shapes.rod(size * 0.15, size * 0.185, size * 0.19), hat, Vector3(0, size * 0.32, 0)],
		[Shapes.rod(size * 0.19, size * 0.19, size * 0.05), dark, Vector3(0, size * 0.25, 0)],
	]
	for part: Array in parts:
		figure.add_child(Shapes.node(part[0], part[1], part[2]))
	for side in [-1, 1]:
		var lens := Shapes.node(Shapes.plate(Vector3(size * 0.13, size * 0.09, 0.02), size * 0.03, 0.005), Look.matte(Color("120e24"), 0.15), Vector3(side * size * 0.075, size * 0.11, size * 0.165))
		figure.add_child(lens)
	# Flat enough for the wall, and tilted a little so that the brim shows.
	figure.scale.z = 0.5
	figure.rotation.x = 0.12
	return figure
