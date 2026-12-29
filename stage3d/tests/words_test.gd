extends StageTest


func _said(size: Vector2, height: float, lines: int, text: String) -> Words:
	var words := Words.make(size, height, Look.WHITE, lines)
	words.say(text)
	return words


func test_breaks_a_long_word_only_at_its_hyphen() -> void:
	var words := _said(Vector2(1.0, 0.8), 0.17, 4, "Guggenheim-Museum in New York")
	equal(words.text, "Guggenheim-\nMuseum in New York", "a word too wide for a line")
	var size := words.pixel_size
	words.say("Guggenheim-Museum in New York")
	equal([words.text, words.pixel_size], ["Guggenheim-\nMuseum in New York", size], "said again")
	words.say("Kassel")
	equal(words.text, "Kassel", "the next words")
	words.free()


func test_breaks_a_word_with_several_hyphens_at_the_last_that_fits() -> void:
	var words := _said(Vector2(1.0, 0.8), 0.17, 4, "Rhein-Main-Donau-Kanal")
	equal(words.text, "Rhein-Main-\nDonau-Kanal", "two lines")
	words.free()


func test_keeps_words_that_fit() -> void:
	var words := _said(Vector2(3.0, 0.4), 0.2, 2, "Toy-Story hier")
	equal(words.text, "Toy-Story hier", "a word with room enough")
	words.free()
	words = _said(Vector2(1.0, 0.8), 0.17, 1, "Guggenheim-Museum")
	equal(words.text, "Guggenheim-Museum", "a single line shrinks instead")
	words.free()


# In the browser a text measured before it is broken needs one line more than counted.
func test_counts_the_line_that_a_hyphen_adds() -> void:
	for wide in range(60, 200, 10):
		var place := Vector2(wide / 100.0, 0.4)
		var words := _said(place, 0.2, 2, "Guggenheim-Museum in New York")
		var block := words.font.get_multiline_string_size(words.text, HORIZONTAL_ALIGNMENT_LEFT, words.width, words.font_size)
		check(block.y * words.pixel_size <= place.y * Words.LINE_HEIGHT + 0.001, "%s in %s" % [words.text.c_escape(), place])
		words.free()
