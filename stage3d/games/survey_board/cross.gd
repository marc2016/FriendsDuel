class_name Cross
## The cross of a strike: two crossed beams, lit or dark.


static func make(size: float) -> Node3D:
	var cross := Node3D.new()
	var beam := Shapes.plate(Vector3(size, size * 0.26, size * 0.2), size * 0.08, size * 0.04)
	for angle in [PI / 4.0, -PI / 4.0]:
		var part := Shapes.node(beam, null)
		part.rotation.z = angle
		cross.add_child(part)
	light(cross, false)
	return cross


static func light(cross: Node3D, on: bool) -> void:
	for part: MeshInstance3D in cross.get_children():
		part.material_override = Look.matte(Look.RED if on else Color("3a2560"))
