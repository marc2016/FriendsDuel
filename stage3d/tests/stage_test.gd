class_name StageTest
extends RefCounted
## The base of the tests, see run.gd.

var tree: SceneTree


func run_with(runner: SceneTree) -> void:
	tree = runner


func check(holds: bool, what: String) -> void:
	tree.check(holds, what)


func equal(actual: Variant, expected: Variant, what: String) -> void:
	check(actual == expected, "%s: %s instead of %s" % [what, actual, expected])
