shader_type spatial;
render_mode unshaded, depth_draw_never, shadows_disabled;

void fragment() {
	ALBEDO = vec3(0.01, 0.01, 0.04);
	ALPHA = 0.6 * smoothstep(1.0, 0.2, length(UV * 2.0 - 1.0));
}
