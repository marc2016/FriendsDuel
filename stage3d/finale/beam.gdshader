shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, depth_draw_never, shadows_disabled;

uniform vec3 colour : source_color = vec3(1.0, 0.9, 0.6);
uniform float strength = 0.22;

void fragment() {
	// Soft towards the edges, and fading on the way down.
	float edge = pow(abs(dot(normalize(NORMAL), normalize(VIEW))), 2.0);
	ALBEDO = colour;
	ALPHA = strength * edge * (1.0 - smoothstep(0.1, 0.95, UV.y * 2.0));
}
