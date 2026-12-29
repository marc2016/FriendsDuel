class_name Arrival
extends StageSet
## The guests' arrival on the red carpet. The page passes when the intro began and who arrives;
## from then on every frame follows from the server's time.
##
## props: {"since": server time in ms, "arrivals": [{"nickname", "avatar", "team"}, ...]}

## The guests stroll faster than a figure usually walks, so their steps are faster too.
const GUEST_PACE := 1.8
## Where the photographers stand: x, z, coat, hair and whether they wear a hat.
const PHOTOGRAPHERS: Array[Array] = [
	[-1.95, -1.2, Color("#4f8fc0"), Color("#5a3524"), false],
	[2.05, -2.5, Color("#9a6ad6"), Color("#f0b84a"), true],
	[-2.0, -3.8, Color("#5fae6a"), Color("#2b2238"), false],
	[2.0, -4.95, Color("#e08a4f"), Color("#8a4a26"), true],
]

var _since := 0.0
var _arrivals: Array = []
var _still := false
var _street := ArrivalStreet.new()
var _limousine := Limousine.new()
var _camera := Camera3D.new()
var _photographers: Array[Photographer] = []
var _photographer_zs: Array[float] = []
var _guests := {}


func _init() -> void:
	add_child(_street)
	add_child(_limousine)
	_limousine.position.z = ArrivalTimeline.LIMO_Z
	for place in PHOTOGRAPHERS:
		var photographer := Photographer.new(place[2], place[3], place[4])
		photographer.position = Vector3(place[0], ArrivalStreet.PAVEMENT_Y, place[1])
		# Across the carpet and a little towards the car.
		photographer.rotation.y = -signf(place[0]) * deg_to_rad(62)
		add_child(photographer)
		_photographers.append(photographer)
		_photographer_zs.append(place[1])
	_camera.fov = ArrivalCamera.FOV
	_camera.near = 0.1
	_camera.far = 90.0
	add_child(_camera)
	_build_light()


func show_state(state: Dictionary) -> void:
	var props: Dictionary = state.get("props", {})
	_still = state.get("still", false)
	_since = props.get("since", 0.0)
	var arrivals: Array = props.get("arrivals", [])
	if arrivals != _arrivals:
		for index: int in _guests:
			_guests[index].free()
		_guests.clear()
		_arrivals = arrivals


func camera() -> Camera3D:
	return _camera


func _process(_delta: float) -> void:
	if _since > 0.0:
		show_at(Page.server_now() - _since)


## Shows the whole scene as it is so many milliseconds after the intro began.
func show_at(elapsed: float) -> void:
	var moment := ArrivalTimeline.moment_at(elapsed, _arrivals.size())
	var t: float = moment.at
	var closing: bool = moment.part == "closing"
	_street.show_at(elapsed, ArrivalTimeline.smooth(minf(t / 900.0, 1.0)) if closing else 0.0)

	_limousine.visible = moment.part == "arrival"
	if _limousine.visible:
		_limousine.drive_to(ArrivalTimeline.limousine_x(t))
		_limousine.open_door(ArrivalTimeline.car_door(t))

	var flash := {} if _still else ArrivalTimeline.active_flash(moment, _photographer_zs)
	for index in _photographers.size():
		var fires: bool = flash.get("by", -1) == index
		_photographers[index].flash(1.0 - flash.since / ArrivalTimeline.FLASH_MILLIS if fires else 0.0)

	_show_guests(moment)
	var view := ArrivalCamera.view_at(moment, _still)
	_camera.look_at_from_position(view[0], view[1])


func _show_guests(moment: Dictionary) -> void:
	var t: float = moment.at
	# The next guest is built while the one before still walks, so nothing stutters at the cut.
	var next: int = moment.index + 1 if moment.part != "closing" else -1
	for index: int in [moment.index, next]:
		if index >= 0 and index < _arrivals.size() and not _guests.has(index):
			_guests[index] = _build_guest(_arrivals[index])
	for index: int in _guests:
		_guests[index].visible = index == moment.index and ArrivalTimeline.guest_visible(t)
	if not ArrivalTimeline.guest_visible(t) or moment.index < 0:
		return
	var guest: Figure = _guests[moment.index]
	# With reduced motion a figure keeps its pose, so the guest does not glide along the carpet: only
	# the cut takes them from the car to the entrance.
	var crouch := 0.0 if _still else ArrivalTimeline.guest_crouch(t)
	var z := ArrivalTimeline.guest_z(ArrivalTimeline.still_time(t) if _still else t)
	guest.position = Vector3(0, ArrivalStreet.PAVEMENT_Y + 0.045, z)
	# A figure looks towards +z, the entrance lies at -z.
	guest.rotation.y = PI
	guest.scale = Vector3(1, 1.0 - 0.3 * crouch, 1)
	var waves := ArrivalTimeline.within(ArrivalTimeline.still_time(t) if _still else t, ArrivalTimeline.WAVE)
	var movement := "wave" if waves else "walk"
	if guest.get_meta("movement", "") != movement:
		guest.set_meta("movement", movement)
		guest.pace = GUEST_PACE if movement == "walk" else 1.0
		guest.play(movement, 0.15)


func _build_guest(arrival: Dictionary) -> Figure:
	var guest := Figure.of_avatar(arrival.get("avatar", {}), arrival.get("team", ""))
	guest.visible = false
	add_child(guest)
	return guest


func _build_light() -> void:
	var sky := ProceduralSkyMaterial.new()
	sky.sky_top_color = Color("#1d2163")
	sky.sky_horizon_color = Color("#d9739a")
	sky.sky_curve = 0.13
	sky.ground_horizon_color = Color("#6a4fb0")
	sky.ground_bottom_color = Color("#2a2470")
	sky.sun_angle_max = 0.0
	var environment := Environment.new()
	environment.background_mode = Environment.BG_SKY
	environment.sky = Sky.new()
	environment.sky.sky_material = sky
	environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	environment.ambient_light_color = Color("#a99cff")
	environment.ambient_light_energy = 0.42
	environment.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	environment.glow_enabled = true
	environment.glow_intensity = 0.5
	environment.glow_bloom = 0.04
	environment.fog_enabled = true
	environment.fog_light_color = Color("#a566a8")
	environment.fog_density = 0.006
	environment.fog_sky_affect = 0.0
	var world := WorldEnvironment.new()
	world.environment = environment
	add_child(world)

	var moon := DirectionalLight3D.new()
	moon.rotation = Vector3(deg_to_rad(-48), deg_to_rad(-38), 0)
	moon.light_color = Color("#ffe2cc")
	moon.light_energy = 0.5
	moon.shadow_enabled = true
	moon.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	moon.directional_shadow_max_distance = 26.0
	moon.shadow_blur = 1.5
	add_child(moon)
	# Warm light of the lanterns on the carpet, and one on the guests' faces as they come closer.
	for place: Array in [[Vector3(-4.0, 3.2, -0.4), 1.3], [Vector3(4.0, 3.2, -0.4), 1.3], [Vector3(0.6, 3.4, -4.6), 1.1]]:
		var lamp := OmniLight3D.new()
		lamp.position = place[0]
		lamp.light_color = Color("#ffd9a0")
		lamp.light_energy = place[1]
		lamp.omni_range = 8.0
		add_child(lamp)
