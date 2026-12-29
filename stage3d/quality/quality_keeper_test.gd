extends StageTest
## What the levels change in a scene.


func test_low_level_leaves_out_extras() -> void:
	await tree.process_frame
	var keeper := QualityKeeper.new()
	tree.root.add_child(keeper)
	var extra := Node3D.new()
	extra.add_to_group(QualityKeeper.EXTRAS)
	tree.root.add_child(extra)
	keeper.begin(QualityKeeper.LOW)
	check(not extra.visible, "the low level leaves extras out")
	check(QualityKeeper.share_of_pieces < 0.5, "and draws little confetti")
	keeper.begin(QualityKeeper.HIGH)
	check(extra.visible, "the high level shows them")
	equal(tree.root.scaling_3d_scale, 1.0, "in full size")
	extra.free()
	keeper.free()
