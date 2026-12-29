class_name Games
## The games that Godot draws on the wall. All others keep their drawing of the page.

const BOARDS := {
	"surveyBoard": preload("res://games/survey_board/survey_board.gd"),
	"reactionRound": preload("res://games/reaction_round/reaction_round.gd"),
	"blindStopwatch": preload("res://games/blind_stopwatch/blind_stopwatch.gd"),
	"colourSequence": preload("res://games/colour_sequence/colour_sequence.gd"),
	"tapRace": preload("res://games/tap_race/tap_race.gd"),
	"hotPotato": preload("res://games/hot_potato/hot_potato.gd"),
	"stackingTower": preload("res://games/stacking_tower/stacking_tower.gd"),
	"towerDefense": preload("res://games/tower_defense/tower_defense.gd"),
	"confettiBomb": preload("res://games/confetti_bomb/confetti_bomb.gd"),
}
