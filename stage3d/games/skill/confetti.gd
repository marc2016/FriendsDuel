class_name Confetti
extends Node3D
## Bits of paper in the air: `fly` throws them apart once, `rain` lets them fall over a wall.

const FALL := 2.2

var _bits := Swarm.of(Shapes.box(Vector3(1, 1, 0.15)))
var _flights: Array[Dictionary] = []
var _age := 0.0
var _ends := 0.0


func _init() -> void:
	add_child(_bits)


func fly(colours: Array, count: int, reach: float) -> void:
	_ends = 1.4
	for index in count:
		var angle := index * 2.399963
		var speed := reach * randf_range(0.8, 2.6)
		_flights.append({
			"from": Vector3.ZERO, "delay": 0.0, "colour": colours[index % colours.size()], "size": reach * randf_range(0.04, 0.09),
			"speed": Vector3(cos(angle) * speed, sin(angle) * speed + reach, randf_range(0.0, 0.5)), "fall": reach * 3.0,
		})
	_process(0.0)


func rain(colours: Array, count: int, area: Vector2, seconds := 6.0) -> void:
	_ends = seconds
	for index in count:
		_flights.append({
			"from": Vector3((fmod(index * 0.61803, 1.0) - 0.5) * area.x, area.y * 0.55, randf_range(0.25, 0.5)),
			"delay": randf_range(0.0, seconds * 0.45), "colour": colours[index % colours.size()], "size": area.y * randf_range(0.014, 0.024),
			"speed": Vector3(randf_range(-0.3, 0.3), -area.y * randf_range(0.3, 0.45), 0), "fall": 0.0,
		})
	_process(0.0)


func _process(delta: float) -> void:
	_age += delta
	if _age >= _ends:
		queue_free()
		return
	_bits.clear()
	for index in _flights.size():
		var flight := _flights[index]
		var time: float = _age - flight.delay
		if time < 0.0:
			continue
		var at: Vector3 = flight.from + flight.speed * time + Vector3.DOWN * flight.fall * time * time / 2.0
		var turn := Basis.from_euler(Vector3(time * (3.0 + index % 5), time * (2.0 + index % 3), index))
		var left := clampf((_ends - _age) * 3.0, 0.01, 1.0)
		_bits.add(at, Vector3.ONE * flight.size * left, flight.colour, turn)
	_bits.done()
