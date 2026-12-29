extends SceneTree
## Runs every function that starts with `test_` in the files of this folder and of the folders
## beside it that end in _test.gd. A test calls `check(condition, what)`.

var _failed := 0
var _checked := 0


func _initialize() -> void:
	for file in _tests_in("res://"):
		var script: GDScript = load(file)
		# Whoever wrote a check of another kind runs it alone.
		if script.get_instance_base_type() != &"RefCounted":
			continue
		var test: Object = script.new()
		if not test.has_method("run_with"):
			continue
		test.run_with(self)
		for method in test.get_method_list():
			if method.name.begins_with("test_"):
				await test.call(method.name)
	print("%d checks, %d failed" % [_checked, _failed])
	quit(1 if _failed or not _checked else 0)


func check(holds: bool, what: String) -> void:
	_checked += 1
	if not holds:
		_failed += 1
		printerr("FAILED: ", what)


func _tests_in(folder: String) -> Array[String]:
	var found: Array[String] = []
	for name in DirAccess.get_files_at(folder):
		if name.ends_with("_test.gd"):
			found.append(folder.path_join(name))
	for name in DirAccess.get_directories_at(folder):
		if not name.begins_with("."):
			found.append_array(_tests_in(folder.path_join(name)))
	return found
