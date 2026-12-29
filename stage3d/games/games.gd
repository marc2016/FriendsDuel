class_name Games
## The games that Godot draws on the wall. All others keep their drawing of the page.

const BOARDS := {
	"surveyBoard": preload("res://games/survey_board/survey_board.gd"),
	"majorityGame": preload("res://games/majority_game/majority_game.gd"),
	"estimationDuel": preload("res://games/estimation_duel/estimation_duel.gd"),
	"wordRound": preload("res://games/word_round/word_round.gd"),
	"quizCake": preload("res://games/quiz_cake/quiz_cake.gd"),
	"musicQuiz": preload("res://games/music_quiz/music_quiz.gd"),
	"bluffGame": preload("res://games/bluff_game/bluff_game.gd"),
}
