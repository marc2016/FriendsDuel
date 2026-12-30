shader_type spatial;
// What is seen through: shadows, smoke, light and lasers. The colour comes with each instance.
render_mode unshaded, blend_mix, depth_draw_never, cull_disabled;

void fragment() {
	ALBEDO = COLOR.rgb;
	ALPHA = COLOR.a;
}
