class_name FieldSpace
extends Node3D
## The place where a playing field stands. The rules know the field as a flat picture: x to the
## right, y down, both in pixels. The camera looks at it from above at an angle, and the ground is
## stretched so that every place of the rules is seen exactly where the flat picture has it. So
## the page can still tell what the mouse points at, and nobody has an advantage from the look.

## The angle of the camera above the ground; 0 looks straight at a scene that stands upright.
var tilt := 0.0
var ground := 1.0
var rise := 1.0


func _init(degrees: float) -> void:
	tilt = deg_to_rad(degrees)
	ground = 1.0 / sin(tilt) if tilt > 0.0 else 0.0
	rise = 1.0 / cos(tilt)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-52.0, -28.0, 0.0)
	sun.light_energy = 0.9
	# A camera sees only the light on its own layers, and the map has a layer of its own.
	sun.layers = 1 | FieldWindow.MAP_LAYER
	add_child(sun)


## A place of the field, `up` pixels above the ground. In an upright scene `up` leads to the viewer.
func at(x: float, y: float, up := 0.0) -> Vector3:
	return Vector3(x, up * rise, y * ground) if tilt > 0.0 else Vector3(x, -y, up)


## The turn of something that shows its front to the camera.
func facing() -> Basis:
	return Basis(Vector3.RIGHT, -tilt)


## The turn of something on the ground that points to an angle of the field, clockwise from the
## right as in the flat picture. Its own right side is where it points.
func heading(angle: float) -> Basis:
	return Basis(Vector3.UP, -atan2(sin(angle) * ground, cos(angle)))


## The same place of the picture, but in front of everything that stands on the field.
func in_front(x: float, y: float, near := 500.0) -> Vector3:
	return at(x, y) + facing().z * near


static func world() -> World3D:
	var air := Environment.new()
	air.background_mode = Environment.BG_COLOR
	air.background_color = Look.NIGHT
	air.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	air.ambient_light_color = Color("c4c8ff")
	air.ambient_light_energy = 0.55
	var made := World3D.new()
	made.environment = air
	return made
