class_name StudioLook
extends RefCounted
## Colours and letters of the studio, the same as those of the look Trickfilm on the page.

const TEAM := {"RED": Color("ff5a5f"), "BLUE": Color("3fa9ff")}
const TEAM_PLATE := {"RED": Color("d8344a"), "BLUE": Color("1f6fc8")}
const TEAM_DEEP := {"RED": Color("6a1426"), "BLUE": Color("12336e")}
const GOLD := Color("ffc94a")
const INK := Color("15174a")
const NIGHT := Color("0c0d30")
const CREAM := Color("fff6e0")
const PURPLE := Color("5b3fb0")

static var _text: FontVariation


static func title_font() -> Font:
	return Words.font_of_the_show()


static func text_font() -> Font:
	if _text == null:
		var weight := TextServerManager.get_primary_interface().name_to_tag("wght")
		_text = FontVariation.new()
		_text.base_font = preload("res://fonts/fredoka-latin-wght-normal.woff2")
		_text.variation_opentype = {weight: 520}
		_text.fallbacks = Words.font_of_the_show().fallbacks
	return _text
