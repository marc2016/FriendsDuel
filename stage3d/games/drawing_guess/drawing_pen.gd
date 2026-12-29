class_name DrawingPen
extends Node3D
## The pen that follows the newest stroke on the sheet and goes away when nobody draws.

const IDLE_SECONDS := 1.2

var _lead: MeshInstance3D
var _way: Tween


func _init() -> void:
	var stick := Node3D.new()
	stick.rotation = Vector3(0.75, 0, -0.6)
	var body := Solid.new()
	body.put(Shapes.rod(0.07, 0.07, 0.75), Vector3(0, 0.62, 0), Look.GOLD)
	body.put(Shapes.rod(0.075, 0.075, 0.1), Vector3(0, 0.98, 0), Color("c9cffb"))
	body.put(Shapes.rod(0.07, 0.06, 0.1), Vector3(0, 1.07, 0), Look.RED_SOFT)
	body.put(Shapes.rod(0.07, 0.025, 0.17), Vector3(0, 0.165, 0), Color("f3d9b0"))
	stick.add_child(body.node())
	_lead = Shapes.node(Shapes.rod(0.028, 0.0, 0.08), Look.matte(DrawnSheet.PENS["0"]), Vector3(0, 0.04, 0))
	stick.add_child(_lead)
	add_child(stick)
	visible = false


func follow(to: Vector3, tool: String) -> void:
	_lead.material_override = Look.matte(DrawnSheet.PENS.get(tool, Color("f2a0b5")))
	if _way:
		_way.kill()
	if not visible:
		position = to
	visible = true
	_way = create_tween()
	_way.tween_property(self, "position", to, 0.09)
	_way.tween_interval(IDLE_SECONDS)
	_way.tween_property(self, "position:z", to.z + 1.0, 0.25)
	_way.tween_callback(hide)


func leave() -> void:
	if _way:
		_way.kill()
	visible = false
