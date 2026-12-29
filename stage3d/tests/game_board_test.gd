extends StageTest


func test_finds_the_marked_elements_of_the_page() -> void:
	# From the first frame on, what is added stands in the tree.
	await tree.process_frame
	var camera := Camera3D.new()
	tree.root.add_child(camera)
	camera.make_current()
	var board := GameBoard.new()
	board.position = Vector3(0, 0, -10)
	tree.root.add_child(board)
	Page.state = {"layout": {"spots": {"left": [0.0, 0.0, 0.5, 1.0], "middle": [0.25, 0.25, 0.5, 0.5]}}, "detail": {"place": 3}}
	board._follow_the_page()
	var half := 10.0 * tan(deg_to_rad(camera.fov / 2.0))
	check(is_equal_approx(board.spot("left").size.y, half * 2.0), "a full height covers the screen")
	check(board.spot("middle").get_center().is_zero_approx(), "the middle stays in the middle")
	check(not board.spot("other").has_area(), "nothing for an element that is not there")
	equal(board.spots_named("mi"), ["middle"], "names")
	equal(board.detail.get("place"), 3, "detail")
	Page.state = {}
	board._follow_the_page()
	check(not board.spot("left").has_area(), "a gone element")
	board.free()
	camera.free()


func test_follows_a_camera_with_a_shifted_lens() -> void:
	await tree.process_frame
	var camera := Camera3D.new()
	tree.root.add_child(camera)
	camera.make_current()
	camera.projection = Camera3D.PROJECTION_FRUSTUM
	camera.near = 0.5
	camera.size = 0.25
	camera.frustum_offset = Vector2(0.02, 0.05)
	var board := GameBoard.new()
	board.position = Vector3(0, 0, -10)
	tree.root.add_child(board)
	var canvas := tree.root.get_visible_rect().size
	var from := camera.unproject_position(board.to_global(Vector3(-1, 2, 0))) / canvas
	var to := camera.unproject_position(board.to_global(Vector3(1, 1, 0))) / canvas
	Page.state = {"layout": {"spots": {"button": [from.x, from.y, to.x - from.x, to.y - from.y]}}}
	board._follow_the_page()
	check(board.spot("button").is_equal_approx(Rect2(-1, 1, 2, 1)), "lies where it is seen: %s" % board.spot("button"))
	Page.state = {}
	board.free()
	camera.free()
