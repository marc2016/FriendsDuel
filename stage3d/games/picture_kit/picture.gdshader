shader_type spatial;
render_mode unshaded;

uniform sampler2D picture : source_color, filter_linear_mipmap, repeat_disable;
// The part of the picture that is seen: left, top, width and height.
uniform vec4 window = vec4(0.0, 0.0, 1.0, 1.0);
uniform float grey : hint_range(0.0, 1.0) = 0.0;

void fragment() {
	vec3 colour = texture(picture, window.xy + UV * window.zw).rgb;
	vec3 faded = vec3(dot(colour, vec3(0.3, 0.59, 0.11))) * 0.6;
	ALBEDO = mix(colour, faded, grey);
}
