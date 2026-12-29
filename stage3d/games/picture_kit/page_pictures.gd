class_name PagePictures
extends Node
## Loads the pictures of a round, which the server hands out by an address of the page.

const KEPT := 6

var _known := {}
var _waiting := {}


## Calls `then(address, texture)` once the picture is there; the texture is null if it does not load.
func fetch(address: String, then: Callable) -> void:
	if _known.has(address):
		then.call(address, _known[address])
		return
	if _waiting.has(address):
		_waiting[address].append(then)
		return
	_waiting[address] = [then]
	if address.begins_with("data:"):
		_finish(address, Marshalls.base64_to_raw(address.get_slice(",", 1)))
		return
	var request := HTTPRequest.new()
	add_child(request)
	request.request_completed.connect(func(result: int, code: int, _headers: PackedStringArray, body: PackedByteArray) -> void:
		request.queue_free()
		_finish(address, body if result == HTTPRequest.RESULT_SUCCESS and code == 200 else PackedByteArray()))
	if request.request(_whole(address)) != OK:
		request.queue_free()
		_finish(address, PackedByteArray())


func _finish(address: String, content: PackedByteArray) -> void:
	var texture := texture_of(content)
	if texture:
		_known[address] = texture
		if _known.size() > KEPT:
			_known.erase(_known.keys()[0])
	var callers: Array = _waiting[address]
	_waiting.erase(address)
	for then: Callable in callers:
		if then.is_valid():
			then.call(address, texture)


static func texture_of(content: PackedByteArray) -> Texture2D:
	if content.size() < 12:
		return null
	var image := Image.new()
	var error := ERR_FILE_UNRECOGNIZED
	if content[0] == 0xff and content[1] == 0xd8:
		error = image.load_jpg_from_buffer(content)
	elif content[0] == 0x89:
		error = image.load_png_from_buffer(content)
	elif content.slice(8, 12).get_string_from_ascii() == "WEBP":
		error = image.load_webp_from_buffer(content)
	if error != OK:
		return null
	image.generate_mipmaps()
	return ImageTexture.create_from_image(image)


func _whole(address: String) -> String:
	if address.contains("://") or not OS.has_feature("web"):
		return address
	return str(JavaScriptBridge.get_interface("location").origin) + address
