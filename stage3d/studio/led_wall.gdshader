shader_type spatial;
render_mode unshaded, shadows_disabled;

uniform sampler2D picture : source_color, filter_linear;
uniform bool with_picture = false;
uniform bool still = false;
uniform vec2 size = vec2(13.0, 5.0);

// A dark evening blue with two soft lights drifting over it: calm enough for text on top.
void fragment() {
	vec2 at = UV * size;
	float t = still ? 0.0 : TIME * 0.12;
	vec3 colour = mix(vec3(0.025, 0.03, 0.12), vec3(0.012, 0.012, 0.06), UV.y);
	float one = distance(at, size * vec2(0.5 + 0.35 * sin(t), 0.25));
	float two = distance(at, size * vec2(0.5 + 0.35 * cos(t * 0.8), 0.9));
	colour += vec3(0.05, 0.03, 0.14) * exp(-one * one * 0.08);
	colour += vec3(0.01, 0.05, 0.12) * exp(-two * two * 0.08);
	if (with_picture) {
		vec4 drawn = texture(picture, UV);
		// The viewport hands over colours that are already multiplied with their alpha.
		colour = drawn.rgb + colour * (1.0 - drawn.a);
	}
	ALBEDO = colour;
}
