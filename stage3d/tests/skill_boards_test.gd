extends StageTest
## The boards of the reaction and skill games: each shows what its view says, and nothing it must not.

const SWING_CASES := "../server/src/test/resources/stacking-tower/swing-cases.json"
const TOWER_RULES := {
	"field": 100.0, "baseSpeed": 30.0, "speedPerBrick": 4.0, "topSpeed": 90.0, "thinkingMillis": 8000.0, "basePosition": 30.0, "baseWidth": 40.0,
}


func _room(me := "") -> Dictionary:
	var players := []
	for nickname: String in ["Anna", "Ben"]:
		players.append({"nickname": nickname, "self": nickname == me, "avatar": {"build": "MEDIUM", "skin": "TAN", "hair": "SHORT", "hairColour": "BROWN", "top": "TEE", "topColour": "TEAL", "extras": []}})
	return {
		"teams": [{"id": "RED", "name": "Rot", "players": [players[0]]}, {"id": "BLUE", "name": "Blau", "players": [players[1]]}],
		"match": {"round": {"signalAt": null}},
	}


func _shown(board: SkillBoard, view: Dictionary, room := _room()) -> SkillBoard:
	tree.root.add_child(board)
	board.still = true
	board.arrange()
	board.show_view(view, room)
	return board


# All words on the board, one line each.
func _words(node: Node) -> String:
	var text: String = node.text + "\n" if node is Words else ""
	for child in node.get_children():
		if not child.is_queued_for_deletion():
			text += _words(child)
	return text


func _says(board: Node, text: String) -> void:
	check(_words(board).contains(text), "'%s' in: %s" % [text, _words(board).replace("\n", " | ")])


func _says_not(board: Node, text: String) -> void:
	check(not _words(board).contains(text), "no '%s'" % text)


func _demo(name_of_game: String) -> Array:
	return JSON.parse_string(FileAccess.get_file_as_string("res://demo/%s.json" % name_of_game))


func test_every_game_of_the_package_has_a_board() -> void:
	for id: String in ["reactionRound", "blindStopwatch", "colourSequence", "tapRace", "hotPotato", "stackingTower", "towerDefense", "confettiBomb"]:
		check(Games.BOARDS.has(id), id)


func test_the_reaction_round_waits_in_a_pause_and_tells_the_own_time() -> void:
	var view := {"heatNumber": 2, "heatCount": 5, "phase": "waiting", "players": [], "ownPress": null, "roundPoints": {}, "result": null}
	var board := _shown(ReactionRoundBoard.new(), view)
	_says_not(board, "JETZT!")
	Page.state = {"detail": {"press": "231 ms", "tooEarly": false}}
	board.show_view(view, _room("Anna"))
	_says(board, "231 ms")
	Page.state = {}
	board.free()


func test_the_brick_swings_as_on_the_server() -> void:
	var file := ProjectSettings.globalize_path("res://").path_join(SWING_CASES)
	var cases: Array = JSON.parse_string(FileAccess.get_file_as_string(file))
	check(cases.size() > 5, "cases")
	for each: Dictionary in cases:
		equal(floori(StackingTowerBoard.swing_at(each.durationMillis, each, TOWER_RULES) + 0.5), int(each.position), str(each))


func test_a_high_tower_sinks_and_the_end_names_the_winner() -> void:
	var bricks := range(20).map(func(_index: int) -> Dictionary: return {"position": 30.0, "width": 30.0, "perfect": false})
	var tower := func(team: String, laid: Array) -> Dictionary:
		return {"team": team, "bricks": laid, "height": laid.size(), "perfect": 0, "atTurn": "Anna", "nextUp": null, "swing": null}
	var view := {"phase": "building", "towers": [tower.call("RED", bricks), tower.call("BLUE", [])], "rules": TOWER_RULES, "winners": [], "points": [], "me": "Anna"}
	var board := _shown(StackingTowerBoard.new(), view, _room("Anna"))
	_says(board, "Rot · 20 Steine")
	_says(board, "Du bist dran")
	check(board._sites.RED.sinks < 0.0, "the high tower sinks")
	equal(board._sites.BLUE.sinks, 0.0, "the low one does not")
	view.merge({"phase": "result", "winners": ["RED"], "points": [20, 0]}, true)
	board.show_view(view, _room("Anna"))
	_says(board, "Team Rot gewinnt")
	_says(board, "+20")
	board.free()


func test_the_potato_goes_to_its_holder_and_says_nothing_of_the_fuse() -> void:
	var players := [{"nickname": "Anna", "team": "RED", "removed": false}, {"nickname": "Ben", "team": "BLUE", "removed": false}, {"nickname": "Weg", "team": "RED", "removed": true}]
	var view := {"phase": "holding", "pass": 1, "passes": 3, "players": players, "holder": "Ben", "taps": 3, "tapsNeeded": 8, "redPops": 0, "bluePops": 0, "lastPop": null, "points": 20, "me": null}
	var board := _shown(HotPotatoBoard.new(), view)
	check(is_equal_approx(board._potato.position.x, board._guests.Ben.position.x), "above Ben")
	_says(board, "Ben: 3 von 8")
	_says_not(board, "Weg")
	view.merge({"holder": "Anna", "taps": 0}, true)
	board.show_view(view, _room())
	check(is_equal_approx(board._potato.position.x, board._guests.Anna.position.x), "above Anna")
	view.merge({"me": "Anna"}, true)
	board.show_view(view, _room("Anna"))
	_says(board, "Du hast die Kartoffel!")
	board.free()


