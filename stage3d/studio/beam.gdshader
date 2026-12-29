shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, depth_draw_never, shadows_disabled;

uniform bool still = false;
varying float strength;

void vertex() {
	strength = still ? 0.8 : 0.7 + 0.3 * sin(TIME * 0.7 + UV2.x * 1.9);
}

void fragment() {
	float across = 1.0 - abs(UV.x * 2.0 - 1.0);
	ALBEDO = COLOR.rgb * smoothstep(0.0, 1.0, across) * pow(1.0 - UV.y, 1.4) * 0.35 * strength;
}
