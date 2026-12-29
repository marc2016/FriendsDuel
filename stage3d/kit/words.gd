class_name Words
extends Label3D
## Text in the show that always fits its place: it shrinks and breaks into lines until it does.

const GLYPH_PIXELS := 72
const LINE_HEIGHT := 1.12

static var _font: FontVariation

## The place in metres.
var room := Vector2(1.0, 1.0)
## The height of the letters, when there is room enough.
var most := 0.5
var lines := 1
# Before it was broken into lines.
var _said := ""


static func font_of_the_show() -> FontVariation:
	if not _font:
		var weight := TextServerManager.get_primary_interface().name_to_tag("wght")
		_font = FontVariation.new()
		_font.base_font = preload("res://fonts/fredoka-latin-wght-normal.woff2")
		_font.variation_opentype = {weight: 600}
		_font.fallbacks = [
			preload("res://fonts/fredoka-latin-ext-wght-normal.woff2"),
			preload("res://fonts/nunito-cyrillic-wght-normal.woff2"),
			preload("res://fonts/signs.woff2"),
		]
	return _font


## `size` is the place, `height` the largest height of a letter, both in metres.
static func make(size: Vector2, height: float, colour := Look.WHITE, most_lines := 1) -> Words:
	var words := Words.new()
	words.room = size
	words.most = height
	words.lines = most_lines
	words.modulate = colour
	words.font = font_of_the_show()
	words.font_size = GLYPH_PIXELS
	words.outline_size = 0
	words.line_spacing = 0
	words.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	return words


func say(words: String) -> void:
	var sayable := _sayable(words)
	if sayable == _said:
		return
	_said = sayable
	text = sayable
	var height := most
	while height > most * 0.2 and not _fits(height):
		height *= 0.94
	pixel_size = height / GLYPH_PIXELS
	autowrap_mode = TextServer.AUTOWRAP_WORD_SMART if lines > 1 else TextServer.AUTOWRAP_OFF
	width = room.x / pixel_size
	if lines > 1:
		text = _broken_at_hyphens(width)
	# A label starts at its origin when it is not centred; here the place is always centred.
	match horizontal_alignment:
		HORIZONTAL_ALIGNMENT_LEFT:
			offset.x = -width / 2.0
		HORIZONTAL_ALIGNMENT_RIGHT:
			offset.x = width / 2.0


func _fits(height: float) -> bool:
	var pixel := height / GLYPH_PIXELS
	if lines == 1:
		return _wide(text) * pixel <= room.x
	var wide := room.x / pixel
	var longest := 0.0
	for word in text.replace("-", "- ").split(" "):
		longest = maxf(longest, _wide(word))
	if longest > wide:
		return false
	var block := font.get_multiline_string_size(
		_broken_at_hyphens(wide), HORIZONTAL_ALIGNMENT_LEFT, wide, GLYPH_PIXELS
	)
	var used := roundi(block.y / font.get_height(GLYPH_PIXELS))
	return used <= lines and block.y * pixel <= room.y * LINE_HEIGHT


# In the browser Godot has no rules of languages: it would break "Guggenheim-Museum" at any letter.
func _broken_at_hyphens(line: float) -> String:
	var words := text.split(" ")
	for i in words.size():
		if _wide(words[i]) <= line:
			continue
		var hyphen := words[i].rfind("-")
		while hyphen > 0 and _wide(words[i].left(hyphen + 1)) > line:
			hyphen = words[i].rfind("-", hyphen - 1)
		if hyphen > 0 and hyphen < words[i].length() - 1:
			words[i] = words[i].insert(hyphen + 1, "\n")
	return " ".join(words)


func _wide(part: String) -> float:
	return font.get_string_size(part, HORIZONTAL_ALIGNMENT_LEFT, -1, GLYPH_PIXELS).x


# Signs that the fonts lack, such as emoji in a nickname, would show as boxes.
func _sayable(words: String) -> String:
	var kept := ""
	for character in words:
		if font.has_char(character.unicode_at(0)):
			kept += character
	return kept.strip_edges() if kept.strip_edges() else words