func test_twelve_fields_share_their_solids() -> void:
	var states := _demo("tower_defense").filter(func(each: Dictionary) -> bool: return each.type == "state")
	var full: Dictionary = states.filter(func(each: Dictionary) -> bool: return each.state.has("room") and each.state.room.match.round.content.get("fields", []).size() == 12)[0].state.room
	var board := _shown(TowerDefenseBoard.new(), full.match.round.content, full)
	equal(board._fields.size(), 12, "fields")
	equal(board.solid.get_children().filter(func(child: Node) -> bool: return child is Swarm).size(), 6, "swarms")
	_says(board, "Rot 2 : 1 Blau")
	board.free()


func test_a_monster_glides_from_its_last_place() -> void:
	var field := {"id": "f", "team": "RED", "owner": "Anna", "player": "Anna", "width": 5.0, "rows": 10.0, "coins": 3.0, "income": 1.0, "buildings": [{"place": 6.0, "kind": "CANNON"}], "monsters": [{"number": 1.0, "place": 2.0, "health": 3.0, "sender": "Ben"}], "path": [2.0, 7.0], "waiting": 0.0, "letThrough": 0.0}
	var view := {"phase": "playing", "players": [], "fields": [field], "breakthroughs": {}, "winners": [], "me": null, "rules": {"cannon": 10, "cannonRange": 2, "barrier": 4, "monster": 5, "monsterHealth": 3}}
	var board := _shown(TowerDefenseBoard.new(), view)
	board.still = false
	view = view.duplicate(true)
	view.fields[0].monsters[0].merge({"place": 7.0, "health": 2.0}, true)
	board.show_view(view, _room())
	equal([board._fields.f.seen[1].from, board._fields.f.seen[1].to], [2, 7], "from and to")
	equal(board._shots.size(), 1, "the cannon has fired")
	_says(board, "Team Blau spielt nicht mit.")
	board.free()


func test_the_own_screen_says_where_one_can_build() -> void:
	var view: Dictionary = _demo("tower_defense")[0].state.room.match.round.content
	var board := TowerDefenseBoard.new()
	board._spots = {"field-f0": Rect2(-2, -1, 1, 2), "coins": Rect2(0, 0, 1, 0.5)}
	Page.state = {"detail": {"own": "f0", "text": "Hier nicht: Weg wäre zu", "blocked": true, "plan": {"kind": "CANNON", "place": 7.0, "way": null}}}
	_shown(board, view, _room("Anna"))
	_says(board, "Hier nicht: Weg wäre zu")
	_says(board, "Münzen: 12")
	_says(board, "+2 je Sek.")
	equal(board._plan_on("f0").get("place"), 7.0, "plan")
	equal(board._plan_on("f1"), {}, "no plan elsewhere")
	Page.state = {}
	board.free()


func test_the_front_of_the_bomb_is_only_for_its_player() -> void:
	var view := {"phase": "defusing", "module": 1.0, "modules": 4.0, "kind": "WIRES", "solved": 0.0, "faults": 0.0, "faultsToPop": 3.0, "faultSeconds": 20.0, "points": 10.0, "operator": "Ben", "front": null, "pages": [], "review": null, "me": null}
	var board := _shown(ConfettiBombBoard.new(), view)
	_says(board, "Ben sieht die Vorderseite")
	_says(board, "-:--")
	_says_not(board, "Nummer")
	view = view.duplicate(true)
	view.front = {"kind": "WIRES", "wires": ["RED", "BLUE", "WHITE"], "serial": "K7-42", "symbols": [], "word": null, "lamp": null, "lights": [], "entered": 0.0}
	board.show_view(view, _room("Ben"))
	_says(board, "Nummer K7-42")
	equal(board._drawing._front_node != null, true, "front")
	board.free()


func test_the_clock_of_the_bomb_rounds_up() -> void:
	equal(ConfettiBombBoard.clock_text(133_001.0), "2:14", "2:14")
	equal(ConfettiBombBoard.clock_text(-5.0), "0:00", "over")


func test_nothing_flies_with_reduced_motion() -> void:
	var view := {"phase": "over", "module": 1.0, "modules": 4.0, "kind": "WIRES", "solved": 1.0, "faults": 3.0, "faultsToPop": 3.0, "points": 10.0, "operator": null, "front": null, "pages": [], "review": null, "me": null}
	var board := _shown(ConfettiBombBoard.new(), view)
	board.play({"type": "bombWentOff"})
	check(not board.get_children().any(func(child: Node) -> bool: return child is Confetti), "no confetti")
	board.free()
