class_name AlarmAliens
## The solid aliens of Alien-Alarm, one mesh for each kind and colour. Units are pixels of the
## field; they look towards +Z and stand on their origin.

const INK := Color("14101f")
const EYE := Color("ffffff")
const CROWN := Color("ffd23f")

## How high each kind is, for the bar of its health.
const HIGH := {
	"KRABBLER": 20.0, "GLIBBER": 22.0, "TROPFEN": 14.0, "FLITZER": 30.0, "BROCKEN": 34.0,
	"GEIST": 32.0, "KOENIGIN": 42.0,
}


static func made(kind: String, colour: Color) -> ArrayMesh:
	var mesh := FieldMesh.new()
	var light := colour.lightened(0.35)
	var dark := colour.darkened(0.4)
	match kind:
		"KRABBLER":
			_crawler(mesh, colour, light, dark, 1.0)
		"GLIBBER":
			mesh.ball_at(Vector3(0, 5, 0), Vector3(14, 6, 12), dark)
			mesh.ball_at(Vector3(0, 9, 0), Vector3(11, 10, 10), colour)
			mesh.ball_at(Vector3(-4, 15, 4), Vector3(3, 2.4, 2), light)
			mesh.ball_at(Vector3(10, 3, 7), Vector3.ONE * 3.5, colour)
			_eyes(mesh, Vector3(0, 11, 8.6), 4.2, 3.0)
			mesh.box_at(Vector3(0, 5.5, 11), Vector3(7, 1.8, 1.5), INK)
		"TROPFEN":
			mesh.ball_at(Vector3(0, 5, 0), Vector3(7.5, 6, 7), colour)
			mesh.rod_at(Vector3(0, 11, 0), 3.6, 5.0, light, Vector3.ZERO, 0.4)
			_eyes(mesh, Vector3(0, 6.5, 6), 2.8, 2.1)
		"FLITZER":
			mesh.ball_at(Vector3(0, 17, 0), Vector3(6, 6, 9), colour)
			mesh.ball_at(Vector3(0, 21, 1), Vector3(4, 3, 4), light)
			for side: int in [-1, 1]:
				mesh.box_at(Vector3(side * 11, 20, -2), Vector3(13, 1.2, 9), light, Vector3(0, side * 0.35, side * 0.4))
				mesh.box_at(Vector3(side * 9, 18.5, -6), Vector3(8, 1.0, 6), dark, Vector3(0, side * 0.5, side * 0.2))
			mesh.rod_at(Vector3(0, 16, -11), 2.4, 9.0, dark, Vector3(-PI / 2.0, 0, 0), 0.4)
			_eyes(mesh, Vector3(0, 18, 7.2), 3.4, 2.6)
		"BROCKEN":
			mesh.plate_at(Vector3(0, 14, 0), Vector3(30, 19, 20), 6.0, colour)
			mesh.plate_at(Vector3(0, 25, 1), Vector3(19, 11, 15), 4.0, light)
			for side: int in [-1, 1]:
				mesh.plate_at(Vector3(side * 9, 3.5, 1), Vector3(10, 8, 13), 2.5, dark)
				mesh.plate_at(Vector3(side * 17, 13, 3), Vector3(8, 15, 11), 3.0, dark)
				mesh.rod_at(Vector3(side * 8, 32, 0), 2.6, 7.0, EYE, Vector3(0, 0, -side * 0.4), 0.4)
			_eyes(mesh, Vector3(0, 26, 8.4), 4.4, 2.8)
			mesh.box_at(Vector3(0, 18, 10.3), Vector3(12, 3.0, 1), INK)
			for x: int in [-3, 1, 5]:
				mesh.box_at(Vector3(x - 1, 18.8, 10.8), Vector3(1.8, 1.8, 0.8), EYE)
		"GEIST":
			mesh.ball_at(Vector3(0, 20, 0), Vector3(10, 10, 9), light)
			mesh.rod_at(Vector3(0, 13, 0), 11.0, 14.0, light, Vector3.ZERO, 10.0)
			for i in 5:
				mesh.ball_at(Vector3((i - 2) * 4.6, 6, 7.0 - absf(i - 2) * 2.0), Vector3(3, 3.6, 3), colour)
			for side: int in [-1, 1]:
				mesh.ball_at(Vector3(side * 3.8, 20, 8), Vector3(2.4, 3.6, 1.6), INK)
			mesh.ball_at(Vector3(0, 14, 9.6), Vector3(2, 2.6, 1.2), INK)
		_:
			mesh.ball_at(Vector3(0, 11, -5), Vector3(16, 11, 14), dark)
			mesh.ball_at(Vector3(0, 12, -5), Vector3(14, 11.4, 9), colour)
			mesh.ball_at(Vector3(0, 21, 6), Vector3(10, 10, 9), colour)
			for side: int in [-1, 1]:
				for leg in 3:
					mesh.box_at(Vector3(side * 17, 5, leg * 8 - 11), Vector3(12, 2.4, 2.4), INK, Vector3(0, 0, -side * 0.6))
				mesh.rod_at(Vector3(side * 6, 12, 14), 1.8, 9.0, EYE, Vector3(1.2, 0, side * 0.5), 0.3)
			mesh.rod_at(Vector3(0, 32, 5), 7.0, 5.0, CROWN, Vector3.ZERO, 8.0)
			for i in 5:
				var angle := i * TAU / 5.0 + PI / 2.0
				mesh.rod_at(Vector3(cos(angle) * 6.6, 37, 5 + sin(angle) * 6.6), 2.2, 6.0, CROWN, Vector3.ZERO, 0.3)
			_eyes(mesh, Vector3(0, 23, 13.6), 4.6, 3.4)
	return mesh.made()


static func _crawler(mesh: FieldMesh, colour: Color, light: Color, dark: Color, size: float) -> void:
	mesh.ball_at(Vector3(0, 8, 0) * size, Vector3(9, 6.5, 8.5) * size, colour)
	mesh.ball_at(Vector3(0, 11.5, -1) * size, Vector3(6, 4, 5.5) * size, light)
	for side: int in [-1, 1]:
		for leg in 3:
			mesh.box_at(Vector3(side * 10.5, 4.5, leg * 5 - 5) * size, Vector3(8, 1.8, 1.8) * size, dark, Vector3(0, 0, -side * 0.7))
		mesh.rod_at(Vector3(side * 4, 16, 3) * size, 0.8 * size, 6.0 * size, dark, Vector3(0.3, 0, -side * 0.3))
		mesh.ball_at(Vector3(side * 5, 19, 4) * size, Vector3.ONE * 1.9 * size, FieldMesh.glow(light))
	_eyes(mesh, Vector3(0, 9.5, 7) * size, 3.6 * size, 2.8 * size)


static func _eyes(mesh: FieldMesh, middle: Vector3, apart: float, radius: float) -> void:
	for side: int in [-1, 1]:
		mesh.ball_at(middle + Vector3(side * apart, 0, 0), Vector3.ONE * radius, EYE)
		mesh.ball_at(middle + Vector3(side * apart * 0.85, -0.2, radius * 0.65), Vector3.ONE * radius * 0.55, INK)
