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

static var _title: FontVariation
static var _text: FontVariation


static func title_font() -> Font:
	if _title == null:
		_title = _font(preload("fonts/fredoka.woff2"), preload("fonts/fredoka-ext.woff2"), 650)
	return _title


static func text_font() -> Font:
	if _text == null:
		_text = _font(preload("fonts/nunito.woff2"), preload("fonts/nunito-ext.woff2"), 800)
	return _text


static func _font(base: Font, more: Font, weight: int) -> FontVariation:
	var tag := TextServerManager.get_primary_interface().name_to_tag("wght")
	var extended := FontVariation.new()
	extended.base_font = more
	extended.variation_opentype = {tag: weight}
	var font := FontVariation.new()
	font.base_font = base
	font.variation_opentype = {tag: weight}
	font.fallbacks = [extended]
	return font
